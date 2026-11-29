import sys
from pathlib import Path

# Add backend directory to path
backend_dir = str(Path(__file__).resolve().parents[1])
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from app import app
from database import init_db

init_db()
client = app.test_client()

results = []

def record(test_name, success, message=""):
    results.append({"test": test_name, "success": success, "message": message})
    status = "PASS" if success else "FAIL"
    print(f"[{status}] {test_name}: {message}")

print("=== RUNNING ALL PHISHGUARD TEST CASES ===")

# Test A: Backend Health
res = client.get("/")
record("Test A: Backend health (GET /)", res.status_code == 200 and res.json.get("status") == "healthy", f"HTTP {res.status_code}, status={res.json.get('status')}")

# Test B: URL scanning (POST /api/scan)
res = client.post("/api/scan", json={"url": "https://example.com"})
data = res.json or {}
new_scan_id = data.get("scan_id")
record("Test B: URL scanning (POST /api/scan)", res.status_code == 201 and "scan_id" in data and data.get("domain") == "example.com", f"HTTP {res.status_code}, scan_id={new_scan_id}, risk_score={data.get('risk_score')}")

# Test C: Scan history (GET /api/history)
res = client.get("/api/history")
scans = res.json.get("scans", []) if res.status_code == 200 else []
record("Test C: Scan history (GET /api/history)", res.status_code == 200 and len(scans) > 0, f"HTTP {res.status_code}, total retrieved={len(scans)}")

# Test D: Dashboard statistics (GET /api/stats)
res = client.get("/api/stats")
stats = res.json if res.status_code == 200 else {}
record("Test D: Dashboard statistics (GET /api/stats)", res.status_code == 200 and "total_scans" in stats and stats["total_scans"] >= len(scans), f"HTTP {res.status_code}, total_scans={stats.get('total_scans')}, low={stats.get('low_risk')}, susp={stats.get('suspicious')}, high={stats.get('high_risk')}")

# Test E: Individual scan report (GET /api/scan/<id>)
res = client.get(f"/api/scan/{new_scan_id}")
record("Test E: Individual scan report (GET /api/scan/<id>)", res.status_code == 200 and res.json.get("scan_id") == new_scan_id, f"HTTP {res.status_code}, fetched report for ID {new_scan_id}")

# Test E (404 check)
res_404 = client.get("/api/scan/999999")
record("Test E (404 handling): Non-existent scan report", res_404.status_code == 404, f"HTTP {res_404.status_code}")

print("\n=== RUNNING SCANNER INPUT TESTS ===")

# 1. Valid URL accepted
res1 = client.post("/api/scan", json={"url": "https://example.com"})
record("Input 1: https://example.com", res1.status_code == 201 and res1.json.get("status") == "Low Risk", f"Risk score: {res1.json.get('risk_score')}")

# 2. http://example.com (HTTP indicator)
res2 = client.post("/api/scan", json={"url": "http://example.com"})
has_http_indicator = any(ind["rule"] == "Insecure Protocol (HTTP)" for ind in res2.json.get("indicators", []))
record("Input 2: http://example.com", res2.status_code == 201 and has_http_indicator, f"HTTP indicator detected, score={res2.json.get('risk_score')}")

# 3. Empty input
res3 = client.post("/api/scan", json={"url": ""})
record("Input 3: Empty input", res3.status_code == 400 and "required" in res3.json.get("error", "").lower(), f"HTTP {res3.status_code}, error='{res3.json.get('error')}'")

# 4. 'hello' (Invalid URL rejected)
res4 = client.post("/api/scan", json={"url": "hello"})
record("Input 4: 'hello' (Malformed URL)", res4.status_code == 400 and "missing a valid domain" in res4.json.get("error", "").lower(), f"HTTP {res4.status_code}, error='{res4.json.get('error')}'")

# 5. https://google.com@evil.com (At-symbol obfuscation)
res5 = client.post("/api/scan", json={"url": "https://google.com@evil.com"})
has_at_symbol = any("@" in ind["rule"] for ind in res5.json.get("indicators", []))
record("Input 5: https://google.com@evil.com", res5.status_code == 201 and has_at_symbol, f"At-symbol indicator detected, score={res5.json.get('risk_score')}")

# 6. http://192.168.1.10/login (Raw IP address)
res6 = client.post("/api/scan", json={"url": "http://192.168.1.10/login"})
has_ip_ind = any("IP" in ind["rule"] for ind in res6.json.get("indicators", []))
record("Input 6: http://192.168.1.10/login", res6.status_code == 201 and has_ip_ind, f"Raw IP indicator detected, score={res6.json.get('risk_score')}")

# 7. Very long URL
long_url = "https://example.com/very/long/path/with/lots/of/parameters/and/tokens/that/exceed/seventy-five-characters-total"
res7 = client.post("/api/scan", json={"url": long_url})
has_len_ind = any("Long" in ind["rule"] for ind in res7.json.get("indicators", []))
record("Input 7: Very long URL (>75 chars)", res7.status_code == 201 and has_len_ind, f"Length indicator detected, score={res7.json.get('risk_score')}")

# Security check: <script>alert('test')</script>
res_xss = client.post("/api/scan", json={"url": "<script>alert('test')</script>"})
record("Security Input: <script>alert('test')</script>", res_xss.status_code == 400, f"HTTP {res_xss.status_code}, safely rejected")

# Security check: SQL injection
res_sqli = client.post("/api/scan", json={"url": "https://example.com' OR '1'='1"})
record("Security Input: SQL injection URL", res_sqli.status_code in [201, 400], f"Handled safely without SQLite syntax error (HTTP {res_sqli.status_code})")

# Recommendations verification (Test 3)
has_recs = len(res1.json.get("recommendations", [])) > 0
record("Recommendations check in scan result", has_recs, f"Recommendations provided: {res1.json.get('recommendations')}")

total = len(results)
passed = sum(1 for r in results if r["success"])
print(f"\nTOTAL TESTS RUN: {total} | PASSED: {passed} | FAILED: {total - passed}")
