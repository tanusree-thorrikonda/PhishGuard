
import sqlite3
import json
from pathlib import Path

# Database file location
DATABASE_PATH = Path(__file__).resolve().parent / "phishguard.db"


# Create database connection
def get_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


# Create scans table
def init_db():
    connection = get_connection()

    try:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS scans (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                url TEXT NOT NULL,
                domain TEXT,
                risk_score INTEGER
                    CHECK (risk_score BETWEEN 0 AND 100),
                status TEXT,
                indicators TEXT,
                scanned_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        """)

        connection.commit()
    finally:
        connection.close()


# Insert a scan record
def save_scan(url, domain, risk_score, status, indicators):
    connection = get_connection()

    try:
        cursor = connection.execute("""
            INSERT INTO scans
            (url, domain, risk_score, status, indicators)
            VALUES (?, ?, ?, ?, ?)
        """, (
            url,
            domain,
            risk_score,
            status,
            json.dumps(indicators)
        ))

        connection.commit()

        return cursor.lastrowid
    finally:
        connection.close()


# Retrieve all scan records
def get_all_scans():
    connection = get_connection()

    try:
        rows = connection.execute("""
            SELECT * FROM scans
            ORDER BY id DESC
        """).fetchall()

        results = []

        for row in rows:
            scan = dict(row)
            scan["indicators"] = json.loads(
                scan["indicators"] or "[]"
            )
            results.append(scan)

        return results
    finally:
        connection.close()
