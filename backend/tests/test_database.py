
import sys
from pathlib import Path

sys.path.insert(
    0,
    str(Path(__file__).resolve().parents[1])
)

from database import init_db, save_scan, get_all_scans


# Initialize database
init_db()

print("Database initialized successfully!")


# Insert sample record
scan_id = save_scan(
    "https://example.com",
    "example.com",
    15,
    "Low Risk",
    ["Example indicator"]
)

print("Scan saved successfully!")
print("Scan ID:", scan_id)


# Retrieve records
scans = get_all_scans()

print("\nStored scan records:")

for scan in scans:
    print(scan)
