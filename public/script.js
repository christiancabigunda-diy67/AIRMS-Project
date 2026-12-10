/* AIRMS Frontend connected to Laravel + MySQL REST API (/api) */
const $ = s => document.querySelector(s);
const PRICE = 35;
const SIZES = ['Round gallon', 'Slim gallon'];

const state = {
  token: sessionStorage.getItem('airms-token') || '',
  user: null,
  view: 'home',
  activeTab: 'orders',
  trackingId: '',
  lastOrder: null,
  orders: [],
  riders: [],
  transactions: [],
  inventory: [],
  lowAlerts: [],
  sales: null,
  forecasts: [],
  staff: [],
  todayTransactions: [],
  txnScope: 'today',
  txnDate: localDateKey(new Date()),
  txnSearch: '',
  reportMode: 'week',
  reportDate: localDateKey(new Date()),
};

async function api(path, options = {}) {
  const headers = { Accept: 'application/json', ...(options.headers || {}) };
  if (!(options.body instanceof FormData) && options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }
  const res = await fetch(`/api${path}`, { ...options, headers });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) {
    const msg = (data && data.message) || (data && data.errors && Object.values(data.errors).flat()[0]) || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data;
}

function esc(x = '') { return String(x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function money(n) { return '₱' + Number(n || 0).toLocaleString('en-PH'); }
function localDateKey(v) { const d = new Date(v); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function clockText(d = new Date()) { return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }); }
function dateText(d) { return new Date(d).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }); }
function time12(d) { return new Date(d).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }); }
function roleName(r) { return r === 'rider' ? 'Delivery Rider' : r === 'owner' ? 'Owner' : 'Employee'; }
function statusLabel(s) { return ({ pending: 'Pending', preparing: 'Preparing', ready_for_pickup: 'Ready for Pickup', out_for_delivery: 'Out for Delivery', completed: 'Completed', cancelled: 'Cancelled' })[s] || s; }
function statusClass(s) { return `status-${s}`; }
const maskPhone = p => String(p || '').replace(/(\d{4})\d{3}(\d{4})/, '$1 ••• $2');

function toast(s) {
  const t = $('#toast');
  t.textContent = s;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 3000);
}

function show(v) {
  state.view = v;
  render();
}

function nav() {
  $('#topnav').innerHTML = state.user
    ? `<span class="signed">${esc(state.user.full_name)} · ${roleName(state.user.role)}</span><button class="navbtn iconbtn" aria-label="Sign out" title="Sign out" onclick="logout()"><img class="navicon" src="Design/icons/logout.png" alt=""></button>`
    : `<button class="navbtn iconbtn" aria-label="Order water" title="Order water" onclick="show('home')"><img class="navicon" src="Design/icons/cart.png" alt=""></button><button class="navbtn iconbtn" aria-label="Track order" title="Track order" onclick="show('track')"><img class="navicon" src="Design/icons/search.png" alt=""></button><button class="navbtn iconbtn" aria-label="Staff sign in" title="Staff sign in" onclick="show('login')"><img class="navicon" src="Design/icons/user.png" alt=""></button>`;
}

function render() {
  nav();
  if (!window.airmsClock) {
    window.airmsClock = setInterval(() => {
      const c = $('#live-clock');
      if (c) c.textContent = clockText();
    }, 1000);
  }
  const a = $('#app');
  if (state.user) {
    a.innerHTML = dashboard();
    afterRender();
    return;
  }
  if (state.view === 'home') a.innerHTML = customer();
  else if (state.view === 'track') a.innerHTML = tracking();
  else if (state.view === 'confirm') a.innerHTML = confirmation();
  else a.innerHTML = login();
  afterRender();
}

function afterRender() {
  if (state.user && ['overview', 'reports'].includes(state.activeTab)) {
    countUp();
  }
}

function countUp() {
  const els = document.querySelectorAll('#app [data-count]');
  if (!els.length) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = (el, val) => el.dataset.money === '1'
    ? money(Math.round(val))
    : Math.round(val).toLocaleString('en-PH');
  els.forEach(el => {
    const target = Number(el.dataset.count) || 0;
    if (reduced || target === 0) {
      el.textContent = fmt(el, target);
      return;
    }
    const start = performance.now();
    const dur = 420;
    const step = now => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(el, target * eased);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = fmt(el, target);
    };
    requestAnimationFrame(step);
  });
}

/* ---- Customer Flow ---- */
function customer() {
  return `<section class="hero"><div class="hero-copy"><span class="eyebrow">AQUASERV · STA. MESA, MANILA</span><h1>Fresh purified water,<br><em>ready for your home.</em></h1><p>Order for pickup or delivery. No customer account needed.</p><span class="hero-badge">Purified water only <i>•</i> No separate delivery fee</span></div><div class="hero-art"><img src="Design/Logo.png" alt="AquaServ water drop logo"><div><span>Simple, reliable refills</span><b>₱35 <small>/ gallon</small></b></div></div></section>
<section class="customer-layout"><form class="panel order-form" onsubmit="placeOrder(event)"><div class="section-intro"><div><span class="eyebrow">START YOUR ORDER</span><h2>Choose your container</h2></div><span class="price-note">₱35 each</span></div><div class="product-grid"><label class="product-choice"><input class="size-radio" type="radio" name="containerSize" value="Round gallon" checked><span class="product-visual"><svg viewBox="0 0 64 76" aria-hidden="true"><path d="M23 5h18v9l7 7v8c7 6 10 13 10 23v14c0 4-3 7-7 7H13c-4 0-7-3-7-7V52c0-10 3-17 10-23v-8l7-7z"/><path d="M23 14h18M16 29h32M13 59h38"/></svg></span><span class="product-label"><b>Round Gallon</b><small>Purified water · ₱35</small></span><span class="radio-dot"></span></label><label class="product-choice"><input class="size-radio" type="radio" name="containerSize" value="Slim gallon"><span class="product-visual"><svg viewBox="0 0 64 76" aria-hidden="true"><path d="M25 5h14v9l7 7v8c5 6 8 14 8 23v14c0 4-3 7-7 7H17c-4 0-7-3-7-7V52c0-10 3-17 9-23v-8l6-7z"/><path d="M25 14h14M19 29h27M17 59h37M48 40h9v8"/></svg></span><span class="product-label"><b>Slim Gallon</b><small>Purified water · ₱35</small></span><span class="radio-dot"></span></label></div><div class="formgrid order-prefs"><div class="quantity-field"><span class="field-label">Quantity</span><div class="quantity-stepper"><button type="button" aria-label="Decrease quantity" onclick="adjustQty(-1)">−</button><input id="qty" type="number" min="1" max="50" value="1" required oninput="updateTotal()"><button type="button" aria-label="Increase quantity" onclick="adjustQty(1)">+</button></div></div><div class="fulfillment-control"><span class="field-label">Fulfillment</span><div class="segmented"><label><input type="radio" name="fulfillment" value="pickup" checked onchange="toggleAddress()"><span>Pickup</span></label><label><input type="radio" name="fulfillment" value="delivery" onchange="toggleAddress()"><span>Delivery</span></label></div></div></div><div id="addresswrap" hidden><label>Delivery address<input id="address" autocomplete="street-address" maxlength="180" placeholder="House number, street, barangay"></label></div><div class="formgrid"><label>Full name<input id="customerName" maxlength="80" autocomplete="name" required></label><label>Contact number <small>We’ll use this for order updates</small><input id="phone" inputmode="tel" autocomplete="tel" placeholder="09XX XXX XXXX" required></label></div><fieldset class="payment-options"><legend>Payment method</legend><label class="payment-card"><input type="radio" name="payment" value="cash" checked><span><b>Cash</b><small>Pay on pickup or delivery</small></span></label><label class="payment-card"><input type="radio" name="payment" value="gcash"><span><b>GCash</b><small>Cashless payment confirmation</small></span></label></fieldset><div class="total-line"><span>Order total <small id="delivery-fee">· No delivery fee</small></span><b id="total">₱35</b></div><button id="place-btn" class="primary gradient-button">Place order <span>→</span></button><p id="order-error" class="error" role="alert"></p><div class="order-help"><b>Already placed an order?</b><p class="hint">Use your tracking number to check its latest status.</p><button type="button" class="quiet" onclick="show('track')">Track an order →</button></div></form><aside class="panel customer-aside"><span class="eyebrow">AQUASERV PRICE LIST</span><h2>Purified water, made easy.</h2><div class="price-row"><span>Round gallon</span><b>₱35</b></div><div class="price-row"><span>Slim gallon</span><b>₱35</b></div><div class="aside-note"><span class="checkmark">✓</span><p><b>No separate delivery fee</b><small>Pay only for the water you order.</small></p></div><div class="aside-note"><span class="checkmark">✓</span><p><b>Track without an account</b><small>Your tracking ID keeps you up to date.</small></p></div></aside></section>`;
}

