const Toast = {
  _container: null,
  _getContainer() {
    if (!this._container) this._container = document.getElementById('toast-container');
    return this._container;
  },
  _show(message, type = 'success') {
    const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.innerHTML = `<span class="toast-icon">${icons[type] || '💬'}</span><span class="toast-msg">${message}</span>`;
    this._getContainer().appendChild(el);
    setTimeout(() => {
      el.style.animation = 'toastOut 0.3s ease forwards';
      setTimeout(() => el.remove(), 300);
    }, 3000);
  },
  success: (msg) => Toast._show(msg, 'success'),
  error:   (msg) => Toast._show(msg, 'error'),
  info:    (msg) => Toast._show(msg, 'info'),
  warning: (msg) => Toast._show(msg, 'warning'),
};