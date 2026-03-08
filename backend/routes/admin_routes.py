from flask import Blueprint, request, jsonify
from database import get_db
from auth import admin_required

admin_bp = Blueprint("admin", __name__, url_prefix="/api/admin")

@admin_bp.route("/stats", methods=["GET"])
@admin_required
def get_stats():
    conn = get_db()
    try:
        return jsonify({
            "total_medicines": conn.execute("SELECT COUNT(*) FROM medicines").fetchone()[0],
            "total_users":     conn.execute("SELECT COUNT(*) FROM users WHERE role='user'").fetchone()[0],
            "total_orders":    conn.execute("SELECT COUNT(*) FROM orders").fetchone()[0],
            "revenue":         round(conn.execute("SELECT COALESCE(SUM(total_price),0) FROM orders WHERE order_status!='Cancelled'").fetchone()[0], 2),
            "low_stock":       conn.execute("SELECT COUNT(*) FROM medicines WHERE stock_quantity < 15").fetchone()[0],
            "out_of_stock":    conn.execute("SELECT COUNT(*) FROM medicines WHERE stock_quantity = 0").fetchone()[0],
            "pending_orders":  conn.execute("SELECT COUNT(*) FROM orders WHERE order_status='Pending'").fetchone()[0],
        })
    finally:
        conn.close()

@admin_bp.route("/orders", methods=["GET"])
@admin_required
def all_orders():
    conn = get_db()
    try:
        orders = conn.execute(
            "SELECT o.*,u.name AS user_name,u.email AS user_email,u.phone AS user_phone FROM orders o JOIN users u ON o.user_id=u.user_id ORDER BY o.order_date DESC"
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

@admin_bp.route("/orders/<int:order_id>", methods=["PUT"])
@admin_required
def update_order_status(order_id):
    data   = request.get_json()
    status = (data.get("status", "") or "").strip()
    valid  = ["Pending","Confirmed","Shipped","Delivered","Cancelled"]
    if status not in valid:
        return jsonify({"error": f"Status must be one of: {', '.join(valid)}"}), 400
    conn = get_db()
    try:
        if not conn.execute("SELECT order_id FROM orders WHERE order_id=?", (order_id,)).fetchone():
            return jsonify({"error": "Order not found"}), 404
        conn.execute("UPDATE orders SET order_status=? WHERE order_id=?", (status, order_id))
        conn.commit()
        return jsonify({"message": f"Order #{order_id} updated to '{status}'"})
    finally:
        conn.close()

@admin_bp.route("/users", methods=["GET"])
@admin_required
def all_users():
    conn = get_db()
    try:
        users = conn.execute(
            "SELECT user_id,name,email,phone,address,role,created_at FROM users ORDER BY created_at DESC"
        ).fetchall()
        return jsonify([dict(u) for u in users])
    finally:
        conn.close()