function adjustQty(delta) {
  const input = $('#qty');
  if (!input) return;
  input.value = Math.max(1, Math.min(50, (Number(input.value) || 1) + delta));
  updateTotal();
}

function updateTotal() {
  const q = Math.max(0, Math.min(50, Number($('#qty')?.value) || 0));
  const t = $('#total');
  if (t) {
    t.textContent = money(q * PRICE);
    t.classList.remove('bump');
    void t.offsetWidth;
    t.classList.add('bump');
  }
}

function toggleAddress() {
  const delivery = document.querySelector('input[name="fulfillment"]:checked')?.value === 'delivery';
  const w = $('#addresswrap');
  if (w) w.hidden = !delivery;
}

async function placeOrder(e) {
  e.preventDefault();
  const err = $('#order-error');
  const btn = $('#place-btn');
  err.textContent = '';

  const customer_name = $('#customerName').value.trim();
  const customer_contact_number = $('#phone').value.replace(/[\s()-]/g, '');
  const quantity = Number($('#qty').value);
  const fulfillment_type = document.querySelector('input[name="fulfillment"]:checked')?.value || 'pickup';
  const customer_address = $('#address').value.trim();
  const container_size = document.querySelector('input[name="containerSize"]:checked')?.value || SIZES[0];
  const payment_method = document.querySelector('input[name="payment"]:checked')?.value || 'cash';

  if (!customer_name) { err.textContent = 'Enter your name.'; return; }
  if (!/^09\d{9}$/.test(customer_contact_number)) { err.textContent = 'Enter a valid Philippine mobile number, such as 09171234567.'; return; }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) { err.textContent = 'Quantity must be between 1 and 50.'; return; }
  if (fulfillment_type === 'delivery' && !customer_address) { err.textContent = 'Enter the delivery address.'; return; }

  btn.disabled = true;
  try {
    const order = await api('/public/orders', {
      method: 'POST',
      body: JSON.stringify({
        customer_name,
        customer_contact_number,
        customer_address: fulfillment_type === 'delivery' ? customer_address : null,
        container_size,
        quantity,
        fulfillment_type,
        payment_method,
      }),
    });
    state.lastOrder = order;
    state.trackingId = order.tracking_id;
    state.view = 'confirm';
    render();
  } catch (ex) {
    err.textContent = ex.message;
  } finally {
    btn.disabled = false;
  }
}

function confirmation() {
  const o = state.lastOrder;
  return `<section class="narrow panel center"><span class="success-icon">✓</span><span class="eyebrow">ORDER RECEIVED</span><h1>Thanks, ${esc(o?.customer_name || '')}</h1><p>Your tracking number</p><div class="tracking-copy"><div class="tracking-code">${esc(state.trackingId)}</div><button class="copy-button" type="button" aria-label="Copy tracking number" onclick="copyTracking()">▢</button></div><p class="track-instruction">Save your tracking number, then track your refill status anytime.</p>${smsPanel(o?.sms_logs)}<button class="primary gradient-button" onclick="show('track');findOrder('${esc(state.trackingId)}')">Go to Track Order <span>→</span></button><button class="quiet" onclick="show('home')">Place another order</button></section>`;
}

function copyTracking() {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(state.trackingId).then(() => toast('Tracking number copied.'));
  } else {
    toast(`Tracking number: ${state.trackingId}`);
  }
}

function tracking() {
  return `<section class="narrow"><span class="eyebrow">ORDER LOOKUP</span><h1>Track your order</h1><p class="subtitle">Enter the tracking number you received after ordering.</p><div class="panel"><form onsubmit="event.preventDefault();findOrder()"><label>Tracking number<input id="trackid" value="${esc(state.trackingId)}" placeholder="AQ-XXXXXX" required></label><button class="primary">Find order</button></form><div id="trackresult"></div><div class="recover-box"><form onsubmit="recoverTracking(event)"><label>Lost your tracking ID? Enter your contact number<input id="recover-phone" inputmode="tel" placeholder="09XX XXX XXXX" required></label><button type="submit" class="quiet">Resend tracking ID via SMS</button></form></div></div></section>`;
}

async function findOrder(overrideId) {
  const input = $('#trackid');
  const id = (overrideId || input?.value || '').trim().toUpperCase();
  if (input) input.value = id;
  state.trackingId = id;
  const r = $('#trackresult');
  if (!r || !id) return;
  r.innerHTML = '<p class="hint">Looking up order…</p>';

  try {
    const o = await api(`/public/orders/${encodeURIComponent(id)}`);
    const path = o.fulfillment_type === 'delivery'
      ? ['pending', 'preparing', 'out_for_delivery', 'completed']
      : ['pending', 'preparing', 'ready_for_pickup', 'completed'];

    r.innerHTML = `<div class="track-card"><div class="track-top"><h2 class="tracking-code">${esc(o.tracking_id)}</h2><span class="status ${statusClass(o.status)}">${statusLabel(o.status)}</span></div><div class="track-details"><p><small>Customer</small><b>${esc(o.customer_name)}</b></p><p><small>Contact number</small><a href="tel:${esc(o.customer_contact_number)}">${esc(o.customer_contact_number)}</a></p>${o.fulfillment_type === 'delivery' ? `<p><small>Delivery address</small><b>${esc(o.customer_address)}</b></p>` : ''}<p><small>Order</small><b>${o.quantity} × ${esc(o.container_size)}</b></p><p><small>Fulfillment</small><b>${o.fulfillment_type === 'delivery' ? 'Delivery' : 'Pickup'}</b></p><p><small>Payment</small><b>${o.payment_method === 'gcash' ? 'GCash' : 'Cash'}</b></p><p><small>Total</small><b>${money(o.total_price)}</b></p></div><div class="steps">${path.map((s, i) => `<div class="step ${path.indexOf(o.status) >= i ? 'active' : ''}"><i>${path.indexOf(o.status) >= i ? '✓' : i + 1}</i><span>${statusLabel(s)}</span></div>`).join('')}</div><p>Current status: <b>${statusLabel(o.status)}</b></p>${smsPanel(o.sms_logs)}</div>`;
  } catch (ex) {
    r.innerHTML = `<p class="error">${esc(ex.message)}</p>`;
  }
}

