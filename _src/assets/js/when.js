/* 약속 시간 맞추기: 고른 시간은 주소의 # 뒤에만 담는다. 서버로 가지 않는다 */
(function () {
  'use strict';
  var el = document.getElementById('wn'); if (!el) return;
  var N = 10, B = ['점심', '오후', '저녁'], H = [['11:30', '12:00', '12:30', '13:00'], ['14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'], ['18:00', '18:30', '19:00', '19:30', '20:00']], DEF = ['12:00', '15:00', '19:00'], W = '일월화수목금토';
  var T0 = Date.UTC(2026, 0, 1), today = function () { var n = new Date(); return Math.round((Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - T0) / 864e5); };
  var day = function (k) { var t = new Date(T0 + k * 864e5); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), w: t.getUTCDay() }; };
  var esc = TD.esc, lab = function (k) { var x = day(k); return x.m + '월 ' + x.d + '일 ' + W.charAt(x.w) + '요일'; };
  var clock = function (t) { var p = t.split(':'), h = +p[0], m = +p[1]; return (h < 12 ? '오전 ' : h === 12 ? '낮 ' : h >= 18 ? '저녁 ' : '오후 ') + (h > 12 ? h - 12 : h) + '시' + (m ? ' ' + m + '분' : ''); };
  var toB = function (p) { return parseInt(p, 2).toString(36); }, fromB = function (s) { var v = parseInt(s, 36); return ('0'.repeat(30) + (v || 0).toString(2)).slice(-30); };
  function read() { var m = /^#w=(\d{1,5})-([0-9a-z]{1,6})(?:-([^-]*))?(?:-([^-]*))?/.exec(location.hash); if (!m) return null; try { return { s: +m[1], p: fromB(m[2]), n: decodeURIComponent(m[3] || '').slice(0, 10), a: decodeURIComponent(m[4] || '').slice(0, 20) }; } catch (e) { return null; } }
  function rows(s, p, only) {   // only: 상대가 고른 칸만 누를 수 있게
    var o = ''; for (var i = 0; i < N; i++) { var x = day(s + i), any = !only || only.slice(i * 3, i * 3 + 3).indexOf('1') >= 0; if (!any || (only && s + i < today())) continue;
      o += '<div><b' + (x.w === 0 || x.w === 6 ? ' class="we"' : '') + '>' + W.charAt(x.w) + '요일<small>' + x.m + '월 ' + x.d + '일</small></b>' + B.map(function (b, j) { var k = i * 3 + j, dis = only && only.charAt(k) !== '1'; return '<button type="button" data-k="' + k + '" aria-pressed="' + (p[k] === '1') + '" aria-label="' + lab(s + i) + ' ' + b + '"' + (dis ? ' disabled' : '') + '>' + b + '</button>'; }).join('') + '</div>'; }
    return '<div class="dy">' + o + '</div>';
  }
  function make() {
    var s = today() + 1, p = '0'.repeat(30).split('');
    el.innerHTML = '<h3>되는 시간을 모두 눌러 주세요</h3><p class="hint">상대에게는 내가 고른 칸만 보여요.</p><div class="nf"><label>내 이름<span><input id="w1" maxlength="10" placeholder="민준" autocomplete="off"></span></label><label>만날 동네(선택)<span><input id="w2" maxlength="20" placeholder="잠실역" autocomplete="off"></span></label></div>' + rows(s, p) + '<button type="button" class="btn full" id="wg" disabled>되는 시간을 골라 주세요</button><div id="wo" aria-live="polite"></div>';
    var g = el.querySelector('#wg'), o = el.querySelector('#wo'), n = el.querySelector('#w1'), a = el.querySelector('#w2');
    var ref = function () { var c = p.filter(function (x) { return x === '1'; }).length; g.disabled = !c; g.textContent = c ? c + '칸으로 링크 만들기' : '되는 시간을 골라 주세요'; o.innerHTML = ''; };
    el.querySelector('.dy').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var k = +b.dataset.k; p[k] = p[k] === '1' ? '0' : '1'; b.setAttribute('aria-pressed', p[k] === '1'); ref(); });
    [n, a].forEach(function (x) { x.addEventListener('input', function () { o.innerHTML = ''; }); });
    g.addEventListener('click', function () {
      var en = function (x) { return encodeURIComponent(x.value.trim().replace(/[-.!~*'()]/g, ' ').trim()); }, u = (location.origin + '/when/#w=' + s + '-' + toB(p.join('')) + '-' + en(n) + '-' + en(a)).replace(/-+$/, ''), msg = '되는 시간 골라 놨어요. 편한 때 하나 눌러 주세요 :)';
      o.innerHTML = '<div class="out"><b>링크를 만들었어요</b><p>상대에게 보내면 내가 고른 시간 가운데 하나를 고를 수 있어요.</p><span class="url">' + esc(u) + '</span><div class="two"><button type="button" class="btn w s" id="wc">링크 복사</button><button type="button" class="btn s" id="ws">바로 보내기</button></div></div>';
      o.querySelector('#wc').addEventListener('click', function () { TD.copy(msg + '\n' + u).then(function () { TD.toast('링크를 복사했어요. 메시지에 붙여 넣으세요'); }); });
      o.querySelector('#ws').addEventListener('click', function () { if (navigator.share) navigator.share({ text: msg, url: u }).catch(function () { /* 닫음 */ }); else TD.copy(msg + '\n' + u).then(function () { TD.toast('이 브라우저에서는 바로 보낼 수 없어 링크를 복사했어요'); }); });
      o.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  }
  function ics(k, t, a, who) { var x = day(k), z = function (n) { return ('0' + n).slice(-2); }, h = t.split(':'), st = new Date(Date.UTC(x.y, x.m - 1, x.d, +h[0] - 9, +h[1])), en = new Date(+st + 54e5), f = function (q) { return q.getUTCFullYear() + z(q.getUTCMonth() + 1) + z(q.getUTCDate()) + 'T' + z(q.getUTCHours()) + z(q.getUTCMinutes()) + '00Z'; }, c = function (s) { return String(s).replace(/([\\;,])/g, '\\$1'); };
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tindy//when//KO', 'BEGIN:VEVENT', 'UID:' + f(st) + '-' + Math.random().toString(36).slice(2, 10) + '@humanai.io.kr', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(st), 'DTEND:' + f(en), 'SUMMARY:' + c((who ? who + ' 님과 ' : '') + '약속'), a ? 'LOCATION:' + c(a) : '', 'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:' + c('두 시간 뒤 약속'), 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n'); }
  function pick(q) {
    var live = false; for (var i = 0; i < 30; i++) if (q.p.charAt(i) === '1' && q.s + Math.floor(i / 3) >= today()) live = true;
    var who = q.n ? esc(q.n) + ' 님이' : '상대가';
    if (!live) { el.innerHTML = '<h3>지난 날짜의 링크예요</h3><p class="hint">시간이 모두 지났어요. 새로 만들어 보내 보세요.</p><button type="button" class="btn" id="wr">새로 만들기</button>'; el.querySelector('#wr').addEventListener('click', fresh); return; }
    var p = '0'.repeat(30).split('');
    el.innerHTML = '<h3>' + who + ' 되는 시간을 보냈어요</h3><p class="hint">나도 되는 칸을 눌러 주세요.' + (q.a ? ' 만날 동네는 <b>' + esc(q.a) + '</b>예요.' : '') + '</p>' + rows(q.s, p, q.p) + '<div id="wo" aria-live="polite"></div><p class="fine" style="margin:18px 0 0"><button type="button" class="lnk" id="wr">나도 링크 만들기</button></p>';
    var o = el.querySelector('#wo'); el.querySelector('#wr').addEventListener('click', fresh);
    var out = function () {
      var S = []; p.forEach(function (x, i) { if (x === '1') S.push(i); }); if (!S.length) { o.innerHTML = ''; return; }
      var one = S.length === 1, k = q.s + Math.floor(S[0] / 3), b = S[0] % 3, hh = DEF[b];
      var txt = function () { return one ? lab(k) + ' ' + clock(hh) + (q.a ? ', ' + q.a + '에서' : '에') + ' 봬요!' : '저는 ' + S.slice(0, 4).map(function (i) { return lab(q.s + Math.floor(i / 3)) + ' ' + B[i % 3]; }).join(', ') + (S[Math.min(3, S.length - 1)] % 3 === 1 ? '가' : '이') + ' 괜찮아요. 어느 쪽이 편하세요?'; };
      o.innerHTML = '<div class="out"><b>' + (one ? '이 시간으로 정할까요?' : '둘 다 되는 시간이 ' + S.length + '개예요') + '</b>' + (one ? '<div class="nf" style="margin:12px 0;grid-template-columns:1fr"><label>몇 시에 만날까요<span style="background:var(--lav2)"><select id="wh">' + H[b].map(function (h) { return '<option value="' + h + '"' + (h === hh ? ' selected' : '') + '>' + clock(h) + '</option>'; }).join('') + '</select></span></label></div>' : '<p>하나만 남기면 시각까지 정할 수 있어요.</p>') + '<span class="url" id="wt"></span><div class="two"><button type="button" class="btn s' + (one ? ' w' : '') + '" id="wc">답장 복사</button>' + (one ? '<button type="button" class="btn s" id="wi">캘린더에 넣기</button>' : '') + '</div></div>';
      var t = o.querySelector('#wt'); t.textContent = txt(); if (one) o.querySelector('#wh').addEventListener('change', function () { hh = this.value; t.textContent = txt(); });
      o.querySelector('#wc').addEventListener('click', function () { TD.copy(txt()).then(function () { TD.toast('답장을 복사했어요. 메시지에 붙여 넣으세요'); }); });
      if (one) o.querySelector('#wi').addEventListener('click', function () { var f = new Blob([ics(k, hh, q.a, q.n)], { type: 'text/calendar;charset=utf-8' }), l = document.createElement('a'); l.href = URL.createObjectURL(f); l.download = 'appointment.ics'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(l.href); }, 4000); });
    };
    el.querySelector('.dy').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; var k = +b.dataset.k; p[k] = p[k] === '1' ? '0' : '1'; b.setAttribute('aria-pressed', p[k] === '1'); out(); });
  }
  function fresh() { history.replaceState(null, '', location.pathname); make(); el.scrollIntoView({ block: 'start' }); }
  function go() { var q = read(); if (q && q.p.indexOf('1') >= 0) pick(q); else make(); }
  addEventListener('hashchange', function () { if (/^#w=/.test(location.hash)) go(); }); go();
})();
