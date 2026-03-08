const API_BASE = (() => {
  if (location.protocol === 'file:') return 'http://localhost:5000/api';
  return `${location.protocol}//${location.host}/api`;
})();

const Auth = {
  getToken:     ()     => localStorage.getItem('mc_token'),
  getUser:      ()     => JSON.parse(localStorage.getItem('mc_user') || 'null'),
  setSession:   (t, u) => { localStorage.setItem('mc_token', t); localStorage.setItem('mc_user', JSON.stringify(u)); },
  clearSession: ()     => { localStorage.removeItem('mc_token'); localStorage.removeItem('mc_user'); },
  isLoggedIn:   ()     => !!localStorage.getItem('mc_token'),
  isAdmin:      ()     => { const u = Auth.getUser(); return u && u.role === 'admin'; },
};

async function apiFetch(path, options = {}) {
  const token = Auth.getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };
  const res  = await fetch(API_BASE + path, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

const AuthAPI = {
  login:    body => apiFetch('/auth/login',    { method: 'POST', body: JSON.stringify(body) }),
  register: body => apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  me:       ()   => apiFetch('/auth/me'),
};

const MedicineAPI = {
  list:   (q = '', category = '') => apiFetch(`/medicines?q=${encodeURIComponent(q)}&category=${encodeURIComponent(category)}`),
  get:    id         => apiFetch(`/medicines/${id}`),
  create: body       => apiFetch('/medicines', { method: 'POST',   body: JSON.stringify(body) }),
  update: (id, body) => apiFetch(`/medicines/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: id         => apiFetch(`/medicines/${id}`, { method: 'DELETE' }),
};

const OrderAPI = {
  place: body => apiFetch('/orders',    { method: 'POST', body: JSON.stringify(body) }),
  mine:  ()   => apiFetch('/orders/my'),
};

const AdminAPI = {
  stats:       ()            => apiFetch('/admin/stats'),
  allOrders:   ()            => apiFetch('/admin/orders'),
  updateOrder: (id, status)  => apiFetch(`/admin/orders/${id}`, { method: 'PUT', body: JSON.stringify({ status }) }),
  allUsers:    ()            => apiFetch('/admin/users'),
};