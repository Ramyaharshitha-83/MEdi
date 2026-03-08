let _adminTab = 'dash';

function renderAdminPage() {
  document.getElementById('page-admin').innerHTML = `
    <div class="admin-layout">
      <aside class="admin-sidebar">
        <div class="sb-profile"><div class="sb-avatar">👨‍⚕️</div><div class="sb-name">Admin Panel</div><div class="sb-role">Pharmacy Manager</div></div>
        <div class="sb-section-label">Navigation</div>
        <div class="sb-link ${_adminTab==='dash'  ?'active':''}" id="sl-dash"   onclick="switchAdminTab('dash',this)">  <span>📊</span> Dashboard</div>
        <div class="sb-link ${_adminTab==='add'   ?'active':''}" id="sl-add"    onclick="switchAdminTab('add',this)">   <span>➕</span> Add Medicine</div>
        <div class="sb-link ${_adminTab==='meds'  ?'active':''}" id="sl-meds"   onclick="switchAdminTab('meds',this)">  <span>💊</span> Medicines</div>
        <div class="sb-link ${_adminTab==='orders'?'active':''}" id="sl-orders" onclick="switchAdminTab('orders',this)"><span>📦</span> Orders</div>
        <div class="sb-link ${_adminTab==='users' ?'active':''}" id="sl-users"  onclick="switchAdminTab('users',this)"> <span>👥</span> Users</div>
        <div class="sb-bottom"><div class="sb-link" onclick="doLogout()"><span>🚪</span> Logout</div></div>
      </aside>
      <div class="admin-content" id="admin-content"></div>
    </div>`;
  loadAdminTab(_adminTab);
}

function switchAdminTab(tab, el) {
  _adminTab = tab;
  document.querySelectorAll('.sb-link').forEach(l => l.classList.remove('active'));
  el.classList.add('active');
  loadAdminTab(tab);
}

function loadAdminTab(tab) {
  switch(tab) {
    case 'dash':   renderAdminDashTab();      break;
    case 'add':    renderAdminAddTab();       break;
    case 'meds':   renderAdminMedicinesTab(); break;
    case 'orders': renderAdminOrdersTab();    break;
    case 'users':  renderAdminUsersTab();     break;
  }
}

async function renderAdminDashTab() {
  const el = document.getElementById('admin-content');
  el.innerHTML = `
    <div class="admin-topbar">
      <div><div class="sec-tag">Overview</div><h2>Dashboard</h2></div>
      <span class="admin-date">${new Date().toLocaleDateString('en-IN',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</span>
    </div>
    <div class="stat-grid" id="stat-grid">${Array(6).fill('<div class="stat-card skeleton-card" style="height:120px"></div>').join('')}</div>
    <div class="admin-card">
      <h3 class="admin-card-title">📋 Recent Medicines</h3>
      <div class="table-wrap"><div id="dash-table-body">Loading…</div></div>
    </div>`;
  try {
    showLoader();
    const [stats, meds] = await Promise.all([AdminAPI.stats(), MedicineAPI.list()]);
    document.getElementById('stat-grid').innerHTML = `
      ${statCard('💊', stats.total_medicines,                      'Total Medicines',  'Active inventory',  'up')}
      ${statCard('👥', stats.total_users,                          'Registered Users', 'Growing',           'up')}
      ${statCard('📦', stats.total_orders,                         'Total Orders',     'All time',          'up')}
      ${statCard('💰', '₹' + stats.revenue.toLocaleString(),       'Revenue',          'Earned',            'up')}
      ${statCard('⚠️', stats.low_stock,                           'Low Stock Items',  'Needs restock',     'warn')}
      ${statCard('⏳', stats.pending_orders,                       'Pending Orders',   'Needs attention',   'warn')}`;
    document.getElementById('dash-table-body').innerHTML = `
      <table class="data-table">
        <thead><tr><th>Medicine</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th></tr></thead>
        <tbody>${meds.slice(0,8).map(m=>`
          <tr>
            <td><div class="tbl-med-cell"><div class="tbl-icon">${m.icon||'💊'}</div><div><b>${m.name}</b><div class="tbl-sub">${m.manufacturer||''}</div></div></div></td>
            <td>${m.category}</td><td>₹${parseFloat(m.price).toFixed(2)}</td><td>${m.stock_quantity}</td><td>${stockPill(m.stock_quantity)}</td>
          </tr>`).join('')}</tbody>
      </table>`;
  } catch(e) { Toast.error('Failed to load dashboard stats'); } finally { hideLoader(); }
}

function statCard(icon, val, label, note, type) {
  return `<div class="stat-card"><div class="sc-icon">${icon}</div><div class="sc-val">${val}</div><div class="sc-label">${label}</div><span class="sc-note sc-note-${type}">${type==='up'?'↑':'⚠'} ${note}</span></div>`;
}

function stockPill(qty) {
  if (qty===0) return `<span class="stock-pill pill-out">Out of Stock</span>`;
  if (qty<15)  return `<span class="stock-pill pill-low">Low Stock</span>`;
  return `<span class="stock-pill pill-in">In Stock</span>`;
}

