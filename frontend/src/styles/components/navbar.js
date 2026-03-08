const NavBar = {
  render() {
    const user = Auth.getUser(), isAdmin = user?.role === 'admin', isUser = user && !isAdmin;
    const count = Cart.count;
    document.getElementById('navbar').innerHTML = `
      <div class="nav-logo" onclick="Router.go('home')">
        <div class="logo-box">💊</div><span class="logo-text">MediCare</span>
      </div>
      <div class="nav-mid">
        <button class="nav-link ${Router.current==='home'?'active':''}" id="nav-home" onclick="Router.go('home')">🏠 Home</button>
        <button class="nav-link ${Router.current==='shop'?'active':''}" id="nav-shop" onclick="Router.go('shop')">💊 Shop</button>
        ${isUser  ? `<button class="nav-link ${Router.current==='orders'?'active':''}" id="nav-orders" onclick="Router.go('orders')">📦 My Orders</button>` : ''}
        ${isAdmin ? `<button class="nav-link ${Router.current==='admin'?'active':''}"  id="nav-admin"  onclick="Router.go('admin')">⚙️ Admin</button>` : ''}
      </div>
      <div class="nav-right">
        ${!user ? `
          <button class="btn-outline" onclick="openModal('modal-login')">Sign In</button>
          <button class="btn-teal"    onclick="openModal('modal-register')">Register</button>` : ''}
        ${isUser ? `
          <div class="nav-user" onclick="Router.go('orders')">
            <div class="nav-avatar">${user.name[0].toUpperCase()}</div>
            <span class="nav-username">${user.name.split(' ')[0]}</span>
          </div>
          <button class="nav-cart-btn" onclick="Router.go('cart')">
            🛒 Cart <span class="cart-badge" id="cart-badge">${count > 0 ? count : ''}</span>
          </button>
          <button class="btn-outline" onclick="doLogout()">Logout</button>` : ''}
        ${isAdmin ? `
          <div class="nav-user"><div class="nav-avatar">A</div><span class="nav-username">Admin</span></div>
          <button class="btn-outline" onclick="doLogout()">Logout</button>` : ''}
      </div>`;
  },
  updateCartBadge() {
    const badge = document.getElementById('cart-badge');
    if (badge) { const c = Cart.count; badge.textContent = c > 0 ? c : ''; badge.style.display = c > 0 ? 'flex' : 'none'; }
  },
};

function doLogout() {
  Auth.clearSession(); Cart.clear(); NavBar.render(); Router.go('home');
  Toast.success('Logged out successfully');
}