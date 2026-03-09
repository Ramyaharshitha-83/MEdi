function renderMedicineCard(m) {
  const BADGE_LABELS = { 'badge-new':'✨ NEW', 'badge-hot':'🔥 HOT', 'badge-sale':'🏷️ SALE', 'badge-rx':'📋 Rx' };
  const badge      = m.badge ? `<div class="card-badge ${m.badge}">${BADGE_LABELS[m.badge] || ''}</div>` : '';
  const lowStock   = m.stock_quantity > 0 && m.stock_quantity < 15 ? `<div class="stock-warn">⚠️ Only ${m.stock_quantity} left</div>` : '';
  const expiry     = m.expiry_date ? `<div class="card-expiry">Exp: ${m.expiry_date}</div>` : '';
  const outOfStock = m.stock_quantity === 0;
  return `
    <div class="med-card" data-id="${m.medicine_id}">
      <div class="card-img">${badge}<span class="card-emoji">${m.icon || '💊'}</span></div>
      <div class="card-body">
        <div class="card-category">${m.category || ''}</div>
        <div class="card-name">${m.name}</div>
        <div class="card-desc">${m.description || ''}</div>
        ${expiry}
        <div class="card-footer">
          <div>
            <span class="card-price">₹${parseFloat(m.price).toFixed(2)}</span>
            ${lowStock}
          </div>
          ${outOfStock
            ? `<button class="btn-out-stock" disabled>Out of Stock</button>`
            : `<button class="btn-add-cart" onclick="handleAddToCart(${m.medicine_id})">➕ Add</button>`}
        </div>
      </div>
    </div>`;
}

function handleAddToCart(medicineId) {
  const med = (window._allMedicines || []).find(m => m.medicine_id === medicineId);
  if (!med) return;
  const added = Cart.add(med);
  if (added) { Toast.success(`${med.icon || '💊'} ${med.name} added to cart!`); NavBar.updateCartBadge(); }
}

function statusClass(status) {
  return { 'Pending':'pill-pending','Confirmed':'pill-confirmed','Shipped':'pill-shipped','Delivered':'pill-delivered','Cancelled':'pill-cancelled' }[status] || 'pill-pending';
}