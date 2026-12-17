/* Anonymous visit counter — kerelos-nakhla.github.io/Portfolio
   No cookies, no fingerprinting, no personal data, nothing visible on the page.
   One random ID is kept in this browser's local storage so repeat visits update
   the same row instead of adding a new one. Nothing is derived from the device. */
(function () {
  'use strict';
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbwah14_FNiiPWZJugB7rXMrGsxPshtLhiH4IIGrPe17h2FBbODVivD7AvPwb33tcFtH/exec';
  if (!ENDPOINT || ENDPOINT.indexOf('__') === 0) return;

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

  var payload = JSON.stringify({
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
})();
