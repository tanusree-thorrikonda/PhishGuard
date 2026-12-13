import sys
import unittest
from pathlib import Path

backend_dir = str(Path(__file__).resolve().parents[1])
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from threat_intelligence.safe_browsing import check_url_with_threat_intelligence


class TestThreatIntelligence(unittest.TestCase):
    def test_safe_url(self):
        result = check_url_with_threat_intelligence("https://example.com")
        self.assertTrue(result["checked"])
        self.assertEqual(result["provider"], "Mock Threat Intelligence")
        self.assertFalse(result["is_threat"])

    def test_known_phishing_domain(self):
        result = check_url_with_threat_intelligence("https://phishing-example.test")
        self.assertTrue(result["checked"])
        self.assertTrue(result["is_threat"])
        self.assertEqual(result["message"], "Known threat detected.")

    def test_known_malware_subdomain(self):
        result = check_url_with_threat_intelligence("http://dl.malware-example.test/payload")
        self.assertTrue(result["checked"])
        self.assertTrue(result["is_threat"])

    def test_query_string_does_not_false_positive(self):
        result = check_url_with_threat_intelligence(
            "https://example.com/redirect?target=phishing-example.test"
        )
        self.assertTrue(result["checked"])
        self.assertFalse(result["is_threat"])

    def test_lookalike_suffix_does_not_false_positive(self):
        result = check_url_with_threat_intelligence("https://notphishing-example.test")
        self.assertTrue(result["checked"])
        self.assertFalse(result["is_threat"])

    def test_empty_or_invalid_url(self):
        result = check_url_with_threat_intelligence("")
        self.assertFalse(result["checked"])
        self.assertIsNone(result["is_threat"])


if __name__ == "__main__":
    unittest.main()
