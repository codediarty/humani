/* 틴디 운영 화면 · 홈: 지금 할 일 · 오늘 숫자 · 1회차 모집 · 신청 추이 · 방문에서 신청까지 · 들어온 길 */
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
  /** 1회차 모집: 남녀가 양쪽에서 가운데로 만난다. 목표를 채우면 가운데 표시에 닿는다 */
  AD.meet = function (M, F, g) {
    var a = Math.min(1, M / g), b = Math.min(1, F / g), ok = M >= g && F >= g, need = function (x) { return x >= g ? '다 모였어요' : n(g - x) + '명 더 필요해요'; };
    return '<div class="mt' + (ok ? ' ok' : '') + '"><div class="mt-n"><p><em><b class="k M"></b>남성</em><strong>' + n(M) + '<small>명</small></strong><span>' + need(M) + '</span></p><p class="r"><span>' + need(F) + '</span><strong>' + n(F) + '<small>명</small></strong><em>여성<b class="k F"></b></em></p></div>' +
      '<div class="mt-b" role="img" aria-label="남성 ' + M + '명, 여성 ' + F + '명, 목표는 각 ' + g + '명"><i class="M" style="width:calc(' + a + ' * (50% - 30px))"></i><i class="F" style="width:calc(' + b + ' * (50% - 30px))"></i><em>' + (ok ? ic('heart') : g + '명') + '</em></div></div>';
  };

  /* ── 세는 법 ── */
  AD.first = function (u) { return !!u.ev && u.st !== 'SUSPENDED' && u.area === 'jamsil' && u.age >= 27 && u.age - 1 <= 34; };
  AD.count = function (L, r) { var k = 0; L.forEach(function (u) { if (u.role === r) k++; }); return k; };
  var SRC = [[/^(m\.)?search\.naver|^naver$/, '네이버 검색'], [/blog\.naver/, '네이버 블로그'], [/cafe\.naver/, '네이버 카페'], [/naver/, '네이버'], [/^google|google\./, '구글 검색'], [/instagram|^ig$|^insta/, '인스타그램'], [/facebook|^fb$/, '페이스북'], [/threads/, '스레드'], [/kakao/, '카카오'], [/daum/, '다음'], [/bing/, '빙'], [/youtube|youtu\.be/, '유튜브'], [/tiktok/, '틱톡'], [/t\.co$|twitter|^x\.com/, 'X'], [/chatgpt|openai/, '챗GPT'], [/perplexity/, '퍼플렉시티'], [/^friend$/, '친구가 보낸 링크'], [/humanai/, '우리 사이트']];
  AD.src = function (s) { s = String(s || '').toLowerCase(); if (!s) return '바로 들어옴'; var m = /source=([^&]+)/.exec(s) || /from=([^&]+)/.exec(s), v = m ? m[1] : s; for (var i = 0; i < SRC.length; i++) if (SRC[i][0].test(v)) return SRC[i][1]; return E(v.slice(0, 32)); };
  function stats(days) { var S = AD.H.stats, now = AD.now(), o = { v: 0, u: 0, p: {}, r: {}, e: {}, d: {} }, set = {}, i; for (i = 0; i < days; i++) set[AD.day(now - i * D)] = 1; Object.keys(S).forEach(function (k) { var j = k.indexOf('|'), dd = k.slice(0, j), x = k.slice(j + 1), c = x.slice(0, 2); if (!set[dd]) return; if (x === 'v' || x === 'u') { o[x] += S[k]; o.d[dd] = o.d[dd] || {}; o.d[dd][x] = S[k]; } else if (c === 'p:' || c === 'r:' || c === 'e:') o[c.charAt(0)][x.slice(2)] = (o[c.charAt(0)][x.slice(2)] || 0) + S[k]; }); return o; }
  function applied(days) { var from = Date.parse(AD.day(AD.now() - (days - 1) * D) + 'T00:00:00+09:00'), L = [], ix = {}, i; for (i = 0; i < days; i++) { L.push({ t: from + i * D, M: 0, F: 0 }); ix[AD.day(from + i * D)] = i; } var put = function (at, r) { var j = ix[AD.day(at)]; if (j !== undefined && (r === 'M' || r === 'F')) L[j][r]++; }; AD.H.users.forEach(function (u) { put(u.at, u.role); }); AD.H.gone.forEach(function (g) { put(g[0], g[1]); }); return L; }

  /* ── 지금 할 일 ── */
  function jobs() {
    var H = AD.H, L = [], open = function (A) { return A.filter(function (x) { return x.st === 'NEW'; }); }, old = function (A, k) { return A.length ? AD.ago(Math.min.apply(0, A.map(function (x) { return x[k || 'at'] || x.at; }))) : ''; };
    var rp = open(H.reports), ak = open(H.asks), wt = H.users.filter(function (u) { return u.pst === 'WAIT' && u.st !== 'SUSPENDED'; }), rv = H.orders.filter(function (o) { return o.st === 'REVIEW'; }), rf = H.orders.filter(function (o) { return o.st === 'REFUND_PENDING'; });
    if (rp.length) L.push(['flag', '신고 ' + rp.length + '건', '가장 오래된 신고가 ' + old(rp) + '에 들어왔어요', '확인하기', 'asks', '{"box":"rep"}', 'bad']);
    if (rf.length) L.push(['undo-2', '환불할 결제 ' + rf.length + '건', '영업일 3일 안에 아임웹에서 취소해 주세요', '환불하러 가기', 'pay', '', 'bad']);
    if (rv.length) L.push(['credit-card', '금액이 다른 결제 ' + rv.length + '건', '인정할지 환불할지 정해 주세요', '정하기', 'pay', '', 'bad']);
    if (ak.length) L.push(['inbox', '답장을 기다리는 문의 ' + ak.length + '건', '가장 오래된 문의가 ' + old(ak) + '에 왔어요', '답장하기', 'asks', '{"box":"ask"}', '']);
    if (wt.length) L.push(['badge-check', '심사를 기다리는 프로필 ' + wt.length + '명', '승인해야 소개가 시작돼요', '심사하기', 'review', '', '']);
    if (H.mail.fail) L.push(['mail', '보내지 못한 메일 ' + H.mail.fail + '통', '주소가 잘못됐을 수 있어요. 지난 7일 동안의 수예요', '메일 보기', 'mail', '', '']);
    return L;
  }
  /** 1회차를 열기까지의 순서. 앞이 끝나야 다음을 할 수 있어 번호를 붙인다 */
  function road(M, F) {
    var H = AD.H, g = H.conf.goal, K = H.cfg.idv, st = [H.cfg.apply, M >= g && F >= g, K, H.cfg.stage >= 1, H.cfg.stage >= 2 && H.rounds.length], T = [['신청 받기', H.cfg.apply ? '받고 있어요' : '지금은 멈춰 있어요', 'set', '설정에서 켜기'], ['남녀 각 ' + g + '명 모으기', '남성 ' + M + '명, 여성 ' + F + '명', '', ''], ['본인확인 연결', K ? '연결됐어요' : '포트원 계약 뒤 값 세 개를 넣어요', 'set', '연결하러 가기'], ['프로필 받기', '본인확인과 사진을 받아요', 'round', '단계 올리기'], ['1회차 열기', '날짜와 만날 시간을 정해요', 'round', '회차 만들기']], cur = st.findIndex(function (x) { return !x; });
    return '<section class="pn"><div class="ph"><h2>1회차를 열기까지</h2><p>본인확인 연결은 사람을 모으는 동안 미리 해 두면 돼요.</p></div><ol class="rd">' + T.map(function (t, i) { var ok = !!st[i], now = i === cur || (i === 2 && !ok); return '<li class="' + (ok ? 'ok' : now ? 'now' : '') + '"><i>' + (ok ? ic('check') : i + 1) + '</i><b>' + t[0] + '</b><p>' + t[1] + '</p>' + (!ok && now && t[2] && AD.own() ? '<button type="button" class="tx" data-do="go" data-to="' + t[2] + '">' + t[3] + '</button>' : '') + '</li>'; }).join('') + '</ol></section>';
  }

  AD.view.home = function (el) {
    var H = AD.H, U = H.users, J = jobs(), days = AD.S.days, s = stats(days), t2 = stats(2), td = AD.day(AD.now()), yd = AD.day(AD.now() - D), v = function (k, w) { return (t2.d[k] || {})[w] || 0; }, A = applied(days), A2 = applied(2), sum = function (x) { return x.M + x.F; }, R1 = U.filter(AD.first), M = AD.count(R1, 'M'), F = AD.count(R1, 'F'), ev = U.filter(function (u) { return u.ev; }).length;
    AD.$('#tt').textContent = AD.md(AD.now()) + ' ' + AD.wd(AD.now()) + '요일'; AD.$('#tr').innerHTML = '<span class="st ' + (H.cfg.apply ? 'ok' : 'warn') + '">' + ic(H.cfg.apply ? 'circle-check' : 'pause') + (H.cfg.apply ? '신청 받는 중' : '신청 멈춤') + '</span>';
    var h = !J.length ? '<section class="jb no">' + ic('circle-check') + '<h2>지금 처리할 일이 없어요</h2><p>신고, 문의, 심사, 환불이 생기면 이 자리에 가장 먼저 보여 드려요.</p></section>' : '<section class="jb"><h2>지금 처리할 일 ' + J.length + '가지</h2><ul>' + J.map(function (x) { return '<li class="' + x[6] + '">' + ic(x[0]) + '<div><b>' + x[1] + '</b><p>' + x[2] + '</p></div><button type="button" class="b s" data-do="go" data-to="' + x[4] + '" data-st="' + E(x[5]) + '">' + x[3] + '</button></li>'; }).join('') + '</ul></section>';
    h += '<dl class="kp"><div><dt>오늘 방문자</dt><dd>' + n(v(td, 'u')) + '<small>명</small></dd><p>어제 ' + n(v(yd, 'u')) + '명</p></div><div><dt>오늘 신청</dt><dd>' + n(sum(A2[1])) + '<small>명</small></dd><p>어제 ' + n(sum(A2[0])) + '명</p></div><div><dt>지금까지 신청</dt><dd>' + n(U.length) + '<small>명</small></dd><p>남성 ' + n(AD.count(U, 'M')) + '명, 여성 ' + n(AD.count(U, 'F')) + '명</p></div><div><dt>이메일 확인</dt><dd>' + (U.length ? AD.pct(ev, U.length) : '-') + '</dd><p>' + (!U.length ? '신청이 들어오면 보여 드려요' : U.length === ev ? '모두 확인했어요' : n(U.length - ev) + '명이 아직 안 눌렀어요') + '</p></div></dl>';
    if (!H.rounds.some(function (r) { return r.st !== 'DRAFT'; })) h += '<section class="pn"><div class="ph"><h2>잠실 1회차 모집</h2><p>이메일 확인까지 마친 만 27~34세만 세요. 두 막대가 가운데에 닿으면 열 수 있어요.</p></div>' + AD.meet(M, F, H.conf.goal) + '</section>' + road(M, F);
    else if (AD.roundCard) h += AD.roundCard(1);
    var ap = s.p['/apply/'] || 0, done = A.reduce(function (a, x) { return a + sum(x); }, 0), from = A[0].t, evd = U.filter(function (u) { return u.at >= from && u.ev; }).length, FN = [['방문자', s.u, ''], ['신청 화면을 연 사람', s.e.ap1 || 0], ['시간과 동네를 고른 사람', s.e.ap2 || 0], ['성별과 나이까지 고른 사람', s.e.ap3 || 0], ['신청을 보낸 사람', done], ['이메일 확인까지 마친 사람', evd]];
    h += '<div class="fl"><h2>신청 흐름</h2>' + AD.seg('days', [[14, '14일'], [30, '30일'], [60, '60일']], days, '기간 고르기') + '</div><div class="g2"><section class="pn"><div class="ph"><h3>하루 신청</h3><p>' + days + '일 동안 ' + n(done) + '명이 신청했어요.</p></div>' + AD.bars(A, '최근 ' + days + '일 하루 신청 수') + '</section>' +
      '<section class="pn"><div class="ph"><h3>방문에서 신청까지</h3><p>방문자는 하루에 한 번씩 세요. 오른쪽 숫자는 바로 앞 단계에서 넘어온 비율이에요.</p></div>' + AD.hbars(FN.map(function (x, i) { var b = i ? FN[i - 1][1] : 0; return { t: x[0], n: x[1], s: i && b ? AD.pct(x[1], b) : '' }; }), { top: Math.max.apply(0, FN.map(function (x) { return x[1]; }).concat(1)) }) + '</section>';
    var Q = {}, X = {}; Object.keys(s.r).forEach(function (k) { var q = AD.src('from=' + k); Q[q] = (Q[q] || 0) + s.r[k]; }); var known = Object.keys(Q).reduce(function (a, k) { return a + Q[k]; }, 0); if (s.u > known) Q['바로 들어옴'] = (Q['바로 들어옴'] || 0) + s.u - known; U.forEach(function (u) { if (u.at >= from) { var q = AD.src(u.src); X[q] = (X[q] || 0) + 1; if (Q[q] === undefined) Q[q] = 0; } });
    var top = function (o, k) { return Object.keys(o).sort(function (a, b) { return o[b] - o[a]; }).slice(0, k); }, RS = top(Q, 7), PG = top(s.p, 7);
    h += '<section class="pn"><div class="ph"><h3>들어온 길</h3><p>방문자 수와, 그 길로 온 사람 가운데 신청한 수예요.</p></div>' + (RS.length ? AD.hbars(RS.map(function (k) { return { t: k, n: Q[k], s: X[k] ? '신청 ' + n(X[k]) + '명' : '' }; }), { u: '명' }) : AD.none('eye', '아직 기록이 없어요', '방문이 생기면 네이버, 구글, 인스타그램처럼 어디서 왔는지 보여 드려요.')) + '</section>' +
      '<section class="pn"><div class="ph"><h3>많이 본 페이지</h3><p>같은 사람이 여러 번 봐도 모두 세요.</p></div>' + (PG.length ? AD.hbars(PG.map(function (k) { return { t: '<a href="' + E(k) + '" target="_blank" rel="noopener">' + E(TD_PG[k] || k) + '</a>', n: s.p[k] }; }), { u: '번' }) : AD.none('table', '아직 기록이 없어요', '')) + '</section></div>';
    var B = {}; U.forEach(function (u) { if (!u.ev || u.area === 'jamsil') return; var k = AD.place(u.area, u.etc); B[k] = B[k] || { M: 0, F: 0 }; B[k][u.role]++; }); var BL = Object.keys(B).sort(function (a, b) { return Math.min(B[b].M, B[b].F) - Math.min(B[a].M, B[a].F) || B[b].M + B[b].F - B[a].M - B[a].F; }).slice(0, 8);
    if (BL.length) h += '<section class="pn"><div class="ph"><h2>다음에 열 동네</h2><p>남녀가 고르게 모인 곳부터 보여 드려요. 잠실은 빼고 셌어요.</p></div><table class="tb"><thead><tr><th>동네</th><th>남성</th><th>여성</th><th>지금 만들 수 있는 쌍</th></tr></thead><tbody>' + BL.map(function (k) { return '<tr><th>' + E(k) + '</th><td>' + n(B[k].M) + '명</td><td>' + n(B[k].F) + '명</td><td>많아야 ' + n(Math.min(B[k].M, B[k].F)) + '쌍</td></tr>'; }).join('') + '</tbody></table></section>';
    if (!AD.demo && U.length < 12) h += '<p class="dx">신청이 많이 모이면 어떻게 보이는지 궁금하시면 <button type="button" class="tx" data-do="demo">예시로 둘러보기</button></p>';
    el.innerHTML = h;
  };
  AD.act('days', function (b) { AD.S.days = +b.dataset.v; AD.draw(1); });
  AD.act('demo', function (b) { var go = function () { AD.demoOn(); }; if (AD.demoOn) return go(); var s = document.createElement('script'); s.src = '/assets/js/ad-demo.js' + (/\?.*/.exec(document.querySelector('script[src*="ad-home.js"]').src) || [''])[0]; s.onload = go; s.onerror = function () { TD.toast('예시를 불러오지 못했어요.'); }; document.head.appendChild(s); });
})();
