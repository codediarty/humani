/* 대화 주제 카드. 질문은 아래 목록에서 읽는다(글을 두 벌 두지 않으려고) */
(function () {
  'use strict';
  var d = document, $ = function (s) { return d.getElementById(s); }; if (!$('tc')) return;
  var A = []; [].forEach.call(d.querySelectorAll('.ql'), function (o) { var h = o.previousElementSibling, k = h.id.slice(2), n = h.textContent; [].forEach.call(o.children, function (li) { A.push({ i: A.length, k: k, n: n, q: li.children[0].textContent, f: li.children[1].textContent }); }); });
  var cat = '', deck = A.slice(), at = 0, sv; try { sv = JSON.parse(TD.get('td_talk') || '[]').filter(function (i) { return A[i]; }); } catch (e) { sv = []; }
  function mix(L) { for (var i = L.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = L[i]; L[i] = L[j]; L[j] = t; } return L; }
  function show(go) {
    var c = deck[at], cd = $('cd'); $('cc1').textContent = c.n; $('cq').textContent = c.q; $('cf').hidden = true; $('cf').textContent = c.f; $('bf').textContent = '이어 물을 말 보기';
    $('ck').textContent = deck.length + '장 가운데 ' + (at + 1) + '장째'; heart(); if (go) { cd.classList.remove('go'); void cd.offsetWidth; cd.classList.add('go'); }
  }
  function heart() { var on = sv.indexOf(deck[at].i) >= 0; $('bs').setAttribute('aria-pressed', on); $('bs').querySelector('span').textContent = on ? '담았어요' : '담아 두기'; }
  function list() { var v = $('sv'); v.hidden = !sv.length; v.querySelector('ul').innerHTML = sv.map(function (i) { return '<li><span>' + TD.esc(A[i].q) + '</span><button type="button" data-x="' + i + '">빼기</button></li>'; }).join(''); TD.set('td_talk', JSON.stringify(sv)); }
  $('bn').addEventListener('click', function () { at++; if (at >= deck.length) { at = 0; mix(deck); } show(1); });
  $('bf').addEventListener('click', function () { var h = $('cf').hidden; $('cf').hidden = !h; $('bf').textContent = h ? '이어 물을 말 숨기기' : '이어 물을 말 보기'; });
  $('bs').addEventListener('click', function () { var i = deck[at].i, x = sv.indexOf(i); if (x >= 0) sv.splice(x, 1); else sv.push(i); heart(); list(); });
  $('sv').addEventListener('click', function (e) { var b = e.target.closest('[data-x]'); if (b) { sv.splice(sv.indexOf(+b.dataset.x), 1); heart(); list(); } });
  $('svc').addEventListener('click', function () { TD.copy(sv.map(function (i) { return '· ' + A[i].q; }).join('\n')).then(function () { TD.toast('담아 둔 질문을 복사했어요'); }); });
  d.querySelector('.tc-f').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; cat = b.dataset.k; [].forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', x === b); }); deck = mix(A.filter(function (c) { return !cat || c.k === cat; })); at = 0; show(1); });
  show(); list();
})();
