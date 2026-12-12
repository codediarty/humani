/* 레포트 · 자소서 말투 점검기(2026.12.12). 자주 나오는 표현만 찾는 도구이며, 넣은 글은 이 브라우저 안에서만 다룹니다. */
(function () {
  'use strict';
  var root = document.getElementById('tkTone');
  if (!root) return;
  var ta = root.querySelector('[data-text]');
  var view = root.querySelector('[data-view]');
  var sumEl = root.querySelector('[data-sum]');
  var listEl = root.querySelector('[data-finds]');
  var res = root.querySelector('[data-res]');
  var msg = root.querySelector('[data-msg]');
  var CAT = { st: '말투 섞임', gu: '구어체', sp: '맞춤법', sym: '기호', info: '확인' };
  var KO = '가-힣';
  var B = '(^|[^' + KO + '])';      // 낱말 앞 경계
  var E = '(?=[^' + KO + ']|$)';    // 낱말 뒤 경계

  function jong(ch) { var c = ch ? ch.charCodeAt(0) - 0xAC00 : -1; return (c >= 0 && c < 11172) ? c % 28 : -1; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // [정규식, 바꿀 말(함수 가능), 갈래, 설명, 앞 경계 그룹 있음]
  var RULES = [
    // 구어체
    [B + '근데' + E, '그런데', 'gu', '말할 때 쓰는 줄임말이에요.', 1],
    [B + '그치만' + E, '그렇지만', 'gu', '말할 때 쓰는 줄임말이에요.', 1],
    [B + '되게(?= [' + KO + '])', '매우', 'gu', '강조하는 구어 표현이에요. 빼도 뜻이 통하면 빼세요.', 1],
    [B + '(엄청나게|엄청)(?= )', '매우', 'gu', '강조하는 구어 표현이에요.', 1],
    [B + '진짜(?= [' + KO + '])', '정말 · 실제로', 'gu', '구어 표현이에요. 강조라면 빼도 됩니다.', 1],
    [B + '좀(?= )', '조금 · 다소', 'gu', '\'조금\'의 준말로, 글에서는 풀어 씁니다.', 1],
    [B + '맨날' + E, '늘 · 매일', 'gu', '구어 표현이에요.', 1],
    [B + '젤(?= )', '가장', 'gu', '\'제일\'의 준말이에요.', 1],
    ['땜에', '때문에', 'gu', '준말이에요.', 0],
    ['얘기', '이야기', 'gu', '글에서는 본말 \'이야기\'를 씁니다.', 0],
    [B + '(뭐|뭔가|뭘)' + E, function (m) { return { '뭐': '무엇', '뭔가': '무언가', '뭘': '무엇을' }[m]; }, 'gu', '구어 줄임말이에요.', 1],
    [B + '(이거|그거|저거|이게|그게|이건|그건|이걸|그걸)' + E, function (m) { return { '이거': '이것', '그거': '그것', '저거': '저것', '이게': '이것이', '그게': '그것이', '이건': '이것은', '그건': '그것은', '이걸': '이것을', '그걸': '그것을' }[m]; }, 'gu', '구어 줄임말이에요.', 1],
    ['([' + KO + ']) (거|게|건|걸)' + E, function (m, pre) {
      var j = jong(pre);
      if (j !== 4 && j !== 8) return null;   // 앞말이 'ㄴ · ㄹ' 받침일 때만(하는 거, 할 거)
      return { '거': '것', '게': '것이', '건': '것은', '걸': '것을' }[m];
    }, 'gu', '\'것\'을 줄인 구어 표현이에요.', 2],
    ['해 ?가지고', '해서 · 하여', 'gu', '말할 때 쓰는 연결 표현이에요.', 0],
    ['([' + KO + '])한테(?=서|[^' + KO + ']|$)', '에게', 'gu', '글에서는 \'에게\'를 씁니다.', 3],
    ['같애', '같아', 'gu', '\'같아\'가 맞는 말이에요.', 0],
    ['등등', '등', 'gu', '글에서는 \'등\' 하나로 씁니다.', 0],
    [B + '걍' + E, '그냥(또는 빼기)', 'gu', '인터넷 줄임말이에요.', 1],
    [B + '넘(?= [' + KO + '])', '너무 · 매우', 'gu', '인터넷 줄임말이에요.', 1],
    ['([' + KO + ']{1,6}?)(이랑|랑)(?= )', function (m, pre) {
      var last = pre.slice(-1);
      var stop = { '사': 1, '자': 1, '파': 1, '노': 1, '가': 1, '호': 1, '낭': 1, '명': 1, '유': 1, '방': 1, '창': 1, '빨': 1, '도': 1, '고': 1, '마': 1, '하': 1 };
      if (m === '이랑') return jong(last) >= 0 ? '과 · 와' : null;                       // 책이랑 → 책과, 고양이랑 → 고양이와(앞말에 따라 달라 바꾸기 단추는 없음)
      if (stop[last]) return null;                                                      // 사랑 · 자랑 · 파랑 · 노랑 같은 낱말
      return jong(last) === 0 ? '와' : null;                                            // 친구랑 → 친구와
    }, 'gu', '글에서는 \'과 · 와\'를 씁니다. 받침 있는 말 뒤에는 \'과\', 없는 말 뒤에는 \'와\'예요(책과, 친구와, 고양이와).', 4],
    // 맞춤법
    ['됬', '됐', 'sp', '\'되었\'을 줄이면 \'됐\'이에요.', 0],
    ['됀', '된', 'sp', '\'된\'이 맞는 말이에요.', 0],
    ['되(요|서|야)' + E, function (m) { return '돼' + m.slice(1); }, 'sp', '\'되어\'를 줄이면 \'돼\'예요(되어요 → 돼요).', 0],
    ['되도(?!록)', '돼도', 'sp', '\'되어도\'를 줄이면 \'돼도\'예요.', 0],
    ['몇 ?일', '며칠', 'sp', '\'몇 일\'이 아니라 \'며칠\'이 맞아요.', 0],
    ['어떻해', '어떡해', 'sp', '\'어떻게 해\'를 줄이면 \'어떡해\'예요.', 0],
    ['어떻하', '어떡하', 'sp', '\'어떡하다\'가 맞는 말이에요.', 0],
    ['웬지', '왠지', 'sp', '\'왜인지\'를 줄인 말은 \'왠지\'예요.', 0],
    ['왠만', '웬만', 'sp', '\'웬만하다\'가 맞는 말이에요.', 0],
    ['왠일', '웬일', 'sp', '\'웬일\'이 맞는 말이에요.', 0],
    ['금새', '금세', 'sp', '\'금시에\'를 줄인 말은 \'금세\'예요.', 0],
    ['역활', '역할', 'sp', '\'역할\'이 맞는 말이에요.', 0],
    ['희안', '희한', 'sp', '\'희한하다\'가 맞는 말이에요.', 0],
    ['오랫만', '오랜만', 'sp', '\'오랜만\'이 맞는 말이에요.', 0],
    ['(일일|깨끗|곰곰|틈틈|번번|겹겹)히', function (m) { return m.slice(0, -1) + '이'; }, 'sp', '\'-이\'로 끝나는 말이에요.', 0],
    ['(솔직|꼼꼼|정확|확실|분명)이(?![다었라며고])', function (m) { return m.slice(0, -1) + '히'; }, 'sp', '\'-히\'로 끝나는 말이에요.', 0],
    ['어의없', '어이없', 'sp', '\'어이없다\'가 맞는 말이에요.', 0],
    ['설겆이', '설거지', 'sp', '\'설거지\'가 맞는 말이에요.', 0],
    ['(할|갈|볼|될|줄)(려고|려면)', function (m) { return { '할': '하', '갈': '가', '볼': '보', '될': '되', '줄': '주' }[m.charAt(0)] + m.slice(1); }, 'sp', '\'-려고\' 앞에 \'ㄹ\'을 넣지 않아요.', 0],
    ['(하는|한|말한|생각한|느낀|배운|들은|원하는|정한)데로', function (m) { return m.slice(0, -2) + ' 대로'; }, 'sp', '\'~한 대로\'처럼 띄어 \'대로\'로 씁니다.', 0],
    ['바램', '바람', 'sp', '\'바라다\'의 명사는 \'바람\'이에요.', 0],
    ['설레임', '설렘', 'sp', '\'설렘\'이 맞는 말이에요.', 0],
    ['갯수', '개수', 'sp', '\'개수\'가 맞는 말이에요.', 0],
    ['뒷풀이', '뒤풀이', 'sp', '\'뒤풀이\'가 맞는 말이에요.', 0],
    ['윗(층|쪽)', function (m) { return '위' + m.slice(1); }, 'sp', '뒷말이 된소리 · 거센소리면 사이시옷을 넣지 않아요.', 0],
    ['저희 ?나라', '우리나라', 'sp', '나라는 낮출 수 없어 \'우리나라\'로 씁니다.', 0],
    ['그리고 나서', '그러고 나서', 'sp', '\'그러고 나서\'가 맞는 말이에요.', 0],
    ['지 안(?=[았다습는])', '지 않', 'sp', '\'-지 않다\'로 씁니다.', 0],
    ['([' + KO + '])(께|껄)(?=요|[^' + KO + ']|$)', function (m, pre) { return jong(pre) === 8 ? (m === '께' ? '게' : '걸') : null; }, 'sp', '\'-ㄹ게 · -ㄹ걸\'은 예사소리로 씁니다.', 3],
    ['([' + KO + '])(율|률)', function (m, pre) {
      var j = jong(pre);
      var want = (j === 0 || j === 4) ? '율' : '률';
      return m === want ? null : want;
    }, 'sp', '모음이나 ㄴ 받침 뒤에는 \'율\', 그 밖에는 \'률\'이에요.', 3],
    // 기호
    ['[ㄱ-ㅎㅏ-ㅣ]{2,}', '빼기', 'sym', '레포트 · 자소서에는 쓰지 않는 기호예요.', 0],
    ['\\^\\^|;;+|~~+|!!+|\\?\\?+|\\.{4,}', '빼기', 'sym', '레포트 · 자소서에는 쓰지 않는 기호예요.', 0],
    ['([' + KO + '])~(?=[\\s.!?]|$)', '빼기', 'sym', '물결표로 말끝을 늘이지 않아요.', 3]
  ];
  var HEDGE = ['것 같(다|습니다|아요|았다|았습니다)', '\'~이다\'처럼 단정하거나 \'~로 보인다\'처럼 근거를 밝혀 쓰면 더 분명해요.'];

  function styleOf(s) {
    var t = s.replace(/[\s"'”’)\]}>.!?…~]+$/, '');
    if (!t || t.length < 4) return null;
    var last = t.slice(-1);
    if (!/[가-힣]/.test(last)) return null;
    if (/(니다|니까|십시오|십니까)$/.test(t)) return 'hap';
    if (/(요|죠)$/.test(t) && !/(필요|중요|개요|수요|주요|소요|강요)$/.test(t)) return 'yo';
    if (/다$/.test(t)) return 'da';
    if (/(었어|았어|였어|했어|겠어|됐어|거든|잖아|는데|던데|구나|거야|이야|할게|할래|겠지|었지|았지|했지|었네|았네|했네|좋아|싫어|같아|있어|없어|했냐|하냐|이냐)$/.test(t)) return 'ban';
    if (jong(last) === 16) return 'noun';
    return null;
  }
  var STYLE_NAME = { da: '\'~다\'', hap: '\'~습니다\'', yo: '\'~요\'', ban: '반말', noun: '명사형(~함 · ~음)' };

  function sentences(t) {
    var out = [], st = 0;
    for (var i = 0; i < t.length; i++) {
      var c = t[i];
      if (c === '\n') { push(st, i); st = i + 1; continue; }
      if (/[.!?]/.test(c)) {
        var j = i + 1;
        while (j < t.length && /["'”’)\]]/.test(t[j])) j++;
        if (j >= t.length || /\s/.test(t[j])) { push(st, j); st = j; i = j - 1; }
      }
    }
    push(st, t.length);
    return out;
    function push(a, b) {
      var s = t.slice(a, b);
      if (!s.trim()) return;
      var lead = s.length - s.replace(/^\s+/, '').length;
      out.push({ a: a + lead, b: b, s: s.trim() });
    }
  }

  function scan(t, mode) {
    var f = [];
    RULES.forEach(function (r) {
      var re = new RegExp(r[0], 'g'), m;
      while ((m = re.exec(t))) {
        if (m[0] === '') { re.lastIndex++; continue; }
        var g = r[4], start = m.index, word = m[0], pre = '';
        if (g === 1) { start += m[1].length; word = m[0].slice(m[1].length); }
        else if (g === 2) { pre = m[1]; start += m[1].length + 1; word = m[2]; }
        else if (g === 3) { pre = m[1]; start += m[1].length; word = m[0].slice(m[1].length); }
        else if (g === 4) { pre = m[1]; start += m[1].length; word = m[2]; }
        var rep = typeof r[1] === 'function' ? r[1](word, pre) : r[1];
        if (!rep) continue;
        f.push({ a: start, b: start + word.length, o: word, r: rep, c: r[2], n: r[3] });
      }
    });
    if (mode === 'da') {
      var hre = new RegExp(HEDGE[0], 'g'), hm;
      while ((hm = hre.exec(t))) f.push({ a: hm.index, b: hm.index + hm[0].length, o: hm[0], r: '', c: 'info', n: HEDGE[1] });
    }
    var want = mode === 'da' ? 'da' : 'hap';
    var counts = { da: 0, hap: 0, yo: 0, ban: 0, noun: 0 };
    sentences(t).forEach(function (s) {
      var k = styleOf(s.s);
      if (!k) return;
      counts[k]++;
      if (k === want) return;
      var core = s.s.replace(/[\s"'”’)\]}>.!?…~]+$/, '');
      var endW = core.split(/\s+/).pop();
      var b = s.a + core.length, a = b - endW.length;
      f.push({ a: a, b: b, o: endW, r: '', c: k === 'noun' ? 'info' : 'st',
        n: STYLE_NAME[k] + '로 끝난 문장이에요. ' + (want === 'da' ? '레포트는 \'~다\'로 맞춰 보세요.' : '자소서는 \'~습니다\'로 맞춰 보세요.') });
    });
    f.sort(function (x, y) { return x.a - y.a || y.b - x.b; });
    var out = [], end = -1;
    f.forEach(function (x) { if (x.a >= end) { out.push(x); end = x.b; } });
    return { f: out, counts: counts };
  }

  function run() {
    var t = ta.value.replace(/\r\n?/g, '\n');
    var mode = (root.querySelector('[name=tkmode]:checked') || {}).value || 'da';
    if (!t.trim()) { res.hidden = true; say('점검할 글을 넣어 주세요.'); return; }
    var r = scan(t, mode);
    res.hidden = false;
    var by = { st: 0, gu: 0, sp: 0, sym: 0, info: 0 };
    r.f.forEach(function (x) { by[x.c]++; });
    var total = r.counts.da + r.counts.hap + r.counts.yo + r.counts.ban + r.counts.noun;
    sumEl.innerHTML = ['st', 'gu', 'sp', 'sym', 'info'].map(function (k) {
      return '<span><i class="tk-dot-' + k + '"></i>' + CAT[k] + ' ' + by[k] + '</span>';
    }).join('') + (total ? '<span>문장 끝: \'~다\' ' + r.counts.da + ' · \'~습니다\' ' + r.counts.hap + ' · \'~요\' ' + r.counts.yo + (r.counts.ban ? ' · 반말 ' + r.counts.ban : '') + (r.counts.noun ? ' · 명사형 ' + r.counts.noun : '') + '</span>' : '');
    var h = '', p = 0;
    r.f.forEach(function (x) {
      h += esc(t.slice(p, x.a)) + '<mark class="tk-c-' + x.c + '" title="' + esc(CAT[x.c] + ': ' + (x.r ? x.o + ' → ' + x.r + '. ' : '') + x.n) + '">' + esc(t.slice(x.a, x.b)) + '</mark>';
      p = x.b;
    });
    view.innerHTML = h + esc(t.slice(p));
    if (!r.f.length) {
      listEl.innerHTML = '<li>찾은 표현이 없어요. 말투가 잘 맞춰져 있어요.</li>';
    } else {
      listEl.innerHTML = r.f.slice(0, 200).map(function (x, i) {
        var can = x.r && x.r !== '빼기' && x.r.indexOf('·') < 0 && x.r.indexOf('(') < 0;
        var ws = x.a, we = x.b;
        while (ws > 0 && !/[\s]/.test(t[ws - 1])) ws--;
        while (we < t.length && !/[\s]/.test(t[we])) we++;
        var ow = t.slice(ws, we).replace(/[.,!?;:"'”’)]+$/, '');
        if (ow.length > 24) ow = x.o;
        var rw = can && ow !== x.o ? t.slice(ws, x.a) + x.r + t.slice(x.b, ws + ow.length) : x.r;
        return '<li><span class="tk-k tk-dot-' + x.c + '">' + CAT[x.c] + '</span><span class="tk-o">' + esc(ow) + '</span>' +
          (x.r ? ' → <span class="tk-s">' + esc(rw) + '</span>' : '') +
          (can ? ' <button type="button" class="tk-btn tk-btn--g" data-fix="' + i + '">바꾸기</button>' : '') +
          '<span class="tk-n">' + esc(x.n) + '</span></li>';
      }).join('');
    }
    root._last = { t: t, f: r.f };
  }

  function say(s) { msg.textContent = s; clearTimeout(msg._t); msg._t = setTimeout(function () { msg.textContent = ''; }, 2400); }

  root.querySelector('[data-run]').addEventListener('click', run);
  root.querySelectorAll('[name=tkmode]').forEach(function (r) { r.addEventListener('change', function () { if (ta.value.trim()) run(); }); });
  listEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-fix]');
    if (!b || !root._last) return;
    var x = root._last.f[+b.getAttribute('data-fix')];
    var t = root._last.t;
    if (t.slice(x.a, x.b) !== x.o) return;
    ta.value = t.slice(0, x.a) + x.r + t.slice(x.b);
    run();
    say('\'' + x.o + '\'을(를) \'' + x.r + '\'(으)로 바꿨어요.');
  });
  root.querySelector('[data-copy]').addEventListener('click', function () {
    var t = ta.value;
    if (!t) return;
    var done = function () { say('글을 복사했어요.'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, fb); else fb();
    function fb() { ta.select(); try { document.execCommand('copy'); done(); } catch (e) { /* 복사가 막힌 브라우저 */ } }
  });
  root.querySelector('[data-sample]').addEventListener('click', function () {
    ta.value = '근데 이번 과제에서 제가 맡은 역활은 자료 조사였습니다. 처음에는 뭘 해야 할지 몰라서 되게 막막했어요.\n친구한테 물어봐서 자료를 모았고, 그리고 나서 발표 자료를 만들었다. 결과적으로 발표는 성공적이었던 것 같다 ㅎㅎ';
    run();
  });
})();
