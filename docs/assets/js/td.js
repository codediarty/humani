/* 틴디 공통: 메뉴 · 아래 버튼 · 서버 부르기 · 옛 휴머나이 링크 넘기기 · 방문 수 */
(function () {
  'use strict';
  var d = document, w = window, $ = function (s, r) { return (r || d).querySelector(s); };
  // 예전 휴머나이 메일의 버튼으로 온 손님은 안내 페이지로
  try { var q = new URLSearchParams(location.search); if (location.pathname === '/' && (q.get('pass') || q.get('kcpaid') || q.get('paymentKey') || q.get('pay'))) { location.replace('/humani/' + location.search); return; } } catch (e) { /* 그대로 둠 */ }
  var hd = $('#hd'), mb = $('#mb'), mm = $('#mm');
  if (hd) { var on = function () { hd.classList.toggle('on', w.scrollY > 6); }; on(); w.addEventListener('scroll', on, { passive: true }); }
  if (mb && mm) {
    var set = function (o) { mm.classList.toggle('on', o); mb.setAttribute('aria-expanded', o); mb.setAttribute('aria-label', o ? '메뉴 닫기' : '메뉴 열기'); d.body.style.overflow = o ? 'hidden' : ''; };
    mb.addEventListener('click', function () { set(!mm.classList.contains('on')); }); d.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    mm.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  }
  var dk = $('#dock'), ft = $('.ft');
  if (dk) { var dd = function () { var y = w.scrollY, h = innerHeight, f = ft ? ft.getBoundingClientRect().top : 1e9; dk.classList.toggle('on', y > h * .9 && f > h - 40); }; w.addEventListener('scroll', dd, { passive: true }); dd(); }

  /* ── 서버 ── */
  var TD = w.TD = { api: "https://script.google.com/macros/s/AKfycbwpv4iZqN7uMs-FkapfepX4fPvn-WNXcoPOuTqWPPb1yHYtydafQV6Q02aTPWfBaEc/exec", days: '월화수목금토일', bands: ['점심', '오후', '저녁'] };
  TD.get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  TD.set = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* 저장이 막힌 브라우저 */ } };
  TD.call = function (b, ms) {
    var c = w.AbortController ? new AbortController() : null, t = c && setTimeout(function () { c.abort(); }, ms || 40000);
    return fetch(TD.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(b), redirect: 'follow', signal: c ? c.signal : undefined }).then(function (r) { return r.json(); }, function () { throw { code: 'NET', msg: '연결이 끊겼어요. 인터넷을 확인하고 다시 눌러 주세요.' }; })
      .then(function (r) { if (!r.ok) throw r; return r; }).finally(function () { clearTimeout(t); });
  };
  TD.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  TD.copy = function (t) { var f = function () { var a = d.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; d.body.appendChild(a); a.select(); try { d.execCommand('copy'); } catch (e) { /* 못 함 */ } a.remove(); }; return navigator.clipboard && w.isSecureContext ? navigator.clipboard.writeText(t).catch(f) : Promise.resolve(f()); };
  TD.toast = function (t) { var o = $('#toast'); if (!o) { o = d.createElement('div'); o.id = 'toast'; o.setAttribute('role', 'status'); o.style.cssText = 'position:fixed;left:50%;bottom:92px;transform:translateX(-50%);background:#16141b;color:#fff;padding:13px 20px;border-radius:14px;font-size:15.5px;font-weight:600;z-index:99;width:max-content;max-width:calc(100vw - 36px);line-height:1.5;text-align:center;box-shadow:0 18px 40px -16px rgba(0,0,0,.5)'; d.body.appendChild(o); } o.textContent = t; o.hidden = false; clearTimeout(o._t); o._t = setTimeout(function () { o.hidden = true; }, 3400); };
  /* 요일 × 시간대 21칸: 번호 = 요일(월 0) × 3 + 시간대 */
  TD.name = function (i) { return TD.days.charAt(Math.floor(i / 3)) + ' ' + TD.bands[i % 3]; };
  TD.names = function (p, n) { var a = []; for (var i = 0; i < 21; i++) if (p.charAt(i) === '1') a.push(TD.name(i)); return n && a.length > n ? a.slice(0, n).join(', ') + ' 외 ' + (a.length - n) + '칸' : a.join(', '); };
  TD.grid = function (el, val, fn) {
    var p = /^[01]{21}$/.test(val || '') ? val.split('') : '000000000000000000000'.split(''), B = [].slice.call(el.querySelectorAll('button[data-i]'));
    var paint = function () { B.forEach(function (b) { b.setAttribute('aria-pressed', p[+b.dataset.i] === '1'); }); };
    el.addEventListener('click', function (e) { var b = e.target.closest('button[data-i]'); if (!b) return; var i = +b.dataset.i; p[i] = p[i] === '1' ? '0' : '1'; paint(); fn(p.join(''), b, i); });
    el.addEventListener('keydown', function (e) { var b = e.target.closest('button[data-i]'), k = { ArrowLeft: -3, ArrowRight: 3, ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!b || !k) return; var i = +b.dataset.i, n = i + k; if (n < 0 || n > 20 || (Math.abs(k) === 1 && Math.floor(n / 3) !== Math.floor(i / 3))) return; e.preventDefault(); var t = el.querySelector('[data-i="' + n + '"]'); if (t) t.focus(); });
    paint(); return { get: function () { return p.join(''); } };
  };
  /* 자동 신청을 막는 작은 계산: SHA-256(글|메일|때|번호)의 앞 네 자리가 0 이 될 때까지 */
  TD.pow = function (a, email) {
    var ts = Date.now(), pre = a + '|' + email + '|' + ts + '|';
    return new Promise(function (ok) { var n = 0; (function go() { var end = Date.now() + 24; while (Date.now() < end) { for (var i = 0; i < 40; i++) { if (sha(pre + n) === 0) return ok({ ts: ts, n: n }); n++; } } setTimeout(go, 0); })(); });
  };
  var K = [], H0 = []; (function () { var n = 0, p = 2, f = function (x) { return ((x - Math.floor(x)) * 4294967296) | 0; }; while (n < 64) { var ok = true; for (var i = 2; i * i <= p; i++) if (p % i === 0) { ok = false; break; } if (ok) { if (n < 8) H0[n] = f(Math.pow(p, .5)); K[n++] = f(Math.pow(p, 1 / 3)); } p++; } })();
  function sha(s) {   // 앞 16비트만 돌려준다
    var u = unescape(encodeURIComponent(s)), l = u.length, N = ((l + 8 >> 6) + 1) * 16, M = new Int32Array(N), H = H0.slice(), W = new Int32Array(64), i, j;
    for (i = 0; i < l; i++) M[i >> 2] |= u.charCodeAt(i) << (24 - i % 4 * 8); M[l >> 2] |= 0x80 << (24 - l % 4 * 8); M[N - 1] = l * 8;
    for (i = 0; i < N; i += 16) {
      var a = H[0], b = H[1], c = H[2], e = H[3], f = H[4], g = H[5], h = H[6], k = H[7];
      for (j = 0; j < 64; j++) {
        if (j < 16) W[j] = M[i + j]; else { var x = W[j - 15], y = W[j - 2]; W[j] = (((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ x >>> 3) + W[j - 7] + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ y >>> 10) + W[j - 16]) | 0; }
        var t1 = (k + ((f >>> 6 | f << 26) ^ (f >>> 11 | f << 21) ^ (f >>> 25 | f << 7)) + (f & g ^ ~f & h) + K[j] + W[j]) | 0, t2 = (((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + (a & b ^ a & c ^ b & c)) | 0;
        k = h; h = g; g = f; f = (e + t1) | 0; e = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = H[0] + a | 0; H[1] = H[1] + b | 0; H[2] = H[2] + c | 0; H[3] = H[3] + e | 0; H[4] = H[4] + f | 0; H[5] = H[5] + g | 0; H[6] = H[6] + h | 0; H[7] = H[7] + k | 0;
    }
    return H[0] >>> 16;
  }
  TD._sha = sha;
  /* 메일 주소 @ 뒤 오타 알려 주기 */
  TD.mailFix = function (e) {
    var m = /^([^@\s]+)@([^@\s]+)$/.exec(e); if (!m) return ''; var D = m[2].toLowerCase(), G = ['naver.com', 'gmail.com', 'daum.net', 'hanmail.net', 'nate.com', 'kakao.com', 'icloud.com', 'outlook.com', 'hotmail.com'], X = { 'naver.co.kr': 'naver.com', 'naver.net': 'naver.com', 'gmail.co.kr': 'gmail.com', 'gmail.net': 'gmail.com', 'hanmail.com': 'hanmail.net', 'daum.com': 'daum.net' };
    if (G.indexOf(D) >= 0 || /^(mail|email|ymail|me|mac|live|msn|aol|yahoo)\./.test(D)) return ''; if (X[D]) return m[1] + '@' + X[D];
    var one = function (a, b) { if (Math.abs(a.length - b.length) > 1 || a === b) return false; var i = 0; while (a[i] === b[i]) i++; var s = a.slice(i), t = b.slice(i); return s.slice(1) === t.slice(1) || s.slice(1) === t || s === t.slice(1) || (s[0] === t[1] && s[1] === t[0] && s.slice(2) === t.slice(2)); };
    var h = G.filter(function (g) { return one(D, g); }); return h.length === 1 ? m[1] + '@' + h[0] : '';
  };
  /* 어디서 왔는지(링크에 붙은 표시만) */
  try { var u = new URLSearchParams(location.search), sr = ['utm_source', 'utm_campaign', 'r'].map(function (k) { return u.get(k) ? k.replace('utm_', '') + '=' + u.get(k).slice(0, 24) : ''; }).filter(Boolean).join('&'); if (sr) TD.set('td_src', sr); else if (!TD.get('td_src') && d.referrer) { var rh = new URL(d.referrer).hostname.replace(/^www\./, ''); if (rh && rh !== location.hostname) TD.set('td_src', 'from=' + rh.slice(0, 40)); } } catch (e) { /* 넘어감 */ }

  /* 운영 화면에서 바꾸는 것(공지 한 줄 · 신청 멈춤)을 받아 오면서 이 페이지를 한 번 센다. 누구인지 알 수 있는 값은 보내지 않는다 */
  var ST = null, WQ = [], P = location.pathname, real = w.__hit || (/(^|\.)humanai\.io\.kr$/.test(location.hostname) && !navigator.webdriver && !/bot|crawl|spider|slurp|lighthouse|headless|facebookexternalhit|yeti|daumoa/i.test(navigator.userAgent || ''));
  TD.state = function (f) { if (ST) f(ST); else WQ.push(f); };
  function got(s, save) { if (!s || s.apply === undefined) return; ST = { apply: s.apply, msg: s.msg, note: s.note, vt: s.vt }; if (save) try { sessionStorage.setItem('td_st', JSON.stringify(ST)); } catch (e) { /* 이번만 */ } bar(ST.note); WQ.splice(0).forEach(function (f) { f(ST); }); }
  TD.state(function (s) { if (s.vt) [].forEach.call(d.querySelectorAll('[data-try]'), function (x) { x.hidden = false; }); });      // 가상 인물과 연습을 방문자에게도 열어 두었을 때만 보이는 안내
  function bar(n) { var o = $('.nb'), h; if (o) o.remove(); if (!n || !n.t || !hd) return; h = d.createElement(n.u ? 'a' : 'p'); h.className = 'nb'; h.textContent = n.t; if (n.u && /^(\/(?!\/)|https:\/\/)/.test(n.u)) h.href = n.u; hd.parentNode.insertBefore(h, hd); }
  TD.ev = function (e) { if (!real) return; try { if (sessionStorage.getItem('td_' + e)) return; sessionStorage.setItem('td_' + e, '1'); fetch(TD.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ a: 'hit', e: e }), keepalive: true }).catch(function () { /* 넘어감 */ }); } catch (x) { /* 넘어감 */ } };
  try {
    if (real && !/^\/(app|admin|humani|humanize)\//.test(P)) {
      try { got(JSON.parse(sessionStorage.getItem('td_st') || 'null')); } catch (e) { /* 새로 받음 */ }
      var dy = new Date(Date.now() + 324e5).toISOString().slice(0, 10), nw = TD.get('td_day') !== dy ? 1 : 0, fr = ''; try { fr = d.referrer ? new URL(d.referrer).hostname.replace(/^www\./, '') : ''; } catch (e) { fr = ''; } if (fr === location.hostname.replace(/^www\./, '')) fr = ''; var us = nw && /[?&]utm_source=([a-z0-9.\-]{3,24})/i.exec(location.search); if (us) fr = us[1].toLowerCase();
      setTimeout(function () { if (nw) TD.set('td_day', dy); fetch(TD.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ a: 'hit', p: P, n: nw, r: fr }), keepalive: true }).then(function (r) { return r.json(); }).then(function (r) { got(r, 1); }).catch(function () { /* 넘어감 */ }); }, 700);
    }
  } catch (e) { /* 없어도 됨 */ }

  /* 방문 수: 무작위 번호 · 본 페이지 주소 · 들어온 사이트 이름만. 회원 화면에서는 보내지 않음 */
  try {
    if (w.__lv || /^\/(app|admin|apply)\//.test(location.pathname)) return; w.__lv = 1;
    var N = navigator, L = location, U = "https://script.google.com/macros/s/AKfycbynqa4gSpMjYlnOHPH6xaM3d2vys7aVMJHLuxQL_9osna0026p-Z6uywH2d4d0fzUbK_w/exec", host = L.hostname.replace(/^www\./, '');
    if (N.webdriver || /bot|crawl|spider|slurp|lighthouse|headless|facebookexternalhit|yeti|daumoa/i.test(N.userAgent || '') || host !== 'humanai.io.kr') return;
    var v = TD.get('lv_id'), f1 = 0; if (!v) { v = (Math.random().toString(36).slice(2, 10) + Date.now().toString(36)).slice(0, 16); f1 = 1; }
    var day = new Date(Date.now() + 324e5).toISOString().slice(0, 10), n1 = TD.get('lv_day') !== day ? 1 : 0, rf = ''; try { rf = d.referrer ? new URL(d.referrer).hostname.replace(/^www\./, '') : ''; } catch (e) { rf = ''; } if (rf === host) rf = '';
    var send = function (t, x) { var z = U + '?a=h&t=' + t + '&s=' + encodeURIComponent(host) + '&v=' + v + '&p=' + encodeURIComponent(L.pathname.slice(0, 80)) + (x || ''); try { if (N.sendBeacon && N.sendBeacon(z)) return; } catch (e) { /* 아래로 */ } try { fetch(z, { method: 'POST', mode: 'no-cors', keepalive: true }); } catch (e) { /* 넘어감 */ } };
    var c1 = 0, on1 = false, start = function () { if (on1) return; on1 = true; if (f1) TD.set('lv_id', v); if (n1) TD.set('lv_day', day); send('v', '&n=' + n1 + '&f=' + f1 + '&r=' + encodeURIComponent(rf)); var tm = setInterval(function () { if (d.visibilityState !== 'visible') return; if (++c1 > 120) return clearInterval(tm); send('h'); }, 30000); };
    d.addEventListener('visibilitychange', function () { if (on1) send(d.visibilityState === 'visible' ? 'h' : 'x'); }); w.addEventListener('pagehide', function () { if (on1) send('x'); });
    if (d.prerendering) d.addEventListener('prerenderingchange', function () { setTimeout(start, 300); }, { once: true }); else setTimeout(start, 300);
  } catch (e) { /* 방문 수는 없어도 됨 */ }
})();
