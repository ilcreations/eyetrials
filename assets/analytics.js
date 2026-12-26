/* Cookie choice and Google Analytics for the website pages (home, privacy, support).
   Nothing is loaded from Google until the visitor presses Accept.
   This file is not used inside game-web/, and it never touches the camera or the game. */
(function () {
  'use strict';
  var KEY = 'et.consent';            // 'yes' or 'no', kept in this browser
  var TAG = 'GTM-5R4Q6VXR';
  var choice = null, loaded = false, bar = null;

  try { choice = localStorage.getItem(KEY); } catch (e) {}
  if (choice !== 'yes' && choice !== 'no') choice = null;

  function remember(v) { choice = v; try { localStorage.setItem(KEY, v); } catch (e) {} }

  function loadTag() {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + TAG;
    document.head.appendChild(s);
  }

  // Remove the Google Analytics cookies after a visitor changes their mind
  function clearCookies() {
    var parts = location.hostname.split('.'), domains = [''];
    for (var i = 0; i < parts.length - 1; i++) domains.push('; domain=.' + parts.slice(i).join('.'));
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name.indexOf('_ga') !== 0) return;
      domains.forEach(function (d) { document.cookie = name + '=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT' + d; });
    });
  }

  function accept() { remember('yes'); hide(); loadTag(); }
  function decline() {
    var wasOn = loaded;
    remember('no'); hide(); clearCookies();
    if (wasOn) location.reload();    // the only sure way to stop a tag that is already running
  }

  /* ---------- Clicks worth counting: any element with data-track ---------- */
  document.addEventListener('click', function (e) {
    if (!loaded || !e.target.closest) return;
    var el = e.target.closest('[data-track]');
    if (el) window.gtag('event', el.getAttribute('data-track'), { placement: el.getAttribute('data-where') || '' });
  });

  /* ---------- The banner ---------- */
  var CSS =
    '.ck{position:fixed;z-index:50;left:16px;bottom:16px;bottom:calc(16px + env(safe-area-inset-bottom));width:min(430px,calc(100vw - 32px));' +
    'padding:16px 18px;border-radius:16px;background:#0b2415;border:1.5px solid rgba(31,209,122,.45);box-shadow:0 18px 50px rgba(0,0,0,.7);' +
    'color:#ecfff2;font:400 14px/1.5 Sora,system-ui,sans-serif}' +
    '.ck p{margin:0;color:#cfe6d8}.ck a{color:#ffc531}' +
    '.ck div{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}' +
    '.ck button{font:700 14px/1.2 Sora,system-ui,sans-serif;min-height:44px;padding:10px 12px;border-radius:999px;cursor:pointer;' +
    'color:#ecfff2;background:#030806;border:1.5px solid #ecfff2}' +
    '.ck button:hover{background:#ecfff2;color:#06140c}' +
    '.ck button:focus-visible{outline:3px solid #ffc531;outline-offset:3px}' +
    /* Wide screens: a slim bar along the bottom, so it does not sit on the Play button */
    '@media(min-width:760px){.ck{left:50%;transform:translateX(-50%);width:min(860px,calc(100vw - 32px));padding:12px 14px 12px 20px;' +
    'display:flex;align-items:center;gap:20px}.ck[hidden]{display:none}.ck p{flex:1}.ck div{margin-top:0;grid-template-columns:120px 120px}}';

  function show(focus) {
    if (!bar) {
      var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
      var privacy = /\/(privacy|support)\//.test(location.pathname) ? '../privacy/' : 'privacy/';
      if (location.protocol === 'file:') privacy += 'index.html';
      bar = document.createElement('section');
      bar.className = 'ck';
      bar.setAttribute('aria-label', 'Cookie choice');
      bar.innerHTML =
        '<p><span></span> The game works the same either way. <a href="' + privacy + '">Privacy policy</a></p>' +
        '<div><button type="button" data-ck="no">Decline</button><button type="button" data-ck="yes">Accept</button></div>';
      bar.addEventListener('click', function (e) {
        var v = e.target.getAttribute && e.target.getAttribute('data-ck');
        if (v === 'yes') accept(); else if (v === 'no') decline();
      });
      document.body.appendChild(bar);
    }
    bar.querySelector('span').textContent =
      choice === 'yes' ? 'You accepted Google Analytics cookies, which we use to count visits to this website.' :
      choice === 'no' ? 'You declined Google Analytics cookies, which we would use to count visits to this website.' :
      'May we use Google Analytics cookies to count visits to this website?';
    bar.hidden = false;
    if (focus) bar.querySelector('button').focus();
  }
  function hide() { if (bar) bar.hidden = true; }

  /* ---------- Start ---------- */
  function start() {
    [].forEach.call(document.querySelectorAll('[data-cookie-settings]'), function (b) {
      b.addEventListener('click', function () { show(true); });
    });
    if (choice === 'yes') loadTag();
    else if (choice === null) show(false);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
