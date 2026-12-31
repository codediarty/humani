/* 틴디 운영 화면 · 바탕: 로그인 · 불러오기 · 메뉴 · 창 · 날짜와 숫자. 회원 정보를 열면 서버에 기록이 남는다 */
(function () {
  'use strict';
  var d = document, w = window, root = d.getElementById('ad'), E = TD.esc, KEY = 'td_ad';
  var AD = w.AD = { H: null, T: null, tab: 'home', demo: 0, view: {}, acts: {}, chg: {}, S: { days: 14 }, E: E };
  var $ = AD.$ = function (s, r) { return (r || d).querySelector(s); }, $$ = AD.$$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var ic = AD.ic = function (n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (AD_IC[n] || '') + '</svg>'; };
  try { AD.T = localStorage.getItem(KEY) || sessionStorage.getItem(KEY); } catch (e) { /* 이번만 */ }
  function keep(t, long) { AD.T = t; try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); if (t) (long ? localStorage : sessionStorage).setItem(KEY, t); } catch (e) { /* 이번만 */ } }
  AD.renew = function (t) { var l = 0; try { l = !!localStorage.getItem(KEY); } catch (e) { /* 이번만 */ } keep(t, l); };

  /* ── 날짜(늘 한국 시각) · 숫자 ── */
  var W = '일월화수목금토', z = function (n) { return ('0' + n).slice(-2); }, k9 = AD.k9 = function (ms) { return new Date(ms + 324e5); };
  AD.now = function () { return AD.demo ? AD.H.now : Date.now(); };
  AD.day = function (ms) { return k9(ms).toISOString().slice(0, 10); };
  AD.md = function (ms) { var x = k9(ms); return (x.getUTCMonth() + 1) + '월 ' + x.getUTCDate() + '일'; };
  AD.wd = function (ms) { return W.charAt(k9(ms).getUTCDay()); };
  AD.hm = function (ms) { var x = k9(ms); return z(x.getUTCHours()) + ':' + z(x.getUTCMinutes()); };
  AD.dt = function (ms) { return ms ? AD.md(ms) + '(' + AD.wd(ms) + ') ' + AD.hm(ms) : ''; };
  AD.ago = function (ms) { var m = Math.max(0, Math.round((AD.now() - ms) / 6e4)); if (!ms) return ''; if (m < 1) return '방금'; if (m < 60) return m + '분 전'; if (m < 1440) return Math.floor(m / 60) + '시간 전'; if (m < 43200) return Math.floor(m / 1440) + '일 전'; return AD.md(ms); };
  AD.left = function (ms) { var m = Math.round((ms - AD.now()) / 6e4); return m <= 0 ? '기한 지남' : m < 60 ? m + '분 남음' : m < 2880 ? Math.floor(m / 60) + '시간 남음' : Math.floor(m / 1440) + '일 남음'; };
  AD.inp = function (ms) { return k9(ms).toISOString().slice(0, 16); };                      // datetime-local 칸에 넣는 글(한국 시각)
  AD.out = function (s) { return s ? Date.parse(s.length === 10 ? s + 'T00:00:00+09:00' : s.slice(0, 16) + ':00+09:00') : 0; };
  AD.n = function (n) { return Number(n || 0).toLocaleString('ko-KR'); };
  AD.pct = function (a, b) { return b ? Math.round(a / b * 100) + '%' : '0%'; };
  AD.place = function (a) { a = Array.isArray(a) ? a : [a]; return (a[0] || '') + (a.length > 1 ? ' 외 ' + (a.length - 1) : ''); };
  AD.age = function (i) { return (TDK.ag[i] || [''])[0]; }; AD.ch = function (k) { return TDK.ch[k] || { n: '', ti: '', c: '#eee8ff' }; };
  AD.av = function (k) { return '<span class="fc" style="--c:' + AD.ch(k).c + '"><img src="/assets/ch/' + (TDK.ch[k] ? k : 'dog') + '.webp" alt="" loading="lazy"></span>'; };

  /* ── 서버 ── */
  AD.call = function (a, o, ms) {
    if (AD.demo) return AD.fake(a, o || {});
    return TD.call(Object.assign({ a: a, t: AD.T }, o || {}), ms || 90000).catch(function (e) { if (e && e.code === 'LOGIN') { keep(null); AD.H = null; shut(); login(); } if (!e || e.code !== 'QUIET') TD.toast(e && e.msg || '다시 눌러 주세요.'); throw e; });
  };
  AD.no = function () { /* 이미 알림을 띄움 */ };
  AD.busy = function (b, p, t) { var h; if (b) { h = b.innerHTML; b.disabled = true; b.setAttribute('aria-busy', 'true'); if (t) b.textContent = t; } var f = function () { if (b && b.isConnected) { b.disabled = false; b.removeAttribute('aria-busy'); b.innerHTML = h; } }; p.then(f, f); return p; };
  /** 일을 마친 뒤: 알리고 조용히 새로 부른다 */
  AD.did = function (t, r) { if (t) TD.toast(t); $$('[data-dirty]').forEach(function (x) { x.removeAttribute('data-dirty'); }); if (d.activeElement && d.activeElement.closest('#vw')) d.activeElement.blur(); return AD.load(1).then(function () { return r; }, AD.no); };
  function decode(r) { r.users = r.users.map(function (a) { var o = {}; r.uf.forEach(function (k, i) { o[k] = a[i]; }); return o; }); r.U = {}; r.users.forEach(function (u) { r.U[u.id] = u; }); return r; }
  AD.decode = decode; var at = 0, wait = 0;
  AD.load = function (quiet) {
    if (AD.demo) { AD.draw(1); return Promise.resolve(); } if (!AD.H && !quiet) root.innerHTML = '<div class="ld"><img src="/assets/img/logo.svg" width="128" height="36" alt="틴디"><p>불러오는 중이에요</p></div>'; spin(1);
    return AD.call('ad.home').then(function (r) { var first = !AD.H; AD.H = decode(r); at = Date.now(); spin(0); if (first) shell(); if (hold()) { wait = 1; return; } AD.draw(!first); }, function (e) { spin(0); if (!AD.H && AD.T) { root.innerHTML = '<div class="ld"><img src="/assets/img/logo.svg" width="128" height="36" alt="틴디"><p>' + E(e && e.msg || '불러오지 못했어요.') + '</p><button type="button" class="b" data-do="reload">다시 불러오기</button></div>'; } throw e; });
  };
  function spin(on) { var b = $('#rf'); if (b) b.classList.toggle('on', !!on); }
  /** 글을 쓰는 중이거나 창이 떠 있으면 화면을 갈아 끼우지 않고 기다린다 */
  function hold() { var a = d.activeElement; return !!$('dialog[open]') || !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== 'search' && a.closest('#vw')) || !!$('#vw [data-dirty]'); }
  function late() { if (wait && !hold()) { wait = 0; AD.draw(1); } }
  d.addEventListener('focusout', function () { setTimeout(late, 250); });
  d.addEventListener('input', function (e) { var f = e.target.closest('[data-keep]'); if (f) f.setAttribute('data-dirty', '1'); });
  function pulse() { if (!AD.T || !AD.H || AD.demo || d.visibilityState !== 'visible') return; if (Date.now() - at > 3e5) return AD.load(1).catch(AD.no); TD.call({ a: 'ad.pulse', t: AD.T }, 30000).then(function (r) { if (r.rev !== AD.H.rev) AD.load(1).catch(AD.no); }, AD.no); }
  setInterval(pulse, 60000); d.addEventListener('visibilitychange', function () { if (d.visibilityState === 'visible' && Date.now() - at > 30000) pulse(); });

  /* ── 틀 ── */
  var TABS = [['home', '홈', 'house'], ['members', '회원', 'users'], ['review', '사진', 'badge-check'], ['match', '매칭', 'heart-handshake'], ['pay', '결제', 'credit-card', 1], ['asks', '문의', 'inbox'], ['mail', '메일', 'mail', 1], ['set', '설정', 'settings']], NAME = { home: '홈', members: '회원', review: '사진 확인', match: '매칭', pay: '프리미엄과 결제', asks: '문의와 신고', mail: '안내 메일', set: '설정' };
  var MORE = ['review', 'pay', 'mail', 'set'];
  AD.own = function () { return AD.H.me.r === 'owner'; };
  /** 프리미엄: 2 결제해서 · 1 선물로 · 0 아님 */
  AD.prem = function (u) { return u && u.pu > AD.now() ? (u.pb > AD.now() ? 2 : 1) : 0; };
  AD.todo = function () { var H = AD.H, f = function (L) { return L.filter(function (x) { return x.st === 'NEW'; }).length; }; return { review: H.users.filter(function (u) { return u.pst === 'WAIT' && u.st !== 'SUSPENDED'; }).length, ask: f(H.asks), rep: f(H.reports), asks: f(H.asks) + f(H.reports), pay: H.orders.filter(function (o) { return o.st === 'REFUND_PENDING' || o.st === 'REVIEW'; }).length }; };
  function tabs() { return TABS.filter(function (t) { return !t[3] || AD.own(); }); }
  function shell() {
    var phone = ['home', 'members', 'match', 'asks'];
    root.innerHTML = '<div class="ad"><aside class="sd"><a class="lg" href="/" target="_blank" rel="noopener" aria-label="틴디 사이트 새 창으로 열기"><img src="/assets/img/logo.svg" width="121" height="34" alt=""><span>운영</span></a><nav aria-label="운영 메뉴">' + tabs().map(function (t) { return '<a href="#' + t[0] + '" data-tab="' + t[0] + '">' + ic(t[2]) + '<span>' + t[1] + '</span><i hidden></i></a>'; }).join('') + '</nav><div class="sd-f"><p id="sv"></p><button type="button" data-do="out">' + ic('log-out') + '나가기</button></div></aside>' +
      '<div class="mn"><div id="dm"></div><header class="tp"><h1 id="tt" tabindex="-1"></h1><div class="tp-r" id="tr"></div><button type="button" class="ib" id="rf" data-do="reload" aria-label="새로 고침">' + ic('refresh-cw') + '</button></header><div id="vw"></div></div>' +
      '<nav class="bt" aria-label="운영 메뉴">' + TABS.filter(function (t) { return phone.indexOf(t[0]) >= 0; }).map(function (t) { return '<a href="#' + t[0] + '" data-tab="' + t[0] + '">' + ic(t[2]) + '<span>' + t[1] + '</span><i hidden></i></a>'; }).join('') + '<button type="button" data-do="more" data-tab="more">' + ic('ellipsis') + '<span>더 보기</span><i hidden></i></button></nav></div>';
  }
  function nav() {
    var n = AD.todo(), H = AD.H, late_ = H.tick && AD.now() - H.tick > 25 * 6e4; $$('[data-tab]').forEach(function (a) { var t = a.dataset.tab, on = t === AD.tab || (t === 'more' && MORE.indexOf(AD.tab) >= 0), c = t === 'more' ? n.pay + n.review : n[t] || 0, i = $('i', a); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); i.hidden = !c; i.textContent = c > 99 ? '99+' : c; });
    $('#sv').innerHTML = '<b class="dot ' + (late_ || !H.tick ? 'warn' : 'ok') + '"></b>' + (H.tick ? (late_ ? '예약 작업이 ' + AD.ago(H.tick) + '에 멈췄어요' : '서버가 잘 돌고 있어요') : '예약 작업을 기다리는 중') + '<small>' + AD.hm(H.now) + ' 기준, 서버 ' + E(H.v) + '</small>';
    d.title = (n.review + n.asks + n.pay ? '(' + (n.review + n.asks + n.pay) + ') ' : '') + NAME[AD.tab] + ' | 틴디 운영';
  }
  AD.draw = function (stay) { var y = w.scrollY; if (!AD.view[AD.tab] || !tabs().some(function (t) { return t[0] === AD.tab; })) AD.tab = 'home'; nav(); $('#tt').textContent = NAME[AD.tab]; $('#tr').innerHTML = ''; var v = $('#vw'); v.className = 'v-' + AD.tab; AD.view[AD.tab](v); if (stay) w.scrollTo(0, y); };
  AD.go = function (t, st) { if (st) Object.assign(AD.S, st); if (location.hash === '#' + t) { AD.tab = t; AD.draw(); w.scrollTo(0, 0); } else location.hash = t; };
  function route() { var t = (location.hash || '#home').slice(1); if (!NAME[t]) t = 'home'; AD.tab = t; if (AD.H) { shut(); AD.draw(); w.scrollTo(0, 0); $('#tt').focus({ preventScroll: true }); } }
  w.addEventListener('hashchange', route);
  AD.act = function (n, f) { AD.acts[n] = f; }; AD.on = function (n, f) { AD.chg[n] = f; };
  d.addEventListener('click', function (e) { var b = e.target.closest('[data-do]'); if (!b || b.disabled) return; var f = AD.acts[b.dataset.do]; if (f) { if (b.tagName === 'A') e.preventDefault(); f(b, e); } });
  d.addEventListener('change', function (e) { var b = e.target.closest('[data-ch]'); if (b && AD.chg[b.dataset.ch]) AD.chg[b.dataset.ch](b, e); });
  AD.act('reload', function () { AD.load(!!AD.H).catch(AD.no); });
  AD.act('go', function (b) { shut(); AD.go(b.dataset.to, b.dataset.st ? JSON.parse(b.dataset.st) : null); });
  AD.act('out', function () { keep(null); AD.H = null; AD.demo = 0; shut(); login(); });
  AD.act('more', function () { var n = AD.todo(); AD.open('<h2>더 보기</h2><nav class="mo">' + tabs().filter(function (t) { return MORE.indexOf(t[0]) >= 0; }).map(function (t) { return '<button type="button" data-do="go" data-to="' + t[0] + '">' + ic(t[2]) + '<span>' + NAME[t[0]] + '</span>' + (n[t[0]] ? '<i>' + n[t[0]] + '</i>' : '') + ic('chevron-right') + '</button>'; }).join('') + '<a href="/" target="_blank" rel="noopener">' + ic('external-link') + '<span>사이트 보기</span></a><button type="button" data-do="out">' + ic('log-out') + '<span>나가기</span></button></nav>', 'low'); });

  /* ── 창 ── */
  function dlg(cls, html) { var x = d.createElement('dialog'); x.className = cls; x.innerHTML = html; d.body.appendChild(x); x.addEventListener('close', function () { x.remove(); setTimeout(late, 50); }); x.addEventListener('click', function (e) { if (e.target === x) x.close(''); }); x.showModal(); return x; }
  AD.dlg = dlg;
  function shut() { $$('dialog[open]').forEach(function (x) { x.close(''); }); } AD.shut = shut;
  /** 옆에서 나오는 자세히 창. 열려 있으면 내용만 바꾼다 */
  AD.open = function (html, cls) { var x = $('dialog.drw[open]'); if (!x) x = dlg('drw' + (cls ? ' ' + cls : ''), '<button type="button" class="ib cl" data-do="shut" aria-label="닫기">' + ic('x') + '</button><div class="drw-i"></div>'); var i = $('.drw-i', x); i.innerHTML = html; i.scrollTop = 0; return i; };
  AD.act('shut', function (b) { b.closest('dialog').close(''); });
  /** 묻는 창: { t 제목, p 설명(html), ok 버튼, bad 위험한 일, need 적어야 하는 글 } → 확인하면 적은 값들, 그만두면 null */
  AD.ask = function (o) {
    return new Promise(function (ok) {
      var x = dlg('dlg' + (o.wide ? ' wide' : ''), '<form method="dialog"><h2>' + E(o.t) + '</h2>' + (o.p ? '<div class="dlg-b">' + o.p + '</div>' : '') + (o.need ? '<label class="f"><span>계속하려면 <b>' + o.need + '</b>이라고 적어 주세요</span><input name="need" autocomplete="off"></label>' : '') + '<p class="er" role="alert" hidden></p><div class="dlg-a"><button type="button" class="b w" data-do="shut">' + (o.no || '그만두기') + '</button><button class="b' + (o.bad ? ' bad' : '') + '">' + E(o.ok || '확인') + '</button></div></form>'), f = $('form', x), done = 0;
      f.addEventListener('submit', function (e) { e.preventDefault(); var v = {}; [].forEach.call(f.elements, function (i) { if (i.name && (i.type !== 'radio' || i.checked)) v[i.name] = i.type === 'checkbox' ? (i.checked ? 1 : 0) : i.value; }); var er = $('.er', x), bad = o.need && v.need.trim() !== o.need ? '‘' + o.need + '’이라고 적어 주세요.' : o.check ? o.check(v) : ''; if (bad) { er.textContent = bad; er.hidden = false; return; } done = 1; x.close('ok'); ok(v); });
      x.addEventListener('close', function () { if (!done) ok(null); }); var first = $('input,textarea,select', f); if (first && !o.nofocus) first.focus(); if (o.after) o.after(x);
    });
  };

  /* ── 자주 쓰는 조각 ── */
  AD.f = function (l, name, v, o) { o = o || {}; return '<label class="f"><span>' + l + '</span>' + (o.area ? '<textarea name="' + name + '" rows="' + (o.rows || 4) + '" maxlength="' + (o.max || 3000) + '" placeholder="' + E(o.ph || '') + '">' + E(v || '') + '</textarea>' : '<input name="' + name + '" type="' + (o.type || 'text') + '" value="' + E(v == null ? '' : v) + '" maxlength="' + (o.max || 100) + '" placeholder="' + E(o.ph || '') + '"' + (o.extra || '') + ' autocomplete="off">') + (o.hint ? '<small>' + o.hint + '</small>' : '') + '</label>'; };
  AD.opt = function (L, cur) { return L.map(function (x) { return '<option value="' + E(x[0]) + '"' + (String(x[0]) === String(cur) ? ' selected' : '') + '>' + E(x[1]) + '</option>'; }).join(''); };
  AD.seg = function (name, L, cur, label) { return '<div class="sg" role="group" aria-label="' + label + '">' + L.map(function (x) { return '<button type="button" data-do="' + name + '" data-v="' + E(x[0]) + '" aria-pressed="' + (String(x[0]) === String(cur)) + '">' + x[1] + (x[2] ? '<i>' + x[2] + '</i>' : '') + '</button>'; }).join('') + '</div>'; };
  AD.sw = function (name, on, t, s, ch) { return '<label class="sw"><span><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span><input type="checkbox" role="switch" name="' + name + '"' + (on ? ' checked' : '') + (ch ? ' data-ch="' + ch + '"' : '') + '></label>'; };
  AD.none = function (icn, t, s, btn) { return '<div class="nn">' + ic(icn) + '<b>' + t + '</b>' + (s ? '<p>' + s + '</p>' : '') + (btn || '') + '</div>'; };
  /** 시도별 인원이 많은 순서 */
  AD.areas = function (all) { var n = {}; AD.H.users.forEach(function (u) { var k = {}; u.ar.forEach(function (a) { k[a.split(' ')[0]] = 1; }); Object.keys(k).forEach(function (x) { n[x] = (n[x] || 0) + 1; }); }); return (all ? [['', '모든 지역']] : []).concat(['전국'].concat(Object.keys(TDK.ar)).map(function (k) { return [k, k + (n[k] ? ' ' + n[k] + '명' : ''), n[k] || 0]; }).sort(function (a, b) { return b[2] - a[2]; })); };
  AD.sx = function (r) { return '<span class="sx ' + r + '">' + (r === 'M' ? '남' : '여') + '</span>'; };

  /* ── 로그인 ── */
  function login() {
    root.innerHTML = '<div class="lgn"><form id="lf"><img src="/assets/img/logo.svg" width="142" height="40" alt="틴디"><h1>운영 화면</h1><p>정해 둔 운영자 이메일로 여섯 자리 코드를 보내 드려요.</p><label class="f"><span>운영자 이메일</span><input type="email" id="lm" autocomplete="email" inputmode="email" required></label><label class="f" id="lw" hidden><span>메일로 받은 코드</span><input id="lc" inputmode="numeric" autocomplete="one-time-code" maxlength="7" placeholder="여섯 자리"></label><label class="ck"><input type="checkbox" id="lk" checked><span>이 기기에서 30일 동안 로그인 유지</span></label><p class="er" role="alert" hidden></p><button class="b full">코드 받기</button><button type="button" class="tx" id="lr" hidden>다른 이메일로 하기</button></form></div>'; d.title = '운영 화면 | 틴디';
    var f = $('#lf'), st = 0, b = $('.b', f), er = $('.er', f), bad = function (x) { b.disabled = false; b.textContent = st ? '들어가기' : '코드 받기'; er.textContent = x && x.msg || '다시 눌러 주세요.'; er.hidden = false; };
    $('#lr').addEventListener('click', login);
    f.addEventListener('submit', function (e) {
      e.preventDefault(); er.hidden = true; var m = $('#lm').value.trim().toLowerCase(); b.disabled = true;
      if (!st) { b.textContent = '보내는 중'; TD.pow('code', m).then(function (p) { return TD.call({ a: 'code', email: m, adm: 1, ts: p.ts, n: p.n }); }).then(function () { st = 1; $('#lw').hidden = $('#lr').hidden = false; $('#lm').readOnly = true; b.disabled = false; b.textContent = '들어가기'; $('#lc').focus(); }, bad); }
      else { b.textContent = '확인하는 중'; var k = $('#lk').checked; TD.call({ a: 'login', email: m, adm: 1, keep: k ? 1 : 0, code: $('#lc').value }).then(function (r) { keep(r.t, k); AD.load().catch(AD.no); }, bad); }
    });
  }
  /* 창이 떠 있으면 알림도 그 위에 */
  var say = TD.toast; TD.toast = function (t) { say(t); var o = $('#toast'), x = $$('dialog[open]').pop() || d.body; if (o && o.parentNode !== x) x.appendChild(o); };
  AD.start = function () { route(); if (AD.T) AD.load().catch(AD.no); else login(); };
})();
