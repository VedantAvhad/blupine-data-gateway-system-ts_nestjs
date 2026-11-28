import sqlite3

conn = sqlite3.connect("queue.db")
conn.row_factory = sqlite3.Row

try:

    cursor = conn.cursor()

    cursor.execute("""
        SELECT COUNT(*)
        FROM telemetry_queue
    """)

    count = cursor.fetchone()[0]

    print(f"\nPending Queue Rows: {count}\n")

    cursor.execute("""
        SELECT *
        FROM telemetry_queue
        ORDER BY created_at ASC
        LIMIT 5
    """)

    rows = cursor.fetchall()

    for row in rows:
        print(dict(row))

finally:
    conn.close()