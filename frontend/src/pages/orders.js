async function renderOrdersPage() {
  document.getElementById('page-orders').innerHTML = `
    <div class="page-wrap">
      <div class="page-header"><div class="sec-tag">📦 History</div><h2>My <span class="color-teal">Orders</span></h2></div>
      <div id="orders-list">
        <div class="skeleton-grid">${Array(3).fill('<div class="skeleton-card" style="height:140px"></div>').join('')}</div>
      </div>
    </div>`;
  try {
    showLoader();
    const orders = await OrderAPI.mine();
    const el     = document.getElementById('orders-list');
    if (!orders.length) {
      el.innerHTML = `<div class="empty-state"><div class="empty-icon">📦</div><h3>No orders yet</h3>
        <p>Your order history will appear here once you place an order</p>
        <button class="btn-teal" style="margin-top:16px" onclick="Router.go('shop')">🛍️ Shop Now</button></div>`;
      return;
    }
    el.innerHTML = orders.map(o => `
      <div class="order-card">
        <div class="order-card-head">
          <div>
            <div class="order-id">Order #MC-${String(o.order_id).padStart(5,'0')}</div>
            <div class="order-meta">${o.payment_method} · ${new Date(o.order_date).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</div>
          </div>
          <span class="status-pill ${statusClass(o.order_status)}">${o.order_status}</span>
        </div>
        <div class="order-items-row">
          ${(o.items||[]).map(i=>`<span class="order-item-pill">${i.icon||'💊'} ${i.medicine_name} ×${i.quantity}</span>`).join('')}
        </div>
        <div class="order-card-foot">
          <span class="order-address">📍 ${o.delivery_address||'—'}</span>
          <span class="order-total">₹${parseFloat(o.total_price).toFixed(2)}</span>
        </div>
      </div>`).join('');
  } catch (e) { Toast.error('Failed to load orders'); } finally { hideLoader(); }
}