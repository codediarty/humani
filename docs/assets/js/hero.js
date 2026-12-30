/* 첫 화면 시간 판: J 님은 가상 예시. 상대 시간은 겹칠 때만 보인다(실제 서비스와 같은 규칙) */
(function () {
  var el = document.getElementById('tg'), m = document.getElementById('tm'), go = document.getElementById('tgo'); if (!el || !window.TD) return;
  var J = { 5: 1, 11: 1, 14: 1, 16: 1, 17: 1, 18: 1, 19: 1 };
  var show = function (p) {
    var hit = [], n = 0; for (var i = 0; i < 21; i++) { var on = p.charAt(i) === '1', b = el.querySelector('[data-i="' + i + '"]'); if (on) n++; if (on && J[i]) hit.push(i); b.classList.toggle('hit', on && !!J[i]); }
    m.innerHTML = !n ? '칸을 누르면 겹치는 시간만 알려 드려요.' : hit.length ? '<span>가상 예시 J 님과 <b>' + hit.length + '번 겹쳐요.</b> <em>' + hit.slice(0, 2).map(TD.name).join(', ') + '</em></span>' : '<span><b>' + n + '칸</b> 골랐어요. 가상 예시 J 님과는 아직 안 겹쳐요. 하나만 더 눌러 볼까요?</span>';
    go.textContent = n ? '이 ' + n + '칸으로 신청하기' : '이 시간으로 신청하기';
  };
  TD.grid(el, TD.get('td_pat'), function (p) { TD.set('td_pat', p); show(p); }); show(TD.get('td_pat') || '');
})();
