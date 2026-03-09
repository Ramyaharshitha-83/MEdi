import os
import mimetypes
from flask import Flask, send_from_directory, jsonify

mimetypes.add_type('application/javascript', '.js')
mimetypes.add_type('text/css', '.css')

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

app = Flask(
    __name__,
    static_folder=os.path.join(os.path.dirname(__file__), "..", "frontend", "src"),
    static_url_path="",
)
app.config["SECRET_KEY"] = os.getenv("SECRET_KEY", "medicare_dev_secret_change_in_prod")

@app.after_request
def add_cors_headers(response):
    response.headers["Access-Control-Allow-Origin"]  = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
    return response

@app.before_request
def handle_preflight():
    from flask import request
    if request.method == "OPTIONS":
        from flask import make_response
        res = make_response()
        res.headers["Access-Control-Allow-Origin"]  = "*"
        res.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
        res.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
        return res

from routes.auth_routes     import auth_bp
from routes.medicine_routes import medicine_bp
from routes.order_routes    import order_bp
from routes.admin_routes    import admin_bp

app.register_blueprint(auth_bp)
app.register_blueprint(medicine_bp)
app.register_blueprint(order_bp)
app.register_blueprint(admin_bp)

@app.route("/api/health")
def health():
    return jsonify({"status": "ok", "message": "MediCare API is running ✅"})

@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_frontend(path):
    # Don't catch API routes — let them 404 normally
    if path.startswith("api/"):
        return jsonify({"error": "Endpoint not found"}), 404

    frontend_dir = os.path.join(os.path.dirname(__file__), "..", "frontend", "src")
    full_path = os.path.join(frontend_dir, path)

    if path and os.path.exists(full_path):
        return send_from_directory(frontend_dir, path)

    # Only fall back to index.html for non-file requests
    return send_from_directory(frontend_dir, "index.html")

@app.errorhandler(500)
def server_error(e):
    return jsonify({"error": "Internal server error"}), 500

if __name__ == "__main__":
    from database import init_db
    init_db()
    port  = int(os.getenv("PORT", 5000))
    debug = os.getenv("FLASK_DEBUG", "True").lower() in ("true", "1")
    print(f"\n💊 MediCare running at http://localhost:{port}")
    print(f"🔐 Admin: admin@medicare.com / admin123\n")
    app.run(debug=debug, host="0.0.0.0", port=port)