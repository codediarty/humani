/* 시작하기: 카드 열 장 → 결과 → 성별, 나이대, 지역, 이메일. 묻는 말은 나와 잘 맞는 캐릭터가 한다 */
(function () {
  'use strict';
  function ro(t) { var c = (t.charCodeAt(t.length - 1) - 44032) % 28; return c && c !== 8 ? '으로' : '로'; }      // 곰으로 · 수달로 · 여우로
  var d = document, w = window, el = d.getElementById('ap'), K = w.TDK, E = TD.esc, A = null, R = null, busy = 0, S = { ag: '', role: '', wa: null, ar: [], em: '' }, at = -1, Q = new URLSearchParams(location.search);
  try { S = Object.assign(S, JSON.parse(sessionStorage.getItem('td_ap') || '{}')); } catch (e) { /* 새로 시작 */ }
  function keep() { try { sessionStorage.setItem('td_ap', JSON.stringify(S)); } catch (e) { /* 이번 화면만 */ } }
  function $(s) { return el.querySelector(s); }
  (Q.get('ar') || '').split(',').forEach(function (a) { var i = a.indexOf(' '), x = i < 0 ? a : a.slice(0, i), y = i < 0 ? '' : a.slice(i + 1); if ((a === '전국' || (K.ar[x] && (!y || K.ar[x].indexOf(y) >= 0))) && S.ar.indexOf(a) < 0) S.ar = S.ar.concat(a).slice(-3); });

  function deck() { at = -1; el.innerHTML = '<div class="ap-d"></div>'; TDDeck(el.firstChild, { cards: TDTaste.first, bar: 10, mystery: 1, hint: 1, on: function (c, v, L) { if (L.length === 1) TD.ev('ap1'); }, done: function (L) { A = L; TDAns.set(L); TD.ev('ap2'); res(); } }); }
  function res(quick) { R = TDTaste.read(A); at = -1; el.innerHTML = '<div class="ap-d"></div>'; TDResult(el.firstChild, R, { quick: quick, go: function () { ask(0); }, again: function () { A = null; TDAns.set(null); deck(); } }); }

  var ASK = [
    { q: '반가워요! 어떤 분이세요?', h: function () { return '<div class="two2">' + [['F', '여성이에요'], ['M', '남성이에요']].map(function (x) { return '<button type="button" class="big" data-r="' + x[0] + '" aria-pressed="' + (S.role === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>'; } },
    { q: '나이대만 살짝 알려 주세요', h: function () { return '<div id="agb">' + mine() + '</div><div id="wa"' + (S.ag === '' ? ' hidden' : '') + '><h2>만나고 싶은 나이대<small>또래로 골라 뒀어요</small></h2><div class="chs ags" data-k="wa">' + TDAges(function (i) { return S.wa && S.wa.indexOf(i) >= 0; }, S.wa && !S.wa.length) + '</div></div>'; }, go: 1 },
    { q: '어디에서 만날까요?', h: function () { return '<div id="rg"></div>'; }, go: 1 },
    { q: '좋아요! 소식은 어디로 보낼까요?', h: function () { return '<form id="f" novalidate><label class="vh" for="em">이메일</label><input class="in" type="email" id="em" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" maxlength="100" placeholder="이메일 주소" value="' + E(S.em) + '"><div class="chs dm" id="dm"></div><p class="fix" id="fx" hidden></p><input type="text" name="company" id="hp" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true"><p class="er" id="er" role="alert" hidden></p><button type="submit" class="btn full" id="ok">시작하기</button></form><p class="fine">만 19세 이상이고 지금 만나는 사람이 없는 분만 이용할 수 있어요. 시작하면 <a href="/terms/" target="_blank">이용약관</a>과 <a href="/privacy/" target="_blank">개인정보처리방침</a>에 따라 이용해요.</p>'; } }
  ];
  /** 내 나이대: 고르고 나면 한 줄로 접어, 만나고 싶은 나이대가 한 화면에 들어오게 한다 */
  function mine(open) { return S.ag === '' || open ? '<div class="chs ags" data-k="ag">' + TDAges(function (i) { return S.ag === i; }) + '</div>' : '<button type="button" class="pkd" data-ed><b>' + K.ag[S.ag][0] + '</b><span>바꾸기</span></button>'; }
  function ask(i) {
    var a = ASK[i], c = R.top[0][0]; at = i;
    el.innerHTML = '<div class="ask"><div class="ask-p"><button type="button" id="bk" aria-label="이전"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><span><i style="width:' + (i + 1) * 25 + '%"></i></span></div><div class="ask-h"><span class="av" style="--c:' + K.ch[c].c + '">' + TDCard.pic(c, i === 3) + '</span><h1 tabindex="-1">' + a.q + '</h1></div><div class="ask-b">' + a.h() + (a.go ? '<button type="button" class="btn full" id="nx">다음</button>' : '') + '</div></div>';
    $('#bk').addEventListener('click', function () { if (at > 0) ask(at - 1); else res(1); }); if ($('#nx')) { $('#nx').disabled = !ready(i); $('#nx').addEventListener('click', function () { if (ready(at)) { TD.ev('ap' + (at + 3)); ask(at + 1); } }); }
    if (i === 2) TDRegion($('#rg'), S.ar, function (a) { S.ar = a; sync(); }); if (i === 3) mail(); $('h1').focus({ preventScroll: true }); scrollTo(0, 0);
  }
  function ready(i) { return i === 1 ? S.ag !== '' && !!S.wa : i === 2 ? S.ar.length > 0 : true; }
  function sync() { keep(); if ($('#nx')) $('#nx').disabled = !ready(at); }

  el.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || at < 0) return;
    if (b.dataset.r) { S.role = b.dataset.r; keep(); b.setAttribute('aria-pressed', 'true'); TD.ev('ap3'); return void setTimeout(function () { ask(1); }, 160); }
    if (b.dataset.ed !== undefined) { $('#agb').innerHTML = mine(1); $('#wa').hidden = true; return void $('#agb [aria-pressed=true]').focus({ preventScroll: true }); }
    if (b.dataset.v !== undefined) {
      var k = b.parentNode.dataset.k, v = b.dataset.v === 'all' ? 'all' : +b.dataset.v;
      if (k === 'ag') { S.ag = v; S.wa = [v - 2, v - 1, v, v + 1, v + 2].filter(function (x) { return x >= 0 && x < K.ag.length; }); $('#agb').innerHTML = mine(); $('#wa').hidden = false; $('#agb button').focus({ preventScroll: true }); if (scrollY) scrollTo(0, 0); }
      else if (v === 'all') S.wa = []; else { S.wa = (S.wa || []).slice(); var j = S.wa.indexOf(v); if (j < 0) S.wa.push(v); else S.wa.splice(j, 1); S.wa.sort(function (a, b) { return a - b; }); }
      [].forEach.call(el.querySelectorAll('[data-k] button'), function (x) { var q = x.dataset.v; x.setAttribute('aria-pressed', x.parentNode.dataset.k === 'ag' ? +q === S.ag : q === 'all' ? !S.wa.length : S.wa.indexOf(+q) >= 0); }); return sync();
    }
  });

  /* 이메일: 앞부분만 적으면 뒤는 눌러서 붙인다 */
  function mail() {
    var i = $('#em'), dm = $('#dm'), fx = $('#fx'), D = ['naver.com', 'gmail.com', 'daum.net', 'kakao.com', 'nate.com'];
    var chips = function () { var v = i.value.trim(), p = v.split('@')[0], t = v.indexOf('@') < 0 ? '' : v.split('@')[1], L = p && D.indexOf(t) < 0 ? D.filter(function (x) { return x.indexOf(t) === 0; }) : []; dm.innerHTML = L.map(function (x) { return '<button type="button" data-d="' + x + '">@' + x + '</button>'; }).join(''); };
    var fix = function () { var g = TD.mailFix(i.value.trim().toLowerCase()); fx.hidden = !g; fx.innerHTML = g ? '혹시 <button type="button" data-f="' + E(g) + '">' + E(g) + '</button>인가요?' : ''; };
    i.addEventListener('input', function () { S.em = i.value.trim(); keep(); $('#er').hidden = true; chips(); if (!fx.hidden) fix(); }); i.addEventListener('blur', fix); chips(); if (!('ontouchstart' in w)) i.focus();
    dm.addEventListener('click', function (e) { var b = e.target.closest('[data-d]'); if (b) { i.value = i.value.trim().split('@')[0] + '@' + b.dataset.d; S.em = i.value; keep(); chips(); } }); fx.addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (b) { i.value = S.em = b.dataset.f; keep(); fx.hidden = true; } });
    $('#f').addEventListener('submit', function (e) { e.preventDefault(); send(); });
  }
  function send() {
    var m = $('#em').value.trim().toLowerCase(), er = $('#er'), b = $('#ok'), no = function (t) { er.textContent = t; er.hidden = false; busy = 0; b.disabled = false; b.textContent = '시작하기'; };
    if (busy) return; if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(m)) return no('이메일 주소를 끝까지 적어 주세요. 예: name@naver.com'); busy = 1; er.hidden = true; b.disabled = true; b.textContent = '준비하는 중';
    var hp = $('#hp').value; TD.pow('apply', m).then(function (p) {
      return TD.call({ a: 'apply', email: m, role: S.role, ag: S.ag, ch: R.my, ar: S.ar, wa: S.wa, wc: [R.top[0][0]], wt: A.filter(function (x) { return x[0] === 'w' && x[2]; }).map(function (x) { return x[1]; }), no: A.filter(function (x) { return x[0] === 'n' && !x[2]; }).map(function (x) { return x[1]; }), me: {}, src: TD.get('td_src') || '', ref: Q.get('r') || (/(?:^|&)r=([a-z0-9]{8})(?:&|$)/.exec(TD.get('td_src') || '') || [])[1] || '', hp: hp, ts: p.ts, n: p.n });
    }).then(function (r) { busy = 0; TD.ev('ap6'); done(m, r.late); }, function (x) { no(x && x.msg || '보내지 못했어요. 다시 눌러 주세요.'); });
  }
  function done(m, late) {
    var h = m.split('@')[1], B = { 'naver.com': ['네이버 메일', 'https://mail.naver.com'], 'gmail.com': ['지메일', 'https://mail.google.com'], 'daum.net': ['다음 메일', 'https://mail.daum.net'], 'hanmail.net': ['다음 메일', 'https://mail.daum.net'], 'kakao.com': ['카카오 메일', 'https://mail.kakao.com'], 'nate.com': ['네이트 메일', 'https://mail.nate.com'] }[h]; at = -1; try { sessionStorage.removeItem('td_ap'); } catch (e) { /* 넘어감 */ }
    el.innerHTML = '<div class="dn"><span class="dn-c" style="--c:' + K.ch[R.my].c + '">' + TDCard.pic(R.my, 1) + '</span><h1 tabindex="-1">메일함에서 버튼만<br>한 번 눌러 주세요</h1><p class="em">' + E(m) + '</p>' + (late ? '<p class="ld">오늘 메일이 많이 나가서 내일 아침에 도착할 수 있어요.</p>' : '') + (B ? '<a class="btn full" href="' + B[1] + '" target="_blank" rel="noopener">' + B[0] + ' 열기</a>' : '') + '<p class="fine">메일이 안 보이면 스팸함을 확인해 주세요. 주소가 틀렸다면 <button type="button" class="lnk" id="re">다시 적기</button></p><div class="dn-n"><b>버튼을 누르면</b><ul><li>내 캐릭터 <em>' + E(K.ch[R.my].ti) + '</em>' + ro(K.ch[R.my].n) + ' 프로필이 만들어져요</li><li>조건이 맞는 분을 바로 소개해 드려요</li><li>서로 좋다고 하면 대화방이 바로 열려요</li><li id="gj" hidden>프리미엄 <em></em>을 선물로 드려요</li></ul></div><div class="dn-a"><a class="btn w" href="/app/?try=1" rel="nofollow" data-try hidden>가상 인물과 먼저 이야기해 보기</a><button type="button" class="btn w" id="sh">내 결과 자랑하기</button></div></div>';
    $('h1').focus({ preventScroll: true }); scrollTo(0, 0); $('#re').addEventListener('click', function () { ask(3); }); $('#sh').addEventListener('click', function () { TDShare(R.top[0][0], R.top[0][1]); }); tail();
  }
  function tail() { TD.state(function (s) { [].forEach.call(el.querySelectorAll('[data-try]'), function (x) { x.hidden = !s.vt; }); var g = $('#gj'); if (g && s.join > 0) { g.querySelector('em').textContent = s.join + '일'; g.hidden = false; } if (!s.apply) { el.innerHTML = '<div class="dn"><h1>잠시 쉬고 있어요</h1><p class="ld">' + E(s.msg) + '</p><a class="btn w" href="/match/">케미 테스트 해 보기</a></div>'; } }); }
  A = TDAns.get(); if (A) { R = TDTaste.read(A); if (d.referrer.indexOf(location.origin) === 0 && !/\/apply\//.test(d.referrer)) ask(0); else res(1); } else deck();
  tail();
})();