async function recoverTracking(e) {
  e.preventDefault();
  const phone = $('#recover-phone').value.replace(/[\s()-]/g, '');
  if (!/^09\d{9}$/.test(phone)) return toast('Enter a valid 11-digit mobile number.');
  try {
    const res = await api('/public/orders/recover', {
      method: 'POST',
      body: JSON.stringify({ customer_contact_number: phone }),
    });
    toast(res.message || 'Tracking ID resent via SMS.');
  } catch (ex) {
    toast(ex.message);
  }
}

/* ---- Staff Auth & Dashboard ---- */
function login() {
  return `<section class="narrow login-shell"><div class="login-brand"><img src="Design/Logo.png" alt="AquaServ water drop logo"><div><small>STAFF PORTAL · AQUASERV</small><b>Welcome back</b><p>Sign in to manage station operations.</p></div></div><div class="panel"><span class="eyebrow">EMPLOYEE · RIDER · OWNER</span><h1>Sign in</h1><form onsubmit="signIn(event)"><label>Username<input id="username" autocomplete="username" required></label><label>Password<input id="password" type="password" autocomplete="current-password" required></label><p id="login-error" class="error" role="alert"></p><button class="primary">Sign in</button></form><details class="demo"><summary>Seeded account details</summary><p>Owner: owner / owner123<br>Employee: employee / staff123<br>Delivery rider: rider / rider123</p></details></div></section>`;
}

async function signIn(e) {
  e.preventDefault();
  const err = $('#login-error');
  err.textContent = '';
  try {
    const res = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        username: $('#username').value.trim(),
        password: $('#password').value,
      }),
    });
    state.token = res.token;
    state.user = res.user;
    sessionStorage.setItem('airms-token', res.token);
    state.activeTab = tabs[res.user.role][0][0];
    await loadDashboardData();
    render();
    if (state.user.role !== 'rider' && state.lowAlerts.length) {
      toast(`Low stock alert: ${state.lowAlerts.map(a => a.item_type).join(' and ')} need refilling.`);
    }
  } catch (ex) {
    err.textContent = ex.message;
  }
}

async function logout() {
  try { await api('/auth/logout', { method: 'POST' }); } catch {}
  state.token = '';
  state.user = null;
  sessionStorage.removeItem('airms-token');
  state.view = 'home';
  render();
}

const tabs = {
  employee: [['orders', 'Orders'], ['transactions', 'Transactions'], ['inventory', 'Inventory']],
  rider: [['deliveries', 'My deliveries']],
  owner: [['overview', 'Overview'], ['orders', 'Orders'], ['transactions', 'Transactions'], ['inventory', 'Inventory'], ['reports', 'Sales reports'], ['accounts', 'Staff accounts']],
};

async function loadDashboardData() {
  if (!state.user) return;
  const jobs = [api('/orders').then(d => { state.orders = d; })];
  if (state.user.role !== 'rider') {
    jobs.push(api('/riders').then(d => { state.riders = d; }));
    jobs.push(api('/inventory').then(d => { state.inventory = d.items; state.lowAlerts = d.low_stock_alerts || []; }));
    jobs.push(api(`/transactions?scope=${state.txnScope}&date=${state.txnDate}&search=${encodeURIComponent(state.txnSearch)}`).then(d => {
      state.transactions = d;
      if (state.txnScope === 'today' && !state.txnSearch) state.todayTransactions = d;
    }));
  }
  if (state.user.role === 'owner') {
    jobs.push(api(`/reports/sales?mode=${state.reportMode}&date=${state.reportDate}`).then(d => { state.sales = d; }));
    jobs.push(api('/reports/forecast').then(d => { state.forecasts = d; }));
    jobs.push(api('/staff').then(d => { state.staff = d; }));
    if (state.txnScope !== 'today' || state.txnSearch) {
      jobs.push(api('/transactions?scope=today').then(d => { state.todayTransactions = d; }));
    }
  }
  await Promise.all(jobs);
}

async function switchTab(tab) {
  state.activeTab = tab;
  try { await loadDashboardData(); } catch (ex) { toast(ex.message); }
  render();
}

function dashboard() {
  const items = tabs[state.user.role];
  if (!items.some(x => x[0] === state.activeTab)) state.activeTab = items[0][0];
  return `<section class="dashboard ${state.user.role === 'rider' ? 'rider-mode' : ''}"><aside class="dashnav"><span class="eyebrow">${roleName(state.user.role).toUpperCase()}</span>${items.map(([id, label]) => `<button class="tab ${state.activeTab === id ? 'selected' : ''}" onclick="switchTab('${id}')">${label}${id === 'orders' ? `<span>${state.orders.length}</span>` : ''}${id === 'inventory' && state.user.role !== 'rider' && state.lowAlerts.length ? `<span class="badge-alert">${state.lowAlerts.length}</span>` : ''}</button>`).join('')}</aside><div class="dashcontent">${stockBanner()}${tabContent()}</div></section>`;
}

function tabContent() {
  return ({
    overview: ownerOverviewView,
    orders: ordersView,
    deliveries: deliveriesView,
    transactions: transactionsView,
    inventory: inventoryView,
    reports: reportsView,
    accounts: accountsView,
  })[state.activeTab]?.() || '';
}

function ordersView() {
  return `<div class="heading"><div><span class="eyebrow">ORDER MANAGEMENT</span><h1>Order queue</h1><p class="today-line"><span>Today · ${dateText(new Date())}</span><i>Daily queue resets at midnight. Previous orders remain in Transactions.</i></p></div><div class="clock-pill"><span>LOCAL TIME</span><b id="live-clock">${clockText()}</b></div></div>${state.orders.length ? `<div class="order-list">${state.orders.map(orderCard).join('')}</div>` : '<div class="panel empty">No active orders today. Previous days are available in Transactions.</div>'}`;
}

function deliveriesView() {
  return `<div class="heading rider-heading"><div><span class="eyebrow">YOUR ROUTE</span><h1>My Deliveries</h1><p class="hint">${esc(state.user.full_name)} · ${state.orders.length} active task${state.orders.length === 1 ? '' : 's'}</p></div><span class="pill">${state.orders.length} assigned</span></div>${state.orders.length ? `<div class="order-list">${state.orders.map(orderCard).join('')}</div>` : '<div class="panel empty">No deliveries assigned to you.</div>'}`;
}

function orderCard(o) {
  const canManage = state.user.role === 'owner' || state.user.role === 'employee';
  const riderMode = state.user.role === 'rider';
  return `<article class="panel order ${riderMode ? 'rider-order' : ''}"><div class="order-top"><div class="order-identity"><span class="tracking-chip">${esc(o.tracking_id)}</span><small>${dateText(o.created_at)} · ${time12(o.created_at)}</small></div><span class="status ${statusClass(o.status)}">${statusLabel(o.status)}</span></div><div class="order-person"><b>${esc(o.customer_name)}</b><a href="tel:${esc(o.customer_contact_number)}">${esc(o.customer_contact_number)}</a>${o.fulfillment_type === 'delivery' ? `<p class="delivery-address"><small>DELIVERY ADDRESS</small><b>${esc(o.customer_address)}</b></p>` : ''}</div><div class="order-info"><span class="order-item">${o.quantity} × ${esc(o.container_size)}</span><span class="fulfillment-pill ${o.fulfillment_type}">${o.fulfillment_type === 'delivery' ? 'Delivery' : 'Pickup'}</span><span class="payment-pill">${o.payment_method === 'gcash' ? 'GCash' : 'Cash'}</span><b class="order-total">${money(o.total_price)}</b></div>${o.fulfillment_type === 'delivery' && canManage ? `<label>Assign rider<select onchange="assignRider(${o.order_id}, this.value)"><option value="">Unassigned</option>${state.riders.map(r => `<option value="${r.user_id}" ${o.assigned_rider_id === r.user_id ? 'selected' : ''}>${esc(r.full_name)}</option>`).join('')}</select></label>` : ''}${smsLine(o)}<div class="actions">${canManage ? orderActions(o) : riderActions(o)}</div></article>`;
}

