import time
import json
import logging
import requests
import os

from dotenv import load_dotenv

from queue_db import (
    fetch_pending,
    delete_acked,
    update_retry,
    get_connection,
)

load_dotenv()

BASE_URL = os.getenv(
    "VITE_API_URL"
)
if not BASE_URL:
    raise ValueError(
        "VITE_API_URL missing in .env"
    )

API_URL = f"{BASE_URL}/api/live-data/batch"

BATCH_SIZE = 50

SEND_INTERVAL = 2

adapter = requests.adapters.HTTPAdapter(
    pool_connections=10,
    pool_maxsize=20,
    max_retries=3
)

session = requests.Session()

session.mount("http://", adapter)
session.mount("https://", adapter)

def log_queue_size():
    conn = None

    try:

        conn = get_connection()

        cursor = conn.cursor()

        cursor.execute("""
            SELECT COUNT(*)
            FROM telemetry_queue
        """)

        count = cursor.fetchone()[0]


        logging.info(
            f"Queue size: {count}"
        )

    except Exception as e:
        logging.error(f"Queue monitor error: {e}")

    finally:
        if conn:
            conn.close()

# =========================
# QUEUE WORKER
# =========================
def queue_worker(running_callback):

    while running_callback():
        log_queue_size()

        rows = []

        try:

            rows = fetch_pending(
                BATCH_SIZE
            )

            if not rows:

                time.sleep(
                    SEND_INTERVAL
                )

                continue

            payloads = [
                json.loads(row["payload"])
                for row in rows
            ]

            res = session.post(
                API_URL,
                json={
                    "payloads": payloads
                },
                timeout=10
            )

            if res.status_code != 200:

                raise Exception(
                    f"HTTP {res.status_code}"
                )

            body = res.json()

            acked_event_ids = body.get(
                "acked_event_ids",
                []
            )

            # ================= DELETE ONLY ACKED =================
            delete_acked(
                acked_event_ids
            )

            acked_set = set(
                acked_event_ids
            )

            # ================= UPDATE NON-ACKED =================
            for payload in payloads:

                if (
                    payload["event_id"]
                    not in acked_set
                ):

                    update_retry(
                        payload["event_id"],
                        "Not ACKed"
                    )

        except requests.RequestException as e:
            logging.error(f"Queue worker error: {e}")

            # ================= UPDATE RETRY =================
            try:

                for row in rows:

                    payload = json.loads(
                        row["payload"]
                    )

                    update_retry(
                        payload["event_id"],
                        str(e)
                    )

            except:
                pass

        time.sleep(
            SEND_INTERVAL
        )