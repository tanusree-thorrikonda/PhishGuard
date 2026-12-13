import re
from urllib.parse import urlparse

KNOWN_THREATS = [
    "phishing-example.test",
    "malware-example.test",
]


def check_url_with_threat_intelligence(url):
    if not url or not isinstance(url, str) or not url.strip():
        return {
            "checked": False,
            "provider": "Mock Threat Intelligence",
            "is_threat": None,
            "message": "Invalid or empty URL provided for threat intelligence check.",
        }

    cleaned = url.strip()
    candidate = (
        cleaned
        if re.match(r"^https?://", cleaned, re.IGNORECASE)
        else f"http://{cleaned}"
    )

    parsed = urlparse(candidate)
    hostname = (parsed.hostname or "").lower()

    is_threat = any(
        hostname == threat or hostname.endswith(f".{threat}")
        for threat in KNOWN_THREATS
    )

    return {
        "checked": True,
        "provider": "Mock Threat Intelligence",
        "is_threat": is_threat,
        "message": (
            "Known threat detected."
            if is_threat
            else "No known threat found in the mock database."
        ),
    }
