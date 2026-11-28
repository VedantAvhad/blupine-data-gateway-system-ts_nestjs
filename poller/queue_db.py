import sqlite3
import json
import os
import threading

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DB_PATH = os.path.join(
    BASE_DIR,
    "queue.db"
)

db_lock = threading.Lock()

MAX_QUEUE_RECORDS = 100000
MAX_RETRY_COUNT = 20

# =========================
# CONNECTION
# =========================
def get_connection():

    conn = sqlite3.connect(
        DB_PATH,
        timeout=30,
        check_same_thread=False
    )
    conn.row_factory = sqlite3.Row
    return conn

# =========================
# INIT DB
# =========================
def init_db():

    with db_lock:
        conn = get_connection()
        try:
            cursor = conn.cursor()
            # Better crash safety
            cursor.execute(
                "PRAGMA journal_mode=WAL;"
            )
            cursor.execute(
                "PRAGMA synchronous=NORMAL;"
            )
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS telemetry_queue (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    event_id TEXT UNIQUE NOT NULL,
                    payload TEXT NOT NULL,
                    retry_count INTEGER DEFAULT 0,
                    last_error TEXT,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            """)
            # ================= INDEXES =================
            cursor.execute("""
                CREATE INDEX IF NOT EXISTS
                idx_queue_created_at
                ON telemetry_queue(created_at)
            """)
            cursor.execute("""
                CREATE INDEX IF NOT EXISTS
                idx_queue_event_id
                ON telemetry_queue(event_id)
            """)
            conn.commit()
        finally:
            conn.close()

# =========================
# INSERT PAYLOAD
# =========================
def insert_payload(payload):

    with db_lock:
        conn = get_connection()
        try:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT COUNT(*)
                FROM telemetry_queue
            """)
            count = cursor.fetchone()[0]
            if count >= MAX_QUEUE_RECORDS:
                raise Exception(
                    "Queue limit exceeded"
                )
            cursor.execute("""
                INSERT OR IGNORE INTO telemetry_queue (
                    event_id,
                    payload
                )
                VALUES (?, ?)
            """, (
                payload["event_id"],
                json.dumps(
                    payload,
                    default=str
                )
            ))
            conn.commit()
        finally:
            conn.close()

# =========================
# FETCH PENDING
# =========================
def fetch_pending(limit=50):

    with db_lock:
        conn = get_connection()
        try:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT *
                FROM telemetry_queue
                WHERE retry_count < ?
                ORDER BY created_at ASC
                LIMIT ?
            """, (
                MAX_RETRY_COUNT,
                limit
            ))
            return cursor.fetchall()
        finally:
            conn.close()

# =========================
# DELETE ACKED
# =========================
def delete_acked(event_ids):

    if not event_ids:
        return

    with db_lock:
        conn = get_connection()
        try:
            cursor = conn.cursor()
            placeholders = ",".join(
                ["?"] * len(event_ids)
            )
            cursor.execute(f"""
                DELETE FROM telemetry_queue
                WHERE event_id IN (
                    {placeholders}
                )
            """, event_ids)
            conn.commit()
        finally:
            conn.close()

# =========================
# UPDATE RETRY
# =========================
def update_retry(event_id, error):
    with db_lock:
        conn = get_connection()
        try:
            cursor = conn.cursor()
            cursor.execute("""
                UPDATE telemetry_queue
                SET
                    retry_count = retry_count + 1,
                    last_error = ?
                WHERE event_id = ?
            """, (
                str(error),
                event_id
            ))
            conn.commit()
        finally:
            conn.close()