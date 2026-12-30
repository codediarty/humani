/* 문의 보내기 */
(function () {
  var f = document.getElementById('sp'); if (!f) return; var $ = function (i) { return document.getElementById(i); }, er = $('sr'), b = $('sb'), busy = 0;
  try { var k = new URLSearchParams(location.search).get('k'), r = k && f.querySelector('input[value="' + k.replace(/[^a-z]/g, '') + '"]'); if (r) r.checked = true; } catch (e) { /* 기본값 */ }
  f.addEventListener('submit', function (e) {
    e.preventDefault(); if (busy) return; var m = $('se').value.trim().toLowerCase(), t = $('st').value.trim(); er.hidden = true;
    var no = function (s, el) { er.textContent = s; er.hidden = false; if (el) el.focus(); };
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(m)) return no('답을 받을 이메일 주소를 확인해 주세요.', $('se')); if (t.length < 10) return no('내용을 10자 이상 적어 주세요.', $('st'));
    busy = 1; b.disabled = true; b.textContent = '보내는 중';
    TD.pow('ask', m).then(function (p) { return TD.call({ a: 'ask', email: m, kind: f.querySelector('input[name=kind]:checked').value, text: t, hp: $('sh').value, ts: p.ts, n: p.n }); }).then(function () {
      f.innerHTML = '<div class="note" style="margin:0"><p><b>문의를 받았어요.</b> ' + TD.esc(m) + '로 답해 드릴게요. 메일이 안 보이면 스팸함도 확인해 주세요.</p></div>';
    }, function (x) { no(x && x.msg || '보내지 못했어요. 잠시 뒤 다시 눌러 주세요.'); busy = 0; b.disabled = false; b.textContent = '보내기'; });
  });
})();
