
import re
import ipaddress
from urllib.parse import urlparse

SUSPICIOUS_KEYWORDS = [
    "login", "signin", "verify", "update", "secure", "account",
    "banking", "confirm", "password", "credential", "wallet",
    "paypal", "ebay", "amazon", "appleid", "microsoft", "urgent",
    "suspended"
]

URL_SHORTENERS = [
    "bit.ly", "tinyurl.com", "t.co", "goo.gl",
    "ow.ly", "is.gd", "buff.ly", "cutt.ly"
]

SUSPICIOUS_TLDS = [
    ".tk", ".ml", ".ga", ".cf", ".gq",
    ".xyz", ".top", ".zip", ".click"
]

BRAND_DOMAINS = {
    "paypal": "paypal.com",
    "google": "google.com",
    "amazon": "amazon.com",
    "microsoft": "microsoft.com",
    "apple": "apple.com",
    "facebook": "facebook.com",
    "netflix": "netflix.com"
}


def get_recommendations(status: str) -> list:
    if status == "High Risk":
        return [
            "Do not enter passwords, personal data, or banking credentials on this site.",
            "Verify the authenticity of the service through official channels.",
            "If received unexpectedly via email or message, report and delete it immediately."
        ]

    if status == "Suspicious":
        return [
            "Exercise caution: multiple suspicious URL patterns were flagged.",
            "Ensure the connection uses HTTPS before submitting any data.",
            "Double-check domain spelling for typosquatting or lookalike characters."
        ]

    return [
        "No common phishing heuristics were triggered for this URL string.",
        "Always ensure the domain in the address bar matches your intended website.",
        "Keep your browser and antivirus protections active."
    ]


def validate_url(raw_url: str):
    if not raw_url or not isinstance(raw_url, str) or not raw_url.strip():
        return False, "URL is required."

    cleaned = raw_url.strip()

    if len(cleaned) < 4 or len(cleaned) > 2048:
        return False, "URL length must be between 4 and 2048 characters."

    if any(ch.isspace() for ch in cleaned):
        return False, "URL cannot contain spaces."

    if re.match(r"^[a-zA-Z][a-zA-Z0-9+.-]*://", cleaned) and not re.match(
        r"^https?://", cleaned, re.IGNORECASE
    ):
        return False, "Only HTTP and HTTPS URLs are supported."

    if re.match(r"^(javascript|data|vbscript|mailto|file):", cleaned, re.IGNORECASE):
        return False, "Only HTTP and HTTPS URLs are supported."

    candidate = (
        cleaned
        if re.match(r"^https?://", cleaned, re.IGNORECASE)
        else f"http://{cleaned}"
    )

    try:
        parsed = urlparse(candidate)
        port = parsed.port
    except ValueError:
        return False, "Invalid URL format: malformed host or port."

    if port is not None and not (1 <= port <= 65535):
        return False, "Invalid URL format: port must be between 1 and 65535."

    hostname = parsed.hostname or ""
    if (
        not parsed.netloc
        or not hostname
        or "." not in hostname
        or any(not label for label in hostname.split("."))
    ):
        return False, "Invalid URL format: missing a valid domain name."

    return True, candidate