function renderAdminAddTab() {
  document.getElementById('admin-content').innerHTML = `
    <div class="admin-topbar"><div><div class="sec-tag">New Entry</div><h2>Add Medicine</h2></div></div>
    <div class="admin-card">
      <h3 class="admin-card-title">💊 Medicine Information</h3>
      <form id="form-add-med">
        <div class="form-grid">
          <div class="field-group"><label class="field-label">Medicine Name *</label>
            <input class="field-input" type="text" id="add-name" placeholder="e.g. Paracetamol 500mg" required /></div>
          <div class="field-group"><label class="field-label">Category *</label>
            <select class="field-input" id="add-category" required>
              <option value="">Select category…</option>
              <option>Pain Relief</option><option>Vitamins</option><option>Antibiotics</option>
              <option>Devices</option><option>Skin Care</option><option>Digestive</option>
              <option>Cardiac</option><option>Diabetes</option><option>Other</option>
            </select></div>
          <div class="field-group"><label class="field-label">Price (₹) *</label>
            <input class="field-input" type="number" id="add-price" placeholder="45.00" min="0" step="0.01" required /></div>
          <div class="field-group"><label class="field-label">Stock Quantity *</label>
            <input class="field-input" type="number" id="add-stock" placeholder="100" min="0" required /></div>
          <div class="field-group"><label class="field-label">Expiry Date</label>
            <input class="field-input" type="date" id="add-expiry" /></div>
          <div class="field-group"><label class="field-label">Manufacturer</label>
            <input class="field-input" type="text" id="add-manufacturer" placeholder="e.g. Cipla" /></div>
          <div class="field-group"><label class="field-label">Icon (emoji)</label>
            <input class="field-input" type="text" id="add-icon" placeholder="💊 🩺 🧬 🌿 ❤️" /></div>
          <div class="field-group"><label class="field-label">Badge / Label</label>
            <select class="field-input" id="add-badge">
              <option value="">None</option><option value="badge-new">✨ New Arrival</option>
              <option value="badge-hot">🔥 Hot Seller</option><option value="badge-sale">🏷️ On Sale</option>
              <option value="badge-rx">📋 Rx Only</option>
            </select></div>
          <div class="field-group full-col"><label class="field-label">Description *</label>
            <textarea class="field-input field-textarea" id="add-description" placeholder="Brief description…" required></textarea></div>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn-teal">➕ Add to Database</button>
          <button type="button" class="btn-cancel" onclick="clearAddForm()">Clear</button>
        </div>
      </form>
      <div id="add-success-msg" class="success-banner hidden">✅ Medicine added successfully! It is now live in the shop.</div>
    </div>`;
  document.getElementById('form-add-med').addEventListener('submit', async e => {
    e.preventDefault(); showLoader();
    try {
      await MedicineAPI.create({
        name: document.getElementById('add-name').value.trim(),
        category: document.getElementById('add-category').value,
        price: document.getElementById('add-price').value,
        stock_quantity: document.getElementById('add-stock').value,
        expiry_date: document.getElementById('add-expiry').value,
        manufacturer: document.getElementById('add-manufacturer').value.trim(),
        icon: document.getElementById('add-icon').value.trim() || '💊',
        badge: document.getElementById('add-badge').value,
        description: document.getElementById('add-description').value.trim(),
      });
      clearAddForm();
      const msg = document.getElementById('add-success-msg');
      msg.classList.remove('hidden');
      setTimeout(() => msg.classList.add('hidden'), 4000);
      Toast.success('Medicine added to database!');
    } catch(err) { Toast.error(err.message); } finally { hideLoader(); }
  });
}

function clearAddForm() {
  ['add-name','add-price','add-stock','add-expiry','add-manufacturer','add-icon','add-description']
    .forEach(id => { const el = document.getElementById(id); if(el) el.value = ''; });
  ['add-category','add-badge'].forEach(id => { const el = document.getElementById(id); if(el) el.value = ''; });
}

async function renderAdminMedicinesTab() {
  document.getElementById('admin-content').innerHTML = `
    <div class="admin-topbar">
      <div><div class="sec-tag">Inventory</div><h2>All Medicines</h2></div>
      <button class="btn-teal" onclick="switchAdminTab('add',document.getElementById('sl-add'))">➕ Add New</button>
    </div>
    <div class="admin-card">
      <h3 class="admin-card-title">💊 Medicine Database</h3>
      <div class="table-wrap" id="meds-table-wrap">Loading…</div>
    </div>`;
  showLoader();
  try {
    const meds = await MedicineAPI.list();
    window._allMedicines = meds;
    document.getElementById('meds-table-wrap').innerHTML = `
      <table class="data-table">
        <thead><tr><th>Medicine</th><th>Category</th><th>Price</th><th>Stock</th><th>Expiry</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>${meds.map(m=>`
          <tr>
            <td><div class="tbl-med-cell"><div class="tbl-icon">${m.icon||'💊'}</div><div><b>${m.name}</b><div class="tbl-sub">${m.manufacturer||''}</div></div></div></td>
            <td>${m.category}</td><td>₹${parseFloat(m.price).toFixed(2)}</td><td>${m.stock_quantity}</td>
            <td class="tbl-sub">${m.expiry_date||'—'}</td><td>${stockPill(m.stock_quantity)}</td>
            <td>
              <button class="btn-tbl-edit" onclick="openEditModal(${m.medicine_id})">✏️ Edit</button>
              <button class="btn-tbl-del"  onclick="adminDeleteMed(${m.medicine_id})">🗑️</button>
            </td>
          </tr>`).join('')}</tbody>
      </table>`;
  } catch(e) { Toast.error('Failed to load medicines'); } finally { hideLoader(); }
}

