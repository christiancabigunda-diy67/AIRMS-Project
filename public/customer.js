/* AIRMS Public Customer Website — connected to Laravel + MySQL REST API (/api/public) */
const $ = s => document.querySelector(s);
let UNIT_PRICE = 35;
let PRODUCTS = [
  { container_size: 'Round gallon', water_type: 'Purified', unit_price: 35 },
  { container_size: 'Slim gallon', water_type: 'Purified', unit_price: 35 },
];

const state = {
  view: 'home',
  trackingId: '',
  lastOrder: null,
};

async function api(path, options = {}) {
  const headers = { Accept: 'application/json', ...(options.headers || {}) };
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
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
function time12(d) { return new Date(d).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }); }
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
  $('#topnav').innerHTML = `<button class="navbtn iconbtn" aria-label="Order water" title="Order water" onclick="show('home')"><img class="navicon" src="Design/icons/cart.png" alt=""></button><button class="navbtn iconbtn" aria-label="Track order" title="Track order" onclick="show('track')"><img class="navicon" src="Design/icons/search.png" alt=""></button>`;
}

function render() {
  nav();
  const a = $('#app');
  if (state.view === 'track') a.innerHTML = tracking();
  else if (state.view === 'confirm') a.innerHTML = confirmation();
  else a.innerHTML = customer();
}

function customer() {
  const priceRows = PRODUCTS.map(p => `<div class="price-row"><span>${esc(p.container_size)}</span><b>${money(p.unit_price)}</b></div>`).join('');
  return `<section class="hero"><div class="hero-copy"><span class="eyebrow">AQUASERV · STA. MESA, MANILA</span><h1>Fresh purified water,<br><em>ready for your home.</em></h1><p>Order for pickup or delivery. No customer account needed.</p><span class="hero-badge">Purified water only <i>•</i> No separate delivery fee</span></div><div class="hero-art"><img src="Design/Logo.png" alt="AquaServ water drop logo"><div><span>Simple, reliable refills</span><b>${money(UNIT_PRICE)} <small>/ gallon</small></b></div></div></section>
<section class="customer-layout"><form class="panel order-form" onsubmit="placeOrder(event)"><div class="section-intro"><div><span class="eyebrow">START YOUR ORDER</span><h2>Choose your container</h2></div><span class="price-note">${money(UNIT_PRICE)} each</span></div><div class="product-grid"><label class="product-choice"><input class="size-radio" type="radio" name="containerSize" value="Round gallon" checked><span class="product-visual"><svg viewBox="0 0 64 76" aria-hidden="true"><path d="M23 5h18v9l7 7v8c7 6 10 13 10 23v14c0 4-3 7-7 7H13c-4 0-7-3-7-7V52c0-10 3-17 10-23v-8l7-7z"/><path d="M23 14h18M16 29h32M13 59h38"/></svg></span><span class="product-label"><b>Round Gallon</b><small>Purified water · ${money(UNIT_PRICE)}</small></span><span class="radio-dot"></span></label><label class="product-choice"><input class="size-radio" type="radio" name="containerSize" value="Slim gallon"><span class="product-visual"><svg viewBox="0 0 64 76" aria-hidden="true"><path d="M25 5h14v9l7 7v8c5 6 8 14 8 23v14c0 4-3 7-7 7H17c-4 0-7-3-7-7V52c0-10 3-17 9-23v-8l6-7z"/><path d="M25 14h14M19 29h27M17 59h37M48 40h9v8"/></svg></span><span class="product-label"><b>Slim Gallon</b><small>Purified water · ${money(UNIT_PRICE)}</small></span><span class="radio-dot"></span></label></div><div class="formgrid order-prefs"><div class="quantity-field"><span class="field-label">Quantity</span><div class="quantity-stepper"><button type="button" aria-label="Decrease quantity" onclick="adjustQty(-1)">−</button><input id="qty" type="number" min="1" max="50" value="1" required oninput="updateTotal()"><button type="button" aria-label="Increase quantity" onclick="adjustQty(1)">+</button></div></div><div class="fulfillment-control"><span class="field-label">Fulfillment</span><div class="segmented"><label><input type="radio" name="fulfillment" value="pickup" checked onchange="toggleAddress()"><span>Pickup</span></label><label><input type="radio" name="fulfillment" value="delivery" onchange="toggleAddress()"><span>Delivery</span></label></div></div></div><div id="addresswrap" hidden><label>Delivery address<input id="address" autocomplete="street-address" maxlength="180" placeholder="House number, street, barangay"></label></div><div class="formgrid"><label>Full name<input id="customerName" maxlength="80" autocomplete="name" required></label><label>Contact number <small>We’ll use this for order updates</small><input id="phone" inputmode="tel" autocomplete="tel" placeholder="09XX XXX XXXX" required></label></div><fieldset class="payment-options"><legend>Payment method</legend><label class="payment-card"><input type="radio" name="payment" value="cash" checked><span><b>Cash</b><small>Pay on pickup or delivery</small></span></label><label class="payment-card"><input type="radio" name="payment" value="gcash"><span><b>GCash</b><small>Cashless payment confirmation</small></span></label></fieldset><div class="total-line"><span>Order total <small id="delivery-fee">· No delivery fee</small></span><b id="total">${money(UNIT_PRICE)}</b></div><button id="place-btn" class="primary gradient-button">Place order <span>→</span></button><p id="order-error" class="error" role="alert"></p><div class="order-help"><b>Already placed an order?</b><p class="hint">Use your tracking number to check its latest status.</p><button type="button" class="quiet" onclick="show('track')">Track an order →</button></div></form><aside class="panel customer-aside"><span class="eyebrow">AQUASERV PRICE LIST</span><h2>Purified water, made easy.</h2>${priceRows}<div class="aside-note"><span class="checkmark">✓</span><p><b>No separate delivery fee</b><small>Pay only for the water you order.</small></p></div><div class="aside-note"><span class="checkmark">✓</span><p><b>Track without an account</b><small>Your tracking ID keeps you up to date.</small></p></div></aside></section>`;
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
    t.textContent = money(q * UNIT_PRICE);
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
  const container_size = document.querySelector('input[name="containerSize"]:checked')?.value || 'Round gallon';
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

function smsPanel(logs) {
  if (!logs || !logs.length) return '';
  const ordered = [...logs].reverse();
  return `<div class="sms-phone" aria-live="polite"><div class="sms-head"><b>SMS to ${esc(maskPhone(ordered[0].contact_number))}</b><small>SMS gateway log</small></div>${ordered.map(n => `<div class="sms-bubble ${n.delivery_status}"><p>${esc(n.message)}</p><small>${n.delivery_status === 'sent' && n.sent_at ? `Sent ${time12(n.sent_at)}` : n.delivery_status}</small></div>`).join('')}</div>`;
}

(async function init() {
  try {
    const p = await api('/public/prices');
    if (p?.unit_price) UNIT_PRICE = Number(p.unit_price);
    if (Array.isArray(p?.products) && p.products.length) PRODUCTS = p.products;
  } catch {}
  render();
})();
