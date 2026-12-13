import logging
from flask import Blueprint, request, jsonify

from detector.url_analyzer import analyze_url, get_recommendations
from database import insert_scan, get_scan_by_id
from threat_intelligence.safe_browsing import check_url_with_threat_intelligence

logger = logging.getLogger(__name__)
scan_bp = Blueprint("scan", __name__)


@scan_bp.route("/api/scan", methods=["POST"])
def scan_url():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "error": "Request body must be valid JSON"
        }), 400

    raw_url = data.get("url")

    if not raw_url or not isinstance(raw_url, str) or not raw_url.strip():
        return jsonify({
            "error": "URL is required."
        }), 400

    try:
        analysis = analyze_url(raw_url.strip())

        try:
            threat_result = check_url_with_threat_intelligence(
                analysis["normalized_url"]
            )
        except Exception as err:
            logger.exception("Threat intelligence check failed during scan: %s", err)
            threat_result = {
                "checked": False,
                "provider": "Mock Threat Intelligence",
                "is_threat": None,
                "message": "Threat intelligence check unavailable."
            }

        saved_report = insert_scan(analysis)
        logger.info(
            "Completed scan_id=%s domain=%s score=%s status=%s is_threat=%s",
            saved_report["scan_id"],
            saved_report["domain"],
            saved_report["risk_score"],
            saved_report["status"],
            threat_result.get("is_threat"),
        )

        response = dict(saved_report)
        response["threat_intelligence"] = threat_result
        response["security_warning"] = (
            "High Risk – Known Threat Detected"
            if threat_result.get("is_threat") is True
            else None
        )

        return jsonify(response), 201

    except ValueError as err:
        logger.warning("Rejected invalid URL submission: %s", err)
        return jsonify({
            "error": str(err)
        }), 400

    except Exception as err:
        logger.exception("Internal server error while scanning URL: %s", err)
        return jsonify({
            "error": "Internal server error while analyzing URL."
        }), 500


@scan_bp.route("/api/scan/<int:scan_id>", methods=["GET"])
def fetch_scan_report(scan_id):
    try:
        report = get_scan_by_id(scan_id)
    except Exception as err:
        logger.exception("Database error retrieving scan_id=%s: %s", scan_id, err)
        return jsonify({
            "error": "Internal server error while fetching scan report."
        }), 500

    if not report:
        return jsonify({
            "error": "Scan report not found."
        }), 404

    try:
        url_to_check = report.get("normalized_url") or report.get("url")
        threat_result = check_url_with_threat_intelligence(url_to_check)
    except Exception as err:
        logger.exception("Threat intelligence check failed for scan_id=%s: %s", scan_id, err)
        threat_result = {
            "checked": False,
            "provider": "Mock Threat Intelligence",
            "is_threat": None,
            "message": "Threat intelligence check unavailable."
        }

    response = dict(report)
    response["recommendations"] = get_recommendations(report.get("status", "Low Risk"))
    response["threat_intelligence"] = threat_result
    response["security_warning"] = (
        "High Risk – Known Threat Detected"
        if threat_result.get("is_threat") is True
        else None
    )

    return jsonify(response), 200
