import sqlite3
from flask import Blueprint, request, jsonify
from database import get_db
from auth import hash_password, check_password, generate_token, get_token_from_request, decode_token

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    if not data: return jsonify({"error": "Request body required"}), 400
    name     = (data.get("name",     "") or "").strip()
    email    = (data.get("email",    "") or "").strip().lower()
    password = (data.get("password", "") or "").strip()
    phone    = (data.get("phone",    "") or "").strip()
    address  = (data.get("address",  "") or "").strip()
    if not name:     return jsonify({"error": "Name is required"}), 400
    if not email:    return jsonify({"error": "Email is required"}), 400
    if not password: return jsonify({"error": "Password is required"}), 400
    if len(password) < 6: return jsonify({"error": "Password must be at least 6 characters"}), 400
    conn = get_db()
    try:
        conn.execute(
            "INSERT INTO users (name,email,password,phone,address) VALUES (?,?,?,?,?)",
            (name, email, hash_password(password), phone, address),
        )
        conn.commit()
        user  = conn.execute(
            "SELECT user_id,name,email,phone,address,role FROM users WHERE email=?", (email,)
        ).fetchone()
        token = generate_token(user["user_id"], user["role"])
        return jsonify({"token": token, "user": dict(user)}), 201
    except sqlite3.IntegrityError:
        return jsonify({"error": "An account with this email already exists"}), 409
    finally:
        conn.close()

@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    if not data: return jsonify({"error": "Request body required"}), 400
    email    = (data.get("email",    "") or "").strip().lower()
    password = (data.get("password", "") or "").strip()
    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400
    conn = get_db()
    try:
        user = conn.execute("SELECT * FROM users WHERE email=?", (email,)).fetchone()
        if not user or not check_password(password, user["password"]):
            return jsonify({"error": "Invalid email or password"}), 401
        token = generate_token(user["user_id"], user["role"])
        return jsonify({
            "token": token,
            "user": {"user_id": user["user_id"], "name": user["name"],
                     "email": user["email"],     "phone": user["phone"],
                     "address": user["address"], "role": user["role"]},
        })
    finally:
        conn.close()

@auth_bp.route("/me", methods=["GET"])
def me():
    import jwt as pyjwt
    token = get_token_from_request()
    if not token: return jsonify({"error": "Token missing"}), 401
    try:
        data = decode_token(token)
    except pyjwt.InvalidTokenError:
        return jsonify({"error": "Invalid token"}), 401
    conn = get_db()
    try:
        user = conn.execute(
            "SELECT user_id,name,email,phone,address,role FROM users WHERE user_id=?",
            (data["user_id"],)
        ).fetchone()
        if not user: return jsonify({"error": "User not found"}), 404
        return jsonify(dict(user))
    finally:
        conn.close()