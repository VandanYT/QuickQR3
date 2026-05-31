// ─── QUICKQR · app.js ────────────────────────────────────────────────────
'use strict';

// ── State ──────────────────────────────────────────────────────────────────
const state = {
  products:    [],
  orders:      [],
  qrCodes:     [],
  settings:    window.SITE_SETTINGS || {},
  cart:        [],
  category:    'todos',
  adminTab:    'dashboard',
  orderStep:   null,  // null | 'detalles'
  orderInfo:   { mesa: '', tipo: '', metodo_pago: '' },
};

const CATEGORIES = [
  { id: 'todos',          label: 'Todo el Menú',    icon: '🍽️' },
  { id: 'combos',         label: 'Combos',           icon: '🎁' },
  { id: 'pizzas',         label: 'Pizzas',           icon: '🍕' },
  { id: 'acompañamientos',label: 'Acompañamientos',  icon: '🥗' },
  { id: 'refrescos',      label: 'Refrescos',        icon: '🥤' },
  { id: 'bebidas',        label: 'Bebidas',          icon: '🍹' },
];

// ── API helpers ────────────────────────────────────────────────────────────
async function api(endpoint, method = 'GET', body = null, params = '') {
  const url = `api/index.php?endpoint=${endpoint}${params}`;
  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(url, opts);
  return res.json();
}

