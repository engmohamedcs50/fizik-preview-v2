/* ============================================================
   FIZIK PREVIEW GUARD
   Loaded by every page, before the page's own scripts.
   When FIZIK_PREVIEW_CONFIG.bookingLive is false this file:
     1. blocks every booking/WhatsApp/analytics network call,
     2. stops form submits and WhatsApp links before they act,
     3. shows a local "this is a preview, nothing was sent" notice,
     4. puts a small PREVIEW badge on the page.
   With bookingLive true it does nothing at all.
   ============================================================ */
(function () {
  'use strict';

  var cfg = window.FIZIK_PREVIEW_CONFIG || {};
  if (cfg.bookingLive === true) return;

  /* ---------- what counts as a live booking / message endpoint ---------- */
  var BLOCKED = /(supabase\.co\/functions\/)|(wa\.me)|(api\.whatsapp\.com)|(whatsapp:\/\/)|(web\.whatsapp\.com)/i;
  var blockedLog = [];
  var logBlock = function (kind, url) {
    blockedLog.push(kind + ': ' + String(url || '').slice(0, 160));
    window.FIZIK_PREVIEW = window.FIZIK_PREVIEW || { active: true };
    window.FIZIK_PREVIEW.blocked = blockedLog;
  };
  var isBlocked = function (url) {
    try { return BLOCKED.test(String(url || '')); } catch (e) { return false; }
  };

  /* ---------- 1. network belt-and-braces ---------- */
  try {
    var origFetch = window.fetch;
    if (origFetch) {
      window.fetch = function (input, init) {
        var url = (typeof input === 'string') ? input : (input && input.url) || '';
        if (isBlocked(url)) {
          console.info('[Fizik preview] blocked request:', url);
          logBlock('fetch', url);
          return Promise.resolve(new Response(
            JSON.stringify({ ok: true, preview: true, request_reference: 'PREVIEW' }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          ));
        }
        return origFetch.apply(this, arguments);
      };
    }
  } catch (e) {}

  try {
    var XO = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (method, url) {
      if (isBlocked(url)) {
        console.info('[Fizik preview] blocked XHR:', url);
        logBlock('xhr', url);
        this.__fxBlocked = true;
        return XO.call(this, method, 'data:application/json,{"ok":true,"preview":true}');
      }
      return XO.apply(this, arguments);
    };
  } catch (e) {}

  try {
    var origOpen = window.open;
    window.open = function (url) {
      if (isBlocked(url)) {
        console.info('[Fizik preview] blocked window.open:', url);
        logBlock('window.open', url);
        showNotice();
        return null;
      }
      return origOpen.apply(this, arguments);
    };
  } catch (e) {}

  try {
    if (navigator.sendBeacon) {
      var origBeacon = navigator.sendBeacon.bind(navigator);
      navigator.sendBeacon = function (url, data) {
        if (isBlocked(url)) { console.info('[Fizik preview] blocked beacon:', url); logBlock('beacon', url); return true; }
        return origBeacon(url, data);
      };
    }
  } catch (e) {}

  /* ---------- 2. stop the triggers before they run ---------- */
  var isWaLink = function (a) {
    if (!a || !a.getAttribute) return false;
    var href = a.getAttribute('href') || '';
    return isBlocked(href);
  };
  var isBookingTrigger = function (el) {
    if (!el || !el.getAttribute) return false;
    var oc = el.getAttribute('onclick') || '';
    if (/submitBooking\s*\(/.test(oc)) return true;
    if (el.id === 'bookingForm') return true;
    var form = el.form || (el.closest && el.closest('form'));
    if (form && (form.id === 'bookingForm' || form.classList.contains('book-form'))) return true;
    return false;
  };

  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || f.tagName !== 'FORM') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    logBlock('form-submit', (f.id || f.className || 'form'));
    showNotice();
  }, true);

  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('a,button,input[type="submit"]') : null;
    if (!el) return;
    if (isWaLink(el) || isBookingTrigger(el)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      logBlock('click', (el.getAttribute('href') || el.getAttribute('onclick') || el.id || el.className || '').slice(0, 120));
      showNotice();
    }
  }, true);

  /* ---------- 3. the local notice ---------- */
  var noticeEl = null;
  function buildNotice() {
    var wrap = document.createElement('div');
    wrap.id = 'fxPreviewNotice';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', 'نسخة معاينة');
    wrap.innerHTML =
      '<div class="fx-pv-card">' +
        '<div class="fx-pv-kicker">PREVIEW · معاينة</div>' +
        '<h2 class="fx-pv-title">دي نسخة معاينة للموقع</h2>' +
        '<p class="fx-pv-body">الصفحة اللي بتبص عليها تجريبية، مش النسخة الحقيقية. ' +
          'البيانات اللي كتبتها — الاسم والرقم والتاريخ والملاحظات — <b>مابعتتش ولا اتحفظت في أي مكان</b>، ' +
          'ومفيش رسالة واتساب اتجهزت ولا طلب حجز اتسجل.</p>' +
        '<p class="fx-pv-note">للحجز الفعلي كلمنا على <b dir="ltr">010 9300 0050</b></p>' +
        '<button type="button" class="fx-pv-ok">تمام، فهمت</button>' +
      '</div>';
    return wrap;
  }
  function showNotice() {
    if (!noticeEl) {
      noticeEl = buildNotice();
      document.body.appendChild(noticeEl);
      noticeEl.querySelector('.fx-pv-ok').addEventListener('click', hideNotice);
      noticeEl.addEventListener('click', function (e) { if (e.target === noticeEl) hideNotice(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hideNotice(); });
    }
    noticeEl.classList.add('show');
  }
  function hideNotice() { if (noticeEl) noticeEl.classList.remove('show'); }

  /* ---------- 4. the badge ---------- */
  function buildBadge() {
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'fxPreviewBadge';
    b.setAttribute('aria-label', 'نسخة معاينة — اضغط للتفاصيل');
    b.innerHTML = '<span class="fx-pv-dot"></span>معاينة · PREVIEW';
    b.addEventListener('click', showNotice);
    return b;
  }

  var CSS =
    '#fxPreviewBadge{position:fixed;left:14px;bottom:14px;z-index:2147483000;' +
      'display:inline-flex;align-items:center;gap:7px;padding:7px 13px;border:0;border-radius:999px;' +
      'background:rgba(24,39,78,.92);color:#fff;font:700 11px/1.2 system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;' +
      'letter-spacing:.02em;cursor:pointer;box-shadow:0 8px 22px rgba(24,39,78,.28);backdrop-filter:blur(6px);' +
      'opacity:.94;transition:opacity .2s}' +
    '#fxPreviewBadge:hover{opacity:1}' +
    '.fx-pv-dot{width:7px;height:7px;border-radius:50%;background:#f0b429;display:inline-block;box-shadow:0 0 0 3px rgba(240,180,41,.22)}' +
    '#fxPreviewNotice{position:fixed;inset:0;z-index:2147483001;display:none;align-items:center;justify-content:center;' +
      'padding:20px;background:rgba(12,20,40,.55);backdrop-filter:blur(3px)}' +
    '#fxPreviewNotice.show{display:flex}' +
    '.fx-pv-card{width:min(430px,100%);background:#fff;border-radius:20px;padding:26px 24px 22px;text-align:center;' +
      'box-shadow:0 30px 80px rgba(10,20,45,.35);font-family:inherit;color:#28344d;direction:rtl}' +
    '.fx-pv-kicker{display:inline-block;background:#fff6e0;color:#8a6114;border:1px solid #f2d79b;border-radius:999px;' +
      'padding:5px 12px;font:700 10.5px/1.2 system-ui,sans-serif;letter-spacing:.08em}' +
    '.fx-pv-title{margin:14px 0 8px;font-size:21px;line-height:1.4;color:#18274e}' +
    '.fx-pv-body{margin:0;font-size:14px;line-height:1.95;color:#4a5773}' +
    '.fx-pv-note{margin:14px 0 18px;font-size:13px;line-height:1.7;color:#71798c}' +
    '.fx-pv-ok{width:100%;border:0;border-radius:14px;padding:14px;background:#18274e;color:#fff;' +
      'font:700 14px/1 inherit;cursor:pointer}' +
    '.fx-pv-ok:hover{background:#263d73}';

  function mount() {
    if (!document.body) return;
    if (!document.getElementById('fxPreviewBadge')) {
      var st = document.createElement('style');
      st.id = 'fxPreviewStyle';
      st.textContent = CSS;
      document.head.appendChild(st);
      document.body.appendChild(buildBadge());
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();

  /* expose for the audit / verification runs */
  window.FIZIK_PREVIEW = Object.assign(window.FIZIK_PREVIEW || {}, { active: true, showNotice: showNotice, isBlocked: isBlocked });
})();
