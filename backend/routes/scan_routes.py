import traceback
from flask import Blueprint, request, jsonify
from detector.url_analyzer import analyze_url
from database import insert_scan, get_scan_by_id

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
        saved_report = insert_scan(analysis)

        return jsonify(saved_report), 201

    except ValueError as err:
        return jsonify({"error": str(err)}), 400

    except Exception as err:
        print("ERROR WHILE SCANNING URL:", err)
        traceback.print_exc()

        return jsonify({
            "error": "Internal server error while analyzing URL."
        }), 500


@scan_bp.route("/api/scan/<int:scan_id>", methods=["GET"])
def fetch_scan_report(scan_id):
    report = get_scan_by_id(scan_id)

    if not report:
        return jsonify({
            "error": "Scan report not found."
        }), 404

    return jsonify(report), 200
