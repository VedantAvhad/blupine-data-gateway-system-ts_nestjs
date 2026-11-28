import time
import logging
import struct
import signal
import requests
import os
import json
import socket
import threading
import uuid

from dotenv import load_dotenv
from datetime import datetime, timezone
from collections import defaultdict
from threading import Event
from logging.handlers import RotatingFileHandler
from concurrent.futures import ThreadPoolExecutor
from pymodbus.client import ModbusTcpClient

from queue_db import init_db, insert_payload
from queue_worker import queue_worker

# =========================
# ENV
# =========================
load_dotenv()

BASE_URL = os.getenv("VITE_API_URL")

if not BASE_URL:
    raise ValueError("VITE_API_URL missing in .env")

API_CONFIG_URL = f"{BASE_URL}/api/devices/poller-config"
API_URL = f"{BASE_URL}/api/live-data"
POLLER_HEARTBEAT_URL = f"{BASE_URL}/api/poller/heartbeat"

running = True

# =========================
# SESSION
# =========================
adapter = requests.adapters.HTTPAdapter(
    pool_connections=20,
    pool_maxsize=50,
    max_retries=3
)

session = requests.Session()
session.mount("http://", adapter)
session.mount("https://", adapter)

# =========================
# LOGGING
# =========================
handler = RotatingFileHandler(
    "modbus_poller.log",
    maxBytes=10 * 1024 * 1024,
    backupCount=5
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s",
    handlers=[handler]
)

# =========================
# SIGNAL HANDLING
# =========================
def stop_signal(*args):
    global running
    running = False
    logging.info("🛑 Poller shutting down...")

signal.signal(signal.SIGINT, stop_signal)
signal.signal(signal.SIGTERM, stop_signal)

# =========================
# FETCH CONFIG
# =========================
def fetch_config():

    try:
        res = session.get(API_CONFIG_URL, timeout=5)

        if res.status_code != 200:
            raise Exception(f"HTTP {res.status_code}")

        return res.json().get("data", [])

    except requests.RequestException as e:
        logging.error(f"Config fetch failed: {e}")
        return []

# =========================
# HELPERS
# =========================
def get_range(registers):

    start = min(r["address"] for r in registers)

    end = max(
        r["address"] + r.get("count", 1) - 1
        for r in registers
    )

    count = end - start + 1

    if count > 125:
        raise ValueError("Modbus register block exceeds 125")

    return start, count

def map_registers(raw_data, start):
    return {
        start + i: val
        for i, val in enumerate(raw_data)
    }

# =========================
# BITWISE
# =========================
def decode_bits(value, bits):

    active = []

    for b in bits:
        if value & (1 << b["bit"]):
            active.append(b["name"])

    return active

# =========================
# DECODE ENGINE
# =========================
def decode(register_map, reg):

    addr = reg["address"]
    dtype = reg["type"]

    scale = reg.get("scale", 1)
    endian = reg.get("endian", "BIG")

    try:

        if dtype == "U16":
            value = register_map.get(addr, 0)

        elif dtype == "S16":

            val = register_map.get(addr, 0)

            value = (
                val - 65536
                if val > 32767
                else val
            )

        elif dtype == "U32":

            r1 = register_map.get(addr, 0)
            r2 = register_map.get(addr + 1, 0)

            if endian == "LITTLE":
                r1, r2 = r2, r1

            value = (r1 << 16) | r2

        elif dtype == "FLOAT32":

            r1 = register_map.get(addr, 0)
            r2 = register_map.get(addr + 1, 0)

            if endian == "LITTLE":
                r1, r2 = r2, r1

            raw = struct.pack(">HH", r1, r2)

            value = struct.unpack(">f", raw)[0]

        else:
            raise ValueError(f"Unsupported type: {dtype}")

        value = round(value * scale, 3)

        if reg.get("is_bitwise"):
            return decode_bits(
                int(value),
                reg.get("bits", [])
            )

        return value

    except Exception as e:
        raise Exception(f"Decode error: {e}")

# =========================
# MODBUS READ
# =========================
def read_registers(
    client,
    start,
    count,
    slave_id,
    function_code
):

    if function_code == 3:

        return client.read_holding_registers(
            start,
            count,
            slave=slave_id
        )

    elif function_code == 4:

        return client.read_input_registers(
            start,
            count,
            slave=slave_id
        )

    else:
        raise ValueError(
            f"Unsupported function code: {function_code}"
        )

# =========================
# SQLITE QUEUE
# =========================
def push_to_backend(device_name, data):

    payload = {
        "event_id": str(uuid.uuid4()),
        "deviceName": device_name,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "data": data
    }

    try:
        insert_payload(payload)

    except Exception as e:
        logging.error(
            f"{device_name} queue insert failed: {e}"
        )

