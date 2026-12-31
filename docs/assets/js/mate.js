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
  return { set: function (k) { K = k; }, near: near, ageOk: ageOk, ages: ages, common: common, ev: ev, wants: wants, hates: hates, animal: animal, feat: feat, prob: prob, can: can, score: score, why: why, lines: lines, learn: learn, jo: jo, W0: W0, B0: B0, split: split };
})();
TM.set({ch:TDK.ch,ag:TDK.ag,it:TDK.it,qi:TDK.qi,qt:TDK.qt,wt:[].concat.apply([],TDK.wt.map(function(g){return g[1]})),no:[].concat.apply([],TDK.no.map(function(g){return g[1]}))});