function orderActions(o) {
  const cancelBtn = ['pending', 'preparing'].includes(o.status) ? ` <button class="danger" onclick="changeStatus(${o.order_id},'cancelled')">Cancel</button>` : '';
  if (o.status === 'pending') return `<button class="primary small" onclick="changeStatus(${o.order_id},'preparing')">Accept · Preparing</button>${cancelBtn}`;
  if (o.status === 'preparing') return `<button class="primary small" onclick="changeStatus(${o.order_id},'${o.fulfillment_type === 'delivery' ? 'out_for_delivery' : 'ready_for_pickup'}')">${o.fulfillment_type === 'delivery' ? 'Send out for delivery' : 'Ready for pickup'}</button>${cancelBtn}`;
  if (o.status === 'ready_for_pickup') return `<button class="primary small" onclick="changeStatus(${o.order_id},'completed')">Complete pickup</button>`;
  if (o.status === 'out_for_delivery') return state.user.role === 'owner' ? `<button class="primary small" onclick="changeStatus(${o.order_id},'completed')">Admin override · Complete</button>` : '<span class="hint">Assigned rider completes this delivery.</span>';
  return '';
}

function riderActions(o) {
  return o.status === 'out_for_delivery' && o.assigned_rider_id === state.user.user_id
    ? `<button class="primary complete-delivery" onclick="openProof(${o.order_id})">Complete delivery</button>`
    : '<span class="hint">Awaiting dispatch.</span>';
}

async function assignRider(orderId, riderId) {
  try {
    await api(`/orders/${orderId}/assign-rider`, {
      method: 'PATCH',
      body: JSON.stringify({ assigned_rider_id: riderId ? Number(riderId) : null }),
    });
    toast('Rider assignment saved.');
    await loadDashboardData();
    render();
  } catch (ex) {
    toast(ex.message);
  }
}

