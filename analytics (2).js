/* Anonymous visit counter + interaction signals — kerelos-nakhla.github.io/Portfolio
   No cookies, no fingerprinting, no personal data, nothing visible on the page,
   no third-party scripts. One random ID is kept in this browser's local storage so
   repeat visits update the same row instead of adding a new one. Nothing is derived
   from the device. Everything below runs in the background and never blocks the page. */
(function () {
  'use strict';
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbwah14_FNiiPWZJugB7rXMrGsxPshtLhiH4IIGrPe17h2FBbODVivD7AvPwb33tcFtH/exec';
  if (!ENDPOINT || ENDPOINT.indexOf('__') === 0) return;

 /* Visits made by the site owner's own assistant, while it checks the live page,
    are not counted. Open the site once with ?pv_off=1 and this browser remembers
    it (a pv_off cookie, plus a local storage copy); self-identifying automation
    is skipped too. Ordinary visitors never carry either, get no cookie from this
    and are counted exactly as before. */
 var off = false;
 try {
 off = document.cookie.indexOf('pv_off=1') !== -1 || localStorage.getItem('pv_off') === '1';
 if (/(^|[?&])pv_off=1(&|$)/.test(location.search)) {
 document.cookie = 'pv_off=1;path=/;max-age=31536000;samesite=lax';
 try { localStorage.setItem('pv_off', '1'); } catch (e2) {}
 off = true;
 }
 } catch (e) { off = false; }
 if (off || navigator.webdriver === true) return;

  var id;
  try { id = localStorage.getItem('pv_id'); } catch (e) { id = null; }
  if (!id || !/^[a-f0-9]{16}$/.test(id)) {
    var buf = new Uint8Array(8);
    var c = window.crypto || window.msCrypto;
    if (c && c.getRandomValues) { c.getRandomValues(buf); }
    else { for (var i = 0; i < 8; i++) { buf[i] = Math.floor(Math.random() * 256); } }
    id = Array.prototype.map.call(buf, function (b) {
      return ('0' + b.toString(16)).slice(-2);
    }).join('');
    try { localStorage.setItem('pv_id', id); } catch (e) {}
  }

  var ua = navigator.userAgent || '';
  var device = /iPad|Tablet|PlayBook|Silk|Android(?!.*Mobile)/i.test(ua) ? 'Tablet'
    : (/Mobi|iPhone|iPod|Android/i.test(ua) ? 'Mobile' : 'Desktop');
  var browser = /Edg\//.test(ua) ? 'Edge'
    : /OPR\/|Opera/.test(ua) ? 'Opera'
    : /SamsungBrowser/.test(ua) ? 'Samsung Internet'
    : /Chrome\/|CriOS/.test(ua) ? 'Chrome'
    : /Firefox\/|FxiOS/.test(ua) ? 'Firefox'
    : /Safari\//.test(ua) ? 'Safari' : 'Other';
  var os = /Windows NT/.test(ua) ? 'Windows'
    : /iPhone|iPad|iPod/.test(ua) ? 'iOS'
    : /Android/.test(ua) ? 'Android'
    : /Mac OS X/.test(ua) ? 'macOS'
    : /Linux/.test(ua) ? 'Linux' : 'Other';

  var ref = document.referrer || '';
  var host = '';
  if (ref) {
    var m = /^[a-z][a-z0-9+.-]*:\/\/([^\/?#]+)/i.exec(ref);
    if (m) { host = m[1].toLowerCase().replace(/:\d+$/, '').replace(/^www\./, ''); }
  }
  var source = 'Direct';
  if (host) {
    if (/linkedin\./.test(host)) source = 'LinkedIn';
    else if (/google\./.test(host)) source = 'Google';
    else if (/bing\.|duckduckgo\.|yahoo\.|yandex\./.test(host)) source = 'Search';
    else if (/github\.(io|com)/.test(host)) source = 'GitHub';
    else if (host === location.hostname) source = 'Internal';
    else source = host;
  }

  var tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}

  function post(obj) {
    var payload;
    try { payload = JSON.stringify(obj); } catch (e) { return; }
    try {
      var blob = new Blob([payload], { type: 'text/plain;charset=UTF-8' });
      if (navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, blob)) return;
    } catch (e) {}
    try {
      fetch(ENDPOINT, {
        method: 'POST',
        mode: 'no-cors',
        keepalive: true,
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: payload
      }).catch(function () {});
    } catch (e) {}
  }

  /* ---- one page view (unchanged shape, v1) ---- */
  post({
    id: id,
    page: location.pathname,
    source: source,
    host: host,
    tz: tz,
    lang: (navigator.language || '').slice(0, 12),
    device: device,
    browser: browser,
    os: os,
    screen: (window.screen ? screen.width + 'x' + screen.height : ''),
    v: 1
  });

  /* ---- interaction signals (v2): which project was opened, which link was
     clicked, and how long / how far the visit went. Same anonymous ID, no extra
     data about the person, nothing rendered on the page. ---- */
  try {
    var sent = false;
    var started = (window.performance && performance.now) ? performance.now() : Date.now();
    var maxScroll = 0;
    var hideTimer = null;

    function event(kind, extra) {
      var o = { kind: 'event', id: id, page: location.pathname, ev: kind, v: 2 };
      if (extra) { for (var k in extra) { if (Object.prototype.hasOwnProperty.call(extra, k)) o[k] = extra[k]; } }
      post(o);
    }

    function depth() {
      var doc = document.documentElement;
      var h = Math.max(doc ? doc.scrollHeight : 0, document.body ? document.body.scrollHeight : 0);
      var seen = (window.pageYOffset || doc.scrollTop || 0) + (window.innerHeight || 0);
      if (h <= 0) return 0;
      var pct = Math.round(seen / h * 100);
      return pct > 100 ? 100 : (pct < 0 ? 0 : pct);
    }

    function onScroll() {
      var d = depth();
      if (d > maxScroll) maxScroll = d;
    }

    function finish() {
      if (sent) return;
      sent = true;
      var now = (window.performance && performance.now) ? performance.now() : Date.now();
      var secs = Math.round((now - started) / 1000);
      if (!(secs >= 1)) secs = 1;
      if (secs > 7200) secs = 7200;
      onScroll();
      event('session', { secs: secs, scroll: maxScroll });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    document.addEventListener('click', function (e) {
      try {
        var el = e.target;
        if (!el || !el.closest) { return; }

        var demo = el.closest('[data-demo-project]');
        if (demo) {
          var card = demo.closest('.project-card');
          var h3 = card ? card.querySelector('h3') : null;
          var pname = (h3 && h3.textContent ? h3.textContent : (demo.getAttribute('data-demo-project') || '')).replace(/\s+/g, ' ').trim();
          if (pname) { event('project', { name: pname.slice(0, 60) }); }
          return;
        }

        var big = el.closest('.gallery-enlarge-btn');
        if (big) {
          var card2 = big.closest('.project-card');
          var h32 = card2 ? card2.querySelector('h3') : null;
          var pname2 = (h32 && h32.textContent ? h32.textContent : '').replace(/\s+/g, ' ').trim();
          if (pname2) { event('project', { name: pname2.slice(0, 60) }); }
          return;
        }

        var a = el.closest('a[href]');
        if (!a) { return; }
        var href = a.getAttribute('href') || '';
        if (!href || href.charAt(0) === '#') { return; }
        if (/^mailto:/i.test(href)) { event('link', { name: 'Email' }); return; }
        if (/^tel:/i.test(href)) { event('link', { name: 'Phone' }); return; }
        var abs;
        try { abs = new URL(a.href, location.href); } catch (err) { return; }
        if (abs.protocol !== 'http:' && abs.protocol !== 'https:') { return; }
        var h = abs.hostname.toLowerCase().replace(/^www\./, '');
        if (h === location.hostname.toLowerCase()) {
          if (/\.pdf$/i.test(abs.pathname)) { event('link', { name: 'CV download' }); }
          return;
        }
        if (/\.pdf$/i.test(abs.pathname)) { event('link', { name: 'CV download' }); return; }
        if (h === 'github.com' || /\.github\.io$/.test(h)) { event('link', { name: 'GitHub' }); return; }
        if (h === 'linkedin.com' || /\.linkedin\.com$/.test(h)) { event('link', { name: 'LinkedIn' }); return; }
        event('link', { name: h.slice(0, 60) });
      } catch (err) {}
    }, true);

    window.addEventListener('pagehide', finish);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') {
        hideTimer = setTimeout(finish, 5000);
      } else if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = null;
      }
    });
  } catch (e) {}
})();
