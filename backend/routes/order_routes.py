from flask import Blueprint, request, jsonify
from database import get_db
from auth import token_required

order_bp = Blueprint("orders", __name__, url_prefix="/api/orders")

@order_bp.route("", methods=["POST"])
@token_required
def place_order():
    data = request.get_json()
    if not data: return jsonify({"error": "Request body required"}), 400
    items            = data.get("items", [])
    payment_method   = (data.get("payment_method",   "COD") or "COD").strip()
    delivery_address = (data.get("delivery_address", "")    or "").strip()
    if not items:            return jsonify({"error": "Order must contain at least one item"}), 400
    if not delivery_address: return jsonify({"error": "Delivery address is required"}), 400
    conn = get_db()
    try:
        total, validated = 0.0, []
        for item in items:
            mid = item.get("medicine_id")
            qty = item.get("quantity", 1)
            if not mid: return jsonify({"error": "medicine_id required in each item"}), 400
            try:
                qty = int(qty)
                if qty <= 0: raise ValueError
            except (ValueError, TypeError):
                return jsonify({"error": "Quantity must be a positive integer"}), 400
            med = conn.execute("SELECT * FROM medicines WHERE medicine_id=?", (mid,)).fetchone()
            if not med:
                return jsonify({"error": f"Medicine ID {mid} not found"}), 404
            if med["stock_quantity"] < qty:
                return jsonify({"error": f"Insufficient stock for '{med['name']}'. Available: {med['stock_quantity']}"}), 400
            total += med["price"] * qty
            validated.append({"med": med, "qty": qty})
        conn.execute(
            "INSERT INTO orders (user_id,total_price,payment_method,delivery_address) VALUES (?,?,?,?)",
            (request.user_id, round(total, 2), payment_method, delivery_address),
        )
        conn.commit()
        order_id = conn.execute("SELECT last_insert_rowid()").fetchone()[0]
        for v in validated:
            conn.execute(
                "INSERT INTO order_items (order_id,medicine_id,quantity,unit_price) VALUES (?,?,?,?)",
                (order_id, v["med"]["medicine_id"], v["qty"], v["med"]["price"]),
            )
            conn.execute(
                "UPDATE medicines SET stock_quantity = stock_quantity - ? WHERE medicine_id=?",
                (v["qty"], v["med"]["medicine_id"]),
            )
        conn.commit()
        return jsonify({"order_id": order_id, "total_price": round(total, 2), "message": "Order placed successfully!"}), 201
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        conn.close()

@order_bp.route("/my", methods=["GET"])
@token_required
def my_orders():
    conn = get_db()
    try:
        orders = conn.execute(
            "SELECT * FROM orders WHERE user_id=? ORDER BY order_date DESC", (request.user_id,)
        ).fetchall()
        result = []
        for order in orders:
            o = dict(order)
            items = conn.execute(
                "SELECT oi.*,m.name AS medicine_name,m.icon FROM order_items oi JOIN medicines m ON oi.medicine_id=m.medicine_id WHERE oi.order_id=?",
                (order["order_id"],)
            ).fetchall()
            o["items"] = [dict(i) for i in items]
            result.append(o)
        return jsonify(result)
    finally:
        conn.close()