async function changeStatus(orderId, status, proofFile = null) {
  try {
    let body;
    if (proofFile) {
      body = new FormData();
      body.append('_method', 'PATCH');
      body.append('status', status);
      body.append('proof_photo', proofFile);
      await api(`/orders/${orderId}/status`, { method: 'POST', body });
    } else {
      await api(`/orders/${orderId}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
    }
    toast(`${statusLabel(status)} saved.`);
    await loadDashboardData();
    render();
  } catch (ex) {
    toast(ex.message);
  }
}

/* ---- Transactions ---- */
function transactionsView() {
  return `<div class="heading"><div><span class="eyebrow">PAYMENT RECORDS</span><h1>Transactions</h1></div></div><div class="panel transaction-tools"><div class="quick-filters"><button class="filter-chip ${state.txnScope === 'today' ? 'active' : ''}" onclick="setTxnFilter('today')">Orders Today</button><button class="filter-chip ${state.txnScope === 'archive' ? 'active' : ''}" onclick="setTxnFilter('archive')">All Archived Orders</button></div><div class="transaction-search"><label>Specific date<input type="date" value="${state.txnDate}" onchange="state.txnDate=this.value;setTxnFilter('date')"></label><form onsubmit="event.preventDefault();state.txnSearch=$('#txn-search').value;loadDashboardData().then(render)"><label>Tracking number or customer<input id="txn-search" value="${esc(state.txnSearch)}" placeholder="Search orders"></label><button class="primary small">Search</button></form></div></div><div class="panel tablewrap"><table><thead><tr><th>Date</th><th>Time</th><th>Tracking number</th><th>Customer</th><th>Fulfillment</th><th>Order items</th><th>Payment</th><th>Total</th><th>Status</th><th>Processed by</th><th>Delivery proof</th></tr></thead><tbody>${state.transactions.map(o => `<tr><td>${dateText(o.created_at)}</td><td>${time12(o.created_at)}</td><td><span class="tracking-chip">${esc(o.tracking_id)}</span></td><td>${esc(o.customer_name)}</td><td>${o.fulfillment_type === 'delivery' ? 'Delivery' : 'Pickup'}</td><td>${o.quantity} × ${esc(o.container_size)}</td><td>${o.payment_method === 'gcash' ? 'GCash' : 'Cash'}</td><td>${money(o.total_price)}</td><td><span class="status ${statusClass(o.status)}">${statusLabel(o.status)}</span></td><td>${esc(o.transaction?.processor?.full_name || '—')}</td><td>${o.delivery_proof_image_url ? `<button class="quiet view-proof" onclick="viewProof('${esc(o.tracking_id)}','${esc(o.delivery_proof_image_url)}','${esc(o.customer_name)}','${esc(o.rider?.full_name || 'Delivery rider')}')">View photo</button>` : '—'}</td></tr>`).join('') || '<tr><td colspan="11">No matching orders for this filter.</td></tr>'}</tbody></table></div>`;
}

async function setTxnFilter(scope) {
  state.txnScope = scope;
  await loadDashboardData();
  render();
}

/* ---- Inventory ---- */
function lowItems() {
  return state.lowAlerts.length
    ? state.lowAlerts
    : state.inventory.filter(i => i.stock_state === 'filled' && i.quantity_on_hand <= i.low_stock_threshold);
}

function stockMeter(filled) {
  const low = filled.quantity_on_hand <= filled.low_stock_threshold;
  const max = Math.max(filled.low_stock_threshold * 3, filled.quantity_on_hand, 1);
  return `<div class="meter ${low ? 'low' : ''}"><i style="width:${Math.min(100, Math.round(filled.quantity_on_hand / max * 100))}%"></i><u style="left:${Math.min(100, Math.round(filled.low_stock_threshold / max * 100))}%"></u></div>`;
}

function inventoryView() {
  return `<div class="heading"><div><span class="eyebrow">STOCK CONTROL</span><h1>Inventory</h1></div></div><div class="inventory-grid">${SIZES.map(size => {
    const filled = state.inventory.find(i => i.item_type === size && i.stock_state === 'filled');
    const empty = state.inventory.find(i => i.item_type === size && i.stock_state === 'empty');
    if (!filled || !empty) return '';
    const low = filled.quantity_on_hand <= filled.low_stock_threshold;
    return `<article class="panel stock"><h2>${size}</h2><span class="${low ? 'low' : 'pill'}">${filled.quantity_on_hand === 0 ? 'Out of stock' : low ? 'Low stock' : 'In stock'} · threshold ${filled.low_stock_threshold}</span>${stockMeter(filled)}<div class="stock-count"><div><small>Filled containers</small><b>${filled.quantity_on_hand}</b></div><div><small>Empty containers</small><b>${empty.quantity_on_hand}</b></div></div><div class="actions"><button class="quiet" onclick="adjustStock(${filled.item_id},-1)">− filled</button><button class="quiet" onclick="adjustStock(${filled.item_id},1)">+ filled</button><button class="quiet" onclick="adjustStock(${empty.item_id},-1)">− empty</button><button class="quiet" onclick="adjustStock(${empty.item_id},1)">+ empty</button></div>${state.user.role === 'owner' ? `<label class="threshold">Low-stock threshold<span><input type="number" min="0" max="999" value="${filled.low_stock_threshold}" onchange="setThreshold(${filled.item_id},this.value)"><small>filled containers</small></span></label>` : `<p class="hint">Low-stock threshold: ${filled.low_stock_threshold} (set by Owner)</p>`}</article>`;
  }).join('')}</div>`;
}

async function adjustStock(itemId, delta) {
  try {
    await api(`/inventory/${itemId}/adjust`, { method: 'PATCH', body: JSON.stringify({ delta }) });
    await loadDashboardData();
    render();
  } catch (ex) { toast(ex.message); }
}

async function setThreshold(itemId, val) {
  const n = Number(val);
  if (!Number.isInteger(n) || n < 0 || n > 999) return toast('Enter a whole number from 0 to 999.');
  try {
    await api(`/inventory/${itemId}/threshold`, { method: 'PATCH', body: JSON.stringify({ low_stock_threshold: n }) });
    toast('Threshold updated.');
    await loadDashboardData();
    render();
  } catch (ex) { toast(ex.message); }
}

function stockBanner() {
  const low = lowItems();
  if (state.user.role === 'rider' || !low.length) return '';
  const out = low.some(a => a.quantity_on_hand === 0);
  return `<div class="stock-alert ${out ? 'critical' : ''}" role="alert"><div><b>${out ? 'Out of stock' : 'Low stock alert'}</b><span>${low.map(a => `${esc(a.item_type)}: ${a.quantity_on_hand} filled left (threshold ${a.low_stock_threshold})`).join(' · ')}</span></div>${state.activeTab === 'inventory' ? '' : `<button class="primary small" onclick="switchTab('inventory')">Open inventory</button>`}</div>`;
}

/* ---- Sales Reports & Demand Forecast ---- */
function reportBuckets(orders) {
  const mode = state.reportMode, now = new Date(), anchor = new Date(`${state.reportDate}T12:00:00`), bins = [];
  if (mode === 'today') {
    for (let h = 0; h < 24; h++) { const s = new Date(now); s.setHours(h, 0, 0, 0); const e = new Date(s); e.setHours(h + 1); bins.push({ label: `${h % 12 || 12}${h < 12 ? 'a' : 'p'}`, start: s, end: e }); }
  } else if (mode === 'week') {
    const mon = new Date(anchor); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7)); mon.setHours(0, 0, 0, 0);
    for (let i = 0; i < 7; i++) { const s = new Date(mon); s.setDate(s.getDate() + i); const e = new Date(s); e.setDate(e.getDate() + 1); bins.push({ label: s.toLocaleDateString('en', { weekday: 'short' }), start: s, end: e }); }
  } else if (mode === 'month') {
    const y = anchor.getFullYear(), m = anchor.getMonth(), days = new Date(y, m + 1, 0).getDate();
    for (let d = 1; d <= days; d++) { bins.push({ label: String(d), start: new Date(y, m, d), end: new Date(y, m, d + 1) }); }
  } else {
    const cnt = mode === 'year' ? 12 : Number(mode);
    for (let i = cnt - 1; i >= 0; i--) { const s = new Date(anchor.getFullYear(), anchor.getMonth() - i, 1); bins.push({ label: s.toLocaleDateString('en', { month: 'short' }), start: s, end: new Date(s.getFullYear(), s.getMonth() + 1, 1) }); }
  }
  return bins.map(b => {
    const hit = orders.filter(o => { const d = new Date(o.updated_at); return d >= b.start && d < b.end; });
    return { ...b, orders: hit, sales: hit.reduce((n, o) => n + Number(o.total_price), 0) };
  });
}

let chartId = 0;
function lineChart(labels, series, fmt, title) {
  const id = 'lg' + (++chartId), W = 640, H = 250, L = 48, R = 14, T = 14, B = 30, n = labels.length;
  const mx = Math.max(1, ...series.flatMap(s => s.v)), st = 10 ** Math.floor(Math.log10(mx)), top = Math.ceil(mx / st) * st;
  const x = i => L + (n > 1 ? i * (W - L - R) / (n - 1) : (W - L - R) / 2);
  const y = v => T + (H - T - B) * (1 - v / top);
  const tk = v => v >= 1000 ? +(v / 1000).toFixed(1) + 'k' : v, k = Math.ceil(n / 8);
  const path = v => v.map((p, i) => { if (!i) return `M${x(0)} ${y(p)}`; const m = (x(i - 1) + x(i)) / 2; return `C${m} ${y(v[i - 1])} ${m} ${y(p)} ${x(i)} ${y(p)}`; }).join('');
  return `<figure class="chart-card"><figcaption><span>${esc(title)}</span><span class="lc-legend">${series.map(s => `<span><i style="background:${s.color}"></i>${esc(s.name)}</span>`).join('')}</span></figcaption><svg class="line-chart" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5ce1e6" stop-opacity=".4"/><stop offset="1" stop-color="#5ce1e6" stop-opacity="0"/></linearGradient></defs>${[0, 1, 2, 3, 4].map(g => `<line class="lc-grid" x1="${L}" x2="${W - R}" y1="${y(top * g / 4)}" y2="${y(top * g / 4)}"/><text class="lc-axis" x="${L - 8}" y="${y(top * g / 4) + 4}" text-anchor="end">${tk(top * g / 4)}</text>`).join('')}${labels.map((l, i) => i % k ? '' : `<text class="lc-axis" x="${x(i)}" y="${H - 8}" text-anchor="middle">${esc(l)}</text>`).join('')}${series.length === 1 ? `<path class="lc-area" d="${path(series[0].v)}L${x(n - 1)} ${y(0)}L${x(0)} ${y(0)}Z" fill="url(#${id})"/>` : ''}${series.map(s => `<path class="lc-line" pathLength="1" d="${path(s.v)}" stroke="${s.color}"/>${s.v.map((v, i) => `<circle class="lc-dot" cx="${x(i)}" cy="${y(v)}" r="4" stroke="${s.color}"><title>${esc(labels[i])} · ${esc(s.name)}: ${fmt(v)}</title></circle>`).join('')}`).join('')}</svg></figure>`;
}

function reportChart(bins) {
  const L = bins.map(b => b.label);
  const g = z => bins.map(b => b.orders.filter(o => o.container_size === z).reduce((n, o) => n + o.quantity, 0));
  return lineChart(L, [{ name: 'Revenue', color: '#0097b2', v: bins.map(b => b.sales) }], money, 'Revenue (₱)')
    + lineChart(L, [{ name: 'Round gallon', color: '#0097b2', v: g('Round gallon') }, { name: 'Slim gallon', color: '#d97706', v: g('Slim gallon') }], v => v + ' gal', 'Gallons sold');
}

function reportsView() {
  const s = state.sales?.summary || { revenue: 0, completed_orders: 0, round_gallons: 0, slim_gallons: 0, cash_orders: 0, gcash_orders: 0 };
  const bins = reportBuckets(state.sales?.orders || []);
  const charts = reportChart(bins);

  return `<div class="heading"><div><span class="eyebrow">OWNER OVERVIEW</span><h1>Sales reports &amp; Forecast</h1></div></div>
<div class="kpis report-kpis"><article class="panel"><small>Revenue in selected period</small><b data-count="${s.revenue}" data-money="1">${money(s.revenue)}</b></article><article class="panel"><small>Completed orders</small><b data-count="${s.completed_orders}">${s.completed_orders}</b></article><article class="panel"><small>Round / Slim gallons</small><b>${s.round_gallons} / ${s.slim_gallons}</b></article><article class="panel"><small>Cash / GCash orders</small><b>${s.cash_orders} / ${s.gcash_orders}</b></article></div>
<div class="panel report-panel"><div class="report-controls"><div class="report-tabs">${[['today', 'Today'], ['week', 'This Week'], ['month', 'This Month'], ['3', '3 Months'], ['6', '6 Months'], ['year', '1 Year']].map(([k, lbl]) => `<button class="filter-chip ${state.reportMode === k ? 'active' : ''}" onclick="setReportMode('${k}')">${lbl}</button>`).join('')}</div><label class="report-date">Selected date<input type="date" value="${state.reportDate}" onchange="state.reportDate=this.value;setReportMode(state.reportMode)" ${['week', 'month'].includes(state.reportMode) ? '' : 'disabled'}></label></div><div class="export-bar"><button class="primary small" onclick="exportReport()">Export CSV</button><button class="quiet" onclick="window.print()">Print / Save PDF</button></div>${charts}</div>
<div class="panel forecast-card"><div class="forecast-head"><div><span class="eyebrow">DEMAND FORECASTING</span><h2>7-Day Predicted Gallon Demand</h2></div><button class="primary small" onclick="runForecast()">Generate forecast</button></div><div class="tablewrap"><table><thead><tr><th>Date</th><th>Container size</th><th>Predicted gallons</th><th>Model</th></tr></thead><tbody>${state.forecasts.map(f => `<tr><td>${esc(f.forecast_date)}</td><td>${esc(f.container_size)}</td><td><b>${f.predicted_quantity}</b></td><td>${esc(f.model_used)}</td></tr>`).join('') || '<tr><td colspan="4">No forecast generated yet. Click "Generate forecast".</td></tr>'}</tbody></table></div></div>`;
}

/* ---- Owner Overview & Collapsible Modules ---- */
const OWNER_MODULES = ['kpis', 'reports', 'orders', 'transactions', 'inventory', 'staff'];
window.ownerCollapsed = window.ownerCollapsed || {};

function ownerModule(key, eyebrow, title, toolsHtml, bodyHtml, extraClass = '') {
  const collapsed = !!window.ownerCollapsed[key];
  const label = `${collapsed ? 'Expand' : 'Collapse'} ${title}`;
  return `<section class="panel owner-section ${extraClass} ${collapsed ? 'is-collapsed' : ''}"><div class="owner-section-head"><div><span class="eyebrow">${eyebrow}</span><h2>${title}</h2></div><div class="owner-section-tools">${toolsHtml || ''}<button type="button" class="collapse-btn" onclick="toggleOwnerModule('${key}')" aria-label="${esc(label)}" title="${esc(label)}" aria-expanded="${!collapsed}" aria-controls="owner-mod-${key}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 7.5L10 12.5L15 7.5"/></svg></button></div></div><div id="owner-mod-${key}" class="owner-module-body" ${collapsed ? 'hidden' : ''}>${bodyHtml}</div></section>`;
}

function toggleOwnerModule(key) {
  window.ownerCollapsed[key] = !window.ownerCollapsed[key];
  render();
}

function toggleAllOwnerModules() {
  const allCollapsed = OWNER_MODULES.every(k => !!window.ownerCollapsed[k]);
  OWNER_MODULES.forEach(k => { window.ownerCollapsed[k] = !allCollapsed; });
  render();
}

function ownerOverviewView() {
  const s = state.sales?.summary || { revenue: 0, completed_orders: 0, round_gallons: 0, slim_gallons: 0, cash_orders: 0, gcash_orders: 0, all_time_revenue: 0 };
  const periodOrders = state.sales?.orders || [];
  const bins = reportBuckets(periodOrders);
  const low = lowItems();
  const todayOrders = state.todayTransactions.length ? state.todayTransactions : state.transactions;
  const todayCompleted = todayOrders.filter(o => o.status === 'completed');
  const todaySales = todayCompleted.reduce((n, o) => n + Number(o.total_price || 0), 0);
  const allTimeRevenue = s.all_time_revenue ?? s.revenue ?? 0;
  const allCollapsed = OWNER_MODULES.every(k => !!window.ownerCollapsed[k]);

  const pendingCount = state.orders.filter(o => o.status === 'pending').length;
  const outCount = state.orders.filter(o => o.status === 'out_for_delivery').length;
  const cashTotal = periodOrders.filter(o => o.payment_method === 'cash').reduce((n, o) => n + Number(o.total_price || 0), 0);
  const gcashTotal = periodOrders.filter(o => o.payment_method === 'gcash').reduce((n, o) => n + Number(o.total_price || 0), 0);
  const pickupCount = periodOrders.filter(o => o.fulfillment_type === 'pickup').length;
  const deliveryCount = periodOrders.filter(o => o.fulfillment_type === 'delivery').length;
  const mixTotal = pickupCount + deliveryCount;
  const pickupPct = mixTotal ? Math.round(pickupCount / mixTotal * 100) : 0;
  const deliveryPct = mixTotal ? 100 - pickupPct : 0;

  const heroHtml = `<section class="hero owner-hero"><div class="hero-copy"><span class="eyebrow">OWNER COMMAND CENTER · AQUASERV STA. MESA</span><h1>Full station overview,<br><em>ready to analyze.</em></h1><p>Live orders, payment transactions, sales analytics, container stock, and staff activity on one page.</p><div class="owner-hero-badges"><span class="hero-badge">${state.orders.length} active order${state.orders.length === 1 ? '' : 's'}</span><span class="hero-badge">${todayOrders.length} placed today</span><span class="hero-badge">${low.length ? `${low.length} low-stock alert${low.length === 1 ? '' : 's'}` : 'Stock levels healthy'}</span></div></div><div class="owner-hero-side"><div class="clock-pill"><span>LOCAL TIME · ${dateText(new Date()).toUpperCase()}</span><b id="live-clock">${clockText()}</b></div><div class="owner-hero-stat"><small>Today’s completed sales</small><b data-count="${todaySales}" data-money="1">${money(todaySales)}</b><span>${todayCompleted.length} completed · All-time ${money(allTimeRevenue)}</span></div><div class="owner-hero-actions"><button type="button" class="primary small" onclick="exportReport()">Export CSV</button><button type="button" class="quiet" onclick="window.print()">Print / PDF</button><button type="button" class="quiet" onclick="toggleAllOwnerModules()">${allCollapsed ? 'Expand all' : 'Collapse all'}</button></div></div></section>`;

  const kpisBody = `<div class="kpis owner-kpis" aria-label="Key business metrics"><article class="panel"><small>Period revenue</small><b data-count="${s.revenue}" data-money="1">${money(s.revenue)}</b><span class="kpi-sub">${s.round_gallons} Round · ${s.slim_gallons} Slim gal</span></article><article class="panel"><small>Active order queue</small><b data-count="${state.orders.length}">${state.orders.length}</b><span class="kpi-sub">${pendingCount} pending · ${outCount} out for delivery</span></article><article class="panel"><small>Cash vs GCash</small><b>${money(cashTotal)} / ${money(gcashTotal)}</b><span class="kpi-sub">${s.cash_orders} cash · ${s.gcash_orders} GCash</span></article><article class="panel"><small>Pickup vs Delivery</small><b>${pickupCount} / ${deliveryCount}</b><span class="kpi-sub">${pickupPct}% pickup · ${deliveryPct}% delivery</span></article></div>`;

  const inventoryBody = `<div class="owner-mini-stock">${SIZES.map(size => {
    const filled = state.inventory.find(i => i.item_type === size && i.stock_state === 'filled');
    const empty = state.inventory.find(i => i.item_type === size && i.stock_state === 'empty');
    if (!filled || !empty) return '';
    const isLow = filled.quantity_on_hand <= filled.low_stock_threshold;
    return `<article class="stock-mini-card"><div class="stock-mini-top"><b>${size}</b><span class="${isLow ? 'low' : 'pill'}">${filled.quantity_on_hand === 0 ? 'Out of stock' : isLow ? 'Low stock' : 'In stock'}</span></div>${stockMeter(filled)}<div class="stock-mini-nums"><span>Filled: <b>${filled.quantity_on_hand}</b></span><span>Empty: <b>${empty.quantity_on_hand}</b></span><span>Threshold: <b>${filled.low_stock_threshold}</b></span></div><div class="actions"><button type="button" class="quiet" onclick="adjustStock(${filled.item_id},-1)">− filled</button><button type="button" class="quiet" onclick="adjustStock(${filled.item_id},1)">+ filled</button></div></article>`;
  }).join('') || '<div class="empty owner-empty">No inventory items loaded.</div>'}</div>`;

  const reportsBody = `<div class="report-controls"><div class="report-tabs">${[['today', 'Today'], ['week', 'This Week'], ['month', 'This Month'], ['3', '3 Months'], ['6', '6 Months'], ['year', '1 Year']].map(([k, lbl]) => `<button type="button" class="filter-chip ${state.reportMode === k ? 'active' : ''}" onclick="setReportMode('${k}')">${lbl}</button>`).join('')}</div><label class="report-date">Selected date<input type="date" value="${state.reportDate}" onchange="state.reportDate=this.value;setReportMode(state.reportMode)" ${['week', 'month'].includes(state.reportMode) ? '' : 'disabled'}></label></div><div class="owner-charts">${reportChart(bins)}</div><div class="chart-summary"><span>${s.completed_orders} completed orders · ${s.round_gallons + s.slim_gallons} gallons sold</span><b>${money(s.revenue)}</b></div>`;

  const ordersBody = state.orders.length
    ? `<div class="order-list">${state.orders.slice(0, 6).map(orderCard).join('')}</div>${state.orders.length > 6 ? `<p class="hint owner-more">Showing 6 of ${state.orders.length} active orders. <button type="button" class="lnk" onclick="switchTab('orders')">View all active orders</button></p>` : ''}`
    : '<div class="empty owner-empty">No active orders right now. New customer orders will appear here immediately.</div>';

  const recentTxns = state.transactions.slice(0, 8);
  const transactionsBody = `<form class="owner-inline-search" onsubmit="event.preventDefault();state.txnSearch=$('#owner-txn-search').value;loadDashboardData().then(render)"><input id="owner-txn-search" value="${esc(state.txnSearch)}" placeholder="Filter ID or customer"><button class="primary small">Filter</button></form><div class="tablewrap"><table><thead><tr><th>Date</th><th>Time</th><th>Tracking #</th><th>Customer</th><th>Fulfillment</th><th>Items</th><th>Payment</th><th>Total</th><th>Status</th><th>Processed by</th><th>Proof</th></tr></thead><tbody>${recentTxns.map(o => `<tr><td>${dateText(o.created_at)}</td><td>${time12(o.created_at)}</td><td><span class="tracking-chip">${esc(o.tracking_id)}</span></td><td>${esc(o.customer_name)}</td><td>${o.fulfillment_type === 'delivery' ? 'Delivery' : 'Pickup'}</td><td>${o.quantity} × ${esc(o.container_size)}</td><td>${o.payment_method === 'gcash' ? 'GCash' : 'Cash'}</td><td>${money(o.total_price)}</td><td><span class="status ${statusClass(o.status)}">${statusLabel(o.status)}</span></td><td>${esc(o.transaction?.processor?.full_name || '—')}</td><td>${o.delivery_proof_image_url ? `<button type="button" class="quiet view-proof" onclick="viewProof('${esc(o.tracking_id)}','${esc(o.delivery_proof_image_url)}','${esc(o.customer_name)}','${esc(o.rider?.full_name || 'Delivery rider')}')">View photo</button>` : '—'}</td></tr>`).join('') || '<tr><td colspan="11">No matching orders or transactions yet.</td></tr>'}</tbody></table></div>`;

  const staffBody = state.staff.length
    ? `<ul class="owner-staff-list">${state.staff.map(u => `<li><div><b>${esc(u.full_name)}</b><small>@${esc(u.username)} · ${roleName(u.role)}</small></div><span class="pill ${u.active ? '' : 'staff-disabled'}">${u.active ? 'Active' : 'Disabled'}</span></li>`).join('')}</ul>`
    : '<div class="empty owner-empty">No staff accounts configured.</div>';

  const modBtn = (tab, label) => `<button type="button" class="quiet" onclick="switchTab('${tab}')">${label}</button>`;

  return `${heroHtml}<section class="owner-grid">${
    ownerModule('kpis', 'KEY METRICS', 'Business snapshot', '', kpisBody)
    + ownerModule('inventory', 'STOCK CONTROL', 'Inventory snapshot', modBtn('inventory', 'Manage Inventory →'), inventoryBody)
    + ownerModule('reports', 'SALES ANALYTICS', 'Sales reports', modBtn('reports', 'Open full Sales reports →'), reportsBody, 'report-panel')
    + ownerModule('orders', 'LIVE OPERATIONS', `Active orders (${state.orders.length})`, modBtn('orders', 'Open Orders queue →'), ordersBody)
    + ownerModule('transactions', 'PAYMENT &amp; ORDER LEDGER', `Recent transactions (${state.transactions.length})`, modBtn('transactions', 'Open all Transactions →'), transactionsBody, 'owner-span-2')
    + ownerModule('staff', 'TEAM ACCESS', `Staff &amp; riders (${state.staff.length})`, modBtn('accounts', 'Manage Accounts →'), staffBody, 'owner-span-2')
  }</section>`;
}

async function setReportMode(mode) {
  state.reportMode = mode;
  await loadDashboardData();
  render();
}

async function runForecast() {
  try {
    state.forecasts = await api('/reports/forecast/run', { method: 'POST' });
    toast('Demand forecast updated.');
    render();
  } catch (ex) { toast(ex.message); }
}

async function exportReport() {
  try {
    const res = await fetch(`/api/reports/export?mode=${state.reportMode}&date=${state.reportDate}`, {
      headers: { Authorization: `Bearer ${state.token}` },
    });
    const blob = await res.blob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `airms-sales-${state.reportMode}-${state.reportDate}.csv`;
    document.body.append(a);
    a.click();
    a.remove();
    toast('Sales report exported.');
  } catch { toast('Export failed.'); }
}

/* ---- Staff Accounts ---- */
function accountsView() {
  return `<div class="heading"><div><span class="eyebrow">ACCESS CONTROL</span><h1>Staff accounts</h1></div></div><div class="panel tablewrap"><table><thead><tr><th>Name</th><th>Username</th><th>Role</th><th>Access</th><th></th></tr></thead><tbody>${state.staff.map(u => `<tr><td>${esc(u.full_name)}</td><td>${esc(u.username)}</td><td>${roleName(u.role)}</td><td>${u.active ? 'Active' : 'Disabled'}</td><td><button class="quiet" onclick="editUser(${u.user_id})">Edit</button> <button class="quiet" onclick="toggleUser(${u.user_id},${!u.active})">${u.active ? 'Disable' : 'Enable'}</button> <button class="danger" onclick="removeUser(${u.user_id})">Remove</button></td></tr>`).join('')}</tbody></table></div><form class="panel account-form" onsubmit="addUser(event)"><h2>Add staff account</h2><div class="formgrid"><label>Full name<input id="newname" maxlength="80" required></label><label>Username<input id="newuser" maxlength="40" required></label></div><div class="formgrid"><label>Temporary password<input id="newpass" type="password" minlength="6" required></label><label>Role<select id="newrole"><option value="employee">Employee</option><option value="rider">Delivery Rider</option></select></label></div><p class="error" id="account-error" role="alert"></p><button class="primary">Add account</button></form>`;
}

async function editUser(id) {
  const u = state.staff.find(x => x.user_id === id);
  if (!u) return;
  const full_name = prompt('Full name', u.full_name);
  if (full_name === null) return;
  const username = prompt('Username', u.username);
  if (username === null) return;
  if (!full_name.trim() || !username.trim()) return toast('Enter a name and a unique username.');
  const password = prompt('New password (leave blank to keep current password)', '');
  const payload = { full_name: full_name.trim(), username: username.trim() };
  if (password) payload.password = password;
  try {
    await api(`/staff/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });
    toast('Staff account updated.');
    await loadDashboardData();
    render();
  } catch (ex) { toast(ex.message); }
}

async function addUser(e) {
  e.preventDefault();
  $('#account-error').textContent = '';
  try {
    await api('/staff', {
      method: 'POST',
      body: JSON.stringify({
        full_name: $('#newname').value.trim(),
        username: $('#newuser').value.trim(),
        password: $('#newpass').value,
        role: $('#newrole').value,
      }),
    });
    toast('Staff account added.');
    await loadDashboardData();
    render();
  } catch (ex) { $('#account-error').textContent = ex.message; }
}

async function toggleUser(id, active) {
  try {
    await api(`/staff/${id}`, { method: 'PATCH', body: JSON.stringify({ active }) });
    await loadDashboardData();
    render();
  } catch (ex) { toast(ex.message); }
}

async function removeUser(id) {
  try {
    await api(`/staff/${id}`, { method: 'DELETE' });
    await loadDashboardData();
    render();
  } catch (ex) { toast(ex.message); }
}

/* ---- Rider Proof Sheet & Viewer ---- */
let sheet = null;
function compressImageFile(file, max = 1024, q = 0.72) {
  return new Promise((resolve, reject) => {
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u);
      c.toBlob(blob => blob ? resolve(new File([blob], 'proof.jpg', { type: 'image/jpeg' })) : reject(), 'image/jpeg', q);
    };
    img.onerror = () => { URL.revokeObjectURL(u); reject(); };
    img.src = u;
  });
}

function openProof(orderId) { sheet = { id: orderId, file: null, preview: '', busy: false }; drawSheet(true); }
function closeProof() { const r = $('#sheet-root'); sheet = null; if (!r) return; r.classList.add('closing'); setTimeout(() => r.remove(), 230); }

function drawSheet(first) {
  const o = sheet && state.orders.find(x => x.order_id === sheet.id);
  if (!o) { $('#sheet-root')?.remove(); return; }
  let r = $('#sheet-root');
  if (!r) { r = document.createElement('div'); r.id = 'sheet-root'; document.body.append(r); }
  if (first) { r.classList.add('opening'); setTimeout(() => r.classList.remove('opening'), 400); }
  r.innerHTML = `<div class="sheet-backdrop" onclick="closeProof()"></div><div class="sheet" role="dialog" aria-modal="true"><div class="sheet-grip"></div><h2>Proof of delivery</h2><p class="hint">${esc(o.customer_name)} · ${o.quantity} × ${esc(o.container_size)} · ${money(o.total_price)}</p><label class="dropzone">${sheet.preview ? `<img src="${sheet.preview}" alt="Delivery proof preview">` : '<span class="drop-icon">+</span><b>Take or upload picture of customer’s order</b><small>JPG or PNG · compressed automatically</small>'}<input type="file" accept="image/*" capture="environment" onchange="pickProof(this)"></label>${sheet.preview ? '<button type="button" class="quiet" onclick="sheet.file=null;sheet.preview=\'\';drawSheet()">Retake photo</button>' : ''}<button class="primary complete-delivery" ${sheet.file && !sheet.busy ? '' : 'disabled'} onclick="submitProof()">${sheet.busy ? 'Submitting…' : 'Submit proof &amp; Mark Completed'}</button><button class="quiet" onclick="closeProof()">Cancel</button></div>`;
}

async function pickProof(input) {
  const f = input.files?.[0];
  if (!f || !sheet) return;
  try {
    sheet.file = await compressImageFile(f);
    sheet.preview = URL.createObjectURL(sheet.file);
    drawSheet();
  } catch { toast('Could not read that photo.'); }
}

async function submitProof() {
  if (!sheet?.file || sheet.busy) return;
  sheet.busy = true;
  drawSheet();
  await changeStatus(sheet.id, 'completed', sheet.file);
  closeProof();
}

function viewProof(trackingId, url, customerName, riderName) {
  let r = $('#photo-root');
  if (!r) { r = document.createElement('div'); r.id = 'photo-root'; document.body.append(r); }
  r.innerHTML = `<div class="sheet-backdrop" onclick="closePhoto()"></div><div class="photo-modal" role="dialog" aria-modal="true"><div class="photo-head"><div><h2>Proof of delivery</h2><span class="tracking-chip">${esc(trackingId)}</span></div><button class="quiet" onclick="closePhoto()">✕</button></div><img src="${url}" alt="Proof of delivery for ${esc(trackingId)}"><p class="hint">Delivered to ${esc(customerName)} · Submitted by ${esc(riderName)}</p><button class="primary" onclick="closePhoto()">Close</button></div>`;
  requestAnimationFrame(() => r.classList.add('open'));
}
function closePhoto() { const r = $('#photo-root'); if (r) r.remove(); }

/* ---- SMS UI Helpers ---- */
function smsPanel(logs) {
  if (!logs || !logs.length) return '';
  const ordered = [...logs].reverse();
  return `<div class="sms-phone" aria-live="polite"><div class="sms-head"><b>SMS to ${esc(maskPhone(ordered[0].contact_number))}</b><small>SMS gateway log</small></div>${ordered.map(n => `<div class="sms-bubble ${n.delivery_status}"><p>${esc(n.message)}</p><small>${n.delivery_status === 'sent' && n.sent_at ? `Sent ${time12(n.sent_at)}` : n.delivery_status}</small></div>`).join('')}</div>`;
}

function smsLine(o) {
  if (state.user?.role === 'rider' || !o.sms_logs?.length) return '';
  const n = o.sms_logs[0];
  return `<p class="sms-line ${n.delivery_status}"><span>SMS · ${n.trigger_status === 'pending' ? 'Order placed' : statusLabel(n.trigger_status)} · ${n.delivery_status}</span>${n.delivery_status === 'failed' ? ` <button type="button" class="lnk" onclick="resendSms(${n.sms_id})">Resend</button>` : ''}</p>`;
}

async function resendSms(smsId) {
  try {
    await api(`/sms/${smsId}/resend`, { method: 'POST' });
    await loadDashboardData();
    render();
  } catch (ex) { toast(ex.message); }
}

/* ---- Boot ---- */
(async function init() {
  if (state.token) {
    try {
      state.user = await api('/auth/me');
      state.activeTab = tabs[state.user.role][0][0];
      await loadDashboardData();
    } catch {
      state.token = '';
      sessionStorage.removeItem('airms-token');
    }
  }
  render();
})();
