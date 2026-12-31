/* 신청: 시간 · 동네 → 나와 상대 → 이메일. 이메일은 이 기기에 남기지 않는다 */
(function () {
  'use strict';
  var d = document, $ = function (i) { return d.getElementById(i); }, F = $('ap'); if (!F) return;
  var step = 1, busy = 0, touched = 0, g = TD.grid($('tg'), TD.get('td_pat'), function (p) { TD.set('td_pat', p); count(); hide(); }), er = $('er');
  function count() { var n = (g ? g.get() : TD.get('td_pat') || '').replace(/0/g, '').length; $('pn').textContent = n ? n + '칸을 골랐어요. ' + (n < 3 ? '세 칸 이상이면 겹칠 가능성이 커져요.' : '상대에게는 두 분이 모두 되는 시간만 보여요.') : '점심은 12시쯤, 오후는 2시에서 5시, 저녁은 6시 이후예요.'; }
  function hide() { er.hidden = true; }
  function no(t, el) { er.textContent = t; er.hidden = false; if (el) el.focus(); er.scrollIntoView({ block: 'nearest' }); return false; }
  function role() { var r = F.querySelector('input[name=ro]:checked'); return r ? r.value : ''; }
  function area() { var r = F.querySelector('input[name=ar]:checked').value; return r || $('as').value; }
  function areaName() { var a = area(); return a === 'etc' ? $('at').value.trim() : TD_AREA[a] || ''; }
  try { var u = new URLSearchParams(location.search), a0 = u.get('area'); if (a0 && TD_AREA[a0] && a0 !== 'jamsil') { F.querySelector('input[name=ar][value=""]').checked = true; $('ax').hidden = false; $('as').value = a0; } if (u.get('r')) TD.set('td_ref', u.get('r').replace(/[^a-z0-9-]/gi, '').slice(0, 20)); } catch (e) { /* 기본값 */ }
  F.addEventListener('change', function (e) {
    hide(); var t = e.target;
    if (t.name === 'ar') $('ax').hidden = !!t.value;
    if (t.id === 'as') $('ae').hidden = t.value !== 'etc';
    if (t.id === 'by' && t.value && !touched) { var a = new Date().getFullYear() - t.value, c = function (n) { return Math.min(60, Math.max(19, n)); }; $('a1').value = c(role() === 'M' ? a - 6 : a - 3); $('a2').value = c(role() === 'M' ? a + 3 : a + 6); }
    if (t.id === 'a1' || t.id === 'a2') touched = 1;
    if (t.id === 'c0') ['c1', 'c2', 'c3', 'c4'].forEach(function (i) { $(i).checked = t.checked; }); else if (/^c[1-4]$/.test(t.id)) $('c0').checked = ['c1', 'c2', 'c3', 'c4'].every(function (i) { return $(i).checked; });
  });
  $('em').addEventListener('input', function () { hide(); fix(); });
  function fix() { var s = TD.mailFix($('em').value.trim()), p = $('fx'); p.hidden = !s; if (s) { p.innerHTML = '혹시 <button type="button">' + TD.esc(s) + '</button> 아닌가요?'; p.firstElementChild.onclick = function () { $('em').value = s; p.hidden = true; }; } return s; }
  function check(n) {
    if (n === 1) { if (g.get().indexOf('1') < 0) return no('되는 시간을 한 칸 이상 눌러 주세요.'); if (!area()) return no('동네를 골라 주세요.', $('as')); if (area() === 'etc' && $('at').value.trim().length < 2) return no('원하는 역이나 동네를 적어 주세요.', $('at')); }
    if (n === 2) { if (!role()) return no('성별을 골라 주세요.'); if (!$('by').value) return no('태어난 해를 골라 주세요.', $('by')); if (+$('a1').value > +$('a2').value) return no('나이의 순서를 확인해 주세요. 앞이 더 적은 나이예요.', $('a1')); }
    if (n === 3) { if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test($('em').value.trim())) return no('이메일 주소를 확인해 주세요.', $('em')); if (!$('c1').checked || !$('c2').checked || !$('c3').checked) return no('필수 동의 세 가지를 확인해 주세요.'); }
    return true;
  }
  function go(n, quiet) {
    step = n; hide(); [].forEach.call(F.querySelectorAll('[data-step]'), function (x) { x.hidden = +x.dataset.step !== n; }); [].forEach.call(F.querySelectorAll('.bar i'), function (x, i) { x.classList.toggle('on', i < n); });
    TD.ev('ap' + n); $('bk').hidden = n === 1; $('nx').style.gridColumn = n === 1 ? '1/-1' : ''; $('nx').textContent = n === 3 ? '신청하기' : '다음'; $('an').textContent = '3단계 가운데 ' + n + '단계';
    if (n === 3) $('sm').textContent = areaName() + ', ' + TD.names(g.get(), 3) + '. 회차가 정해지면 이 주소로 알려 드려요.';
    if (!quiet) { scrollTo(0, 0); F.querySelector('[data-step="' + n + '"] .hh').focus({ preventScroll: true }); if (history.state && history.state.s !== n) history.pushState({ s: n }, ''); }
  }
  history.replaceState({ s: 1 }, ''); addEventListener('popstate', function (e) { if (e.state && e.state.s && !busy && F.isConnected) go(e.state.s, 1); });
  $('bk').addEventListener('click', function () { history.back(); });
  F.addEventListener('submit', function (e) {
    e.preventDefault(); if (busy || !check(step)) return; if (step < 3) return go(step + 1);
    var m = $('em').value.trim().toLowerCase(), b = $('nx'), a = area(); busy = 1; b.disabled = true; b.textContent = '신청을 보내는 중';
    TD.pow('apply', m).then(function (p) { return TD.call({ a: 'apply', email: m, role: role(), by: +$('by').value, amin: +$('a1').value, amax: +$('a2').value, pat: g.get(), area: a, etc: a === 'etc' ? $('at').value.trim() : '', c: { terms: 1, priv: 1, age: 1, news: $('c4').checked ? 1 : 0 }, src: TD.get('td_src') || '', ref: TD.get('td_ref') || '', hp: $('hp').value, ts: p.ts, n: p.n }); })
      .then(function (r) { done(m, a, r.late); }, function (x) { busy = 0; b.disabled = false; b.textContent = '신청하기'; if (x && x.code === 'CLOSED') return shut(x.msg); no(x && x.msg || '신청을 보내지 못했어요. 잠시 뒤 다시 눌러 주세요.'); });
  });
  function done(m, a, late) {
    var h = m.split('@')[1], L = { 'naver.com': ['네이버 메일', 'https://mail.naver.com/'], 'gmail.com': ['지메일', 'https://mail.google.com/'], 'daum.net': ['다음 메일', 'https://mail.daum.net/'], 'hanmail.net': ['다음 메일', 'https://mail.daum.net/'], 'kakao.com': ['카카오 메일', 'https://mail.kakao.com/'], 'nate.com': ['네이트 메일', 'https://mail3.nate.com/'] }[h];
    F.outerHTML = '<div class="ap dn"><img src="/assets/img/calendar.webp" width="150" height="150" alt="">' + (late ? '<h1 tabindex="-1">신청을 받았어요</h1><p class="ld">오늘 신청이 많아 확인 메일이 내일 오전까지 늦게 갈 수 있어요. 메일이 오면 버튼을 한 번 눌러 주세요.</p>' : '<h1 tabindex="-1">메일의 버튼을 눌러<br>신청을 마쳐 주세요</h1><p class="ld">확인 메일을 보냈어요. 버튼을 누르면 끝나요.</p>') + '<p class="em">' + TD.esc(m) + '</p><br>' + (L && !late ? '<a class="btn" href="' + L[1] + '" target="_blank" rel="noopener">' + L[0] + ' 열기</a>' : '') +
      '<p class="fine" style="margin-top:18px">메일이 안 보이면 스팸함과 프로모션함을 확인해 주세요. 주소를 잘못 적었다면 <a href="/apply/" style="text-decoration:underline">다시 신청</a>하면 돼요.</p><div class="nxl"><b>이다음은 이렇게 진행돼요</b><ol>' + (a === 'jamsil' ? '<li>남녀 각 20명 안팎이 모이면 1회차 시작일을 이메일로 알려 드려요.</li>' : '<li>' + TD.esc(a === 'etc' ? '골라 주신 동네' : TD_AREA[a]) + ' 신청이 모이면 회차를 만들고 이메일로 먼저 알려 드려요.</li>') + '<li>휴대폰 본인확인을 하고 사진과 소개를 올려요.</li><li>시간이 겹치는 분을 소개받고 커피 약속을 잡아요.</li></ol></div><p style="margin-top:26px"><button type="button" class="btn w s" id="sh">친구에게도 알려 주기</button></p></div>';
    scrollTo(0, 0); d.querySelector('.dn h1').focus({ preventScroll: true }); history.replaceState(null, '', '/apply/');
    $('sh').addEventListener('click', function () { var t = '되는 시간만 고르면 시간이 맞는 사람을 소개해 준대요. 첫 두 회차는 무료예요.', l = location.origin + '/?utm_source=friend'; if (navigator.share) navigator.share({ title: '틴디', text: t, url: l }).catch(function () { /* 닫음 */ }); else TD.copy(t + '\n' + l).then(function () { TD.toast('소개 글과 링크를 복사했어요'); }); });
  }
  function shut(t) { if (!F.isConnected || busy) return; F.outerHTML = '<div class="ap dn"><img src="/assets/img/calendar.webp" width="150" height="150" alt=""><h1 tabindex="-1">신청을 잠시 쉬고 있어요</h1><p class="ld">' + TD.esc(t) + '</p><br><a class="btn w" href="/app/">이미 신청했다면 내 신청 보기</a></div>'; }
  count(); go(1, 1);
  TD.state(function (s) { if (s.apply === 0) shut(s.msg); });
})();
