/*!
 * Free Shipping Progress Bar for Squarespace 7.1
 * v1.1.0 | Digiverse Plugins | https://digiverseuk.com
 * Free to use on any site. Do not resell.
 */
(function () {
  'use strict';
  if (window.__dgvFsbLoaded) return;
  window.__dgvFsbLoaded = true;

  var DEFAULTS = {
    threshold: 75,                 // free shipping minimum, in store currency
    currency: 'auto',              // 'auto' = store currency, or 'USD', 'GBP', 'EUR'...
    locale: 'auto',                // number format, e.g. 'en-GB'; 'auto' = page language
    showOnCart: true,              // bar above the Checkout button
    showSitewide: true,            // thin bar on every page
    sitewidePosition: 'top',       // 'top' or 'bottom'
    hideSitewideWhenEmpty: false,
    msgEmpty: 'Free shipping on orders over {threshold}',
    msgProgress: 'You are {remaining} away from free shipping',
    msgSuccess: 'You have unlocked free shipping',
    barColor: '#1f7a4d',
    trackColor: 'rgba(0,0,0,0.08)',
    textColor: 'inherit',
    sitewideBg: '#111111',
    sitewideText: '#ffffff'
  };
  var cfg = {}, user = window.DGV_FREE_SHIPPING || {};
  for (var k in DEFAULTS) cfg[k] = (user[k] !== undefined) ? user[k] : DEFAULTS[k];

  var DEBUG = /[?&]dgv-debug/.test(location.search);
  function log() { if (DEBUG && window.console) console.log.apply(console, ['[DGV FSB]'].concat([].slice.call(arguments))); }

  var state = { subtotal: null, currency: null, qty: null };

  /* ---------- cart data ---------- */
  // Squarespace serves the visitor's cart at /api/1/commerce/cart on every page.
  function fetchCart() {
    if (!window.fetch) return Promise.resolve(null);
    return fetch('/api/1/commerce/cart', { credentials: 'include', headers: { Accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (c) {
        if (!c || !c.subtotal) return null;
        var qty = 0;
        (c.items || []).forEach(function (i) { qty += Number(i.quantity) || 0; });
        return { subtotal: parseFloat(c.subtotal.decimalValue), currency: c.subtotal.currencyCode, qty: qty };
      })
      .catch(function () { return null; });
  }

  // Fallback: read "Subtotal $10.00" from the cart page.
  function readCartDom() {
    var el = document.querySelector('.cart-subtotal');
    if (!el) return null;
    var m = el.textContent.replace(/sub-?total/i, '').match(/(\d{1,3}(?:[ ., ]\d{3})*(?:[.,]\d{1,2})?|\d+(?:[.,]\d{1,2})?)/);
    if (!m) return null;
    var n = m[1].replace(/[\s ]/g, ''), last = Math.max(n.lastIndexOf('.'), n.lastIndexOf(','));
    n = (last > -1 && n.length - last - 1 <= 2) ? n.slice(0, last).replace(/[.,]/g, '') + '.' + n.slice(last + 1) : n.replace(/[.,]/g, '');
    return { subtotal: parseFloat(n), currency: null, qty: null };
  }

  function headerCount() {
    var q = document.querySelector('.sqs-cart-quantity');
    return q ? q.textContent.trim() : null;
  }

  /* ---------- formatting ---------- */
  function fmt(n) {
    var cur = cfg.currency === 'auto' ? (state.currency || 'USD') : cfg.currency;
    var loc = cfg.locale === 'auto' ? (document.documentElement.lang || undefined) : cfg.locale;
    var whole = Math.round(n * 100) % 100 === 0;
    try {
      return new Intl.NumberFormat(loc, { style: 'currency', currency: cur, minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 }).format(n);
    } catch (e) { return cur + ' ' + n.toFixed(2); }
  }
  function message(sub) {
    var t = Number(cfg.threshold);
    if (!sub) return cfg.msgEmpty.replace('{threshold}', fmt(t));
    if (sub >= t) return cfg.msgSuccess;
    return cfg.msgProgress.replace('{remaining}', fmt(t - sub)).replace('{threshold}', fmt(t));
  }

  /* ---------- rendering ---------- */
  function isCartPage() { return /^\/cart\/?$/.test(location.pathname); }

  function buildBar(extra) {
    var w = document.createElement('div');
    w.className = 'dgv-fsb ' + extra;
    w.setAttribute('role', 'status');
    w.setAttribute('aria-live', 'polite');
    w.innerHTML = '<div class="dgv-fsb__msg"></div><div class="dgv-fsb__track" aria-hidden="true"><div class="dgv-fsb__fill"></div></div>';
    w.style.setProperty('--dgv-fsb-bar', cfg.barColor);
    w.style.setProperty('--dgv-fsb-track', cfg.trackColor);
    w.style.setProperty('--dgv-fsb-text', cfg.textColor);
    w.style.setProperty('--dgv-fsb-sw-bg', cfg.sitewideBg);
    w.style.setProperty('--dgv-fsb-sw-text', cfg.sitewideText);
    return w;
  }
  function paint(bar, sub) {
    var t = Number(cfg.threshold) || 1;
    var msg = message(sub), pct = sub ? Math.min(100, sub / t * 100) : 0;
    var m = bar.querySelector('.dgv-fsb__msg'), f = bar.querySelector('.dgv-fsb__fill');
    if (m.textContent !== msg) m.textContent = msg;
    if (f.style.width !== pct + '%') f.style.width = pct + '%';
    bar.classList.toggle('dgv-fsb--done', !!sub && sub >= t);
    bar.classList.toggle('dgv-fsb--empty', !sub);
  }

  var sitewideBar = null, cartBar = null;
  function renderSitewide() {
    if (!cfg.showSitewide || isCartPage()) return;
    var pos = cfg.sitewidePosition === 'bottom' ? 'bottom' : 'top';
    if (!sitewideBar) {
      sitewideBar = buildBar('dgv-fsb--sitewide dgv-fsb--' + pos);
      document.body.appendChild(sitewideBar);
      document.documentElement.classList.add('dgv-fsb-has-' + pos);
    }
    var hide = cfg.hideSitewideWhenEmpty && !state.subtotal;
    sitewideBar.style.display = hide ? 'none' : '';
    paint(sitewideBar, state.subtotal);
    var h = hide ? 0 : sitewideBar.offsetHeight;
    document.documentElement.style.setProperty('--dgv-fsb-h', h + 'px');
    if (pos === 'top') {
      var hd = document.querySelector('#header');
      if (hd && /fixed|sticky/.test(getComputedStyle(hd).position)) hd.style.top = h + 'px';
    }
  }
  function renderCart() {
    if (!cfg.showOnCart || !isCartPage()) return;
    var btn = document.querySelector('.cart-checkout-button');
    if (!btn) return;
    if (!cartBar || !document.body.contains(cartBar)) {
      cartBar = buildBar('dgv-fsb--cart');
      btn.parentNode.insertBefore(cartBar, btn);
    }
    paint(cartBar, state.subtotal);
  }

  /* ---------- update loop ---------- */
  var busy = false, again = false;
  function refresh() {
    if (busy) { again = true; return; }
    busy = true;
    fetchCart().then(function (c) {
      // On the cart page the on-screen subtotal updates before the server does: trust it.
      var dom = isCartPage() ? readCartDom() : null;
      if (dom && !isNaN(dom.subtotal)) c = { subtotal: dom.subtotal, currency: c && c.currency, qty: c && c.qty };
      if (c) { state.subtotal = c.subtotal; if (c.currency) state.currency = c.currency; state.qty = c.qty; }
      else if (headerCount() === '0') state.subtotal = 0;
      log('cart', state);
      renderCart();
      renderSitewide();
    }).then(function () { busy = false; if (again) { again = false; refresh(); } });
  }

  var timer = null, lastCount = null, lastSubText = null;
  function onChange() {
    // Refetch only when the header count or cart subtotal text actually changes.
    var c = headerCount(), s = document.querySelector('.cart-subtotal');
    var st = s ? s.textContent : null;
    if (isCartPage() && cfg.showOnCart && (!cartBar || !document.body.contains(cartBar))) { renderCart(); }
    if (c === lastCount && st === lastSubText) return;
    lastCount = c; lastSubText = st;
    clearTimeout(timer); timer = setTimeout(refresh, 250);
    clearTimeout(timer2); timer2 = setTimeout(refresh, 1500); // catch a slow server update
  }
  var timer2 = null;

  function start() {
    lastCount = headerCount();
    var s = document.querySelector('.cart-subtotal'); lastSubText = s ? s.textContent : null;
    refresh();
    if (window.MutationObserver) {
      var t2 = null;
      new MutationObserver(function () { clearTimeout(t2); t2 = setTimeout(onChange, 100); })
        .observe(document.body, { childList: true, subtree: true, characterData: true });
    }
    window.addEventListener('pageshow', function (e) { if (e.persisted) refresh(); });
  }

  window.DGVFreeShipping = { refresh: refresh, config: cfg, state: state };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
