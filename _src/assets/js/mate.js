/**
 * 틴디 케미 엔진: 두 사람이 서로의 조건에 얼마나 맞는지 센다. 서버와 화면이 같은 셈을 쓴다(shared/mate.js 하나에서 나감).
 * 사람 P = { role, ag 나이대, ch 캐릭터, ar 지역[], f 나에 대해{}, t 나를 표현하는 말[], i 관심사[], wa 나이대[], wc 캐릭터[], wt 중요하게[], no 싫어요[], act 대화 기록{}, last }
 * 넘지 못하는 것: 성별 · 서로 고른 나이대 · 같은 시도(또는 전국) · '싫어요' 가운데 상대가 스스로 알려 준 것과 대화 기록으로 확인된 심한 것
 * 셈: 열 가지 값에 무게를 곱해 더한다. 무게는 실제 수락 결과로 조금씩 고쳐진다(learn)
 */
var TM = (function () {
  var K = null, W0 = [1.1, 1.5, 2.3, -1.7, 1.9, -1.7, 0.6, 0.9, 1.0, 0.4], B0 = -1.15, HARD = { swear: 1, money: 1, scam: 1, sex: 1 };
  function num(v) { return v === undefined || v === null || v === '' ? -1 : Number(v); }
  function f(P, k) { return num((P.f || {})[k]); }
  function split(a) { var i = String(a).indexOf(' '); return i < 0 ? [String(a), ''] : [String(a).slice(0, i), String(a).slice(i + 1)]; }
  /** 만날 지역: 전국 0 · 같은 시도 1 · 같은 시군구 2. 안 맞으면 null */
  function near(A, B) {
    var best = null; (A.ar || []).forEach(function (a) { (B.ar || []).forEach(function (b) {
      var x = split(a), y = split(b), lv = -1, n = '';
      if (a === '전국' && b === '전국') { lv = 0; n = '전국'; } else if (a === '전국') { lv = 0; n = b; } else if (b === '전국') { lv = 0; n = a; }
      else if (x[0] === y[0]) { if (x[1] && x[1] === y[1]) { lv = 2; n = a; } else { lv = 1; n = x[0]; } }
      if (lv >= 0 && (!best || lv > best.lv)) best = { lv: lv, n: n };
    }); }); return best;
  }
  function ageOk(A, B) { return (!A.wa || !A.wa.length || A.wa.indexOf(B.ag) >= 0) && (!B.wa || !B.wa.length || B.wa.indexOf(A.ag) >= 0); }
  /** 고른 나이대를 짧게: '30대' · '20대 후반~40대 초반' · '20대 초반, 40대'. 고르지 않았으면 '' */
  function ages(L) {
    var R = [], nm = function (i) { return K.ag[i][0]; }, dc = function (i) { return K.ag[i] ? nm(i).split(' ')[0] : ''; };
    (L || []).map(Number).filter(function (i) { return !!K.ag[i]; }).sort(function (a, b) { return a - b; }).forEach(function (i) { var r = R[R.length - 1]; if (r && i - r[1] <= 1) r[1] = i; else R.push([i, i]); });
    return R.map(function (r) {
      var a = r[0], b = r[1], all = a !== b && dc(a - 1) !== dc(a) && dc(b + 1) !== dc(b); if (a === b) return nm(a);
      return !all ? nm(a) + '~' + nm(b) : dc(a) === dc(b) ? dc(a) : dc(a) + '~' + (K.ag[b + 1] ? dc(b) : nm(b));
    }).join(', ');
  }
  function common(A, B) { return (A.i || []).filter(function (x) { return (B.i || []).indexOf(x) >= 0; }); }
  /** 조건 하나를 상대에게 맞춰 본다: 맞음 1 · 모름 0 · 아님 -1 */
  function one(r, A, B) {
    var h = f(B, 'h'), v, L;
    if (r.indexOf('t:') === 0) return r.slice(2).split('|').some(function (x) { return (B.t || []).indexOf(Number(x)) >= 0; }) ? 1 : 0;
    if (r.indexOf('i:') === 0) return r.slice(2).split('|').some(function (x) { return (B.i || []).indexOf(Number(x)) >= 0; }) ? 1 : 0;
    if (r.indexOf('ic:') === 0) return !(A.i || []).length || !(B.i || []).length ? 0 : common(A, B).length >= Number(r.slice(3)) ? 1 : -1;
    if (r.indexOf('act:') === 0) return (B.act || {})[r.slice(4)] ? 1 : 0;
    if (r === 'ar:near') { v = near(A, B); return v && v.lv === 2 ? 1 : 0; }
    if (r.indexOf('h:') === 0) { if (h < 0) return 0; if (r === 'h:over') return f(A, 'h') < 0 ? 0 : h > f(A, 'h') ? 1 : -1; return (r === 'h:tall' ? h >= (B.role === 'M' ? 5 : 3) : h <= (B.role === 'M' ? 3 : 1)) ? 1 : -1; }
    if (r === 'j:same') { v = 'j'; if (f(A, v) < 0 || f(B, v) < 0) return 0; return f(A, v) === f(B, v) ? 1 : -1; }
    L = /^([a-z])=([\d|]+)$/.exec(r); if (!L || f(B, L[1]) < 0) return 0; return L[2].split('|').indexOf(String(f(B, L[1]))) >= 0 ? 1 : -1;
  }
  function ev(rule, A, B) { var a = String(rule || '').split(';').filter(Boolean).map(function (r) { return one(r, A, B); }); return !a.length ? 0 : Math.max.apply(0, a); }
  function wants(A, B) { var y = [], n = []; (A.wt || []).forEach(function (i) { var w = K.wt[i], r = w && ev(w[1], A, B); if (r > 0) y.push(i); else if (r < 0) n.push(i); }); return { y: y, n: n }; }
  /** A 가 싫다고 한 것에 B 가 걸리는가. hard 는 소개에서 빼는 것, soft 는 점수만 낮추는 것 */
  function hates(A, B) {
    var hard = [], soft = []; (A.no || []).forEach(function (i) { var w = K.no[i]; if (!w || !w[1] || ev(w[1], A, B) <= 0) return; if (w[1].indexOf('act:') === 0 && !HARD[w[1].slice(4)]) soft.push(i); else hard.push(i); }); return { hard: hard, soft: soft };
  }
  /** 캐릭터끼리 어울리는 정도 0~1. 순서를 바꿔도 같다 */
  function animal(a, b) {
    var x = K.ch[a] && K.ch[a].x, y = K.ch[b] && K.ch[b].x; if (!x || !y) return .5;
    var e = 1 - Math.abs(Math.abs(x[0] - y[0]) - 22) / 60, w = (x[1] + y[1]) / 200, p = 1 - Math.abs(x[2] - y[2]) / 60, s = Math.max(x[3], y[3]) / 95;
    return Math.max(0, Math.min(1, .3 * e + .3 * w + .22 * p + .18 * s));
  }
  function feat(A, B) {
    var a = wants(A, B), b = wants(B, A), n = near(A, B), ma = (A.wt || []).length, mb = (B.wt || []).length, pa = f(A, 'p'), pb = f(B, 'p'), h = hates(A, B).soft.length + hates(B, A).soft.length;
    return [((A.wc || []).indexOf(B.ch) >= 0 ? .5 : 0) + ((B.wc || []).indexOf(A.ch) >= 0 ? .5 : 0), Math.min(5, common(A, B).length) / 5,
      ma ? Math.min(1, a.y.length / Math.min(ma, 6)) : 0, ma ? a.n.length / ma + h * .25 : h * .25, mb ? Math.min(1, b.y.length / Math.min(mb, 6)) : 0, mb ? b.n.length / mb : 0,
      n && n.lv === 2 ? 1 : 0, animal(A.ch, B.ch), pa < 0 || pb < 0 ? 0 : 1 - Math.abs(pa - pb) / 1.5, B.last && A.now && A.now - B.last < 3 * 864e5 ? 1 : 0].map(function (x) { return Math.round(x * 100) / 100; });
  }
  function prob(x, w) { w = w && w.w && w.w.length === W0.length ? w : { w: W0, b: B0 }; var s = w.b; x.forEach(function (v, i) { s += v * w.w[i]; }); return 1 / (1 + Math.exp(-s)); }
  function can(A, B) { return A.role !== B.role && ageOk(A, B) && !!near(A, B) && !hates(A, B).hard.length && !hates(B, A).hard.length; }
  function score(A, B, w) { var x = feat(A, B), p = prob(x, w); return { p: p, s: Math.round(54 + 45 * p), x: x }; }
  /** 받침에 맞는 조사 */
  function jo(s, a, b) { var c = String(s).charCodeAt(String(s).length - 1) - 0xAC00; return c >= 0 && c < 11172 && c % 28 ? a : b; }
  /** 왜 어울리는지 한 줄씩. 많아야 셋 */
  function why(A, B) {
    var R = [], c = common(A, B), a = wants(A, B).y, b = wants(B, A).y, n = near(A, B), who = B.nick ? B.nick + ' 님' : '상대', mine = (A.wc || []).indexOf(B.ch) >= 0, his = (B.wc || []).indexOf(A.ch) >= 0;
    if (mine && his) R.push([5, '서로 잘 맞는 캐릭터예요']); else if (his) R.push([4, who + '과 잘 맞는 캐릭터가 바로 나예요']); else if (mine) R.push([2, '나와 잘 맞는 캐릭터, ' + K.ch[B.ch].n + jo(K.ch[B.ch].n, '이에요', '예요')]);
    if (c.length) R.push([2.4 + c.length * .6, '둘 다 ' + c.slice(0, 3).map(function (i) { return K.it[i]; }).join(', ') + (c.length > 3 ? '까지 ' + c.length + '가지' : '') + jo(c.length > 3 ? '지' : K.it[c[Math.min(2, c.length - 1)]], '을', '를') + ' 좋아해요']);
    if (a.length) R.push([3 + a.length * .5, '내가 중요하게 보는 ‘' + a.slice(0, 2).map(function (i) { return K.wt[i][0]; }).join('’, ‘') + '’에 맞아요']);
    if (b.length) R.push([2.8 + b.length * .5, who + '이 바라는 ‘' + K.wt[b[0]][0] + '’에 내가 맞아요']);
    if (f(A, 'p') >= 0 && f(A, 'p') === f(B, 'p')) R.push([2.6, '만남에 바라는 속도가 같아요']);
    if (n && n.lv === 2) R.push([2.2, '둘 다 ' + split(n.n)[1] + '에서 만나고 싶어 해요']);
    if (animal(A.ch, B.ch) > .74) R.push([1.6, A.ch === B.ch ? '둘 다 ' + K.ch[A.ch].n + jo(K.ch[A.ch].n, '이라', '라') + ' 통하는 게 많아요' : K.ch[A.ch].n + jo(K.ch[A.ch].n, '과 ', '와 ') + K.ch[B.ch].n + jo(K.ch[B.ch].n, '은', '는') + ' 잘 어울려요']);
    return R.sort(function (x, y) { return y[0] - x[0]; }).slice(0, 3).map(function (x) { return x[1]; });
  }
  /** 첫마디 추천: 상대가 고른 것과 나의 공통점에서. 이 목록에 있는 말은 골라 보낸 말이라 본인인증 전에도 상대에게 보인다 */
  function lines(A, B, n) {
    var L = [], c = common(A, B), a = K.ch[A.ch].n, b = K.ch[B.ch].n, it = B.i || [];
    if (f(B, 'a') === 0) L.push('강아지랑 같이 산다면서요! 이름이 뭐예요?'); if (f(B, 'a') === 1) L.push('고양이랑 같이 산다면서요! 이름이 뭐예요?');
    c.slice(0, n > 9 ? 24 : 1).forEach(function (i) { L.push('저도 ' + K.it[i] + ' 좋아해요! ' + K.qi[i]); }); it.filter(function (i) { return n > 9 || c.indexOf(i) < 0; }).slice(0, n > 9 ? 24 : 2).forEach(function (i) { L.push(K.qi[i]); }); (B.t || []).forEach(function (i) { if (K.qt[i]) L.push(K.qt[i]); });
    L.push(b + jo(b, '이', '가') + ' 나왔을 때 어땠어요? 저는 ' + a + jo(a, '이', '') + '래요.', '오늘 하루 중에 제일 좋았던 순간은요?', '요즘 제일 맛있게 먹은 게 뭐예요?');
    return L.filter(function (x, i) { return L.indexOf(x) === i; }).slice(0, n || 3);
  }
  /** 첫 데이트 제안: 관심사마다 하나(차례가 K.it 와 같다). 처음 만나는 자리라 사람이 있는 곳 · 짧은 시간으로만 */
  var DT = ['낮 영화 한 편 보고 카페에서 서로 별점 매기기', '좋아하는 노래를 한 곡씩 들려주며 걷기', '각자 아끼는 맛집을 하나씩 대고 한 곳 골라 가기', '디저트가 맛있는 조용한 카페에서 두 시간만', '큰 서점 여행책 코너에서 가고 싶은 곳 하나씩 고르기', '볼링이나 배드민턴 한 게임 하고 시원한 음료 마시기', '낮은 둘레길을 한 시간 걷고 따뜻한 국물 먹기', '강변을 천천히 뛰거나 걷고 벤치에서 쉬기', '서점에서 서로에게 어울리는 책 한 권씩 골라 주기', '작은 전시 하나 보고 제일 좋았던 작품 이야기하기', '소극장 공연 하나 보고 이른 저녁 먹기', '보드게임 카페에서 진 사람이 커피 사기', '하루짜리 요리 수업에서 하나씩 만들어 보기', '전망 좋은 카페에서 다음에 갈 드라이브 길 정하기', '반려동물 사진을 보여 주기 좋은 야외 테라스', '골목을 걸으며 서로 사진 한 장씩 찍어 주기', '캠핑 용품점을 구경하고 따뜻한 차 마시기', '잔으로 파는 와인 바에서 딱 한 잔씩', '경기를 같이 보며 응원하는 팀 이야기하기', '공원에서 자전거 한 시간 타고 간식 먹기', '그림 그리는 카페에서 서로의 캐릭터 그려 주기', '식물원이나 꽃시장을 천천히 둘러보기', '드라마에 나온 동네를 걸으며 명장면 찾기', '걷기 좋은 길을 한 시간 걷고 따뜻한 음료 마시기'];
  /**
   * 둘의 케미 리포트. d = [이름, 점수(-1 이면 아직 모름), 한 줄] 여섯 가지 · care 부딪히기 쉬운 점 · date 첫 데이트 · ask 물어보면 좋은 말
   * 두 사람이 스스로 고른 것만으로 센다. 모르는 것은 모른다고 하고 점수를 지어내지 않는다
   */
  function report(A, B, w) {
    var R = { s: score(A, B, w).s, d: [], care: [], date: '', ask: [] }, x = K.ch[A.ch].x, y = K.ch[B.ch].x, c = common(A, B), a = wants(A, B), b = wants(B, A), ma = (A.wt || []).length, mb = (B.wt || []).length, who = B.nick ? B.nick + ' 님' : '상대', e = x[0] - y[0], av = (x[0] + y[0]) / 2, n, k = 0, m = 0, L = [];
    R.d.push(['캐릭터', Math.round(46 + 53 * animal(A.ch, B.ch)), Math.abs(e) <= 14 ? (av >= 65 ? '둘 다 활발해서 만나면 시간이 빨리 가요' : av <= 42 ? '둘 다 차분해서 조용히 있어도 편해요' : '움직이는 속도가 비슷해서 맞추기 쉬워요') : e > 0 ? '내가 분위기를 띄우고 ' + who + '이 편하게 받아 주는 사이예요' : who + '이 이끌고 내가 차분히 받쳐 주는 사이예요']);
    n = c.length; R.d.push(['취향', !(A.i || []).length || !(B.i || []).length ? -1 : [52, 69, 82, 91, 97][Math.min(4, n)], !(A.i || []).length ? '내가 좋아하는 것을 고르면 알 수 있어요' : !(B.i || []).length ? who + '이 아직 고르지 않았어요. 물어보기 좋은 이야기예요' : !n ? '겹치는 것은 없지만 서로 새로운 것을 알려 줄 수 있어요' : '둘 다 ' + c.slice(0, 3).map(function (i) { return K.it[i]; }).join(', ') + jo(K.it[c[Math.min(2, n - 1)]], '을', '를') + ' 좋아해요']);
    [[ma, a], [mb, b]].forEach(function (q) { if (!q[1].y.length && !q[1].n.length) return; k += Math.max(0, q[1].y.length / Math.min(q[0], 6) - q[1].n.length / q[0] * .5); m++; });        // 상대가 알려 주지 않아 맞춰 볼 수 없는 쪽은 점수에 넣지 않는다
    if (a.y.length) L.push('내가 바라는 ' + ma + '가지 가운데 ' + a.y.length + '가지에 맞아요'); else if (a.n.length) L.push('내가 바라는 것과는 조금 달라요'); if (b.y.length) L.push(who + '이 바라는 ' + mb + '가지 가운데 ' + b.y.length + '가지에 내가 맞아요'); else if (b.n.length) L.push(who + '이 바라는 것과는 내가 조금 달라요');
    R.d.push(['서로 바라는 것', m ? Math.round(50 + 49 * Math.min(1, k / m)) : -1, m ? L.join('. ') : ma ? '맞춰 볼 만큼 알려 준 것이 아직 적어요' : '중요하게 보는 것을 고르면 알 수 있어요']); L = [];
    var same = { w: ['둘 다 집에서 쉬는 걸 좋아해요', '둘 다 밖으로 나가는 걸 좋아해요', '둘 다 집과 밖이 반반이에요'], n: ['둘 다 아침형이에요', '둘 다 저녁형이라 늦은 대화도 편해요', '둘 다 하루 흐름이 자유로워요'], t: ['둘 다 미리 계획하는 편이에요', '둘 다 그날 정하는 편이에요', '둘 다 계획과 즉흥이 반반이에요'], d: ['둘 다 술을 마시지 않아요', '둘 다 술은 가끔이에요', '둘 다 술자리를 즐겨요', '둘 다 술을 좋아해요'] }, diff = { w: '쉬는 날을 보내는 방식', n: '하루를 시작하는 시간', t: '약속을 정하는 방식', d: '술을 마시는 정도' }, all = 0, hit = 0;
    ['w', 'n', 't', 'd'].forEach(function (q) { var p = f(A, q), r = f(B, q); if (p < 0 || r < 0) return; all++; if (p === r) { hit++; L.push(same[q][p]); } else if (q !== 'd' && (p === 2 || r === 2)) hit += .6; else if (q === 'd' && Math.abs(p - r) === 1) hit += .6; else R.care.push(diff[q] + jo(diff[q], '이', '가') + ' 달라요'); });
    R.d.push(['생활', all ? Math.round(52 + 46 * hit / all) : -1, !all ? '아직 서로 알려 준 것이 적어요' : L.length ? L.slice(0, 2).join('. ') : '생활이 조금 달라서 번갈아 맞춰 보면 재미있어요']);
    var p = f(A, 'p'), r = f(B, 'p'), g = Math.abs(p - r); R.d.push(['만남의 속도', p < 0 || r < 0 ? -1 : g ? (g === 1 ? 79 : 56) : 96, p < 0 || r < 0 ? '어떤 만남을 바라는지 아직 몰라요' : !g ? '만남에 바라는 속도가 같아요' : g === 1 ? '속도가 조금 달라요. 천천히 맞춰 가면 돼요' : '바라는 속도가 달라요. 처음에 편하게 이야기해 보세요']);
    p = f(A, 'c'); r = f(B, 'c'); R.d.push(['연락', p < 0 || r < 0 ? -1 : p === r ? 95 : 61, p < 0 || r < 0 ? '연락하는 방식을 아직 몰라요' : p !== r ? '연락하는 방식이 달라요. 편한 시간을 미리 정하면 좋아요' : ['둘 다 연락을 자주 하는 편이에요', '둘 다 생각날 때 연락해서 부담이 없어요', '둘 다 만나서 이야기하는 걸 좋아해요'][p]]);
    R.care = a.n.slice(0, 2).map(function (i) { return '내가 중요하게 보는 ‘' + K.wt[i][0] + '’과는 달라요'; }).concat(R.care).slice(0, 3); if (!R.care.length) R.care = ['눈에 띄게 걸리는 점이 없어요. 편하게 시작해 보세요'];
    R.date = c.length ? DT[c[0]] : (B.i || []).length ? DT[B.i[0]] : av >= 60 ? '시장 골목을 구경하며 먹고 싶은 것 하나씩 고르기' : '조용한 카페에서 질문 카드로 이야기 이어 가기';
    L = lines(A, B, 12); R.ask = L.slice(3, 6).concat(L.slice(0, 3)).slice(0, 3); return R;
  }
  /** 수락 결과로 무게 고치기: 처음 무게를 기준으로 붙잡아 두고(표본이 적으면 거의 그대로) 로지스틱 회귀로 조금씩 옮긴다. D = [[x…], 1 수락 | 0 아님] */
  function learn(D) {
    var w = W0.slice(), b = B0, n = D.length, it, i, j, hold = 24;
    for (it = 0; it < 260 && n; it++) {
      var g = w.map(function () { return 0; }), gb = 0;
      for (i = 0; i < n; i++) { var e = prob(D[i][0], { w: w, b: b }) - D[i][1]; for (j = 0; j < w.length; j++) g[j] += e * D[i][0][j]; gb += e; }
      for (j = 0; j < w.length; j++) w[j] -= .6 * (g[j] + hold * (w[j] - W0[j])) / (n + hold); b -= .6 * (gb + hold * .5 * (b - B0)) / (n + hold);
    }
    return { w: w.map(function (x) { return Math.round(x * 1000) / 1000; }), b: Math.round(b * 1000) / 1000, n: n };
  }
  return { set: function (k) { K = k; }, near: near, ageOk: ageOk, ages: ages, common: common, ev: ev, wants: wants, hates: hates, animal: animal, feat: feat, prob: prob, can: can, score: score, why: why, lines: lines, report: report, learn: learn, jo: jo, W0: W0, B0: B0, split: split };
})();
TM.set({ch:TDK.ch,ag:TDK.ag,it:TDK.it,qi:TDK.qi,qt:TDK.qt,wt:[].concat.apply([],TDK.wt.map(function(g){return g[1]})),no:[].concat.apply([],TDK.no.map(function(g){return g[1]}))});
