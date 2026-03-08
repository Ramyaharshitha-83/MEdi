const Cart = {
  _items: JSON.parse(localStorage.getItem('mc_cart') || '[]'),
  get items() { return this._items; },
  get count() { return this._items.reduce((s, i) => s + i.qty, 0); },
  get total() { return this._items.reduce((s, i) => s + i.price * i.qty, 0); },
  add(medicine) {
    if (!Auth.isLoggedIn()) { openModal('modal-login'); return false; }
    const ex = this._items.find(i => i.medicine_id === medicine.medicine_id);
    if (ex) {
      if (ex.qty >= medicine.stock_quantity) { Toast.error('Maximum available stock reached'); return false; }
      ex.qty++;
    } else { this._items.push({ ...medicine, qty: 1 }); }
    this._save(); return true;
  },
  remove(medicine_id) { this._items = this._items.filter(i => i.medicine_id !== medicine_id); this._save(); },
  changeQty(medicine_id, delta) {
    const item = this._items.find(i => i.medicine_id === medicine_id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) this.remove(medicine_id); else this._save();
  },
  clear() { this._items = []; this._save(); },
  _save() { localStorage.setItem('mc_cart', JSON.stringify(this._items)); NavBar.updateCartBadge(); },
};

const Router = {
  current: 'home',
  go(page, opts = {}) {
    if (page === 'orders' && !Auth.isLoggedIn()) { openModal('modal-login'); return; }
    if (page === 'cart'   && !Auth.isLoggedIn()) { openModal('modal-login'); return; }
    if (page === 'admin'  && !Auth.isAdmin())    { Toast.error('Admin access required'); return; }
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(`page-${page}`).classList.add('active');
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    const navLink = document.getElementById(`nav-${page}`);
    if (navLink) navLink.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.current = page;
    switch (page) {
      case 'home':   renderHomePage();      break;
      case 'shop':   renderShopPage(opts);  break;
      case 'cart':   renderCartPage();      break;
      case 'orders': renderOrdersPage();    break;
      case 'admin':  renderAdminPage();     break;
    }
  },
};

function openModal(id)  { document.getElementById(id)?.classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id)?.classList.add('hidden'); }
function showLoader()   { document.getElementById('loader').classList.remove('hidden'); }
function hideLoader()   { document.getElementById('loader').classList.add('hidden'); }

document.addEventListener('DOMContentLoaded', () => {
  NavBar.render();
  NavBar.updateCartBadge();

  document.addEventListener('click', e => {
    const closeId = e.target.closest('[data-close]')?.dataset.close;
    if (closeId) closeModal(closeId);
    if (e.target.classList.contains('modal-overlay')) e.target.classList.add('hidden');
  });

  document.getElementById('form-login').addEventListener('submit', async e => {
    e.preventDefault();
    showLoader();
    try {
      const data = await AuthAPI.login({
        email:    document.getElementById('login-email').value.trim(),
        password: document.getElementById('login-password').value,
      });
      Auth.setSession(data.token, data.user);
      closeModal('modal-login');
      NavBar.render();
      Toast.success(`Welcome back, ${data.user.name.split(' ')[0]}! 👋`);
      if (data.user.role === 'admin') Router.go('admin'); else renderHomePage();
    } catch (err) { Toast.error(err.message); } finally { hideLoader(); }
  });

  document.getElementById('form-register').addEventListener('submit', async e => {
    e.preventDefault();
    const password = document.getElementById('reg-password').value;
    if (password.length < 6) { Toast.error('Password must be at least 6 characters'); return; }
    showLoader();
    try {
      const data = await AuthAPI.register({
        name:     document.getElementById('reg-name').value.trim(),
        email:    document.getElementById('reg-email').value.trim(),
        phone:    document.getElementById('reg-phone').value.trim(),
        password,
        address:  document.getElementById('reg-address').value.trim(),
      });
      Auth.setSession(data.token, data.user);
      closeModal('modal-register');
      NavBar.render();
      Toast.success(`Welcome to MediCare, ${data.user.name.split(' ')[0]}! 🎉`);
      renderHomePage();
    } catch (err) { Toast.error(err.message); } finally { hideLoader(); }
  });

  document.getElementById('link-to-register').addEventListener('click', () => { closeModal('modal-login'); openModal('modal-register'); });
  document.getElementById('link-to-login').addEventListener('click',    () => { closeModal('modal-register'); openModal('modal-login'); });

  document.getElementById('btn-continue-shopping').addEventListener('click', () => { closeModal('modal-success'); Router.go('home'); });

  document.getElementById('form-edit').addEventListener('submit', async e => {
    e.preventDefault();
    showLoader();
    try {
      await MedicineAPI.update(document.getElementById('edit-id').value, {
        name:           document.getElementById('edit-name').value.trim(),
        category:       document.getElementById('edit-category').value,
        price:          document.getElementById('edit-price').value,
        stock_quantity: document.getElementById('edit-stock').value,
        expiry_date:    document.getElementById('edit-expiry').value,
        manufacturer:   document.getElementById('edit-manufacturer').value.trim(),
        icon:           document.getElementById('edit-icon').value || '💊',
        badge:          document.getElementById('edit-badge').value,
        description:    document.getElementById('edit-description').value.trim(),
      });
      closeModal('modal-edit');
      Toast.success('Medicine updated successfully!');
      renderAdminMedicinesTab();
    } catch (err) { Toast.error(err.message); } finally { hideLoader(); }
  });

  if (Auth.isAdmin()) Router.go('admin'); else Router.go('home');
});