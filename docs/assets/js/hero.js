/* 첫 화면 · 케미 테스트: 카드를 넘기면 그 자리에서 결과가 나온다 */
(function () {
  'use strict';
  var el = document.getElementById('deck'); if (!el) return;
  function play(hint) { TDDeck(el, { cards: TDTaste.first, bar: 10, mystery: 1, hint: hint, on: function (c, v, A) { if (A.length === 1) TD.ev('ap1'); }, done: function (A) { TDAns.set(A); TD.ev('ap2'); show(A); } }); }
  function show(A, quick) { TDResult(el, TDTaste.read(A), { href: '/apply/', quick: quick, again: function () { TDAns.set(null); play(); } }); }
  var a = TDAns.get(); if (a) show(a, 1); else play(1);
})();
