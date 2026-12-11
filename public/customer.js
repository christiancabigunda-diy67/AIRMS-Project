/* AIRMS Public Customer Website — connected to Laravel + MySQL REST API (/api/public) */
const $ = s => document.querySelector(s);
let UNIT_PRICE = 35;
let PRODUCTS = [
  { container_size: 'Round gallon', water_type: 'Purified', unit_price: 35 },
  { container_size: 'Slim gallon', water_type: 'Purified', unit_price: 35 },
];

/* Editable shop settings. Values marked ASSUMED should be confirmed by the station. */
const SHOP = {
  pickupEta: '15 to 30 minutes',   // ASSUMED
  deliveryEta: '30 to 60 minutes', // ASSUMED
  gcashNumber: '',                 // e.g. '0917 123 4567'; shown after a GCash order when set
  gcashName: '',                   // account name shown with the number
};
const PRODUCT_NOTES = {
  'Round gallon': 'Fits most dispensers',
  'Slim gallon': 'Fits compact dispensers',
};
const PHONE_RE = /^09\d{9}$/;
const cleanPhone = v => String(v || '').replace(/[\s()-]/g, '');
const unitFor = size => Number((PRODUCTS.find(p => p.container_size === size) || {}).unit_price || UNIT_PRICE);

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
  $('#app').focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function nav() {
  const onTrack = state.view === 'track';
  $('#topnav').innerHTML = `<button class="navbtn" ${onTrack ? 'aria-current="page"' : ''} onclick="show('track')"><img class="navicon" src="Design/icons/search.png" alt="">Track order</button>`;
}

function render() {
  nav();
  const a = $('#app');
  if (state.view === 'track') a.innerHTML = tracking();
  else if (state.view === 'confirm') a.innerHTML = confirmation();
  else { a.innerHTML = customer(); updateTotal(); }
}

function productChoice(size, label, checked, svg) {
  return `<label class="product-choice"><input class="size-radio" type="radio" name="containerSize" value="${size}"${checked ? ' checked' : ''}><span class="product-visual">${svg}</span><span class="product-label"><b>${label}</b><small>${esc(PRODUCT_NOTES[size] || 'Purified water')}</small><small>Purified water · ${money(unitFor(size))}</small></span><span class="radio-dot"></span></label>`;
}

