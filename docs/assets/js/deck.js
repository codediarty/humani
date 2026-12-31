/* 취향 카드 넘기기와 결과. 답은 이 기기에만 두었다가 시작할 때 함께 쓴다 */
(function () {
  'use strict';
  var d = document, w = window, K = w.TDK, X = w.TDTaste, E = TD.esc, still = w.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IC = { no: '<path d="m6 6 12 12M18 6 6 18"/>', yes: '<path d="M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.200a4.300 4.300 0 0 1 7.500 2.600C19.500 15.400 12 20 12 20Z" fill="currentColor" stroke="none"/>', undo: '<path d="M8.500 5 4.500 9l4 4M5 9h9a5.500 5.500 0 0 1 0 11h-3"/>' };
  function ic(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[n] + '</svg>'; }
  function pic(k, h, c) { return '<img src="/assets/ch/' + k + (h ? '_h' : '') + '.webp" width="400" height="400" alt="" draggable="false"' + (c ? ' class="' + c + '"' : '') + '>'; }
  /** '연락을 자주 하는' → 두 줄 제목 */
  function name(n) { return n + (/(편|체형)$/.test(n) ? '인 사람' : ' 사람'); }
  function card0(c, z) { return '<article class="cd n' + z + '" style="--c:' + K.ch[c.ch].c + '"><h3>' + E(name(c.n)) + '</h3>' + (c.say ? '<p class="cd-s">' + E(c.say) + '</p>' : '') + pic(c.ch, 1, 'sm') + pic(c.ch) + '<span class="cd-y">좋아요</span><span class="cd-n">별로예요</span></article>'; }
  w.TDCard = { pic: pic, name: name, ic: ic };

  /** o = { cards, say 카드 위 글, bar 진행 칸 수(없으면 숨김), mystery, on(카드, 1|0), back(), done(답들), html 카드 그리기, lab [왼쪽, 오른쪽] 글, gate(카드, 보내기, 그만두기) 오른쪽으로 넘기기 전에 물어보기, undo([카드, 1|0]) 되돌려도 되는지 } */
  w.TDDeck = function (el, o) {
    var i = 0, A = [], lock = 0, S, live, C = o.cards, lab = o.lab || ['별로예요', '좋아요'], html = o.html || card0;
    el.className = 'dk' + (o.hint && !still ? ' hint' : '');
    el.innerHTML = (o.head === false ? '' : '<div class="dk-h"><p><b>' + (o.title || '나와 잘 맞는 캐릭터는?') + '</b><span>' + (o.say || '열 장만 넘기면 알 수 있어요') + '</span></p>' + (o.mystery ? '<span class="dk-m" aria-hidden="true">' + pic('cat') + '</span>' : '') + '</div>') + (o.bar ? '<div class="dk-p" aria-hidden="true">' + new Array(o.bar + 1).join('<i></i>') + '</div>' : '') + '<div class="dk-s"></div><div class="dk-b"><button type="button" class="btn no">' + ic('no') + lab[0] + '</button><button type="button" class="dk-u" aria-label="앞 카드로 되돌리기" disabled>' + ic('undo') + '</button><button type="button" class="btn yes">' + ic('yes') + lab[1] + '</button></div><p class="vh" aria-live="polite"></p>';
    S = el.querySelector('.dk-s'); live = el.querySelector('.vh');
    var top = function () { return S.querySelector('.n0'); }, u = el.querySelector('.dk-u'), m = el.querySelector('.dk-m img');
    function fill() { S.innerHTML = [2, 1, 0].map(function (z) { return C[i + z] ? html(C[i + z], z) : ''; }).join(''); state(); }
    function state() {
      u.disabled = !i; [].forEach.call(el.querySelectorAll('.dk-p i'), function (b, n) { b.classList.toggle('on', n < i); }); if (C[i] && !o.html) live.textContent = (o.bar ? o.bar + '장 가운데 ' + (i + 1) + '번째. ' : '') + name(C[i].n) + (C[i].say ? '. ' + C[i].say : '');
      if (m && i) { var r = X.read(A), p = Math.min(1, i / o.bar); m.src = '/assets/ch/' + r.top[0][0] + '.webp'; m.style.filter = 'brightness(0) opacity(' + (.3 + p * .4) + ') blur(' + (3.2 - p * 2.4).toFixed(1) + 'px)'; }
    }
    function put(v, from) {
      var c = top(); if (!c || lock) return; if (v && o.gate && from !== 'ok') { lock = 1; return o.gate(C[i], function () { lock = 0; put(1, 'ok'); }, function () { lock = 0; c.classList.remove('drag', 'up'); c.style.transform = ''; tag(c, 0); }); } if (from === 'ok') from = 0; lock = 1; el.classList.remove('hint'); A.push(o.html ? [C[i], v] : [C[i].k, C[i].i, v]); var was = C[i]; i++; if (v) c.classList.add('up'); tag(c, v ? 1 : -1); TD.buzz(9)
      var go = function () { c.classList.remove('drag'); c.classList.add('go'); c.style.transform = 'translate(' + (v ? 130 : -130) + '%,' + ((from || 0) * .3 + 20) + 'px) rotate(' + (v ? 20 : -20) + 'deg)'; };
      setTimeout(function () { requestAnimationFrame(go); var a = S.querySelector('.n1'), b = S.querySelector('.n2'); if (a) a.classList.replace('n1', 'n0'); if (b) b.classList.replace('n2', 'n1'); if (C[i + 2]) S.insertAdjacentHTML('afterbegin', html(C[i + 2], 2)); state(); }, from === undefined && !still ? 150 : 0);
      setTimeout(function () { c.remove(); lock = 0; if (!C[i] && o.done) o.done(A); }, still ? 60 : from === undefined ? 430 : 300); if (o.on) o.on(was, v, A);
    }
    function tag(c, x) { var y = c.querySelector('.cd-y'), n = c.querySelector('.cd-n'); if (y) y.style.opacity = Math.max(0, x); if (n) n.style.opacity = Math.max(0, -x); }
    function back() { if (!i || lock || (o.undo && !o.undo(A[A.length - 1]))) return; i--; var a = A.pop(); if (o.back) o.back(a, A); fill(); }
    el.querySelector('.no').addEventListener('click', function () { put(0); }); el.querySelector('.yes').addEventListener('click', function () { put(1); }); u.addEventListener('click', back);
    var p = null; S.addEventListener('pointerdown', function (e) { var c = top(); if (lock || !c || !c.contains(e.target) || (e.target.closest && e.target.closest('button,a')) || (e.button && e.pointerType === 'mouse')) return; p = { x: e.clientX, y: e.clientY, t: Date.now(), id: e.pointerId, c: c, dx: 0, dy: 0 }; el.classList.remove('hint'); });
    S.addEventListener('pointermove', function (e) { if (!p || e.pointerId !== p.id) return; p.dx = e.clientX - p.x; p.dy = e.clientY - p.y; if (!p.on) { if (Math.abs(p.dx) < 7) return; p.on = 1; try { S.setPointerCapture(p.id); } catch (x) { /* 넘어감 */ } p.c.classList.add('drag'); } var q = Math.min(1, Math.abs(p.dx) / 90); p.c.style.transform = 'translate(' + p.dx + 'px,' + p.dy * .3 + 'px) rotate(' + p.dx / 19 + 'deg)'; tag(p.c, p.dx > 0 ? q : -q); p.c.classList.toggle('up', p.dx > 40); });
    var end = function (e) { if (!p || (e.pointerId !== undefined && e.pointerId !== p.id)) return; var q = p, v = Math.abs(q.dx) / Math.max(1, Date.now() - q.t); p = null; if (!q.on) return; if (e.type === 'pointerup' && (Math.abs(q.dx) > 84 || (v > .55 && Math.abs(q.dx) > 34))) return put(q.dx > 0 ? 1 : 0, q.dy); q.c.classList.remove('drag', 'up'); q.c.style.transform = ''; tag(q.c, 0); };
    S.addEventListener('pointerup', end); S.addEventListener('pointercancel', end);
    var keys = function (e) { if (!el.isConnected || !S.isConnected) return d.removeEventListener('keydown', keys); if (e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName) || d.querySelector('dialog[open]')) return; var r = S.getBoundingClientRect(); if (r.bottom < 80 || r.top > innerHeight - 80) return; if (e.key === 'ArrowRight') { e.preventDefault(); put(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); put(0); } };
    d.addEventListener('keydown', keys); fill(); return { put: put, answers: function () { return A; }, card: function () { return C[i]; }, left: function () { return C.length - i; }, add: function (L) { var e = !C[i]; C = C.concat(L); if (e) fill(); } };
  };

  /** 지역 고르기: 시도를 누르면 그대로 골라지고, 더 좁히고 싶을 때만 시군구를 고른다. 많아야 세 곳 */
  w.TDRegion = function (el, ar, fn) {
    var S = ar.slice(), open = '', SI = Object.keys(K.ar), l = S.length ? S[S.length - 1].split(' ')[0] : ''; if (K.ar[l]) open = l; el.innerHTML = '<div class="chs" data-si></div><div data-gu hidden></div>';
    var si = el.firstChild, gu = el.lastChild, has = function (s) { return S.some(function (a) { return a.split(' ')[0] === s; }); };
    function put(a) { var i = S.indexOf(a), s = a.split(' ')[0]; if (i >= 0) return S.splice(i, 1); S = S.filter(function (x) { return x !== '전국' && (a.indexOf(' ') < 0 ? x.split(' ')[0] !== s : x !== s); }).concat(a); if (S.length > 3) { S.shift(); TD.toast('지역은 세 곳까지 고를 수 있어요.'); } }
    function draw(first) {
      si.innerHTML = '<button type="button" class="w2" data-s="전국" aria-pressed="' + (S[0] === '전국') + '">전국 어디든</button>' + SI.map(function (s) { return '<button type="button" data-s="' + s + '" aria-pressed="' + has(s) + '">' + s + '</button>'; }).join('');
      var L = K.ar[open] || []; gu.hidden = !L.length || S[0] === '전국'; gu.innerHTML = L.length ? '<h2>' + open + ' 어디가 편하세요?<small>안 골라도 돼요. 세 곳까지</small></h2><div class="chs"><button type="button" data-g="" aria-pressed="' + (S.indexOf(open) >= 0) + '">' + open + ' 전체</button>' + L.map(function (g) { return '<button type="button" data-g="' + g + '" aria-pressed="' + (S.indexOf(open + ' ' + g) >= 0) + '">' + g + '</button>'; }).join('') + '</div>' : ''; if (!first) fn(S.slice());
    }
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button'), s; if (!b) return;
      if (b.dataset.s) { s = b.dataset.s; if (s === '전국') { S = S[0] === '전국' ? [] : ['전국']; open = ''; } else if (has(s) && open === s) { S = S.filter(function (a) { return a.split(' ')[0] !== s; }); open = ''; } else { if (!has(s)) put(s); open = s; } draw(); if (open && !gu.hidden) gu.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
      else if (b.dataset.g !== undefined) { put(open + (b.dataset.g ? ' ' + b.dataset.g : '')); if (!S.length) S = [open]; draw(); }
    }); draw(1);
  };
  /** 나이대 고르기: 한 줄에 한 연령대, 초반 · 중반 · 후반. all 을 주면 '상관없어요'가 맨 위에 붙는다(class="chs ags" 안에 넣는다) */
  w.TDAges = function (on, all) {
    var d = ''; return (all === undefined ? '' : '<button type="button" class="wd" data-v="all" aria-pressed="' + !!all + '">상관없어요</button>') + K.ag.map(function (a, i) { var p = a[0].split(' '), n = p[0] === d ? '' : '<span aria-hidden="true">' + p[0] + '</span>'; d = p[0]; return n + '<button type="button"' + (p[1] === '이상' ? ' class="w3"' : '') + ' data-v="' + i + '" aria-label="' + a[0] + '" aria-pressed="' + !!on(i) + '">' + p[1] + '</button>'; }).join('');
  };

  /** 결과: 캐릭터가 휙휙 바뀌다가 멈추면서 나온다. o = { go 단추를 눌렀을 때 | href, again } */
  w.TDResult = function (el, r, o) {
    var a = r.top[0], k = K.ch[a[0]], li = function (x, t, s) { return '<li style="--c:' + K.ch[x].c + '">' + pic(x) + t + '<small>' + s + '</small></li>'; };
    el.className = 'rs spin'; el.innerHTML = '<div class="rs-c" style="--c:' + k.c + '"><p>나와 잘 맞는 캐릭터</p><h2 tabindex="-1">' + E(k.ti) + '</h2><p class="rs-t">' + E(k.t) + '</p>' + pic(a[0], 1) + '<span class="rs-p"><b>' + a[1] + '%</b>케미</span></div><ul class="rs-l">' + li(r.top[1][0], E(K.ch[r.top[1][0]].n), '2위, ' + r.top[1][1] + '%') + li(r.top[2][0], E(K.ch[r.top[2][0]].n), '3위, ' + r.top[2][1] + '%') + li(r.my, E(K.ch[r.my].n), '내 캐릭터') + '</ul>' + (o.href ? '<a class="btn full" href="' + o.href + '">' : '<button type="button" class="btn full" data-go>') + E(k.n) + ' 만나러 가기' + (o.href ? '</a>' : '</button>') + '<div class="rs-a"><button type="button" data-sh>결과 자랑하기</button><button type="button" data-re>다시 해 보기</button></div>';
    var im = el.querySelector('.rs-c>img'), bx = el.querySelector('.rs-c'), KEY = Object.keys(K.ch), n = 0, end = function () { im.src = '/assets/ch/' + a[0] + '_h.webp'; bx.style.setProperty('--c', k.c); el.classList.remove('spin'); el.querySelector('h2').focus({ preventScroll: true }); TD.buzz([12, 40, 18]) };
    var hh = document.getElementById('hd'), y = el.getBoundingClientRect().top - (hh ? hh.offsetHeight : 0) - 10; if (!o.quick && innerWidth < 1001 && y > 0) scrollTo({ top: scrollY + y, behavior: still ? 'auto' : 'smooth' });
    if (still || o.quick) end(); else (function t() { if (!el.isConnected) return; if (n > 15) return end(); var x = KEY[(n * 7 + 3) % 16]; im.src = '/assets/ch/' + x + '.webp'; bx.style.setProperty('--c', K.ch[x].c); n++; setTimeout(t, 46 + n * n * .9); })();
    el.querySelector('[data-re]').addEventListener('click', o.again); el.querySelector('[data-sh]').addEventListener('click', function () { TDShare(a[0], a[1]); }); var g = el.querySelector('[data-go]'); if (g) g.addEventListener('click', o.go);
  };
  /** 케미 테스트 결과나 초대 주소 보내기. c 는 로그인한 분의 초대 표(누구인지는 드러나지 않는다) */
  w.TDShare = function (k, p, c) {
    TD.ev('sh'); var u = 'https://humanai.io.kr/match/' + k + '/' + (c ? '?r=' + c : ''), t = '나와 잘 맞는 캐릭터는 ' + K.ch[k].ti + (p ? ', 케미 ' + p + '%' : '') + '. 너는 누구랑 잘 맞아?';
    if (navigator.share) return navigator.share({ title: '틴디 케미 테스트', text: t, url: u }).catch(function () { /* 닫음 */ }); TD.copy(t + ' ' + u).then(function () { TD.toast('글과 주소를 복사했어요. 친구에게 붙여 넣어 주세요.'); });
  };
  /* 답 보관 */
  w.TDAns = { get: function () { try { var a = JSON.parse(TD.get('td_ans') || 'null'); return Array.isArray(a) && a.length >= 10 && a.every(function (x) { return Array.isArray(x) && (x[0] === 'w' ? X.W : X.N)[x[1]]; }) ? a : null; } catch (e) { return null; } }, set: function (a) { TD.set('td_ans', a ? JSON.stringify(a) : null); } };
})();
