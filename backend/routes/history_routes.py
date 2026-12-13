import logging
from flask import Blueprint, jsonify
from database import get_all_scans, get_scan_stats

logger = logging.getLogger(__name__)
history_bp = Blueprint("history", __name__)


@history_bp.route("/api/history", methods=["GET"])
def fetch_history():
    try:
        scans = get_all_scans()
        return jsonify({"scans": scans}), 200
    except Exception as err:
        logger.exception("Failed to fetch scan history: %s", err)
        return jsonify({"error": "Internal server error while fetching scan history."}), 500


@history_bp.route("/api/stats", methods=["GET"])
def fetch_stats():
    try:
        stats = get_scan_stats()
        return jsonify(stats), 200
    except Exception as err:
        logger.exception("Failed to fetch scan statistics: %s", err)
        return jsonify({"error": "Internal server error while fetching statistics."}), 500