# =========================
# DEVICE POLLER
# =========================
def poll_device(device, stop_event):

    client = ModbusTcpClient(
        device["ip"],
        port=device.get("port", 502),
        timeout=5
    )

    retry = 0

    while running and not stop_event.is_set():

        try:

            # ================= CONNECT =================
            if not client.connect():

                retry += 1
                wait = min(5 * retry, 30)

                logging.error(
                    f"{device['device_name']} "
                    f"connect fail → retry in {wait}s"
                )

                time.sleep(wait)
                continue

            retry = 0

            # ================= GROUP BY FC =================
            groups = defaultdict(list)

            for reg in device["registers"]:
                groups[
                    reg.get("function_code", 3)
                ].append(reg)

            decoded = {}

            # ================= READ =================
            for fc, regs in groups.items():

                start, count = get_range(regs)

                response = read_registers(
                    client,
                    start,
                    count,
                    device["slave_id"],
                    fc
                )

                if response.isError():

                    logging.error(
                        f"{device['device_name']} "
                        f"read error FC={fc}"
                    )

                    continue

                mapped = map_registers(
                    response.registers,
                    start
                )

                for reg in regs:

                    try:

                        value = decode(mapped, reg)

                        decoded[reg["tag"]] = {
                            "value": value,
                            "unit": reg.get("unit", "")
                        }

                    except Exception as e:

                        logging.error(
                            f"{device['device_name']} "
                            f"decode error "
                            f"{reg['tag']}: {e}"
                        )

            if not decoded:

                logging.warning(
                    f"{device['device_name']} "
                    f"no valid decoded data"
                )

                time.sleep(
                    device.get("poll_interval", 5)
                )

                continue

            logging.info(
                f"{device['device_name']} DATA: {decoded}"
            )

            print(
                f"{device['device_name']} → {decoded}"
            )

            push_to_backend(
                device["device_name"],
                decoded
            )

            time.sleep(
                device.get("poll_interval", 5)
            )

        except Exception as e:

            logging.error(
                f"{device['device_name']} exception: {e}"
            )

            client.close()
            time.sleep(3)

    client.close()

# =========================
# HEARTBEAT LOOP
# =========================
def poller_heartbeat_loop():

    hostname = socket.gethostname()

    while running:

        try:

            session.post(
                POLLER_HEARTBEAT_URL,
                json={
                    "pollerName": hostname,
                    "status": "ONLINE"
                },
                timeout=5
            )

        except requests.RequestException as e:
            logging.error(f"Heartbeat failed: {e}")

        time.sleep(10)

# =========================
# HOT RELOAD LOOP
# =========================
def poll():

    threads = {}
    config_hashes = {}

    # ================= INIT SQLITE =================
    init_db()

    # ================= START WORKERS =================
    queue_thread = threading.Thread(
        target=queue_worker,
        args=(lambda: running,),
        daemon=True
    )

    heartbeat_thread = threading.Thread(
        target=poller_heartbeat_loop,
        daemon=True
    )

    queue_thread.start()
    heartbeat_thread.start()

    # ================= MAIN LOOP =================
    while running:

        try:

            devices = fetch_config()

            if not devices:

                logging.warning(
                    "No devices from backend"
                )

                time.sleep(5)
                continue

            new_map = {}

            # ================= BUILD HASH MAP =================
            for d in devices:

                device_key = (
                    f"{d['device_name']}_"
                    f"{d['ip']}_"
                    f"{d['slave_id']}"
                )

                new_map[device_key] = {
                    "config": d,
                    "hash": json.dumps(
                        d,
                        sort_keys=True
                    )
                }

            # ================= START NEW =================
            for device_key, item in new_map.items():

                device = item["config"]
                config_hash = item["hash"]

                if device_key not in threads:

                    logging.info(
                        f"Starting {device_key}"
                    )

                    executor = ThreadPoolExecutor(
                        max_workers=1
                    )

                    stop_event = Event()

                    executor.submit(
                        poll_device,
                        device,
                        stop_event
                    )

                    threads[device_key] = {
                        "executor": executor,
                        "stop_event": stop_event
                    }

                    config_hashes[
                        device_key
                    ] = config_hash

            # ================= CONFIG CHANGE =================
            for device_key, item in new_map.items():

                if device_key not in threads:
                    continue

                new_hash = item["hash"]

                if (
                    config_hashes.get(device_key)
                    != new_hash
                ):

                    logging.info(
                        f"{device_key} config changed "
                        f"→ restarting"
                    )

                    threads[device_key][
                        "stop_event"
                    ].set()

                    threads[device_key][
                        "executor"
                    ].shutdown(wait=False)

                    executor = ThreadPoolExecutor(
                        max_workers=1
                    )

                    stop_event = Event()

                    executor.submit(
                        poll_device,
                        item["config"],
                        stop_event
                    )

                    threads[device_key] = {
                        "executor": executor,
                        "stop_event": stop_event
                    }

                    config_hashes[
                        device_key
                    ] = new_hash

            # ================= REMOVE OLD =================
            for device_key in list(threads.keys()):

                if device_key not in new_map:

                    logging.info(
                        f"Stopping {device_key}"
                    )

                    threads[device_key][
                        "stop_event"
                    ].set()

                    threads[device_key][
                        "executor"
                    ].shutdown(wait=False)

                    del threads[device_key]

                    if device_key in config_hashes:
                        del config_hashes[device_key]

            time.sleep(10)

        except Exception as e:

            logging.error(
                f"Main poll loop error: {e}"
            )

            time.sleep(5)

# =========================
# ENTRY
# =========================
if __name__ == "__main__":
    poll()