import os
import sqlite3

db_path = os.path.join(os.path.dirname(__file__), "phishguard.db")
connection = sqlite3.connect(db_path)
cursor = connection.cursor()

cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
print("Tables:")
print(cursor.fetchall())

cursor.execute("SELECT * FROM scans")
print("\nScan records:")
for row in cursor.fetchall():
    print(row)

connection.close()
