const CATEGORIES = ['Pain Relief','Vitamins','Antibiotics','Devices','Skin Care','Digestive','Cardiac','Diabetes'];
let _shopMeds = [], _shopCat = '', _shopQuery = '';

async function renderShopPage(opts = {}) {
  if (opts.cat) _shopCat = opts.cat;
  document.getElementById('page-shop').innerHTML = `
    <section class="section">
      <div class="section-header">
        <div class="sec-tag">🛍️ Store</div>
        <h2 class="sec-title">Browse <span>All Medicines</span></h2>
        <p class="sec-sub">Search and filter from our complete catalogue</p>
      </div>
      <div class="search-bar">
        <span class="search-icon">🔍</span>
        <input class="search-input" type="text" id="shop-search"
               placeholder="Search medicines, brands, categories…"
               value="${_shopQuery}" oninput="onShopSearch(this.value)" />
        <button class="search-clear" id="search-clear-btn" onclick="clearShopSearch()"
                style="display:${_shopQuery ? 'block' : 'none'}">✕</button>
      </div>
      <div class="cat-pills">
        <button class="cat-btn ${_shopCat===''?'active':''}" onclick="setShopCat(this,'')">🏥 All</button>
        ${CATEGORIES.map(c => `<button class="cat-btn ${_shopCat===c?'active':''}" onclick="setShopCat(this,'${c}')">${catIcon(c)} ${c}</button>`).join('')}
      </div>
      <div class="med-grid" id="shop-grid"></div>
      <div id="shop-empty" class="empty-state" style="display:none">
        <div class="empty-icon">🔍</div><h3>No medicines found</h3><p>Try a different search term or category</p>
      </div>
    </section>`;
  await loadShopMeds();
}

function catIcon(cat) {
  return {'Pain Relief':'💊','Vitamins':'🌿','Antibiotics':'🧬','Devices':'🩺','Skin Care':'🧴','Digestive':'🫃','Cardiac':'❤️','Diabetes':'💉'}[cat]||'💊';
}

async function loadShopMeds() {
  try {
    showLoader();
    _shopMeds = await MedicineAPI.list(_shopQuery, _shopCat);
    window._allMedicines = _shopMeds;
    const grid = document.getElementById('shop-grid'), empty = document.getElementById('shop-empty');
    if (!grid) return;
    if (!_shopMeds.length) { grid.innerHTML = ''; empty.style.display = 'block'; }
    else { empty.style.display = 'none'; grid.innerHTML = _shopMeds.map(renderMedicineCard).join(''); }
  } catch(e) { Toast.error('Failed to load medicines'); } finally { hideLoader(); }
}

function onShopSearch(val) {
  _shopQuery = val.trim();
  document.getElementById('search-clear-btn').style.display = _shopQuery ? 'block' : 'none';
  clearTimeout(window._shopSearchTimer);
  window._shopSearchTimer = setTimeout(loadShopMeds, 350);
}

function clearShopSearch() {
  _shopQuery = '';
  document.getElementById('shop-search').value = '';
  document.getElementById('search-clear-btn').style.display = 'none';
  loadShopMeds();
}

function setShopCat(btn, cat) {
  _shopCat = cat;
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  loadShopMeds();
}