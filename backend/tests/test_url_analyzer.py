import sys
import unittest
from pathlib import Path

backend_dir = str(Path(__file__).resolve().parents[1])
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from detector.url_analyzer import analyze_url, get_recommendations, validate_url


class TestUrlAnalyzer(unittest.TestCase):
    def test_validate_url_accepts_valid_inputs(self):
        for url in [
            "https://example.com",
            "http://example.com",
            "example.com",
            "https://example.com:8080/login",
            "https://google.com@evil.com",
            "http://192.168.1.10/login",
        ]:
            ok, normalized = validate_url(url)
            self.assertTrue(ok, f"Expected valid for {url}, got {normalized}")

    def test_validate_url_rejects_invalid_inputs(self):
        for bad in [
            "",
            "   ",
            "abc",
            "hello",
            "http://example.com:abc",
            "http://example.com:99999",
            "https://[invalid",
            "ftp://example.com",
            "mailto:user@example.com",
            "javascript:alert(1)",
            "https://...",
            "https://.com",
            "<script>alert('test')</script>",
        ]:
            ok, msg = validate_url(bad)
            self.assertFalse(ok, f"Expected invalid for {bad!r}, got {msg}")

    def test_safe_https_url_scores_zero(self):
        result = analyze_url("https://example.com")
        self.assertEqual(result["risk_score"], 0)
        self.assertEqual(result["status"], "Low Risk")
        self.assertEqual(result["indicators"], [])
        self.assertEqual(result["recommendations"], get_recommendations("Low Risk"))

    def test_http_scheme_indicator(self):
        result = analyze_url("http://example.com")
        rules = [i["rule"] for i in result["indicators"]]
        self.assertIn("Insecure Protocol (HTTP)", rules)
        self.assertEqual(result["risk_score"], 15)
        self.assertEqual(result["status"], "Low Risk")

    def test_ipv4_excludes_excessive_subdomains(self):
        result = analyze_url("http://192.168.1.10/login")
        rules = [i["rule"] for i in result["indicators"]]
        self.assertIn("Raw IP Address Used", rules)
        self.assertNotIn("Excessive Subdomains", rules)
        self.assertEqual(result["risk_score"], 60)
        self.assertEqual(result["status"], "Suspicious")

    def test_at_symbol_obfuscation(self):
        result = analyze_url("https://google.com@evil.com")
        rules = [i["rule"] for i in result["indicators"]]
        self.assertIn("At-Symbol (@) Obfuscation", rules)
        self.assertEqual(result["risk_score"], 30)
        self.assertEqual(result["status"], "Suspicious")

    def test_idn_punycode_detection(self):
        result = analyze_url("https://xn--pple-43d.com")
        rules = [i["rule"] for i in result["indicators"]]
        self.assertIn("Internationalized Domain Name", rules)

    def test_long_url_and_excessive_subdomains(self):
        long_url = (
            "https://a.b.c.example.com/" + "segment/" * 10
        )
        result = analyze_url(long_url)
        rules = [i["rule"] for i in result["indicators"]]
        self.assertIn("Unusually Long URL", rules)
        self.assertIn("Excessive Subdomains", rules)

    def test_shortener_and_suspicious_tld(self):
        short_res = analyze_url("https://bit.ly/3abcXYZ")
        self.assertIn("URL Shortener Detected", [i["rule"] for i in short_res["indicators"]])

        tld_res = analyze_url("https://login-check.xyz")
        self.assertIn("High-Risk Top-Level Domain (TLD)", [i["rule"] for i in tld_res["indicators"]])

    def test_brand_impersonation_and_high_risk_cap(self):
        result = analyze_url("http://secure-login.paypal-account-update.xyz/verify")
        rules = [i["rule"] for i in result["indicators"]]
        self.assertIn("Possible Brand Impersonation", rules)
        self.assertIn("Hyphenated Domain", rules)
        self.assertIn("Suspicious Phishing Keywords", rules)
        self.assertGreaterEqual(result["risk_score"], 65)
        self.assertLessEqual(result["risk_score"], 100)
        self.assertEqual(result["status"], "High Risk")

    def test_official_brand_domain_not_flagged_as_impersonation(self):
        result = analyze_url("https://accounts.google.com")
        rules = [i["rule"] for i in result["indicators"]]
        self.assertNotIn("Possible Brand Impersonation", rules)


if __name__ == "__main__":
    unittest.main()
