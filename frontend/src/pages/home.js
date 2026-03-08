async function renderHomePage() {
  const el = document.getElementById('page-home');
  el.innerHTML = `
    <div class="hero">
      <div class="hero-circles"><span></span><span></span><span></span></div>
      <div class="hero-content">
        <div class="hero-badge"><span class="hero-dot"></span> Your Trusted Pharmacy</div>
        <h1>Your Health,<br><em>Delivered</em> with Care</h1>
        <p>Order genuine medicines from our verified family pharmacy. Fast delivery, expert guidance, and 100% authentic products — right to your doorstep.</p>
        <div class="hero-btns">
          <button class="btn-white" onclick="Router.go('shop')">🛍️ Shop Medicines →</button>
          <button class="btn-ghost" onclick="openModal('modal-register')">Create Account</button>
        </div>
        <div class="hero-stats">
          <div class="hstat"><div class="hstat-num" id="home-med-count">—</div><div class="hstat-lbl">Medicines</div></div>
          <div class="hstat"><div class="hstat-num">24/7</div><div class="hstat-lbl">Support</div></div>
          <div class="hstat"><div class="hstat-num">10K+</div><div class="hstat-lbl">Customers</div></div>
        </div>
      </div>
      <div class="hero-visual">
        <div class="hero-card">
          <div class="hc-title">📦 Popular This Week</div>
          <div class="hc-item"><span>💊</span><div><div class="hc-name">Paracetamol 500mg</div><div class="hc-price">₹12.50 / strip</div></div><span class="hc-badge">IN STOCK</span></div>
          <div class="hc-item"><span>🩺</span><div><div class="hc-name">Digital BP Monitor</div><div class="hc-price">₹899.00</div></div><span class="hc-badge">IN STOCK</span></div>
          <div class="hc-item"><span>🍋</span><div><div class="hc-name">Vitamin C 1000mg</div><div class="hc-price">₹185.00</div></div><span class="hc-badge">IN STOCK</span></div>
        </div>
      </div>
    </div>
    <div class="features-bar">
      <div class="feat-item"><div class="feat-icon">🚚</div><div><div class="feat-t">Same-Day Delivery</div><div class="feat-s">Order before 2 PM</div></div></div>
      <div class="feat-item"><div class="feat-icon">✅</div><div><div class="feat-t">100% Authentic</div><div class="feat-s">Verified medicines</div></div></div>
      <div class="feat-item"><div class="feat-icon">👨‍⚕️</div><div><div class="feat-t">Expert Pharmacists</div><div class="feat-s">Available 24/7</div></div></div>
      <div class="feat-item"><div class="feat-icon">🔒</div><div><div class="feat-t">Secure Payments</div><div class="feat-s">UPI, Cards & COD</div></div></div>
    </div>
    <section class="section">
      <div class="section-header">
        <div class="sec-tag">⭐ Bestsellers</div>
        <h2 class="sec-title">Top <span>Medicines</span></h2>
        <p class="sec-sub">Handpicked by our pharmacists for quality and value</p>
      </div>
      <div class="med-grid" id="home-grid">
        <div class="skeleton-grid">${Array(6).fill('<div class="skeleton-card"></div>').join('')}</div>
      </div>
      <div style="text-align:center;margin-top:36px">
        <button class="btn-teal" onclick="Router.go('shop')">View All Medicines →</button>
      </div>
    </section>
    <footer class="site-footer">
      <div class="footer-grid">
        <div class="footer-brand">
          <div class="footer-logo">💊 MediCare</div>
          <p>Your trusted family pharmacy. Genuine medicines with care and compassion since 2010.</p>
        </div>
        <div class="footer-col"><h4>Quick Links</h4>
          <a onclick="Router.go('home')">Home</a><a onclick="Router.go('shop')">Shop</a>
          <a>About Us</a><a>Contact</a>
        </div>
        <div class="footer-col"><h4>Categories</h4>
          <a onclick="Router.go('shop',{cat:'Pain Relief'})">Pain Relief</a>
          <a onclick="Router.go('shop',{cat:'Vitamins'})">Vitamins</a>
          <a onclick="Router.go('shop',{cat:'Devices'})">Devices</a>
          <a onclick="Router.go('shop',{cat:'Skin Care'})">Skin Care</a>
        </div>
        <div class="footer-col"><h4>Contact</h4>
          <a>📍 123 Health St, City</a><a>📞 +91 98765 43210</a>
          <a>✉️ care@medicare.com</a><a>⏰ 8AM – 10PM Daily</a>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2024 MediCare Pharmacy. All rights reserved.</span>
        <span>Made with ❤️ for your health</span>
      </div>
    </footer>`;
  try {
    const meds = await MedicineAPI.list();
    window._allMedicines = meds;
    document.getElementById('home-med-count').textContent = meds.length + '+';
    document.getElementById('home-grid').innerHTML = meds.slice(0, 6).map(renderMedicineCard).join('');
  } catch (e) {
    document.getElementById('home-grid').innerHTML =
      `<p class="error-msg">⚠️ Could not load medicines. Is the backend running?<br><small>Run: <code>cd backend && python app.py</code></small></p>`;
  }
}