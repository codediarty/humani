/* 틴디 운영 화면 · 홈: 지금 할 일 · 오늘 숫자 · 매칭을 열기까지 · 가입 추이 · 방문에서 가입까지 · 지역과 나이대 · 들어온 길 */
(function () {
  'use strict';
  var AD = window.AD, E = AD.E, ic = AD.ic, n = AD.n, D = 864e5;

  /* ── 그래프 ── */
  function nice(m) { var a = [4, 6, 8, 10, 20, 30, 40, 60, 80, 100, 200, 300, 400, 600, 800, 1000]; for (var i = 0; i < a.length; i++) if (m <= a[i]) return a[i]; return Math.ceil(m / 1000) * 1000; }
  /** 하루하루 남녀를 쌓은 막대. 마우스 · 손가락 · 방향키로 하루씩 읽고, 표로도 볼 수 있다 */
  AD.bars = function (L, label) {
    var top = nice(Math.max.apply(0, L.map(function (x) { return x.M + x.F; }).concat(1))), step = Math.ceil(L.length / (innerWidth < 1200 ? 5 : 7));
    return '<figure class="ch" data-n="' + L.length + '"><div class="ch-k"><span><b class="k M"></b>남성</span><span><b class="k F"></b>여성</span><button type="button" class="tx" data-do="table" aria-pressed="false">표로 보기</button></div>' +
      '<div class="ch-p" tabindex="0" role="group" aria-label="' + label + '. 왼쪽 오른쪽 방향키로 하루씩 볼 수 있어요"><div class="ch-g"><i data-y="' + top + '"></i><i data-y="' + top / 2 + '"></i><i data-y="0"></i></div><div class="ch-b"><div class="ch-i">' + L.map(function (x, i) { var m = x.M / top * 100, f = x.F / top * 100, t = AD.md(x.t) + '(' + AD.wd(x.t) + ')|' + x.M + '|' + x.F; return '<div class="ch-c" data-i="' + i + '" data-t="' + t + '">' + (x.F ? '<i class="F" style="height:' + f + '%"></i>' : '') + (x.M ? '<i class="M" style="height:' + m + '%"></i>' : '') + '</div>'; }).join('') + '</div></div>' +
      '<div class="ch-x">' + L.map(function (x, i) { return '<span>' + ((L.length - 1 - i) % step === 0 ? AD.k9(x.t).getUTCMonth() + 1 + '.' + AD.k9(x.t).getUTCDate() : '') + '</span>'; }).join('') + '</div><div class="tip" hidden></div><p class="vh" aria-live="polite"></p></div>' +
      '<div class="ch-t" hidden><table><thead><tr><th>날짜</th><th>남성</th><th>여성</th><th>합계</th></tr></thead><tbody>' + L.slice().reverse().map(function (x) { return '<tr><th>' + AD.md(x.t) + '(' + AD.wd(x.t) + ')</th><td>' + n(x.M) + '</td><td>' + n(x.F) + '</td><td>' + n(x.M + x.F) + '</td></tr>'; }).join('') + '</tbody></table></div></figure>';
  };
  AD.act('table', function (b) { var f = b.closest('.ch'), on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.textContent = on ? '그래프로 보기' : '표로 보기'; AD.$('.ch-t', f).hidden = !on; AD.$('.ch-p', f).hidden = on; });
  function tip(p, i, say) {
    var C = AD.$$('.ch-c', p), t = AD.$('.tip', p); C.forEach(function (c, j) { c.classList.toggle('on', j === i); }); if (i < 0 || !C[i]) { t.hidden = true; return; } p._i = i;
    var a = C[i].dataset.t.split('|'), M = +a[1], F = +a[2]; t.textContent = ''; [['b', a[0]], ['M', '남성 ' + n(M) + '명'], ['F', '여성 ' + n(F) + '명'], ['s', '합계 ' + n(M + F) + '명']].forEach(function (x) { var e = document.createElement(x[0] === 'b' ? 'b' : 'span'); if (x[0] === 'M' || x[0] === 'F') { var k = document.createElement('i'); k.className = 'k ' + x[0]; e.appendChild(k); } e.appendChild(document.createTextNode(x[1])); t.appendChild(e); });
    t.hidden = false; var r = p.getBoundingClientRect(), c = C[i].getBoundingClientRect(), x = c.left - r.left + c.width / 2, w2 = t.offsetWidth / 2; t.style.left = Math.max(w2 + 2, Math.min(r.width - w2 - 2, x)) + 'px'; if (say) AD.$('.vh', p).textContent = a[0] + ' 남성 ' + M + '명 여성 ' + F + '명';
  }
  document.addEventListener('pointermove', function (e) { var p = e.target.closest && e.target.closest('.ch-p'); AD.$$('.ch-p').forEach(function (q) { if (q !== p && q !== document.activeElement) tip(q, -1); }); if (!p) return; var r = AD.$('.ch-b', p).getBoundingClientRect(), k = AD.$$('.ch-c', p).length; tip(p, Math.max(0, Math.min(k - 1, Math.floor((e.clientX - r.left) / r.width * k)))); });
  document.addEventListener('pointerdown', function (e) { var p = e.target.closest && e.target.closest('.ch-p'); if (p) { var r = AD.$('.ch-b', p).getBoundingClientRect(), k = AD.$$('.ch-c', p).length; tip(p, Math.max(0, Math.min(k - 1, Math.floor((e.clientX - r.left) / r.width * k)))); } });
  document.addEventListener('focusin', function (e) { if (e.target.matches && e.target.matches('.ch-p')) tip(e.target, e.target._i === undefined ? AD.$$('.ch-c', e.target).length - 1 : e.target._i, 1); });
  document.addEventListener('focusout', function (e) { if (e.target.matches && e.target.matches('.ch-p')) tip(e.target, -1); });
  document.addEventListener('keydown', function (e) { var p = e.target; if (!p.matches || !p.matches('.ch-p')) return; var k = AD.$$('.ch-c', p).length, i = p._i === undefined ? k - 1 : p._i, s = { ArrowLeft: -1, ArrowRight: 1, Home: -k, End: k }[e.key]; if (!s) return; e.preventDefault(); tip(p, Math.max(0, Math.min(k - 1, i + s)), 1); });
  /** 길이로 견주는 목록 */
  AD.hbars = function (L, o) {
    o = o || {}; var top = o.top || Math.max.apply(0, L.map(function (x) { return x.n; }).concat(1));
    return '<ul class="hb">' + L.map(function (x) { return '<li><div><span>' + x.t + '</span><b>' + n(x.n) + (o.u || '') + '</b>' + (x.s ? '<small>' + x.s + '</small>' : '') + '</div><i><u style="width:' + (x.n ? Math.max(1.2, x.n / top * 100) : 0) + '%"></u></i></li>'; }).join('') + '</ul>';
  };
  /** 모인 인원: 남녀가 양쪽에서 가운데로 만난다. 목표를 채우면 가운데 표시에 닿는다 */
  AD.meet = function (M, F, g) {
    var a = Math.min(1, M / g), b = Math.min(1, F / g), ok = M >= g && F >= g, need = function (x) { return x >= g ? '다 모였어요' : n(g - x) + '명 더 필요해요'; };
    return '<div class="mt' + (ok ? ' ok' : '') + '"><div class="mt-n"><p><em><b class="k M"></b>남성</em><strong>' + n(M) + '<small>명</small></strong><span>' + need(M) + '</span></p><p class="r"><span>' + need(F) + '</span><strong>' + n(F) + '<small>명</small></strong><em>여성<b class="k F"></b></em></p></div>' +
      '<div class="mt-b" role="img" aria-label="남성 ' + M + '명, 여성 ' + F + '명, 목표는 각 ' + g + '명"><i class="M" style="width:calc(' + a + ' * (50% - 30px))"></i><i class="F" style="width:calc(' + b + ' * (50% - 30px))"></i><em>' + (ok ? ic('heart') : g + '명') + '</em></div></div>';
  };

  /* ── 세는 법 ── */
  AD.count = function (L, r) { var k = 0; L.forEach(function (u) { if (u.role === r) k++; }); return k; };
  var SRC = [[/^(m\.)?search\.naver|^naver$/, '네이버 검색'], [/blog\.naver/, '네이버 블로그'], [/cafe\.naver/, '네이버 카페'], [/naver/, '네이버'], [/^google|google\./, '구글 검색'], [/instagram|^ig$|^insta/, '인스타그램'], [/facebook|^fb$/, '페이스북'], [/threads/, '스레드'], [/kakao/, '카카오'], [/daum/, '다음'], [/bing/, '빙'], [/youtube|youtu\.be/, '유튜브'], [/tiktok/, '틱톡'], [/t\.co$|twitter|^x\.com/, 'X'], [/chatgpt|openai/, '챗GPT'], [/perplexity/, '퍼플렉시티'], [/^friend$/, '친구가 보낸 링크'], [/humanai/, '우리 사이트']];
  AD.src = function (s) { s = String(s || '').toLowerCase(); if (!s) return '바로 들어옴'; var m = /source=([^&]+)/.exec(s) || /from=([^&]+)/.exec(s), v = m ? m[1] : s; for (var i = 0; i < SRC.length; i++) if (SRC[i][0].test(v)) return SRC[i][1]; return E(v.slice(0, 32)); };
  function stats(days) { var S = AD.H.stats, now = AD.now(), o = { v: 0, u: 0, p: {}, r: {}, e: {}, d: {} }, set = {}, i; for (i = 0; i < days; i++) set[AD.day(now - i * D)] = 1; Object.keys(S).forEach(function (k) { var j = k.indexOf('|'), dd = k.slice(0, j), x = k.slice(j + 1), c = x.slice(0, 2); if (!set[dd]) return; if (x === 'v' || x === 'u') { o[x] += S[k]; o.d[dd] = o.d[dd] || {}; o.d[dd][x] = S[k]; } else if (c === 'p:' || c === 'r:' || c === 'e:') o[c.charAt(0)][x.slice(2)] = (o[c.charAt(0)][x.slice(2)] || 0) + S[k]; }); return o; }
  function applied(days) { var from = Date.parse(AD.day(AD.now() - (days - 1) * D) + 'T00:00:00+09:00'), L = [], ix = {}, i; for (i = 0; i < days; i++) { L.push({ t: from + i * D, M: 0, F: 0 }); ix[AD.day(from + i * D)] = i; } var put = function (at, r) { var j = ix[AD.day(at)]; if (j !== undefined && (r === 'M' || r === 'F')) L[j][r]++; }; AD.H.users.forEach(function (u) { put(u.at, u.role); }); AD.H.gone.forEach(function (g) { put(g[0], g[1]); }); return L; }

  /* ── 지금 할 일 ── */
  function jobs() {
    var H = AD.H, L = [], open = function (A) { return A.filter(function (x) { return x.st === 'NEW'; }); }, old = function (A, k) { return A.length ? AD.ago(Math.min.apply(0, A.map(function (x) { return x[k || 'at'] || x.at; }))) : ''; };
    var rp = open(H.reports), ak = open(H.asks), wt = H.users.filter(function (u) { return u.pst === 'WAIT' && u.st !== 'SUSPENDED'; }), rv = H.orders.filter(function (o) { return o.st === 'REVIEW'; }), rf = H.orders.filter(function (o) { return o.st === 'REFUND_PENDING'; });
    var w8 = H.cfg.idv ? 0 : H.invs.filter(function (v) { return v.st === 'AWAITING_ID'; }).length; if (w8) L.push(['heart-handshake', '대화를 기다리는 두 분 ' + n(w8) + '쌍', '서로 좋다고 했어요. 본인인증을 연결하면 바로 대화가 열리고 알림이 가요', '연결하러 가기', 'set', '{"at":"idvc"}', 'bad']);
    if (rp.length) L.push(['flag', '신고 ' + rp.length + '건', '가장 오래된 신고가 ' + old(rp) + '에 들어왔어요', '확인하기', 'asks', '{"box":"rep"}', 'bad']);
    if (rf.length) L.push(['undo-2', '환불할 결제 ' + rf.length + '건', '영업일 3일 안에 아임웹에서 취소해 주세요', '환불하러 가기', 'pay', '', 'bad']);
    if (rv.length) L.push(['credit-card', '금액이 다른 결제 ' + rv.length + '건', '인정할지 환불할지 정해 주세요', '정하기', 'pay', '', 'bad']);
    if (ak.length) L.push(['inbox', '답장을 기다리는 문의 ' + ak.length + '건', '가장 오래된 문의가 ' + old(ak) + '에 왔어요', '답장하기', 'asks', '{"box":"ask"}', '']);
    if (wt.length) L.push(['badge-check', '확인할 사진을 올린 분 ' + wt.length + '명', '확인해야 다른 회원에게 보여요', '확인하기', 'review', '', '']); var hd = H.users.filter(function (u) { return u.hold && u.risk >= 60; }); if (hd.length) L.push(['shield-check', '위험 신호로 소개가 멈춘 분 ' + hd.length + '명', '막힌 말이나 신고가 쌓였어요. 다시 열지, 정지할지 정해 주세요', '보기', 'members', '{"st":"hold"}', 'bad']);
    if (H.mail.fail) L.push(['mail', '보내지 못한 메일 ' + H.mail.fail + '통', '주소가 잘못됐을 수 있어요. 지난 7일 동안의 수예요', '메일 보기', 'mail', '', '']);
    return L;
  }
  /** 남은 준비. 앞이 끝나지 않아도 나머지를 먼저 할 수 있지만, 권하는 차례대로 번호를 붙인다 */
  function road() {
    var H = AD.H, K = H.cfg.idv, st = [H.cfg.apply, H.cfg.stage >= 2, K, H.conf.pay], T = [['가입 받기', H.cfg.apply ? '받고 있어요' : '지금은 멈춰 있어요', 'set', '설정에서 켜기'], ['소개와 관심', H.cfg.stage >= 2 ? '전국에서 열려 있어요' : '지금은 쉬고 있어요', 'match', '여는 곳으로'], ['본인인증 연결', K ? '연결됐어요. 서로 좋다고 하면 대화가 열려요' : '연결하면 서로 좋다고 한 분들의 대화가 바로 열려요. 다날에서 받은 값 두 개만 넣으면 돼요', 'set', '연결하러 가기'], ['결제 받기', H.conf.pay ? '받고 있어요' : '결제사 답을 받은 뒤 켜요. 그전까지는 모두 무료예요', 'pay', '결제 화면으로']], cur = st.findIndex(function (x) { return !x; });
    return cur < 0 ? '' : '<section class="pn"><div class="ph"><h2>남은 준비</h2></div><ol class="rd">' + T.map(function (t, i) { var ok = !!st[i], now = i === cur; return '<li class="' + (ok ? 'ok' : now ? 'now' : '') + '"><i>' + (ok ? ic('check') : i + 1) + '</i><b>' + t[0] + '</b><p>' + t[1] + '</p>' + (now && AD.own() ? '<button type="button" class="tx" data-do="go" data-to="' + t[2] + '"' + (i === 2 ? ' data-st="{&quot;at&quot;:&quot;idvc&quot;}"' : '') + '>' + t[3] + '</button>' : '') + '</li>'; }).join('') + '</ol></section>';
  }
  /** 매칭이 열린 뒤: 관심에서 대화까지 */
  AD.flow = function (days) { var from = AD.now() - days * D, L = AD.H.invs.filter(function (v) { return v.pAt > from; }), k = function (f) { return L.filter(f).length; }; return [['보낸 관심', L.length], ['상대가 받은 관심', k(function (v) { return v.aAt; })], ['열린 대화', k(function (v) { return v.oAt; })], ['서로 이야기한 대화', k(function (v) { return v.rp === 3; })]]; };
  function split(L, key, names) { var o = {}; L.forEach(function (u) { [].concat(key(u)).forEach(function (k) { o[k] = o[k] || { M: 0, F: 0 }; o[k][u.role]++; }); }); return Object.keys(o).map(function (k) { return { t: names ? names(k) : E(k), n: o[k].M + o[k].F, s: '남성 ' + n(o[k].M) + ', 여성 ' + n(o[k].F), k: k }; }); }

  AD.view.home = function (el) {
    var H = AD.H, U = H.users, J = jobs(), days = AD.S.days, s = stats(days), t2 = stats(2), td = AD.day(AD.now()), yd = AD.day(AD.now() - D), v = function (k, w) { return (t2.d[k] || {})[w] || 0; }, A = applied(days), A2 = applied(2), sum = function (x) { return x.M + x.F; }, EV = U.filter(function (u) { return u.ev && u.st !== 'SUSPENDED'; }), M = AD.count(EV, 'M'), F = AD.count(EV, 'F'), ev = U.filter(function (u) { return u.ev; }).length;
    AD.$('#tt').textContent = AD.md(AD.now()) + ' ' + AD.wd(AD.now()) + '요일'; AD.$('#tr').innerHTML = '<span class="st ' + (H.cfg.stage > 1 ? 'v' : H.cfg.apply ? 'ok' : 'warn') + '">' + ic(H.cfg.apply ? 'circle-check' : 'pause') + (!H.cfg.apply ? '가입 멈춤' : H.cfg.stage > 1 ? (H.cfg.idv ? '소개와 대화 열림' : '소개 열림') : '소개 쉬는 중') + '</span>';
    var h = !J.length ? '<section class="jb no">' + ic('circle-check') + '<h2>지금 처리할 일이 없어요</h2><p>신고, 문의, 사진 확인, 환불이 생기면 이 자리에 가장 먼저 보여 드려요.</p></section>' : '<section class="jb"><h2>지금 처리할 일 ' + J.length + '가지</h2><ul>' + J.map(function (x) { return '<li class="' + x[6] + '">' + ic(x[0]) + '<div><b>' + x[1] + '</b><p>' + x[2] + '</p></div><button type="button" class="b s" data-do="go" data-to="' + x[4] + '" data-st="' + E(x[5]) + '">' + x[3] + '</button></li>'; }).join('') + '</ul></section>';
    h += '<dl class="kp"><div><dt>오늘 방문자</dt><dd>' + n(v(td, 'u')) + '<small>명</small></dd><p>어제 ' + n(v(yd, 'u')) + '명</p></div><div><dt>오늘 가입</dt><dd>' + n(sum(A2[1])) + '<small>명</small></dd><p>어제 ' + n(sum(A2[0])) + '명</p></div><div><dt>지금까지 가입</dt><dd>' + n(U.length) + '<small>명</small></dd><p>남성 ' + n(AD.count(U, 'M')) + '명, 여성 ' + n(AD.count(U, 'F')) + '명</p></div><div><dt>이메일 확인</dt><dd>' + (U.length ? AD.pct(ev, U.length) : '-') + '</dd><p>' + (!U.length ? '가입이 들어오면 보여 드려요' : U.length === ev ? '모두 확인했어요' : n(U.length - ev) + '명이 아직 안 눌렀어요') + '</p></div></dl>';
    h += road() + '<section class="pn"><div class="ph"><h2>지금까지 모인 분</h2><p>이메일 확인까지 마친 분만 세요. 두 막대가 가운데에 닿으면 목표를 채운 거예요.</p></div>' + AD.meet(M, F, H.conf.goal) + '</section>';
    if (H.invs.length) { var fl = AD.flow(30); h += '<section class="pn"><div class="ph"><h2>관심에서 대화까지</h2><p>최근 30일이에요. 오른쪽 숫자는 바로 앞 단계에서 넘어온 비율이에요.</p></div>' + AD.hbars(fl.map(function (x, i) { return { t: x[0], n: x[1], s: i && fl[i - 1][1] ? AD.pct(x[1], fl[i - 1][1]) : '' }; }), { top: Math.max(1, fl[0][1]), u: '건' }) + '<div class="ua"><button type="button" class="b w s" data-do="go" data-to="match">매칭 화면으로</button></div></section>'; }
    var done = A.reduce(function (a, x) { return a + sum(x); }, 0), from = A[0].t, evd = U.filter(function (u) { return u.at >= from && u.ev; }).length, FN = [['방문자', s.u], ['카드를 넘기기 시작한 사람', s.e.ap1 || 0], ['카드 열 장을 마친 사람', s.e.ap2 || 0], ['성별을 고른 사람', s.e.ap3 || 0], ['나이대를 고른 사람', s.e.ap4 || 0], ['지역을 고른 사람', s.e.ap5 || 0], ['가입한 사람', done], ['이메일 확인까지 마친 사람', evd]];
    h += '<div class="fl"><h2>가입 흐름</h2>' + AD.seg('days', [[14, '14일'], [30, '30일'], [60, '60일']], days, '기간 고르기') + '</div><div class="g2"><section class="pn"><div class="ph"><h3>하루 가입</h3><p>' + days + '일 동안 ' + n(done) + '명이 가입했어요.' + (s.e.sh ? ' 결과를 친구에게 보낸 횟수는 ' + n(s.e.sh) + '번이에요.' : '') + '</p></div>' + AD.bars(A, '최근 ' + days + '일 하루 가입 수') + '</section>' +
      '<section class="pn"><div class="ph"><h3>방문에서 가입까지</h3><p>방문자는 하루에 한 번씩 세요. 오른쪽 숫자는 바로 앞 단계에서 넘어온 비율이에요.</p></div>' + AD.hbars(FN.map(function (x, i) { var b = i ? FN[i - 1][1] : 0; return { t: x[0], n: x[1], s: i && b ? AD.pct(x[1], b) : '' }; }), { top: Math.max.apply(0, FN.map(function (x) { return x[1]; }).concat(1)) }) + '</section>';
    var R = split(EV, function (u) { var k = {}; u.ar.forEach(function (a) { k[a.split(' ')[0]] = 1; }); return Object.keys(k); }).sort(function (a, b) { return b.n - a.n; }).slice(0, 8), G = split(EV, function (u) { return [u.ag]; }, function (k) { return AD.age(k); }).sort(function (a, b) { return a.k - b.k; });
    h += '<section class="pn"><div class="ph"><h3>만나고 싶은 지역</h3><p>여러 곳을 고른 분은 지역마다 한 번씩 세요.</p></div>' + (R.length ? AD.hbars(R, { u: '명' }) : AD.none('users', '아직 가입한 분이 없어요', '')) + '</section><section class="pn"><div class="ph"><h3>나이대</h3><p>본인인증 전에는 가입할 때 고른 나이대예요.</p></div>' + (G.length ? AD.hbars(G, { u: '명' }) : AD.none('users', '아직 가입한 분이 없어요', '')) + '</section>';
    var Q = {}, X = {}; Object.keys(s.r).forEach(function (k) { var q = AD.src('from=' + k); Q[q] = (Q[q] || 0) + s.r[k]; }); var known = Object.keys(Q).reduce(function (a, k) { return a + Q[k]; }, 0); if (s.u > known) Q['바로 들어옴'] = (Q['바로 들어옴'] || 0) + s.u - known; U.forEach(function (u) { if (u.at >= from) { var q = AD.src(u.src); X[q] = (X[q] || 0) + 1; if (Q[q] === undefined) Q[q] = 0; } });
    var top = function (o, k) { return Object.keys(o).sort(function (a, b) { return o[b] - o[a]; }).slice(0, k); }, RS = top(Q, 7), PG = top(s.p, 7);
    h += '<section class="pn"><div class="ph"><h3>들어온 길</h3><p>방문자 수와, 그 길로 온 사람 가운데 가입한 수예요.</p></div>' + (RS.length ? AD.hbars(RS.map(function (k) { return { t: k, n: Q[k], s: X[k] ? '가입 ' + n(X[k]) + '명' : '' }; }), { u: '명' }) : AD.none('eye', '아직 기록이 없어요', '방문이 생기면 네이버, 구글, 인스타그램처럼 어디서 왔는지 보여 드려요.')) + '</section>' +
      '<section class="pn"><div class="ph"><h3>많이 본 페이지</h3><p>같은 사람이 여러 번 봐도 모두 세요.</p></div>' + (PG.length ? AD.hbars(PG.map(function (k) { var c = /^\/match\/([a-z]+)\/$/.exec(k); return { t: '<a href="' + E(k) + '" target="_blank" rel="noopener">' + E(TD_PG[k] || (c && TDK.ch[c[1]] ? '결과 공유: ' + TDK.ch[c[1]].ti : k)) + '</a>', n: s.p[k] }; }), { u: '번' }) : AD.none('table', '아직 기록이 없어요', '')) + '</section></div>';
    if (!AD.demo && U.length < 12) h += '<p class="dx">회원이 많이 모이면 어떻게 보이는지 궁금하시면 <button type="button" class="tx" data-do="demo">예시로 둘러보기</button></p>';
    el.innerHTML = h;
  };
  AD.act('days', function (b) { AD.S.days = +b.dataset.v; AD.draw(1); });
  AD.act('demo', function (b) { var go = function () { AD.demoOn(); }; if (AD.demoOn) return go(); var s = document.createElement('script'); s.src = '/assets/js/ad-demo.js' + (/\?.*/.exec(document.querySelector('script[src*="ad-home.js"]').src) || [''])[0]; s.onload = go; s.onerror = function () { TD.toast('예시를 불러오지 못했어요.'); }; document.head.appendChild(s); });
})();