def analyze_url(raw_url: str) -> dict:

    # Step 1: Validate the URL
    is_valid, normalized_or_error = validate_url(raw_url)

    if not is_valid:
        raise ValueError(normalized_or_error)

    # Step 2: Extract URL information
    url = normalized_or_error
    parsed = urlparse(url)

    domain = parsed.hostname.lower() if parsed.hostname else ""
    full_lower = url.lower()

    # Step 3: Initialize risk score and indicators
    score = 0
    indicators = []

    # Rule 1: Insecure HTTP protocol
    if parsed.scheme != "https":
        score += 15

        indicators.append({
            "rule": "Insecure Protocol (HTTP)",
            "severity": "Medium",
            "points": 15,
            "description": "The URL uses HTTP instead of HTTPS, meaning traffic is unencrypted."
        })

    # Rule 2: Raw IP address detection
    is_ip_address = False
    try:
        ipaddress.ip_address(domain)
        is_ip_address = True

        score += 35

        indicators.append({
            "rule": "Raw IP Address Used",
            "severity": "High",
            "points": 35,
            "description": "The URL uses an IP address instead of a registered domain."
        })

    except ValueError:
        pass

    # Rule 3: At-symbol (@) obfuscation
    if "@" in parsed.netloc:
        score += 30

        indicators.append({
            "rule": "At-Symbol (@) Obfuscation",
            "severity": "High",
            "points": 30,
            "description": "The URL contains user information before the actual hostname, which may hide the destination."
        })

    # Rule 4: Encoded hostname detection
    if any(label.startswith("xn--") for label in domain.split(".")):
        score += 10

        indicators.append({
            "rule": "Internationalized Domain Name",
            "severity": "Medium",
            "points": 10,
            "description": "The hostname contains an encoded internationalized domain label that may conceal lookalike characters."
        })

    # Rule 5: Unusually long URL
    if len(url) > 75:
        points = 15 if len(url) <= 120 else 25
        score += points

        indicators.append({
            "rule": "Unusually Long URL",
            "severity": "Medium",
            "points": points,
            "description": f"URL length is {len(url)} characters, often used to hide suspicious parameters."
        })

    # Rule 6: Excessive subdomains (skip raw IP addresses since IPv4 contains 3 dots)
    dot_count = domain.count(".")

    if not is_ip_address and dot_count >= 3:
        score += 20

        indicators.append({
            "rule": "Excessive Subdomains",
            "severity": "Medium",
            "points": 20,
            "description": f"Domain contains {dot_count} dots, which can mimic trusted brand hierarchies."
        })

    # Rule 7: Hyphenated domain
    if "-" in domain:
        score += 10

        indicators.append({
            "rule": "Hyphenated Domain",
            "severity": "Low",
            "points": 10,
            "description": "Attackers frequently register hyphenated lookalike domains (e.g., pay-pal-login.com)."
        })

    # Rule 8: URL shortener detection
    if any(
        domain == shortener or domain.endswith(f".{shortener}")
        for shortener in URL_SHORTENERS
    ):
        score += 25

        indicators.append({
            "rule": "URL Shortener Detected",
            "severity": "Medium",
            "points": 25,
            "description": "Shortened links mask the final destination domain."
        })

    # Rule 9: Suspicious top-level domain detection
    if any(domain.endswith(tld) for tld in SUSPICIOUS_TLDS):
        score += 20

        indicators.append({
            "rule": "High-Risk Top-Level Domain (TLD)",
            "severity": "Medium",
            "points": 20,
            "description": "This domain extension is frequently abused in phishing campaigns."
        })

    # Rule 10: Suspicious keyword detection
    matched_keywords = [
        keyword
        for keyword in SUSPICIOUS_KEYWORDS
        if keyword in full_lower
    ]

    if matched_keywords:
        kw_points = min(len(matched_keywords) * 10, 30)
        score += kw_points

        indicators.append({
            "rule": "Suspicious Phishing Keywords",
            "severity": "High" if len(matched_keywords) >= 2 else "Medium",
            "points": kw_points,
            "description": f"Detected sensitive keywords: {', '.join(matched_keywords)}."
        })

    # Rule 11: Brand impersonation detection
    domain_labels = domain.split(".")

    for brand, official_domain in BRAND_DOMAINS.items():

        official_match = (
            domain == official_domain
            or domain.endswith("." + official_domain)
        )

        brand_mentioned = any(
            brand in label.split("-")
            for label in domain_labels
        )

        if brand_mentioned and not official_match:
            score += 25

            indicators.append({
                "rule": "Possible Brand Impersonation",
                "severity": "High",
                "points": 25,
                "description": f"The domain may be impersonating {brand.capitalize()}."
            })

    # Step 4: Calculate final risk score
    risk_score = min(score, 100)

    # Step 5: Determine risk status and recommendations
    if risk_score >= 65:
        status = "High Risk"
    elif risk_score >= 30:
        status = "Suspicious"
    else:
        status = "Low Risk"

    recommendations = get_recommendations(status)

    # Step 6: Return the analysis report
    return {
        "url": raw_url.strip(),
        "normalized_url": url,
        "domain": domain,
        "scheme": parsed.scheme,
        "path": parsed.path or "/",
        "risk_score": risk_score,
        "status": status,
        "indicators": indicators,
        "recommendations": recommendations
    }
