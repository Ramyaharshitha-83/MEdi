let _selectedPayment = 'COD';

function renderCartPage() {
  document.getElementById('page-cart').innerHTML = `
    <div class="page-wrap">
      <div class="page-header"><div class="sec-tag">🛒 Your Order</div><h2>Shopping <span class="color-teal">Cart</span></h2></div>
      <div id="cart-body"></div>
    </div>`;
  renderCartBody();
}

function renderCartBody() {
  const el = document.getElementById('cart-body');
  if (!el) return;
  if (!Cart.items.length) {
    el.innerHTML = `<div class="empty-state"><div class="empty-icon">🛒</div><h3>Your cart is empty</h3>
      <p>Browse our medicines and add items to get started</p>
      <button class="btn-teal" style="margin-top:16px" onclick="Router.go('shop')">🛍️ Start Shopping</button></div>`;
    return;
  }
  const subtotal = Cart.total, delivery = subtotal >= 500 ? 0 : 40, total = subtotal + delivery;
  el.innerHTML = `
    <div class="cart-layout">
      <div class="cart-items-col">
        <div class="cart-items-box">
          ${Cart.items.map(item => `
            <div class="cart-row">
              <div class="cart-row-icon">${item.icon||'💊'}</div>
              <div class="cart-row-info">
                <div class="cart-row-name">${item.name}</div>
                <div class="cart-row-sub">${item.category} · ₹${parseFloat(item.price).toFixed(2)} each</div>
              </div>
              <div class="qty-controls">
                <button class="qty-btn" onclick="cartChangeQty(${item.medicine_id},-1)">−</button>
                <span class="qty-val">${item.qty}</span>
                <button class="qty-btn" onclick="cartChangeQty(${item.medicine_id},1)">+</button>
              </div>
              <div class="cart-row-price">₹${(item.price*item.qty).toFixed(2)}</div>
              <button class="cart-row-del" onclick="cartRemove(${item.medicine_id})">🗑️</button>
            </div>`).join('')}
        </div>
      </div>
      <div class="cart-summary-col">
        <div class="cart-summary-box">
          <h3 class="summary-title">📋 Order Summary</h3>
          <div class="summary-row"><span>Subtotal (${Cart.count} items)</span><span>₹${subtotal.toFixed(2)}</span></div>
          <div class="summary-row"><span>Delivery</span><span>${delivery===0?'<strong class="color-teal">FREE</strong>':'₹'+delivery}</span></div>
          ${delivery>0?`<p class="summary-hint">Add ₹${(500-subtotal).toFixed(0)} more for free delivery</p>`:''}
          <div class="summary-row summary-total"><span>Total</span><span>₹${total.toFixed(2)}</span></div>
          <div class="pay-section-title">💳 Payment Method</div>
          <div class="pay-options">
            ${[{id:'COD',label:'🚚 Cash on Delivery'},{id:'UPI',label:'📱 UPI / QR Code'},{id:'Card',label:'💳 Credit / Debit Card'},{id:'NetBanking',label:'🏦 Net Banking'}]
              .map(p=>`<label class="pay-option ${_selectedPayment===p.id?'selected':''}" onclick="selectPayment('${p.id}')">${p.label}</label>`).join('')}
          </div>
          ${_selectedPayment==='UPI'?`<div class="qr-box"><div class="qr-title">📱 Scan & Pay via UPI</div><div class="qr-code-box">📲</div><div class="qr-upi-id">pharmacy@upi</div><p class="qr-amount">Amount: ₹${total.toFixed(2)}</p></div>`:''}
          <textarea class="delivery-addr" id="delivery-address" placeholder="📍 Enter your delivery address…" rows="3">${Auth.getUser()?.address||''}</textarea>
          <button class="btn-checkout" onclick="doCheckout(${total.toFixed(2)})">✅ Place Order — ₹${total.toFixed(2)}</button>
        </div>
      </div>
    </div>`;
}

function cartChangeQty(id, delta) { Cart.changeQty(id, delta); renderCartBody(); }
function cartRemove(id) { Cart.remove(id); renderCartBody(); Toast.info('Item removed from cart'); }
function selectPayment(method) { _selectedPayment = method; renderCartBody(); }

async function doCheckout(total) {
  const addr = (document.getElementById('delivery-address')?.value || '').trim();
  if (!addr) { Toast.error('Please enter a delivery address'); return; }
  showLoader();
  try {
    const res = await OrderAPI.place({
      items: Cart.items.map(i => ({ medicine_id: i.medicine_id, quantity: i.qty })),
      payment_method: _selectedPayment, delivery_address: addr,
    });
    Cart.clear(); NavBar.updateCartBadge();
    document.getElementById('success-order-id').textContent = `Order #MC-${String(res.order_id).padStart(5,'0')}`;
    openModal('modal-success');
  } catch (err) { Toast.error(err.message); } finally { hideLoader(); }
}