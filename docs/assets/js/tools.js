/* 복사 버튼 · 문장 채우기 · 잠실 장소 고르기 · 로맨스 스캠 점검 · 가격 계산 */
(function () {
  'use strict';
  var d = document, $ = function (s) { return d.getElementById(s); };
  d.addEventListener('click', function (e) { var b = e.target.closest('[data-copy]'); if (!b) return; var t = d.querySelector(b.dataset.copy); if (!t) return; TD.copy(t.textContent).then(function () { var o = b.textContent; b.textContent = '복사됨'; b.classList.add('ok'); setTimeout(function () { b.textContent = '복사'; b.classList.remove('ok'); }, 1600); }); });

  /* 받침에 따라 조사 고르기 */
  function jong(w) { var c = w.charCodeAt(w.length - 1); return c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 : -1; }
  if ($('mg')) {
    var P = [].slice.call(d.querySelectorAll('[data-t]')), F = ['g1', 'g2', 'g3', 'g4', 'g5'].map($);
    var fill = function () {
      var v = { '상대': F[0].value.trim() || '지우', '나': F[1].value.trim() || '민준', '요일': F[2].value, '시간': F[3].value, '동네': F[4].value.trim() || '잠실' };
      P.forEach(function (p) {
        var t = p.dataset.t, n = jong(v['나']);
        t = t.replace('{나}예요', '{나}' + (n > 0 ? '이에요' : '예요')).replace('{나}라고', '{나}' + (n > 0 ? '이라고' : '라고'));
        p.innerHTML = TD.esc(t).replace(/\{([^}]+)\}/g, function (_, k) { return '<mark>' + TD.esc(v[k]) + '</mark>'; });
      });
    };
    F.forEach(function (f) { f.addEventListener('input', fill); f.addEventListener('change', fill); }); fill();
  }

  if ($('jp')) {
    var X = {
      mall: ['롯데월드몰 안 카페', '잠실역 지하로 이어져서 비를 맞지 않아요. 넓은 곳이라 층과 매장 이름까지 정해 두세요.', '롯데월드몰 안에서 만날까요? 날씨가 궂으니 지하로 바로 들어오는 게 편할 것 같아요. 매장은 찾아서 보내 드릴게요.'],
      mallE: ['롯데월드몰에서 식사와 커피', '밖으로 나가지 않고 밥과 커피를 이어 갈 수 있어요. 식사 시간에는 붐비니 조금 일찍 만나는 편이 좋아요.', '날이 궂으니 롯데월드몰 안에서 밥 먹고 커피까지 마실까요? 못 드시는 음식만 알려 주세요.'],
      east: ['석촌호수 동호 옆 카페', '잠실역에서 걸어서 5분이에요. 창가에 앉으면 호수가 이야깃거리가 돼요.', '석촌호수 동호 쪽 카페 어떠세요? 잠실역 2번 출구에서 만나서 같이 걸어가면 5분쯤이에요.'],
      walk: ['석촌호수 동호 산책 뒤 커피', '호수 한쪽만 10~15분 걷고 카페에 앉으세요. 한 바퀴를 다 돌면 40분이 넘어요.', '잠실역 2번 출구에서 만나서 석촌호수를 조금 걷고 커피 마실까요? 편한 신발 신고 오세요 :)'],
      west: ['석촌호수 서호 야경', '저녁에는 서호 쪽 야경이 좋아요. 겨울이라면 10분쯤만 걷고 바로 따뜻한 곳으로 들어가세요.', '저녁에 잠실역 3번 출구에서 만나서 호수 야경 잠깐 보고 커피 마시면 어떨까요?'],
      song: ['송리단길', '송파나루역 1번 출구에서 330m예요. 작은 가게가 모여 있어 밥과 커피를 이어 가기 좋아요. 자리가 없을 때 갈 두 번째 가게도 정해 두세요.', '송리단길에서 밥 먹고 근처에서 커피 마실까요? 두 군데 찾아서 보내 드릴게요. 편한 쪽으로 골라 주세요.'],
      bang: ['방이맛골', '석촌호수 동호에서 걸어서 3분이에요. 저녁 식사 자리가 많지만 시끌벅적한 편이라 이미 한 번 만난 사이에 더 어울려요.', '이번에는 방이맛골에서 저녁 어떠세요? 석촌호수 동호에서 만나서 같이 걸어가요.'],
      songT: ['송리단길 카페', '골목 안쪽에 조용히 앉을 수 있는 작은 카페가 모여 있어요. 마감 시간을 미리 확인하세요.', '송리단길 쪽 조용한 카페 어떠세요? 마감 시간 확인하고 두 군데 보내 드릴게요.']
    };
    var pick = function () {
      var g = function (n) { return d.querySelector('#jp input[name=' + n + ']:checked').value; }, w = g('w'), h = g('h'), m = g('m');
      var k = w === 'x' ? (m === 'e' ? 'mallE' : 'mall') : m === 'w' ? (h === 'n' ? 'west' : 'walk') : m === 'e' ? (h === 'n' ? 'bang' : 'song') : (h === 'n' ? 'songT' : 'east'), x = X[k];
      $('jt').textContent = x[0]; $('jd').textContent = x[1]; $('jm').textContent = x[2];
    };
    $('jp').addEventListener('change', pick); pick();
  }

  if ($('sc')) $('sc').addEventListener('change', function () {
    var n = 0, hard = 0, c = 0; [].forEach.call(d.querySelectorAll('#sc input:checked'), function (i) { var w = +i.dataset.w; n += w; c++; if (w === 9) hard = 1; });
    var r = d.querySelector('#sc .tk-r'), t = $('sct'), p = $('scd'); r.className = 'tk-r' + (hard || n >= 6 ? ' r2' : n ? ' r1' : '');
    if (!c) { t.textContent = '아직 고른 항목이 없어요'; p.textContent = '걸리는 점이 하나라도 있으면 눌러 보세요.'; }
    else if (hard) { t.textContent = '지금 바로 멈추세요'; p.innerHTML = '돈, 투자, 인증번호, 은밀한 사진을 요구하는 것만으로도 대화를 끝낼 이유가 돼요. 이미 보냈다면 <a href="tel:112">112</a>나 <a href="tel:1394">1394</a>에 전화하고 대화는 지우지 마세요.'; }
    else if (n >= 6) { t.textContent = '사기일 가능성을 의심해야 해요'; p.textContent = c + '가지 신호가 겹쳤어요. 개인정보를 더 주지 말고, 사람이 많은 낮 시간의 카페에서 짧게 만나자고 해 보세요. 또 미룬다면 대화를 멈추세요.'; }
    else { t.textContent = '천천히 확인해 보세요'; p.textContent = '이것만으로 사기라고 할 수는 없어요. 다만 돈이나 개인정보 이야기가 나오면 바로 멈추고, 다른 메신저로는 아직 옮기지 마세요.'; }
  });

  if ($('cc')) {
    var won = function (n) { return Math.round(n).toLocaleString('ko-KR') + '원'; };
    var calc = function () {
      var s = Math.max(0, +$('c1').value || 0) + Math.max(0, +$('c2').value || 0), n = Math.max(0, +$('c3').value || 0);
      if (!n) { $('cct').textContent = '한 달에 ' + won(s) + '을 쓰고 이어진 대화가 없어요'; $('ccd').textContent = '이런 달이 반복된다면 매달 나가는 방식보다 이어졌을 때만 내는 방식이 나을 수 있어요.'; return; }
      var u = s / n; $('cct').textContent = '한 사람과 대화하는 데 ' + won(u); $('ccd').textContent = '한 달에 ' + won(s) + '을 써서 ' + n + '명과 이어졌어요. ' + (u > 4900 ? '대화가 열릴 때마다 4,900원을 내는 방식이라면 같은 인원에 ' + won(4900 * n) + '이에요.' : '이 정도로 꾸준히 이어진다면 지금 방식이 저렴한 편이에요.');
    };
    $('cc').addEventListener('input', calc); calc();
  }
})();
