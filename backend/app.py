import logging
import os
from flask import Flask, jsonify
from flask_cors import CORS
from database import init_db
from routes.scan_routes import scan_bp
from routes.history_routes import history_bp

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

init_db()
logger.info("PhishGuard database initialized.")

app.register_blueprint(scan_bp)
app.register_blueprint(history_bp)


@app.route("/", methods=["GET"])
def health_check():
    return jsonify({
        "service": "PhishGuard API",
        "status": "healthy",
        "version": "1.0.0"
    }), 200


@app.errorhandler(404)
def not_found(_err):
    return jsonify({"error": "Endpoint not found."}), 404


@app.errorhandler(405)
def method_not_allowed(_err):
    return jsonify({"error": "Method not allowed."}), 405


@app.errorhandler(500)
def internal_error(err):
    logger.exception("Unhandled server error: %s", err)
    return jsonify({"error": "Internal server error."}), 500


if __name__ == "__main__":
    debug_mode = os.environ.get("FLASK_DEBUG", "false").lower() == "true"
    app.run(host="0.0.0.0", port=5000, debug=debug_mode)