// ── Toast ──────────────────────────────────────────────────────────────────
let toastTimer;
function showToast(msg, type = 'success') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `toast ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2500);
}

// ── Pages ──────────────────────────────────────────────────────────────────
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
  const el = document.getElementById(`page-${name}`);
  if (el) {
    el.classList.remove('hidden');
    if (name === 'menu')  initMenuPage();
    if (name === 'admin') initAdminPage();
  }
}

// ── SPLASH ─────────────────────────────────────────────────────────────────
function initSplash() {
  const splash = document.getElementById('splash');
  setTimeout(() => {
    splash.classList.add('fade-out');
    setTimeout(() => {
      splash.style.display = 'none';
      showPage('landing');
    }, 500);
  }, 2200);
}

// ── CART ───────────────────────────────────────────────────────────────────
function cartTotal()  { return state.cart.reduce((s, i) => s + i.price * i.qty, 0); }
function cartCount()  { return state.cart.reduce((s, i) => s + i.qty, 0); }

function addToCart(product) {
  const ex = state.cart.find(i => i.id === product.id);
  if (ex) ex.qty++;
  else state.cart.push({ ...product, qty: 1 });
  updateCartBtn();
  showToast(`${product.name} agregado`);
}

function updateQty(id, delta) {
  const item = state.cart.find(i => i.id === id);
  if (!item) return;
  item.qty = Math.max(0, item.qty + delta);
  if (item.qty === 0) state.cart = state.cart.filter(i => i.id !== id);
  renderCartContent();
  updateCartBtn();
}

function removeFromCart(id) {
  state.cart = state.cart.filter(i => i.id !== id);
  renderCartContent();
  updateCartBtn();
}

function updateCartBtn() {
  const count = cartCount(), total = cartTotal();
  const badge = document.getElementById('cart-badge');
  const totalEl = document.getElementById('cart-total-btn');
  if (count > 0) {
    badge.textContent = count;
    badge.classList.remove('hidden');
    totalEl.textContent = `$${total.toFixed(2)}`;
    totalEl.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
    totalEl.classList.add('hidden');
  }
}

function openCart() {
  state.orderStep = null;
  renderCartContent();
  document.getElementById('cart-overlay').classList.remove('hidden');
}

function closeCart() {
  state.orderStep = null;
  document.getElementById('cart-overlay').classList.add('hidden');
}

function renderCartContent() {
  const el = document.getElementById('cart-content');
  const title = document.getElementById('cart-title');

  if (state.orderStep === 'detalles') {
    title.textContent = '📋 Detalles del pedido';
    el.innerHTML = renderOrderDetails();
    return;
  }

  title.textContent = '🛒 Tu carrito';
  if (state.cart.length === 0) {
    el.innerHTML = `<div style="text-align:center;padding:40px 0"><div style="font-size:48px;margin-bottom:12px">🛒</div><div class="lt" style="color:rgba(255,255,255,0.5)">Tu carrito está vacío</div></div>`;
    return;
  }

  let html = state.cart.map(item => `
    <div style="display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid rgba(255,255,255,0.08)">
      <span style="font-size:28px">${item.image}</span>
      <div style="flex:1">
        <div class="lt" style="font-weight:700;font-size:14px">${item.name}</div>
        <div class="lt" style="color:var(--primary);font-size:13px">$${item.price} c/u</div>
      </div>
      <div style="display:flex;align-items:center;gap:8px">
        <button onclick="updateQty(${item.id},-1)" style="width:28px;height:28px;border:1px solid rgba(255,255,255,0.2);background:transparent;color:#fff;border-radius:8px;cursor:pointer;font-size:16px">−</button>
        <span class="lt" style="font-weight:700;min-width:20px;text-align:center">${item.qty}</span>
        <button onclick="updateQty(${item.id},1)" style="width:28px;height:28px;background:var(--primary);border:none;color:#fff;border-radius:8px;cursor:pointer;font-size:16px">+</button>
        <button onclick="removeFromCart(${item.id})" style="background:rgba(239,68,68,0.15);border:none;color:#f87171;border-radius:8px;padding:4px 8px;cursor:pointer;font-size:14px">🗑️</button>
      </div>
    </div>`).join('');

  const total = cartTotal(), count = cartCount();
  html += `
    <div style="display:flex;justify-content:space-between;padding:16px 0;border-top:1px solid rgba(255,255,255,0.15)">
      <span class="lt" style="font-weight:700">Total (${count} productos)</span>
      <span class="pf" style="font-size:22px;color:var(--primary)">$${total.toFixed(2)}</span>
    </div>
    <button class="btn-primary" style="width:100%;padding:14px" onclick="goToOrderDetails()">Continuar al pedido →</button>`;
  el.innerHTML = html;
}

function goToOrderDetails() {
  state.orderStep = 'detalles';
  state.orderInfo = { mesa: '', tipo: '', metodo_pago: '' };
  renderCartContent();
}

function renderOrderDetails() {
  const info = state.orderInfo;
  const items = state.cart.map(i => `
    <div class="lt" style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px">
      <span>${i.name} ×${i.qty}</span><span>$${(i.price*i.qty).toFixed(2)}</span>
    </div>`).join('');

  return `
    <p class="lt" style="color:rgba(255,255,255,0.5);font-size:13px;margin-bottom:20px">Completa los datos obligatorios antes de confirmar.</p>

    <div style="margin-bottom:20px">
      <label class="lt" style="display:block;font-size:13px;font-weight:700;margin-bottom:8px">Número de mesa *</label>
      <input class="input-field" id="order-mesa" value="${info.mesa}" oninput="state.orderInfo.mesa=this.value" placeholder="Ej: Mesa 3, Barra, Terraza..."/>
      <div id="err-mesa" class="lt hidden" style="color:#f87171;font-size:12px;margin-top:4px"></div>
    </div>

    <div style="margin-bottom:20px">
      <label class="lt" style="display:block;font-size:13px;font-weight:700;margin-bottom:8px">Tipo de orden *</label>
      <div style="display:flex;gap:10px">
        <button class="chip ${info.tipo==='aqui'?'selected':''}" style="flex:1" onclick="setOrderTipo('aqui')">🪑 Comer aquí</button>
        <button class="chip ${info.tipo==='llevar'?'selected':''}" style="flex:1" onclick="setOrderTipo('llevar')">🥡 Para llevar</button>
      </div>
      <div id="err-tipo" class="lt hidden" style="color:#f87171;font-size:12px;margin-top:4px"></div>
    </div>

    <div style="margin-bottom:24px">
      <label class="lt" style="display:block;font-size:13px;font-weight:700;margin-bottom:8px">Método de pago *</label>
      <div style="display:flex;gap:10px">
        <button class="chip ${info.metodo_pago==='efectivo'?'selected':''}" style="flex:1" onclick="setOrderPago('efectivo')">💵 Efectivo</button>
        <button class="chip ${info.metodo_pago==='tarjeta'?'selected':''}" style="flex:1" onclick="setOrderPago('tarjeta')">💳 Tarjeta</button>
      </div>
      <div id="err-pago" class="lt hidden" style="color:#f87171;font-size:12px;margin-top:4px"></div>
    </div>

    <div class="card" style="padding:16px;margin-bottom:20px">
      <div class="lt" style="font-size:12px;color:rgba(255,255,255,0.5);margin-bottom:8px">Resumen del pedido</div>
      ${items}
      <div style="border-top:1px solid rgba(255,255,255,0.1);padding-top:8px;margin-top:8px;display:flex;justify-content:space-between">
        <span class="lt" style="font-weight:700">Total</span>
        <span class="pf" style="color:var(--primary);font-size:18px">$${cartTotal().toFixed(2)}</span>
      </div>
    </div>

    <div style="display:flex;gap:10px">
      <button class="btn-outline" style="flex:1" onclick="state.orderStep=null;renderCartContent()">← Volver</button>
      <button class="btn-primary" style="flex:2;padding:14px" onclick="submitOrder()">✅ Confirmar y Ordenar</button>
    </div>`;
}

function setOrderTipo(v) { state.orderInfo.tipo = v; renderCartContent(); }
function setOrderPago(v)  { state.orderInfo.metodo_pago = v; renderCartContent(); }

async function submitOrder() {
  const info = state.orderInfo;
  let valid = true;

  const showErr = (id, msg) => {
    const el = document.getElementById(id);
    if (el) { el.textContent = '⚠️ ' + msg; el.classList.remove('hidden'); }
    valid = false;
  };

  document.querySelectorAll('[id^=err-]').forEach(e => e.classList.add('hidden'));

  if (!info.mesa.trim())    showErr('err-mesa', 'Especifica el número de mesa');
  if (!info.tipo)           showErr('err-tipo', 'Indica si es para comer aquí o para llevar');
  if (!info.metodo_pago)    showErr('err-pago', 'Selecciona un método de pago');
  if (!valid) return;

  const payload = { ...info, items: state.cart };
  const res = await api('orders', 'POST', payload);

  if (res.errors) {
    showToast('Corrige los errores', 'error');
    return;
  }

  const order = { id: res.id, total: res.total, ...info, items: [...state.cart] };
  showOrderSuccess(order);
  state.cart = [];
  state.orderInfo = { mesa: '', tipo: '', metodo_pago: '' };
  state.orderStep = null;
  closeCart();
  updateCartBtn();
  showToast('¡Orden enviada a cocina!');
}

function showOrderSuccess(order) {
  const metodo = order.metodo_pago === 'efectivo' ? '💵 Efectivo' : '💳 Tarjeta';
  const tipo   = order.tipo === 'aqui' ? 'Para comer aquí' : 'Para llevar';
  document.getElementById('order-success-card').innerHTML = `
    ${[['Número de orden', `#${order.id}`, true], ['Mesa', order.mesa, false], ['Tipo', tipo, false], ['Pago', metodo, false]]
      .map(([k,v,big]) => `
      <div style="display:flex;justify-content:space-between;margin-bottom:10px">
        <span class="lt" style="color:rgba(255,255,255,0.5);font-size:13px">${k}</span>
        <span class="${big?'pf':'lt'}" style="font-weight:700;font-size:${big?22:14}px;color:${big?'var(--primary)':'#fff'}">${v}</span>
      </div>`).join('')}
    <div style="border-top:1px solid rgba(255,255,255,0.1);padding-top:10px;margin-top:4px;display:flex;justify-content:space-between">
      <span class="lt" style="color:rgba(255,255,255,0.5);font-size:13px">Total</span>
      <span class="pf" style="font-size:20px;color:var(--primary)">$${order.total.toFixed(2)}</span>
    </div>`;
  document.getElementById('order-success-overlay').classList.remove('hidden');
}

function closeOrderSuccess() {
  document.getElementById('order-success-overlay').classList.add('hidden');
}

// ── MENU PAGE ──────────────────────────────────────────────────────────────
async function initMenuPage() {
  // Refresh settings from server
  const s = await api('settings');
  if (s && !s.error) {
    state.settings = { ...state.settings, ...s };
    document.getElementById('menu-logo').textContent = s.logo || '🍕';
    document.getElementById('menu-name').textContent = s.name || 'Pizza Nova';
    document.getElementById('menu-desc').textContent = s.description || '';
  }

  state.products = await api('products');
  renderCategoryChips();
  renderProducts();
}

function renderCategoryChips() {
  const el = document.getElementById('category-chips');
  el.innerHTML = CATEGORIES.map(c => `
    <button class="chip ${state.category === c.id ? 'selected' : ''}" onclick="setCategory('${c.id}')">${c.icon} ${c.label}</button>
  `).join('');
}

function setCategory(cat) {
  state.category = cat;
  renderCategoryChips();
  renderProducts();
}

function renderProducts() {
  const filtered = state.category === 'todos'
    ? state.products
    : state.products.filter(p => p.category === state.category);

  const el = document.getElementById('products-grid');
  let html = '';

  CATEGORIES.filter(c => c.id !== 'todos').forEach(cat => {
    const cp = filtered.filter(p => p.category === cat.id);
    if (!cp.length) return;

    html += `<div style="margin-bottom:32px">`;
    if (state.category === 'todos') {
      html += `<div style="display:flex;align-items:center;gap:8px;margin-bottom:16px">
        <span style="font-size:20px">${cat.icon}</span>
        <h2 class="pf" style="font-size:20px;font-weight:700">${cat.label}</h2>
        <div style="flex:1;height:1px;background:rgba(255,255,255,0.1);margin-left:8px"></div>
      </div>`;
    }

    html += `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">`;
    cp.forEach(p => {
      html += `
        <div class="product-card ${p.available ? '' : 'unavailable'}" onclick="${p.available ? `addToCart(${JSON.stringify(p).replace(/"/g,'&quot;')})` : ''}">
          ${!p.available ? `<div class="product-badge">AGOTADO</div>` : ''}
          <div style="font-size:40px;margin-bottom:10px;text-align:center">${p.image}</div>
          <div class="pf" style="font-size:15px;font-weight:700;margin-bottom:4px;line-height:1.2">${p.name}</div>
          <div class="lt" style="font-size:11px;color:rgba(255,255,255,0.5);margin-bottom:10px;line-height:1.4">${p.description}</div>
          <div style="display:flex;align-items:center;justify-content:space-between">
            <span class="pf" style="font-size:18px;color:var(--primary);font-weight:700">$${p.price}</span>
            ${p.available ? `<div style="background:var(--primary);border-radius:8px;width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-size:18px;color:#fff">+</div>` : ''}
          </div>
        </div>`;
    });
    html += `</div></div>`;
  });

  el.innerHTML = html || `<div style="text-align:center;padding:60px 0;color:rgba(255,255,255,0.3)"><div style="font-size:48px;margin-bottom:12px">🍽️</div><div class="lt">No hay productos en esta categoría</div></div>`;
}

// ── ADMIN LOGIN ────────────────────────────────────────────────────────────
async function adminLogin() {
  const pin = document.getElementById('pin-input').value;
  const errEl = document.getElementById('pin-error');
  const res = await api('auth', 'POST', { pin });
  if (res.ok) {
    errEl.classList.add('hidden');
    document.getElementById('pin-input').value = '';
    showPage('admin');
  } else {
    errEl.textContent = res.error || 'PIN incorrecto';
    errEl.classList.remove('hidden');
  }
}

async function adminLogout() {
  await api('auth', 'DELETE');
  showPage('landing');
}

// ── ADMIN PAGE ─────────────────────────────────────────────────────────────
async function initAdminPage() {
  const [products, orders, qrCodes, settings] = await Promise.all([
    api('products'),
    api('orders'),
    api('qrcodes'),
    api('settings'),
  ]);
  state.products = products;
  state.orders   = orders;
  state.qrCodes  = qrCodes;
  state.settings = { ...state.settings, ...settings };

  document.getElementById('admin-site-name').textContent = settings.name || 'Pizza Nova';

  switchTab('dashboard');
}

function switchTab(tab) {
  state.adminTab = tab;
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(`tab-${tab}`)?.classList.add('active');
  document.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));
  document.getElementById(`tab-content-${tab}`)?.classList.remove('hidden');

  const renderers = {
    dashboard: renderDashboard,
    productos:  renderProductos,
    ordenes:    renderOrdenes,
    qr:         renderQR,
    ajustes:    renderAjustes,
  };
  renderers[tab]?.();
}

// ── DASHBOARD ──────────────────────────────────────────────────────────────
function renderDashboard() {
  const orders = state.orders;
  const totalVentas = orders.reduce((s, o) => s + o.total, 0);
  const promedio = orders.length ? totalVentas / orders.length : 0;
  const productCounts = {};
  orders.forEach(o => o.items?.forEach(i => { productCounts[i.name] = (productCounts[i.name] || 0) + i.qty; }));
  const topEntry = Object.entries(productCounts).sort((a,b) => b[1]-a[1])[0];
  const topName  = topEntry ? topEntry[0] : '—';
  const topQty   = topEntry ? topEntry[1] : 0;
  const topEmoji = topEntry ? (orders.flatMap(o=>o.items||[]).find(i=>i.name===topEntry[0])?.image || '🍕') : '🍕';

  const metrics = [
    { label: 'Ventas Totales',    value: `$${totalVentas.toFixed(2)}`, sub: 'MXN acumulado',    icon: '💰' },
    { label: 'Total Órdenes',     value: orders.length,                sub: 'pedidos recibidos', icon: '🧾' },
    { label: 'Promedio por Orden',value: `$${promedio.toFixed(2)}`,    sub: 'por pedido',        icon: '📈' },
    { label: 'Producto Top',      value: topEntry ? `${topEmoji} ${topName}` : '—', sub: topEntry ? `${topQty} vendidos` : 'sin datos', icon: '🏆' },
  ];

  const recentOrders = orders.slice(0, 5).map(o => `
    <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;background:#fff8f0;border-radius:10px;margin-bottom:8px;border-left:3px solid var(--primary)">
      <div>
        <span class="pf" style="color:var(--primary);font-weight:700">#${o.id}</span>
        <span class="lt" style="color:#666;font-size:13px;margin-left:10px">Mesa ${o.mesa} · ${o.created_at}</span>
      </div>
      <div style="display:flex;align-items:center;gap:12px">
        <span style="background:${o.tipo==='aqui'?'#dbeafe':'#dcfce7'};color:${o.tipo==='aqui'?'#1d4ed8':'#166534'};border-radius:12px;padding:3px 10px;font-size:11px;font-weight:700;font-family:'Lato',sans-serif">
          ${o.tipo==='aqui'?'🪑 Aquí':'🥡 Llevar'}
        </span>
        <span class="pf" style="color:var(--primary);font-weight:700">$${parseFloat(o.total).toFixed(2)}</span>
      </div>
    </div>`).join('');

  document.getElementById('tab-content-dashboard').innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px">
      <h2 class="pf" style="font-size:22px;color:#1a0a00">Dashboard de Ventas</h2>
      <button onclick="exportPDF()" style="background:var(--primary);border:none;color:#fff;border-radius:8px;padding:10px 20px;cursor:pointer;font-family:'Lato',sans-serif;font-weight:700;font-size:13px">📄 Descargar Reporte PDF</button>
    </div>
    <div style="display:flex;gap:16px;flex-wrap:wrap;margin-bottom:28px">
      ${metrics.map(m => `
        <div class="metric-card">
          <div style="font-size:24px;margin-bottom:8px">${m.icon}</div>
          <div class="lt" style="font-size:12px;color:#999;margin-bottom:4px">${m.label}</div>
          <div class="pf" style="font-size:20px;font-weight:700;color:var(--primary);line-height:1.2;margin-bottom:2px">${m.value}</div>
          <div class="lt" style="font-size:11px;color:#bbb">${m.sub}</div>
        </div>`).join('')}
    </div>
    <h3 class="pf" style="font-size:16px;color:#333;margin-bottom:12px">Órdenes recientes</h3>
    ${orders.length === 0
      ? `<div style="text-align:center;padding:40px 0;color:#bbb"><div style="font-size:40px;margin-bottom:8px">📭</div><div class="lt" style="font-size:14px">Aún no hay órdenes. Las verás aquí en tiempo real.</div></div>`
      : recentOrders + (orders.length > 5 ? `<button onclick="switchTab('ordenes')" class="btn-outline" style="margin-top:8px;font-size:13px">Ver todas las órdenes →</button>` : '')}`;
}

// ── PRODUCTOS ──────────────────────────────────────────────────────────────
let editingProduct = null;

function renderProductos() {
  const el = document.getElementById('tab-content-productos');
  let html = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
      <h2 class="pf" style="font-size:22px;color:#1a0a00">Gestión de Productos</h2>
      <button class="btn-primary" onclick="openProductForm(null)">+ Nuevo Producto</button>
    </div>
    <div id="product-form-container"></div>`;

  CATEGORIES.filter(c => c.id !== 'todos').forEach(cat => {
    const cp = state.products.filter(p => p.category === cat.id);
    if (!cp.length) return;
    html += `<div style="margin-bottom:24px">
      <h3 class="pf" style="font-size:16px;color:#333;margin-bottom:10px;padding-bottom:6px;border-bottom:1px solid #eee">${cat.icon} ${cat.label}</h3>`;
    cp.forEach(p => {
      html += `
        <div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #f5f5f5">
          <span style="font-size:26px">${p.image}</span>
          <div style="flex:1">
            <div class="lt" style="font-weight:700;color:#1a0a00;font-size:14px">${p.name}</div>
            <div class="lt" style="color:#888;font-size:12px">${p.description}</div>
            <div class="pf" style="color:var(--primary);font-size:14px;margin-top:2px">$${p.price}</div>
          </div>
          <button class="toggle ${p.available?'on':'off'}" onclick="toggleAvailable(${p.id})" title="${p.available?'Disponible':'Agotado'}"></button>
          <button onclick="openProductForm(${p.id})" style="background:#f0f0f0;border:none;border-radius:8px;padding:6px 12px;cursor:pointer;font-family:'Lato',sans-serif;font-size:12px">✏️</button>
          <button onclick="deleteProduct(${p.id})" style="background:#fee;border:none;border-radius:8px;padding:6px 12px;cursor:pointer;font-family:'Lato',sans-serif;font-size:12px;color:#c00">🗑️</button>
        </div>`;
    });
    html += `</div>`;
  });

  el.innerHTML = html;
  if (editingProduct !== null) renderProductForm();
}

function openProductForm(id) {
  editingProduct = id === null ? { id: null, name: '', description: '', price: '', category: 'pizzas', image: '🍕', available: true } : state.products.find(p => p.id === id);
  renderProductForm();
}

function renderProductForm() {
  const p = editingProduct;
  const container = document.getElementById('product-form-container');
  if (!container) return;
  container.innerHTML = `
    <div style="background:#fff8f0;border:2px solid var(--primary);border-radius:12px;padding:20px;margin-bottom:24px">
      <h3 class="pf" style="color:var(--primary);margin-bottom:16px">${p.id ? 'Editar Producto' : 'Nuevo Producto'}</h3>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
        <div>
          <label class="lt" style="font-size:12px;color:#666;display:block;margin-bottom:4px">Nombre</label>
          <input class="admin-input" id="pf-name" value="${p.name}" placeholder="Nombre del producto"/>
        </div>
        <div>
          <label class="lt" style="font-size:12px;color:#666;display:block;margin-bottom:4px">Precio ($MXN)</label>
          <input class="admin-input" id="pf-price" type="number" value="${p.price}" placeholder="0.00"/>
        </div>
        <div style="grid-column:1/-1">
          <label class="lt" style="font-size:12px;color:#666;display:block;margin-bottom:4px">Descripción</label>
          <input class="admin-input" id="pf-desc" value="${p.description}" placeholder="Describe el producto"/>
        </div>
        <div>
          <label class="lt" style="font-size:12px;color:#666;display:block;margin-bottom:4px">Categoría</label>
          <select class="admin-input" id="pf-cat">
            ${['combos','pizzas','acompañamientos','refrescos','bebidas'].map(c => `<option value="${c}" ${p.category===c?'selected':''}>${c.charAt(0).toUpperCase()+c.slice(1)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="lt" style="font-size:12px;color:#666;display:block;margin-bottom:4px">Emoji / Icono</label>
          <input class="admin-input" id="pf-image" value="${p.image}" placeholder="🍕"/>
        </div>
      </div>
      <div style="display:flex;gap:10px;margin-top:16px">
        <button class="btn-primary" onclick="saveProduct()">Guardar</button>
        <button class="btn-outline" style="color:#666;border-color:#ccc" onclick="cancelProductForm()">Cancelar</button>
      </div>
    </div>`;
}

async function saveProduct() {
  const p = {
    ...editingProduct,
    name:        document.getElementById('pf-name').value.trim(),
    description: document.getElementById('pf-desc').value.trim(),
    price:       parseFloat(document.getElementById('pf-price').value) || 0,
    category:    document.getElementById('pf-cat').value,
    image:       document.getElementById('pf-image').value.trim() || '🍕',
  };

  if (p.id) {
    await api('products', 'PUT', p);
    state.products = state.products.map(x => x.id === p.id ? p : x);
    showToast('Producto actualizado');
  } else {
    const res = await api('products', 'POST', p);
    state.products.push({ ...p, id: res.id });
    showToast('Producto agregado');
  }
  editingProduct = null;
  renderProductos();
}

async function deleteProduct(id) {
  if (!confirm('¿Eliminar este producto?')) return;
  await api('products', 'DELETE', null, `&id=${id}`);
  state.products = state.products.filter(p => p.id !== id);
  showToast('Producto eliminado');
  renderProductos();
}

async function toggleAvailable(id) {
  const p = state.products.find(x => x.id === id);
  if (!p) return;
  p.available = !p.available;
  await api('products', 'PUT', p);
  renderProductos();
}

function cancelProductForm() {
  editingProduct = null;
  renderProductos();
}

// ── ÓRDENES ────────────────────────────────────────────────────────────────
function renderOrdenes() {
  const orders = state.orders;
  let html = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
      <h2 class="pf" style="font-size:22px;color:#1a0a00">Control de Órdenes</h2>
      <button onclick="exportPDF()" style="background:var(--primary);border:none;color:#fff;border-radius:8px;padding:10px 18px;cursor:pointer;font-family:'Lato',sans-serif;font-weight:700;font-size:13px">📄 Exportar PDF</button>
    </div>`;

  if (!orders.length) {
    html += `<div style="text-align:center;padding:60px 0;color:#aaa"><div style="font-size:48px;margin-bottom:12px">🍽️</div><div class="lt" style="font-size:15px">Aún no hay órdenes registradas</div></div>`;
  } else {
    orders.forEach(o => {
      const items = (o.items || []).map(i => `
        <div class="lt" style="display:flex;justify-content:space-between;font-size:13px;color:#333;margin-bottom:4px">
          <span>${i.image} ${i.name} ×${i.qty}</span>
          <span>$${(parseFloat(i.price)*i.qty).toFixed(2)}</span>
        </div>`).join('');
      html += `
        <div style="background:#fff8f0;border:1px solid #f0e0cc;border-radius:12px;padding:20px;margin-bottom:16px;border-left:4px solid var(--primary)">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px">
            <div>
              <div class="pf" style="font-size:20px;color:var(--primary)">Orden #${o.id}</div>
              <div class="lt" style="font-size:12px;color:#888">${o.created_at}</div>
            </div>
            <div style="text-align:right">
              <div style="background:${o.tipo==='aqui'?'#dbeafe':'#dcfce7'};color:${o.tipo==='aqui'?'#1d4ed8':'#166534'};border-radius:20px;padding:4px 12px;font-size:12px;font-family:'Lato',sans-serif;font-weight:700">
                ${o.tipo==='aqui'?'🪑 Comer aquí':'🥡 Para llevar'}
              </div>
              <div class="lt" style="margin-top:4px;font-size:13px;font-weight:700;color:#555">Mesa: ${o.mesa}</div>
            </div>
          </div>
          <div style="border-top:1px solid #eee;padding-top:12px">
            ${items}
            <div style="display:flex;justify-content:space-between;border-top:1px solid #eee;margin-top:8px;padding-top:8px">
              <span class="lt" style="font-weight:700;color:#555">Total</span>
              <span class="pf" style="color:var(--primary);font-weight:700;font-size:18px">$${parseFloat(o.total).toFixed(2)}</span>
            </div>
            <div class="lt" style="font-size:12px;color:#aaa;margin-top:4px">
              Pago: ${o.metodo_pago==='efectivo'?'💵 Efectivo':'💳 Tarjeta'}
            </div>
          </div>
        </div>`;
    });
  }

  document.getElementById('tab-content-ordenes').innerHTML = html;
}

// ── QR CODES ───────────────────────────────────────────────────────────────
function renderQR() {
  let html = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
      <h2 class="pf" style="font-size:22px;color:#1a0a00">Códigos QR</h2>
    </div>
    <div style="background:#fff8f0;border:1px solid #f0e0cc;border-radius:12px;padding:20px;margin-bottom:24px">
      <h3 class="pf" style="font-size:16px;color:#1a0a00;margin-bottom:16px">➕ Nuevo código QR</h3>
      <div style="display:grid;grid-template-columns:1fr 2fr;gap:12px;margin-bottom:12px">
        <div>
          <label class="lt" style="font-size:12px;color:#666;display:block;margin-bottom:4px">Etiqueta</label>
          <input class="admin-input" id="qr-label" placeholder="Ej: Mesa 5"/>
        </div>
        <div>
          <label class="lt" style="font-size:12px;color:#666;display:block;margin-bottom:4px">URL</label>
          <input class="admin-input" id="qr-url" placeholder="https://misitioweb.com/mesa/5"/>
        </div>
      </div>
      <button class="btn-primary" onclick="addQR()">Crear QR</button>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px">`;

  state.qrCodes.forEach(q => {
    const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(q.url)}`;
    html += `
      <div style="background:#fff;border:1px solid #f0e0cc;border-radius:12px;padding:16px;text-align:center">
        <img src="${qrSrc}" alt="QR ${q.label}" style="width:120px;height:120px;border-radius:8px;margin-bottom:12px"/>
        <div class="pf" style="font-weight:700;color:#1a0a00;margin-bottom:4px">${q.label}</div>
        <div class="lt" style="font-size:11px;color:#aaa;word-break:break-all;margin-bottom:12px">${q.url}</div>
        <div class="lt" style="font-size:11px;color:#ccc;margin-bottom:10px">${q.created_at}</div>
        <button onclick="deleteQR(${q.id})" style="background:#fee;border:none;border-radius:8px;padding:6px 14px;cursor:pointer;font-family:'Lato',sans-serif;font-size:12px;color:#c00">🗑️ Eliminar</button>
      </div>`;
  });

  html += `</div>`;
  document.getElementById('tab-content-qr').innerHTML = html;
}

async function addQR() {
  const label = document.getElementById('qr-label').value.trim();
  const url   = document.getElementById('qr-url').value.trim();
  if (!label || !url) { showToast('Completa la etiqueta y la URL', 'error'); return; }
  const res = await api('qrcodes', 'POST', { label, url });
  state.qrCodes.unshift({ id: res.id, label, url, created_at: new Date().toLocaleDateString('es-MX') });
  showToast('Código QR creado');
  renderQR();
}

async function deleteQR(id) {
  if (!confirm('¿Eliminar este código QR?')) return;
  await api('qrcodes', 'DELETE', null, `&id=${id}`);
  state.qrCodes = state.qrCodes.filter(q => q.id !== id);
  showToast('QR eliminado');
  renderQR();
}

// ── AJUSTES ────────────────────────────────────────────────────────────────
function renderAjustes() {
  const s = state.settings;
  document.getElementById('tab-content-ajustes').innerHTML = `
    <!-- Información del restaurante -->
    <div style="background:#fff8f0;border:1px solid #f0e0cc;border-radius:12px;padding:24px;margin-bottom:24px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <h3 class="pf" style="font-size:16px;color:#1a0a00">🏪 Información del Restaurante</h3>
        <button class="btn-primary" style="font-size:13px;padding:8px 16px" onclick="saveSettings()">Guardar cambios</button>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
        <div style="grid-column:1/-1">
          <label class="lt" style="font-size:12px;color:#666;display:block;margin-bottom:4px">Nombre del restaurante</label>
          <input class="admin-input" id="s-name" value="${s.name||''}"/>
        </div>
        <div style="grid-column:1/-1">
          <label class="lt" style="font-size:12px;color:#666;display:block;margin-bottom:4px">Descripción / eslogan</label>
          <input class="admin-input" id="s-desc" value="${s.description||''}"/>
        </div>
        <div>
          <label class="lt" style="font-size:12px;color:#666;display:block;margin-bottom:4px">Emoji / Logo</label>
          <input class="admin-input" id="s-logo" value="${s.logo||'🍕'}" style="font-size:24px"/>
        </div>
        <div>
          <label class="lt" style="font-size:12px;color:#666;display:block;margin-bottom:4px">Color principal</label>
          <input type="color" id="s-primary" value="${s.primaryColor||'#C0392B'}" style="width:100%;height:42px;border-radius:8px;border:1px solid #ddd;cursor:pointer;background:#f8f5f0"/>
        </div>
      </div>
    </div>

    <!-- Cambio de PIN -->
    <div style="background:#eff6ff;border:1px solid #93c5fd;border-radius:12px;padding:24px;margin-bottom:24px">
      <h3 class="pf" style="font-size:16px;color:#1e40af;margin-bottom:16px">🔑 Cambiar PIN de Administrador</h3>
      <div style="display:grid;gap:12px;max-width:360px">
        <div>
          <label class="lt" style="font-size:12px;color:#666;display:block;margin-bottom:4px">PIN actual</label>
          <input class="admin-input" type="password" id="pin-current" placeholder="PIN actual" inputmode="numeric"/>
        </div>
        <div>
          <label class="lt" style="font-size:12px;color:#666;display:block;margin-bottom:4px">Nuevo PIN (mín. 4 dígitos)</label>
          <input class="admin-input" type="password" id="pin-new1" placeholder="Nuevo PIN" inputmode="numeric"/>
        </div>
        <div>
          <label class="lt" style="font-size:12px;color:#666;display:block;margin-bottom:4px">Confirmar nuevo PIN</label>
          <input class="admin-input" type="password" id="pin-new2" placeholder="Confirmar PIN" inputmode="numeric"/>
        </div>
        <div id="pin-change-error" class="lt hidden" style="color:#dc2626;font-size:13px"></div>
        <button class="btn-primary" style="background:#1e40af" onclick="changePin()">Actualizar PIN</button>
      </div>
    </div>

    <!-- Zona peligro -->
    <div style="background:#fff5f5;border:1px solid #fca5a5;border-radius:12px;padding:24px">
      <h3 class="pf" style="font-size:16px;color:#991b1b;margin-bottom:12px">⚠️ Zona de peligro</h3>
      <div class="lt" style="font-size:13px;color:#999;margin-bottom:14px">Estas acciones no se pueden deshacer.</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button onclick="dangerAction('orders')" style="background:#fff5f5;border:1px solid #fca5a5;color:#dc2626;border-radius:8px;padding:8px 16px;cursor:pointer;font-family:'Lato',sans-serif;font-size:13px;font-weight:700">🗑️ Borrar órdenes</button>
        <button onclick="dangerAction('products')" style="background:#fffbeb;border:1px solid #fbbf24;color:#b45309;border-radius:8px;padding:8px 16px;cursor:pointer;font-family:'Lato',sans-serif;font-size:13px;font-weight:700">♻️ Restaurar productos</button>
        <button onclick="dangerAction('all')" style="background:#fef2f2;border:1px solid #f87171;color:#991b1b;border-radius:8px;padding:8px 16px;cursor:pointer;font-family:'Lato',sans-serif;font-size:13px;font-weight:700">⚠️ Resetear todo</button>
      </div>
    </div>`;
}

async function saveSettings() {
  const data = {
    name:         document.getElementById('s-name').value.trim(),
    description:  document.getElementById('s-desc').value.trim(),
    logo:         document.getElementById('s-logo').value.trim(),
    primaryColor: document.getElementById('s-primary').value,
  };
  await api('settings', 'PUT', data);
  state.settings = { ...state.settings, ...data };
  document.getElementById('admin-site-name').textContent = data.name;
  // Update CSS variable live
  document.documentElement.style.setProperty('--primary', data.primaryColor);
  showToast('Ajustes guardados');
}

async function changePin() {
  const current = document.getElementById('pin-current').value;
  const new1    = document.getElementById('pin-new1').value;
  const new2    = document.getElementById('pin-new2').value;
  const errEl   = document.getElementById('pin-change-error');
  const res = await api('change-pin', 'POST', { current, new1, new2 });
  if (res.ok) {
    errEl.classList.add('hidden');
    ['pin-current','pin-new1','pin-new2'].forEach(id => document.getElementById(id).value = '');
    showToast('PIN actualizado correctamente');
  } else {
    errEl.textContent = res.error;
    errEl.classList.remove('hidden');
  }
}

async function dangerAction(what) {
  const msgs = {
    orders:   '¿Borrar historial de órdenes?',
    products: '¿Restaurar catálogo original?',
    all:      '¿Resetear TODO al estado inicial?',
  };
  if (!confirm(msgs[what])) return;
  await api('reset', 'POST', { what });
  const [products, orders] = await Promise.all([api('products'), api('orders')]);
  state.products = products;
  state.orders   = orders;
  showToast(what === 'all' ? 'Sistema reseteado' : what === 'products' ? 'Productos restaurados' : 'Historial borrado');
  renderAjustes();
}

// ── PDF EXPORT ─────────────────────────────────────────────────────────────
function exportPDF() {
  const orders = state.orders;
  const name   = state.settings.name || 'Pizza Nova';

  const script = document.createElement('script');
  script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
  script.onload = () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const primary = [192, 57, 43];

    doc.setFillColor(...primary); doc.rect(0, 0, 210, 30, 'F');
    doc.setTextColor(255,255,255); doc.setFontSize(18); doc.setFont('helvetica','bold');
    doc.text('REPORTE DE VENTAS', 15, 14);
    doc.setFontSize(10); doc.setFont('helvetica','normal');
    doc.text(name + ' — ' + new Date().toLocaleDateString('es-MX'), 15, 22);

    let y = 42;
    const totalVentas = orders.reduce((s,o) => s + parseFloat(o.total), 0);
    doc.setTextColor(80,80,80); doc.setFontSize(11);
    doc.text(`Total de órdenes: ${orders.length}`, 15, y); y += 7;
    doc.text(`Ventas totales: $${totalVentas.toFixed(2)} MXN`, 15, y); y += 14;

    orders.forEach(o => {
      if (y > 270) { doc.addPage(); y = 20; }
      const items = o.items || [];
      doc.setFillColor(248, 245, 240);
      doc.roundedRect(12, y-5, 186, 8 + items.length * 6 + 10, 2, 2, 'F');
      doc.setTextColor(...primary); doc.setFont('helvetica','bold'); doc.setFontSize(11);
      doc.text(`Orden #${o.id}`, 16, y);
      doc.setTextColor(100,100,100); doc.setFont('helvetica','normal'); doc.setFontSize(9);
      doc.text(`Mesa: ${o.mesa}  |  ${o.tipo === 'aqui' ? 'Comer aquí' : 'Para llevar'}  |  ${o.created_at}`, 16, y+6);
      y += 14;
      items.forEach(item => {
        doc.text(`  ${item.name} ×${item.qty}   $${(parseFloat(item.price) * item.qty).toFixed(2)}`, 16, y); y += 6;
      });
      doc.setFont('helvetica','bold'); doc.setTextColor(50,50,50);
      doc.text(`  Total: $${parseFloat(o.total).toFixed(2)}`, 16, y); y += 12;
    });

    if (y < 275) {
      doc.setDrawColor(...primary); doc.setLineWidth(0.5); doc.line(12, y, 198, y); y += 8;
      doc.setFont('helvetica','bold'); doc.setTextColor(...primary); doc.setFontSize(12);
      doc.text(`TOTAL GENERAL: $${totalVentas.toFixed(2)} MXN`, 15, y);
    }

    doc.save(`reporte-ventas-${new Date().toISOString().slice(0,10)}.pdf`);
    showToast('PDF generado correctamente');
  };
  document.head.appendChild(script);
}

// ── INIT ───────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initSplash();
});
