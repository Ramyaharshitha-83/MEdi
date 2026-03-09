from flask import Blueprint, request, jsonify
from database import get_db
from auth import admin_required

medicine_bp = Blueprint("medicines", __name__, url_prefix="/api/medicines")

@medicine_bp.route("", methods=["GET"])
def list_medicines():
    q        = (request.args.get("q",        "") or "").strip()
    category = (request.args.get("category", "") or "").strip()
    conn = get_db()
    try:
        query, params = "SELECT * FROM medicines WHERE 1=1", []
        if q:
            query  += " AND (name LIKE ? OR description LIKE ? OR manufacturer LIKE ? OR category LIKE ?)"
            params += [f"%{q}%", f"%{q}%", f"%{q}%", f"%{q}%"]
        if category:
            query  += " AND category = ?"
            params.append(category)
        query += " ORDER BY created_at DESC"
        return jsonify([dict(m) for m in conn.execute(query, params).fetchall()])
    finally:
        conn.close()

@medicine_bp.route("/<int:medicine_id>", methods=["GET"])
def get_medicine(medicine_id):
    conn = get_db()
    try:
        med = conn.execute("SELECT * FROM medicines WHERE medicine_id=?", (medicine_id,)).fetchone()
        if not med: return jsonify({"error": "Medicine not found"}), 404
        return jsonify(dict(med))
    finally:
        conn.close()

@medicine_bp.route("", methods=["POST"])
@admin_required
def add_medicine():
    data = request.get_json()
    if not data: return jsonify({"error": "Request body required"}), 400
    name           = (data.get("name",        "") or "").strip()
    description    = (data.get("description", "") or "").strip()
    category       = (data.get("category", "Other") or "Other").strip()
    price          = data.get("price")
    stock_quantity = data.get("stock_quantity")
    expiry_date    = (data.get("expiry_date",  "") or "").strip()
    manufacturer   = (data.get("manufacturer", "") or "").strip()
    icon           = (data.get("icon",  "💊")  or "💊").strip()
    badge          = (data.get("badge",   "")  or "").strip()
    if not name:        return jsonify({"error": "Medicine name is required"}), 400
    if not description: return jsonify({"error": "Description is required"}), 400
    if price is None:   return jsonify({"error": "Price is required"}), 400
    if stock_quantity is None: return jsonify({"error": "Stock quantity is required"}), 400
    try:
        price = float(price); stock_quantity = int(stock_quantity)
    except (ValueError, TypeError):
        return jsonify({"error": "Price and stock must be numbers"}), 400
    conn = get_db()
    try:
        conn.execute(
            "INSERT INTO medicines (name,description,category,price,stock_quantity,expiry_date,manufacturer,icon,badge) VALUES (?,?,?,?,?,?,?,?,?)",
            (name,description,category,price,stock_quantity,expiry_date,manufacturer,icon,badge),
        )
        conn.commit()
        new_id = conn.execute("SELECT last_insert_rowid()").fetchone()[0]
        return jsonify(dict(conn.execute("SELECT * FROM medicines WHERE medicine_id=?", (new_id,)).fetchone())), 201
    finally:
        conn.close()

@medicine_bp.route("/<int:medicine_id>", methods=["PUT"])
@admin_required
def update_medicine(medicine_id):
    data = request.get_json()
    if not data: return jsonify({"error": "Request body required"}), 400
    conn = get_db()
    try:
        ex = conn.execute("SELECT * FROM medicines WHERE medicine_id=?", (medicine_id,)).fetchone()
        if not ex: return jsonify({"error": "Medicine not found"}), 404
        name        = (data.get("name")        or ex["name"]).strip()
        description = (data.get("description") or ex["description"] or "").strip()
        category    = (data.get("category")    or ex["category"] or "Other").strip()
        expiry_date = (data.get("expiry_date") or ex["expiry_date"] or "").strip()
        manufacturer= (data.get("manufacturer")or ex["manufacturer"] or "").strip()
        icon        = (data.get("icon")        or ex["icon"] or "💊").strip()
        badge       = data.get("badge", ex["badge"] or "")
        try:
            price          = float(data.get("price",          ex["price"]))
            stock_quantity = int(data.get("stock_quantity",   ex["stock_quantity"]))
        except (ValueError, TypeError):
            return jsonify({"error": "Price and stock must be numbers"}), 400
        conn.execute(
            "UPDATE medicines SET name=?,description=?,category=?,price=?,stock_quantity=?,expiry_date=?,manufacturer=?,icon=?,badge=? WHERE medicine_id=?",
            (name,description,category,price,stock_quantity,expiry_date,manufacturer,icon,badge,medicine_id),
        )
        conn.commit()
        return jsonify(dict(conn.execute("SELECT * FROM medicines WHERE medicine_id=?", (medicine_id,)).fetchone()))
    finally:
        conn.close()

@medicine_bp.route("/<int:medicine_id>", methods=["DELETE"])
@admin_required
def delete_medicine(medicine_id):
    conn = get_db()
    try:
        if not conn.execute("SELECT medicine_id FROM medicines WHERE medicine_id=?", (medicine_id,)).fetchone():
            return jsonify({"error": "Medicine not found"}), 404
        conn.execute("DELETE FROM medicines WHERE medicine_id=?", (medicine_id,))
        conn.commit()
        return jsonify({"message": "Medicine deleted successfully"})
    finally:
        conn.close()