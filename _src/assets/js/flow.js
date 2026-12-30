/* 두 사람 화면 해 보기: 실제 규칙(제안 → 수락 → 확정 → 입장 → 대화)을 가상 인물로 */
(function () {
  var el = document.getElementById('duo'); if (!el) return; var s, D = '일월화수목금토';
  var nxt = function (w, h) { var d = new Date(Date.now() + 4 * 864e5); while (d.getDay() !== w) d.setDate(d.getDate() + 1); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + D.charAt(w) + '요일 ' + h; };
  var T = [nxt(6, '오후 3시'), nxt(0, '오후 2시')], S = [T[0].split(' ').slice(2).join(' '), T[1].split(' ').slice(2).join(' ')];
  var ops = function (n, act) { return '<div class="op">' + T.map(function (t, i) { return act ? '<button type="button" data-s="' + i + '" aria-pressed="' + (n === i) + '">' + t + '<small>잠실역</small></button>' : (n < 0 || n === i ? '<div>' + t + '<small>잠실역</small></div>' : ''); }).join('') + '</div>'; };
  var wait = function (b, t) { return '<div class="wt"><span class="dot"><i></i><i></i><i></i></span><b>' + b + '</b>' + t + '</div>'; };
  function draw(f) {
    var m, j, a = s.st; m = j = '';
    if (a === 0) { m = '<h3>J 님과 두 번 겹쳐요</h3><p class="x">29세, 공연 기획. 주말에는 빵집 지도를 채워요.</p>' + ops(s.p, 1) + '<button class="btn full" data-go="1">' + S[s.p] + '로 제안하기</button>'; j = wait('되는 시간을 등록했어요', '새 제안이 오면 여기에 보여요'); }
    if (a === 1) { m = wait('제안을 보냈어요', '24시간 안에 답이 와요. 비용은 없어요'); j = '<h3>M 님이 커피를 제안했어요</h3><p class="x">31세, 서비스 기획. 되는 시간 하나만 눌러 주세요.</p>' + ops(s.q, 1) + '<div class="two"><button class="btn w" data-go="x">거절</button><button class="btn" data-go="2">' + S[s.q] + '에 좋아요</button></div>'; }
    if (a === 2) { m = '<h3>J 님이 시간을 골랐어요</h3><p class="x">12시간 안에 확정하면 대화방이 준비돼요. 첫 두 회차는 0원이에요.</p>' + ops(s.q) + '<button class="btn full" data-go="3">이 시간으로 확정하기</button>'; j = wait('답을 보냈어요', 'M 님이 확정하면 알려 드려요'); }
    if (a === 3) { m = wait('확정했어요', 'J 님이 24시간 안에 입장하면 열려요'); j = '<h3>대화방이 준비됐어요</h3><p class="x">직접 입장해야 대화가 시작돼요. 전화번호는 보이지 않아요.</p>' + ops(s.q) + '<button class="btn full" data-go="4">대화방 입장하기</button>'; }
    if (a === 4) { var C = [['m', '안녕하세요! ' + S[s.q].split(' ')[0] + '에 뵙네요. 석촌호수 쪽 조용한 카페 어떠세요?'], ['j', '좋아요 :) 역에서 가까운 데로 골라 볼게요']], r = function (w) { return '<div class="ch">' + C.map(function (c) { return '<p' + (c[0] === w ? ' class="me"' : '') + '>' + c[1] + '</p>'; }).join('') + '</div>'; }; m = r('m') + '<a class="btn full" href="/apply/">나도 신청하기</a>'; j = r('j') + '<button class="btn w full" data-go="0">처음부터 다시</button>'; }
    if (a === 9) { m = wait('이번 제안은 이어지지 않았어요', '이유는 전달되지 않고, 비용도 없어요'); j = wait('거절했어요', '같은 회차에서는 다시 소개되지 않아요') + '<button class="btn w full" data-go="0">처음부터 다시</button>'; }
    var on = { 0: 'm', 1: 'j', 2: 'm', 3: 'j', 4: 'mj', 9: 'j' }[a], fr = function (k, n, d, h) { return '<div class="fr' + (on.indexOf(k) >= 0 ? ' on' : '') + '"><div class="fr-h"><span class="av ' + (k === 'j' ? 'j' : '') + '">' + n + '</span><div><b>' + n + ' 님의 화면</b><small>' + d + ' · 가상 예시</small></div></div>' + h + '</div>'; };
    el.innerHTML = '<div class="stp" style="grid-column:1/-1;margin:0" aria-hidden="true">' + [0, 1, 2, 3, 4].map(function (i) { return '<i' + (i <= a && a < 9 ? ' class="on"' : '') + '></i>'; }).join('') + '</div>' + fr('m', 'M', '제안하는 분', m) + fr('j', 'J', '답하는 분', j);
    if (f) { var b = el.querySelector('.fr.on .btn:not(.w)') || el.querySelector('.fr .btn'); if (b) b.focus({ preventScroll: true }); if (innerWidth < 760) { var o = el.querySelector('.fr.on'); if (o) o.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }
  }
  el.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.s !== undefined) { if (s.st === 0) s.p = s.q = +b.dataset.s; else s.q = +b.dataset.s; return draw(); } var g = b.dataset.go; if (g === 'x') s.st = 9; else if (g === '0') s = { st: 0, p: 0, q: 0 }; else s.st = +g; draw(1); });
  s = { st: 0, p: 0, q: 0 }; draw();
})();
