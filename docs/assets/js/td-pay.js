/* 틴디 결제 도우미. 성균관컨설팅 상점(skkc.co.kr)의 공통 코드가 이 파일을 부른다.
   틴디 상품의 주문서일 때만 일하고, 다른 상품의 주문서와 쪽에는 손대지 않는다.
   1. 틴디에서 가져온 표로 별명과 이메일을 채운다. 손님은 연락처만 적으면 된다
   2. 결제사가 소개팅 상품을 받는다고 답한 방법만 남긴다. 지금은 토스페이뿐이고, 신용카드와 계좌이체는 틴디 운영 화면에서 켠다(서버의 card)
   3. 결제가 끝나면 틴디로 돌아간다. 결제했는지는 틴디 서버가 상점 주문을 보고 따로 확인한다
   4. 다날 본인인증을 마친 분은 이 상품 쪽으로 돌아온다. 바로 틴디로 보낸다. 확인됐는지는 틴디 서버가 다날에 따로 묻는다 */
(function () {
  'use strict';
  try {
    var d = document, w = window, L = location, P = L.pathname, src = d.currentScript && d.currentScript.src || '', IDX = (/[?&]idx=(\d+)/.exec(src) || [])[1] || '276', API = 'https://script.google.com/macros/s/AKfycbwpv4iZqN7uMs-FkapfepX4fPvn-WNXcoPOuTqWPPb1yHYtydafQV6Q02aTPWfBaEc/exec', HOME = 'https://humanai.io.kr/app/', KEY = 'td_pay', Q = new URLSearchParams(L.search), FAST = { OPM09: 1 }, MORE = ['OPM02', 'OPM04'], TK = /[?&]td=(td[a-z0-9]{26})(?:&|$)/;
    var get = function () { try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); return o && Date.now() - o.t < 6 * 36e5 ? o : null; } catch (e) { return null; } };
    var put = function (o) { try { if (o) localStorage.setItem(KEY, JSON.stringify(o)); else localStorage.removeItem(KEY); } catch (e) { /* 저장이 막힌 브라우저: 표 없이도 손님이 적으면 된다 */ } };
    var ask = function (k) { return fetch(API, { method: 'POST', body: JSON.stringify({ a: 'tk', k: k }) }).then(function (r) { return r.json(); }).then(function (r) { return r && r.ok ? r : null; }, function () { return null; }); };

    var cover = function (t, u, ms) {
      var b = d.createElement('div'); b.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:#fff;color:#16141b;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;text-align:center;padding:24px;font-family:Pretendard,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;letter-spacing:-.03em';
      b.innerHTML = '<p style="font-size:26px;font-weight:800;line-height:1.4;margin:0">' + t + '</p><a style="display:inline-block;background:#602bfa;color:#fff;border-radius:99px;padding:17px 34px;font-size:18px;font-weight:700;text-decoration:none">틴디로 돌아가기</a>'; b.lastChild.href = u;
      (d.body || d.documentElement).appendChild(b); setTimeout(function () { L.replace(u); }, ms);
    };

    /* 본인인증을 마쳤거나 그만두고 돌아온 때 */
    var V = /[?&]td_idv=([01])(?:&|$)/.exec(L.search); if (V && /^\/shop_view/.test(P)) { cover(V[1] === '1' ? '확인하고 있어요<br>틴디로 돌아갈게요' : '틴디로 돌아가고 있어요', HOME + '?idv=' + V[1], 0); return; }

    /* 상품 쪽을 지나갈 때: 표를 적어 두고 채울 것을 미리 받아 둔다 */
    if (/^\/shop_view/.test(P)) {
      var m = TK.exec(L.search); if (!m || Q.get('idx') !== IDX) return; var s = { k: m[1], t: Date.now() }; put(s);
      ask(s.k).then(function (r) { var o = get(); if (r && o && o.k === s.k && !o.e) { o.e = r.e; o.n = r.n; o.d = r.card; put(o); } }); return;
    }

    /* 결제가 끝난 쪽 */
    if (/^\/shop_payment_complete/.test(P)) {
      var o = get(), c = Q.get('order_code') || '', n = (Q.get('order_no') || '').replace(/\D/g, ''); if (!o || !o.no || !((c && o.c === c) || (n && o.no === n) || (!c && !n && Date.now() - o.t < 36e5))) return;
      var u = HOME + '?o=' + o.no; put(null); var show = function () { cover('결제가 끝났어요<br>틴디로 돌아가고 있어요', u, 900); }; if (d.body) show(); else d.addEventListener('DOMContentLoaded', show); return;
    }
    if (!/^\/shop_payment\/?$/.test(P)) return;

    /* 주문서 */
    var T = get(), r = TK.exec(d.referrer || ''), on = 0, box = null, asked = 0, tm = 0; if (r && (!T || T.k !== r[1])) T = { k: r[1], t: Date.now() };
    var all = function (q) { return Array.prototype.slice.call(d.querySelectorAll(q)); }, mine = function () { return all('main a[href*="shop_view"]').some(function (a) { return new RegExp('[?&]idx=' + IDX + '(?:&|$)').test(a.getAttribute('href') || ''); }); };
    var set = function (f, v) { try { Object.getOwnPropertyDescriptor(Object.getPrototypeOf(f), 'value').set.call(f, v); } catch (e) { f.value = v; } ['input', 'change', 'blur'].forEach(function (k) { f.dispatchEvent(new Event(k, { bubbles: true })); }); };
    var note = function () {
      var h = d.querySelector('main'); if (!h || box && box.isConnected) return; if (!box) { box = d.createElement('div'); box.id = 'tdPay'; box.innerHTML = '<b></b><span></span>'; box.firstChild.textContent = '틴디 프리미엄 30일 결제예요'; } h.insertBefore(box, h.firstChild);
    };
    var say = function (t) { if (box && box.lastChild.textContent !== t) box.lastChild.textContent = t; };
    var fill = function () {
      if (!T) { say('이메일 칸에 틴디에 가입한 이메일을 적어 주세요. 결제가 끝나면 틴디로 돌아가요.'); return; }
      if (T.e) { [['ordererName', T.n], ['ordererEmail', T.e]].forEach(function (q) { var f = d.querySelector('input[name="' + q[0] + '"]'); if (f && q[1] && !f.value.trim() && !f.hasAttribute('data-td')) { f.setAttribute('data-td', '1'); set(f, q[1]); } }); say('연락처만 적으면 끝나요. 저절로 다시 결제되지 않고, 결제하면 틴디로 바로 돌아가요.'); return; }
      if (!asked) { asked = 1; say('가입한 이메일을 불러오고 있어요.'); ask(T.k).then(function (x) { if (x) { T.e = x.e; T.n = x.n; T.d = x.card; put(T); run(); } else { T = null; fill(); } }); }
    };
    var pays = function () {
      if (T && T.d) MORE.forEach(function (k) { FAST[k] = 1; });
      var L0 = all('input[type=radio][name=method]'); if (!L0.length || !L0.some(function (i) { return FAST[i.value.split('|')[0]]; })) return; var f = L0[0].closest('fieldset'), first = null, bad = false, v = 0;
      L0.forEach(function (i) { var ok = !!FAST[i.value.split('|')[0]], c = i; while (f && c.parentElement && c.parentElement !== f) c = c.parentElement; if (ok) { first = first || i; if (c.style.display === 'none') c.style.removeProperty('display'); } else { if (c.style.display !== 'none') c.style.setProperty('display', 'none', 'important'); if (i.checked) bad = true; } });
      if (f) Array.prototype.forEach.call(f.children, function (c) { var y = getComputedStyle(c); if (y.display === 'inline-block') { c.style.setProperty('margin-left', v % 2 ? '8px' : '0px', 'important'); v++; } }); if (bad && first) (first.closest('label') || first).click();
    };
    var run = function () {
      if (!on) { if (!mine()) return; on = 1; d.documentElement.classList.add('td-pay'); var y = d.createElement('style'); y.textContent = 'html.td-pay #ch-plugin,html.td-pay .sgk-hd__badge{display:none!important}#tdPay{background:#ede9ff;color:#16141b;border-radius:20px;padding:17px 20px;margin:0 0 14px;font-size:15px;line-height:1.55;letter-spacing:-.03em}#tdPay b{display:block;font-size:17px;font-weight:800}#tdPay span{color:#4b4857}html.td-pay [data-amtok-mail]::before{content:"이메일 (틴디에 가입한 주소)"!important}html.td-pay input[name=ordererCall]{border-color:#602bfa!important;box-shadow:0 0 0 1px #602bfa!important}@media(max-width:767px){#tdPay{margin:0 14px 14px}}'; d.head.appendChild(y); var c = Q.get('order_code') || '', n = (Q.get('order_no') || '').replace(/\D/g, ''); if (T) { T.c = c; T.no = n; T.t = Date.now(); put(T); } else put({ k: '', t: Date.now(), c: c, no: n }); }
      note(); fill(); pays(); all('button').forEach(function (b) { if (/결제하기/.test(b.textContent || '') && b.style.backgroundColor !== 'rgb(96, 43, 250)') b.style.setProperty('background-color', 'rgb(96, 43, 250)', 'important'); });
    };
    new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(run, 80); }).observe(d.documentElement, { childList: true, subtree: true }); if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', run); else run();
  } catch (e) { /* 상점의 원래 주문서가 그대로 남는다 */ }
})();