function customer() {
  const roundSvg = '<svg viewBox="0 0 64 76" aria-hidden="true"><path d="M23 5h18v9l7 7v8c7 6 10 13 10 23v14c0 4-3 7-7 7H13c-4 0-7-3-7-7V52c0-10 3-17 10-23v-8l7-7z"/><path d="M23 14h18M16 29h32M13 59h38"/></svg>';
  const slimSvg = '<svg viewBox="0 0 64 76" aria-hidden="true"><path d="M25 5h14v9l7 7v8c5 6 8 14 8 23v14c0 4-3 7-7 7H17c-4 0-7-3-7-7V52c0-10 3-17 9-23v-8l6-7z"/><path d="M25 14h14M19 29h27M17 59h37M48 40h9v8"/></svg>';
  return `<section class="hero"><div class="hero-copy"><span class="eyebrow">AQUASERV · STA. MESA, MANILA</span><h1>Fresh purified water,<br><em>ready for your home.</em></h1><p>Order for pickup or delivery. No customer account needed.</p></div></section>
<section class="customer-layout"><form id="order-form" class="panel order-form" onsubmit="placeOrder(event)" oninput="updateTotal()" onchange="updateTotal()" novalidate><div class="section-intro"><h2>Choose your container</h2><span class="price-note">${money(UNIT_PRICE)} each</span></div><div class="product-grid">${productChoice('Round gallon', 'Round Gallon', true, roundSvg)}${productChoice('Slim gallon', 'Slim Gallon', false, slimSvg)}</div><div class="formgrid order-prefs"><div class="quantity-field"><span class="field-label" id="qty-label">Quantity</span><div class="quantity-stepper"><button type="button" aria-label="Decrease quantity" onclick="adjustQty(-1)">−</button><input id="qty" type="number" inputmode="numeric" min="1" max="50" value="1" aria-labelledby="qty-label" aria-describedby="qty-error" onblur="checkQty()"><button type="button" aria-label="Increase quantity" onclick="adjustQty(1)">+</button></div><p class="error" id="qty-error"></p></div><div class="fulfillment-control"><span class="field-label">Fulfillment</span><div class="segmented"><label><input type="radio" name="fulfillment" value="pickup" checked onchange="toggleAddress()"><span>Pickup</span></label><label><input type="radio" name="fulfillment" value="delivery" onchange="toggleAddress()"><span>Delivery</span></label></div></div></div>
<div id="addresswrap" class="delivery-fields" hidden><label>Delivery address<input id="address" autocomplete="street-address" maxlength="120" placeholder="House number, street, barangay" aria-describedby="address-error" oninput="if(this.getAttribute('aria-invalid'))checkAddress()" onblur="checkAddress()"><p class="error" id="address-error"></p></label><label>Delivery notes <small>Optional</small><input id="notes" maxlength="50" placeholder="e.g. beside the sari-sari store, call when you arrive"></label></div>
<div class="formgrid"><label>Full name<input id="customerName" maxlength="80" autocomplete="name" aria-describedby="customerName-error" onblur="checkName()" oninput="if(this.getAttribute('aria-invalid'))checkName()"><p class="error" id="customerName-error"></p></label><label>Contact number<input id="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="16" placeholder="09XX XXX XXXX" aria-describedby="phone-error" onblur="checkPhone()" oninput="if(this.getAttribute('aria-invalid'))checkPhone()"><p class="error" id="phone-error"></p></label></div><fieldset class="payment-options"><legend>Payment method</legend><label class="payment-card"><input type="radio" name="payment" value="cash" checked><span><b>Cash</b><small>Pay on pickup or delivery</small></span></label><label class="payment-card"><input type="radio" name="payment" value="gcash"><span><b>GCash</b><small>Pay by GCash after you place the order. Payment details appear on the next screen.</small></span></label></fieldset></form><aside class="panel customer-aside" aria-label="Order summary"><h2>Your order</h2><dl class="summary"><div><dt>Container</dt><dd id="s-size"></dd></div><div><dt>Quantity</dt><dd id="s-qty"></dd></div><div><dt>Fulfillment</dt><dd id="s-ful"></dd></div><div><dt>Payment</dt><dd id="s-pay"></dd></div><div><dt>Delivery fee</dt><dd>None</dd></div></dl><div class="summary-total"><span>Total</span><b id="s-total"></b></div><p class="summary-math" id="s-math"></p><button id="place-btn" class="primary gradient-button" type="submit" form="order-form">Place Order</button><p id="order-error" class="error" role="alert"></p><div class="aside-note"><span class="checkmark" aria-hidden="true">✓</span><p><b>No separate delivery fee</b><small>Pay only for the water you order.</small></p></div><div class="aside-note"><span class="checkmark" aria-hidden="true">✓</span><p><b>Track without an account</b><small>Your tracking ID keeps you up to date.</small></p></div><div class="order-help"><b>Already placed an order?</b><p class="hint">Use your tracking number to check its latest status.</p><button type="button" class="quiet" onclick="show('track')">Track an order</button></div></aside></section>`;
}

function selected(name, fallback) { return document.querySelector(`input[name="${name}"]:checked`)?.value || fallback; }

function adjustQty(delta) {
  const input = $('#qty');
  if (!input) return;
  input.value = Math.max(1, Math.min(50, (Number(input.value) || 1) + delta));
  checkQty();
  updateTotal();
}

function updateTotal() {
  const out = $('#s-total');
  if (!out) return;
  const size = selected('containerSize', 'Round gallon');
  const q = Math.max(0, Math.min(50, Math.floor(Number($('#qty')?.value) || 0)));
  const total = money(q * unitFor(size));
  const changed = out.textContent !== total;
  out.textContent = total;
  if (changed) { out.classList.remove('bump'); void out.offsetWidth; out.classList.add('bump'); }
  $('#s-math').textContent = `${q} × ${money(unitFor(size))} · No delivery fee`;
  $('#s-size').textContent = size.replace(/^./, c => c.toUpperCase());
  $('#s-qty').textContent = q;
  $('#s-ful').textContent = selected('fulfillment', 'pickup') === 'delivery' ? 'Delivery' : 'Pickup';
  $('#s-pay').textContent = selected('payment', 'cash') === 'gcash' ? 'GCash' : 'Cash';
}

function toggleAddress() {
  const delivery = selected('fulfillment', 'pickup') === 'delivery';
  $('#addresswrap').hidden = !delivery;
  if (!delivery) fieldError('address', '');
  updateTotal();
}

