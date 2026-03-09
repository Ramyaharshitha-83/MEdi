#!/bin/bash
echo ""
echo "╔══════════════════════════════════╗"
echo "║   💊  MediCare Pharmacy          ║"
echo "╚══════════════════════════════════╝"
echo ""
echo "📦 Installing dependencies..."
cd backend
pip install -r requirements.txt -q
echo ""
echo "🚀 Starting server at http://localhost:5000"
echo "🔐 Admin: admin@medicare.com / admin123"
echo ""
python3 app.py
```

---

### `📄 backend/requirements.txt`
```
flask==3.0.0
PyJWT==2.8.0
python-dotenv==1.0.0
```

---

### `📄 backend/.env.example`
```
SECRET_KEY=change_this_to_a_random_string_in_production
DATABASE_PATH=medicare.db
FLASK_DEBUG=True
PORT=5000