async function openEditModal(id) {
  showLoader();
  try {
    const m = await MedicineAPI.get(id);
    document.getElementById('edit-id').value           = m.medicine_id;
    document.getElementById('edit-name').value         = m.name;
    document.getElementById('edit-category').value     = m.category;
    document.getElementById('edit-price').value        = m.price;
    document.getElementById('edit-stock').value        = m.stock_quantity;
    document.getElementById('edit-expiry').value       = m.expiry_date || '';
    document.getElementById('edit-manufacturer').value = m.manufacturer || '';
    document.getElementById('edit-icon').value         = m.icon || '💊';
    document.getElementById('edit-badge').value        = m.badge || '';
    document.getElementById('edit-description').value  = m.description || '';
    openModal('modal-edit');
  } catch(e) { Toast.error('Failed to load medicine details'); } finally { hideLoader(); }
}

async function adminDeleteMed(id) {
  if (!confirm('Delete this medicine? This cannot be undone.')) return;
  showLoader();
  try {
    await MedicineAPI.delete(id);
    Toast.success('Medicine deleted');
    renderAdminMedicinesTab();
  } catch(e) { Toast.error(e.message); } finally { hideLoader(); }
}

async function renderAdminOrdersTab() {
  document.getElementById('admin-content').innerHTML = `
    <div class="admin-topbar"><div><div class="sec-tag">Orders</div><h2>Order Management</h2></div></div>
    <div class="admin-card">
      <h3 class="admin-card-title">📦 All Orders</h3>
      <div class="table-wrap" id="orders-table-wrap">Loading…</div>
    </div>`;
  showLoader();
  try {
    const orders = await AdminAPI.allOrders();
    if (!orders.length) {
      document.getElementById('orders-table-wrap').innerHTML = '<p style="text-align:center;padding:32px;color:var(--muted)">No orders yet</p>';
      return;
    }
    document.getElementById('orders-table-wrap').innerHTML = `
      <table class="data-table">
        <thead><tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Date</th><th>Status</th></tr></thead>
        <tbody>${orders.map(o=>`
          <tr>
            <td><b class="color-teal">#MC-${String(o.order_id).padStart(5,'0')}</b></td>
            <td><b>${o.user_name}</b><div class="tbl-sub">${o.user_email}</div></td>
            <td>${(o.items||[]).length} item(s)</td>
            <td><b>₹${parseFloat(o.total_price).toFixed(2)}</b></td>
            <td>${o.payment_method}</td>
            <td class="tbl-sub">${new Date(o.order_date).toLocaleDateString()}</td>
            <td>
              <select class="status-select" onchange="adminUpdateOrderStatus(${o.order_id},this.value)">
                ${['Pending','Confirmed','Shipped','Delivered','Cancelled'].map(s=>`<option ${s===o.order_status?'selected':''}>${s}</option>`).join('')}
              </select>
            </td>
          </tr>`).join('')}</tbody>
      </table>`;
  } catch(e) { Toast.error('Failed to load orders'); } finally { hideLoader(); }
}

async function adminUpdateOrderStatus(id, status) {
  try { await AdminAPI.updateOrder(id, status); Toast.success(`Order #${id} marked as ${status}`); }
  catch(e) { Toast.error(e.message); }
}

async function renderAdminUsersTab() {
  document.getElementById('admin-content').innerHTML = `
    <div class="admin-topbar"><div><div class="sec-tag">Customers</div><h2>Registered Users</h2></div></div>
    <div class="admin-card">
      <h3 class="admin-card-title">👥 User Database</h3>
      <div class="table-wrap" id="users-table-wrap">Loading…</div>
    </div>`;
  showLoader();
  try {
    const users = await AdminAPI.allUsers();
    document.getElementById('users-table-wrap').innerHTML = `
      <table class="data-table">
        <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Joined</th></tr></thead>
        <tbody>${users.map(u=>`
          <tr>
            <td>#${u.user_id}</td><td><b>${u.name}</b></td><td>${u.email}</td><td>${u.phone||'—'}</td>
            <td><span class="role-pill ${u.role==='admin'?'role-admin':'role-user'}">${u.role}</span></td>
            <td class="tbl-sub">${new Date(u.created_at).toLocaleDateString()}</td>
          </tr>`).join('')}</tbody>
      </table>`;
  } catch(e) { Toast.error('Failed to load users'); } finally { hideLoader(); }
}