function fieldError(id, msg) {
  const input = $('#' + id), out = $('#' + id + '-error');
  if (out) out.textContent = msg || '';
  if (input) { if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid'); }
  return !msg;
}
const checkName = () => fieldError('customerName', $('#customerName').value.trim() ? '' : 'Enter your name.');
const checkPhone = () => fieldError('phone', PHONE_RE.test(cleanPhone($('#phone').value)) ? '' : 'Enter an 11-digit number (09XXXXXXXXX).');
const checkQty = () => { const q = Number($('#qty').value); return fieldError('qty', Number.isInteger(q) && q >= 1 && q <= 50 ? '' : 'Quantity must be between 1 and 50.'); };
const checkAddress = () => fieldError('address', selected('fulfillment', 'pickup') !== 'delivery' || $('#address').value.trim() ? '' : 'Enter the delivery address.');

async function placeOrder(e) {
  e.preventDefault();
  const err = $('#order-error');
  const btn = $('#place-btn');
  err.textContent = '';

  const checks = [['customerName', checkName], ['phone', checkPhone], ['qty', checkQty], ['address', checkAddress]];
  const results = checks.map(([id, fn]) => [id, fn()]);
  const firstBad = results.find(([, ok]) => !ok);
  if (firstBad) { $('#' + firstBad[0]).focus(); return; }

  const customer_name = $('#customerName').value.trim();
  const customer_contact_number = cleanPhone($('#phone').value);
  const quantity = Number($('#qty').value);
  const fulfillment_type = selected('fulfillment', 'pickup');
  const container_size = selected('containerSize', 'Round gallon');
  const payment_method = selected('payment', 'cash');
  // The API has a single address field, so delivery notes are appended to it.
  const notes = $('#notes').value.trim();
  const customer_address = [$('#address').value.trim(), notes && `Note: ${notes}`].filter(Boolean).join(' | ');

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
    $('#app').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  } catch (ex) {
    err.textContent = ex.message;
  } finally {
    btn.disabled = false;
  }
}

function confirmation() {
  const o = state.lastOrder || {};
  const delivery = o.fulfillment_type === 'delivery';
  const gcash = o.payment_method === 'gcash';
  const eta = delivery ? SHOP.deliveryEta : SHOP.pickupEta;
  const canShare = !!navigator.share;
  const gcashBlock = gcash ? `<div class="confirm-note"><b>Pay with GCash</b><p>${SHOP.gcashNumber ? `Send ${money(o.total_price)} to <b>${esc(SHOP.gcashNumber)}</b>${SHOP.gcashName ? ` (${esc(SHOP.gcashName)})` : ''}, then keep your receipt.` : 'The station will message you the GCash details for this order.'}</p></div>` : '';
  return `<section class="narrow panel center confirm"><span class="success-icon" aria-hidden="true">✓</span><h1>Thanks, ${esc(o.customer_name || '')}. Order received.</h1><p class="confirm-label" id="tracking-label">Your tracking number</p><div class="tracking-copy"><div class="tracking-code" aria-labelledby="tracking-label">${esc(state.trackingId)}</div></div><div class="confirm-actions"><button class="quiet" type="button" onclick="copyTracking()">Copy number</button>${canShare ? '<button class="quiet" type="button" onclick="shareTracking()">Share</button>' : ''}</div><p class="track-instruction">Save this number. It is the only way to check your order, because there is no account. If you lose it, you can have it resent by SMS from the Track page.</p><dl class="recap"><div><dt>Order</dt><dd>${esc(o.quantity || '')} × ${esc(o.container_size || '')}</dd></div><div><dt>${delivery ? 'Delivery' : 'Pickup'}</dt><dd>${delivery ? esc(o.customer_address || '') : 'AquaServ, Sta. Mesa'}</dd></div><div><dt>Expected</dt><dd>Usually in ${esc(eta)}</dd></div><div><dt>Payment</dt><dd>${gcash ? 'GCash' : 'Cash'}</dd></div><div><dt>Total</dt><dd>${money(o.total_price)}</dd></div></dl>${gcashBlock}${smsPanel(o.sms_logs)}<button class="primary gradient-button" onclick="show('track');findOrder('${esc(state.trackingId)}')">Track this order</button><button class="quiet" onclick="show('home')">Place another order</button></section>`;
}

function copyTracking() {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(state.trackingId).then(() => toast('Tracking number copied.'), () => toast(`Tracking number: ${state.trackingId}`));
  } else {
    toast(`Tracking number: ${state.trackingId}`);
  }
}

function shareTracking() {
  navigator.share({ title: 'AquaServ order', text: `My AquaServ tracking number: ${state.trackingId}` }).catch(() => {});
}

function tracking() {
  return `<section class="narrow"><span class="eyebrow">ORDER LOOKUP</span><h1>Track your order</h1><p class="subtitle">Enter the tracking number you received after ordering.</p><div class="panel"><form onsubmit="event.preventDefault();findOrder()"><label>Tracking number<input id="trackid" value="${esc(state.trackingId)}" placeholder="AQ-XXXXXX" required></label><button class="primary">Find order</button></form><div id="trackresult"></div><div class="recover-box"><form onsubmit="recoverTracking(event)"><label>Lost your tracking ID? Enter your contact number<input id="recover-phone" type="tel" inputmode="tel" placeholder="09XX XXX XXXX" required></label><button type="submit" class="quiet">Resend tracking ID via SMS</button></form></div></div></section>`;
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
