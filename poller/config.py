DEVICES = [
    {
        "deviceName": "INV-01",

        # 🔌 CONNECTION
        "ip": "127.0.0.1",
        "port": 502,
        "slave_id": 1,
        "protocol": "MODBUS_TCP",

        # ⏱ POLLING CONTROL
        "poll_interval": 5,  # seconds

        # 📡 REGISTERS (MODEL-LEVEL DEFINITIONS)
        "registers": [

            {
                "name": "A-B Line Voltage",
                "tag": "voltage_ab",

                "address": 15094,
                "count": 1,
                "function_code": 4,

                "type": "U16",
                "endian": "BIG",

                "scale": 0.1,
                "unit": "V",

                "category": "Voltage",
                "description": "Line-to-line voltage between phase A and B",

                "is_bitwise": False
            },

            {
                "name": "Total Active Power",
                "tag": "active_power",

                "address": 15100,
                "count": 2,
                "function_code": 4,

                "type": "U32",
                "endian": "LITTLE",

                "scale": 1,
                "unit": "W",

                "category": "Power",
                "description": "Total inverter output power",

                "is_bitwise": False
            },

            {
                "name": "Inverter Status Flags",
                "tag": "status_flags",

                "address": 15186,
                "count": 2,
                "function_code": 4,

                "type": "U32",
                "endian": "BIG",

                "scale": 1,
                "unit": "",

                "category": "Status",
                "description": "Bitwise fault and status indicators",

                "is_bitwise": True,

                # 🔥 FUTURE READY (Day 7)
                "bits": [
                    { "bit": 0, "name": "Running" },
                    { "bit": 1, "name": "Fault" },
                    { "bit": 2, "name": "Grid Loss" },
                    { "bit": 3, "name": "Over Temperature" }
                ]
            }

        ]
    }
]