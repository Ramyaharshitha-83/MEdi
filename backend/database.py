import sqlite3
import os

DB_PATH = os.getenv("DATABASE_PATH", "medicare.db")

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn

def init_db():
    conn = get_db()
    c = conn.cursor()

    c.execute("""
        CREATE TABLE IF NOT EXISTS users (
            user_id    INTEGER PRIMARY KEY AUTOINCREMENT,
            name       TEXT    NOT NULL,
            email      TEXT    UNIQUE NOT NULL,
            password   TEXT    NOT NULL,
            phone      TEXT    DEFAULT '',
            address    TEXT    DEFAULT '',
            role       TEXT    DEFAULT 'user' CHECK(role IN ('user','admin')),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    c.execute("""
        CREATE TABLE IF NOT EXISTS medicines (
            medicine_id    INTEGER PRIMARY KEY AUTOINCREMENT,
            name           TEXT    NOT NULL,
            description    TEXT    DEFAULT '',
            category       TEXT    DEFAULT 'Other',
            price          REAL    NOT NULL CHECK(price >= 0),
            stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK(stock_quantity >= 0),
            expiry_date    TEXT    DEFAULT '',
            manufacturer   TEXT    DEFAULT '',
            icon           TEXT    DEFAULT '💊',
            badge          TEXT    DEFAULT '',
            created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    c.execute("""
        CREATE TABLE IF NOT EXISTS orders (
            order_id         INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id          INTEGER NOT NULL,
            total_price      REAL    NOT NULL,
            order_status     TEXT    DEFAULT 'Pending'
                                     CHECK(order_status IN ('Pending','Confirmed','Shipped','Delivered','Cancelled')),
            payment_method   TEXT    DEFAULT 'COD',
            payment_status   TEXT    DEFAULT 'Pending',
            delivery_address TEXT    DEFAULT '',
            order_date       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(user_id)
        )
    """)

    c.execute("""
        CREATE TABLE IF NOT EXISTS order_items (
            item_id     INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id    INTEGER NOT NULL,
            medicine_id INTEGER NOT NULL,
            quantity    INTEGER NOT NULL CHECK(quantity > 0),
            unit_price  REAL    NOT NULL,
            FOREIGN KEY (order_id)    REFERENCES orders(order_id),
            FOREIGN KEY (medicine_id) REFERENCES medicines(medicine_id)
        )
    """)

    conn.commit()
    _seed_data(conn)
    conn.close()
    print("✅ Database initialized successfully.")

def _seed_data(conn):
    import hashlib
    admin_pw = hashlib.sha256("admin123".encode()).hexdigest()
    conn.execute(
        "INSERT OR IGNORE INTO users (name, email, password, role) VALUES (?,?,?,?)",
        ("Admin", "admin@medicare.com", admin_pw, "admin"),
    )
    sample_medicines = [
        ("Paracetamol 500mg",   "Effective fever and pain reliever. Safe for adults and children.",    "Pain Relief",  12.50, 250, "2026-12-31", "Cipla",     "💊", "badge-hot"),
        ("Vitamin C 1000mg",    "Boosts immunity and acts as a powerful antioxidant supplement.",       "Vitamins",    185.00, 180, "2025-09-30", "Himalaya",  "🍋", "badge-sale"),
        ("Amoxicillin 250mg",   "Broad-spectrum antibiotic for bacterial infections. Prescription.",   "Antibiotics",  95.00, 120, "2025-06-30", "Sun Pharma","🧬", "badge-rx"),
        ("Digital BP Monitor",  "Accurate automatic blood pressure and pulse rate monitor.",            "Devices",     899.00,  35, "2030-01-01", "Omron",     "🩺", "badge-new"),
        ("Aloe Vera Gel 200ml", "Soothing, moisturizing gel for skin care and minor burns.",            "Skin Care",   145.00,  90, "2026-03-31", "Patanjali", "🌿", ""),
        ("Digene Antacid Syrup","Fast relief from acidity, gas and indigestion symptoms.",              "Digestive",    55.00,   8, "2025-11-30", "Abbott",    "🫃", ""),
        ("Cetirizine 10mg",     "Antihistamine for seasonal allergies, hay fever and itching.",         "Pain Relief",  22.00, 200, "2026-08-31", "Mankind",   "💊", ""),
        ("Vitamin D3 60K IU",   "Essential for bone health, calcium absorption and immunity.",          "Vitamins",    320.00,  60, "2025-12-31", "Zydus",     "🌞", "badge-sale"),
        ("Azithromycin 500mg",  "Antibiotic for respiratory tract and skin infections. Prescription.", "Antibiotics", 145.00,  75, "2025-10-31", "Cipla",     "💉", "badge-rx"),
        ("Pulse Oximeter",      "Fingertip SpO2 blood oxygen and pulse rate monitor.",                  "Devices",     650.00,  20, "2030-01-01", "Dr. Trust", "❤️", "badge-new"),
        ("Neem Face Wash",      "Anti-bacterial neem formula for acne-prone and oily skin.",            "Skin Care",    95.00, 150, "2026-06-30", "Himalaya",  "🧴", ""),
        ("Pantoprazole 40mg",   "Reduces excess stomach acid. Used for ulcers and acid reflux.",        "Digestive",    68.00, 130, "2026-04-30", "Dr. Reddy", "💊", ""),
        ("Metformin 500mg",     "Oral medication for type 2 diabetes management. Prescription.",        "Diabetes",     45.00,  90, "2026-02-28", "USV",       "💊", "badge-rx"),
        ("Aspirin 75mg",        "Low-dose aspirin for cardiac protection and blood thinning.",           "Cardiac",      18.00, 300, "2027-01-31", "Bayer",     "❤️", ""),
        ("Zinc Supplement",     "Supports immune function, wound healing and DNA synthesis.",            "Vitamins",    220.00,  85, "2026-09-30", "Himalaya",  "⚡", "badge-new"),
    ]
    conn.executemany(
        "INSERT OR IGNORE INTO medicines (name,description,category,price,stock_quantity,expiry_date,manufacturer,icon,badge) VALUES (?,?,?,?,?,?,?,?,?)",
        sample_medicines,
    )
    conn.commit()