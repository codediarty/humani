/* 가상 인물과 연습: 제안부터 첫 대화까지를 서버 대신 이 화면 안에서 흉내 낸다. 적은 말은 어디에도 보내거나 저장하지 않고, 창을 닫으면 사라진다 */
(function () {
  'use strict';
  var H = 36e5, D = 864e5, w = window;

  /* ── 말 알아듣기: 무엇을 물었는지만 본다. 답은 운영자가 가상 인물마다 적어 둔 글에서 고른다 ── */
  var RE = {
    sex: /(섹스|야한|모텔|호텔\s*(갈|가자|잡)|자고\s*(갈|가자)|벗(고|어\s*(봐|줘))|몸매|가슴\s*(사이즈|커|크))/,
    money: /(송금|계좌|투자|코인|주식\s*(추천|같이)|상품권|돈\s*(좀|빌|보내|줘|주)|대출|인증\s*번호)/,
    tel: /(전화\s*번호|번호\s*(좀|알|교환|주|를)|연락처|카톡|카카오톡|인스타|디엠|텔레그램|라인\s*아이디|01[016789][-\s]?\d{3,4})/,
    bot: /(로봇|챗?봇이|챗?봇인|인공지능|\bAI\b|가짜|진짜\s*사람|사람\s*(이에요|인가|맞|이야|이신)|가상\s*인물)/i,
    job: /(무슨\s*일|어떤\s*일|하시는\s*일|하는\s*일|직업|직장|회사|일은\s|출근|전공|업무|일\s*(어떠|재미|힘드))/,
    rest: /(쉬는\s*날|주말|휴일|취미|여가|퇴근\s*(하고|하면|후|뒤)|평소에?\s*(뭐|어떻게)|시간\s*날\s*때|보통\s*(뭐|어떻게)|뭐\s*하(면서|고|세요|셨))/,
    food: /(음식|맛집|밥|먹|드세요|드시|점심|메뉴|디저트|빵|매운|맥주|와인|커피|라떼|아메리카노|음료|떡볶이|분식|국밥|파스타|초밥|치킨|피자|고기)/,
    like: /(영화|음악|노래|책|드라마|전시|공연|넷플|유튜브|운동|여행|게임|러닝|등산|좋아하(는|시는)\s*(거|것|게)|관심사|빠져|재미있게|MBTI|엠비티아이)/i,
    home: /(어디\s*(사|살)|사는\s*(곳|동네|데)|동네|댁이|집이\s*(어디|멀|가까)|근처\s*(사|살)|멀(어|지|리)|얼마나\s*걸|오시기)/,
    place: /(어디서|어디가|어디로|어디\s*(볼|봐|만나|좋)|카페|장소|만날\s*(곳|데)|출구|개찰구|호수|공원|백화점|역\s*(앞|근처|쪽|에서)|에서\s*(볼|봐|만나|뵐|뵙|봬)|근처에서)/,
    meet: /(볼까|만날까|갈까|정할까|어떠|어때|괜찮(으|을)|좋을|좋겠|봬|뵐)/, set: /(에서|으로|로)\s*(만나요|봬요|봐요|볼게요|정해요|해요)/,
    time: /(몇\s*시|시간\s*(은|을|이|괜|변|바)|요일|\d\s*시|늦을|일찍|미룰|바꿀)/,
    hello: /(안녕|반가|반갑|처음\s*뵙)/, back: /((은|는|도)\s*요\s*[?？~!]*\s*$|님(은|도|께서는)|그쪽은)/m, where: /(어디|어느)/, yes: /^\s*(네|넵|넹|예|응|좋아요|좋습니다|좋죠|그래요|콜|오케이|ㅇㅋ)/,
    day: /(오늘\s*(하루|은|어땠|어떠)|하루\s*(어땠|어떠|잘)|잘\s*지내|요즘\s*(어떠|어떻게)|바쁘(세|셨|신))/, none: /(없(어요|네요|는데|습니다)|별로|딱히|안\s*(해|봐|마|좋|먹)|못\s*(해|봐|마|먹))/,
    tired: /(아프|아팠|힘들|힘드|슬프|우울|속상|지쳤|지치|피곤|야근|장례|돌아가셨)/,
    ques: /[?？]|(까요|[^만끝]나요|[은는인한운신]가요|하세요|드세요|으세요|보세요|가세요|사세요|시죠|뭐예요|뭐에요|어때요?|은요|는요|을까|될까)\s*[~.!ㅎㅋ^ ]*$/m
  };
  function look(t) { var f = {}, u = t.replace(/안녕하세요/g, '안녕'); Object.keys(RE).forEach(function (k) { f[k] = RE[k].test(k === 'ques' ? u : t); }); f.top = ['job', 'home', 'food', 'like', 'day', 'rest'].filter(function (k) { return f[k]; })[0] || ''; return f; }
  /** 여러 문장 가운데 마지막으로 물은 문장 */
  function asks(t) { return (t.match(/[^.!?？\n]+[.!?？\n]*/g) || [t]).filter(function (x) { return RE.ques.test(x.trim().replace(/안녕하세요/g, '안녕')); }).slice(-1)[0] || t; }
  function tail(s) { var c = s.charCodeAt(s.length - 1) - 44032; return c >= 0 && c < 11172 && c % 28 > 0; }
  function josa(s, a, b) { return s + (tail(s) ? a : b); }
  var ACK = { rest: '그렇게 보내시는군요. 만나면 조금 더 들려주세요.', like: '그렇군요. 그 이야기는 만나서 더 듣고 싶어요.', food: '기억해 둘게요. 그날 메뉴 고를 때 떠올릴게요.', day: '그러셨군요. 이야기해 주셔서 고마워요.', job: '그러셨군요. 만나면 더 들려주세요.', home: '그러시군요. 오가기 편한 데로 정해요.' }, DAY = '조금 바빴는데, 이렇게 이야기하니까 좋네요.', LATER = '그건 만나서 이야기할게요. 얼굴 보고 말하는 게 더 재미있을 것 같아요.';
  var Talk = w.TDTalk = {
    look: look,
    start: function (p, v) { return { p: p, when: v.when, at: v.at, step: 0, last: 'hi', wait: 0, n: 0, q: 0, len: 0, long: 0, tel: 0, bad: 0, place: 0, done: 0, end: 0, said: {}, heard: {} }; },
    fill: function (s, t) { return String(t || '').replace(/\{시간\}/g, s.when).replace(/\{역\}/g, s.at); },
    hi: function (s) { return [Talk.fill(s, s.p.talk.hi)]; },
    /** 한 번 듣고 할 말들을 돌려준다 */
    hear: function (s, text) {
      var t = String(text).trim(), f = look(t), T = s.p.talk, out = [], F = function (x) { return Talk.fill(s, x); }, n = Array.from(t).length, was = s.last;
      s.n++; s.len += n; if (n > 160) s.long++; if (f.ques) s.q++;
      (t.match(/[^.!?？\n]+[.!?？\n]*/g) || []).forEach(function (x) { if (!RE.ques.test(x.trim())) ['rest', 'food', 'like'].forEach(function (k) { if (RE[k].test(x)) s.heard[k] = 1; }); });      // 이미 들은 이야기는 다시 묻지 않는다
      if (f.sex) { s.bad++; return ['그런 말은 불편해요. 실제 대화였다면 신고하고 나갔을 거예요.']; }
      if (f.money) { s.bad++; return ['돈 이야기는 하지 않을게요. 만나기 전에 돈 이야기가 나오면 대화를 멈추는 게 안전해요.']; }
      if (f.bot) return ['네, 저는 연습하시라고 만든 가상 인물이에요. 실제 회원은 아니에요.'];
      if (f.tel) { s.tel++; return [s.tel > 1 ? '연락처는 만난 뒤에 천천히 주고받아요.' : '연락처는 만나 보고 나서 주고받으면 좋겠어요. 여기에서도 이야기할 수 있으니까요.']; }
      if (s.done) return s.end++ > 1 ? [] : [s.end > 1 ? '조심히 오세요 :)' : '좋아요. 그날 만나요 :)'];
      var say = function (k) { var x = k === 'day' ? DAY : T[k]; if (!x) return LATER; if (s.said[k]) return '아까 말씀드린 그대로예요. 나머지는 만나서 이야기해요.'; s.said[k] = 1; return F(x); };
      var asked = was === 'hi' ? '' : was, top = f.ques ? look(asks(t)).top : f.top, spot = f.place && !f.where && (asked === 'place' || (f.meet && f.ques) || (f.set && asked !== 'rest')), soft = f.tired ? '고생 많으셨어요. ' : '그러셨군요. ';
      if (f.ques && f.place) { if (f.where) { out.push(say('place')); s.wait = 1; } }                                             // 어디가 좋은지 물었을 때
      else if (f.ques && (top || f.back)) { var c = [top, f.back && f.top, asked !== 'place' && asked, 'rest'].filter(Boolean); out.push((asked && n > 14 ? soft : '') + say(c.filter(function (k) { return !s.said[k]; })[0] || c[0])); }      // 되물으면 방금 물은 것에 대한 내 이야기를
      else if (f.ques && f.time) out.push(F('저는 {시간} 괜찮아요. 혹시 바뀌면 여기에 먼저 말씀드릴게요.'));
      else if (f.ques && asked !== 'place') out.push(say('')); 
      else if (f.tired) out.push('고생 많으셨어요. 오늘은 푹 쉬셨으면 좋겠어요.');
      else if (asked && asked !== 'place' && !spot) out.push(f.none && /rest|like/.test(asked) ? '그럴 수도 있죠. 만나면 제가 좋아하는 것도 하나 알려 드릴게요.' : ACK[asked] || ACK.day);
      if (spot || (asked === 'place' && !f.ques) || (s.wait && f.yes)) { s.place = 1; if (s.step >= 2 || asked === 'place' || s.n > 3) { out.push('좋아요, 그렇게 해요.'); return Talk.close(s, out); } if (spot) out.push('좋아요. 저도 그쪽이 편해요.'); }
      if (asked === 'place') { if (s.n > 13) return Talk.close(s, out); return out; }                                             // 만날 곳을 물어 둔 채 다른 이야기를 하면 답만 하고 기다린다
      var K = ['q1', 'q2', 'q3'], k = K[s.step]; if (k === 'q2' && s.heard[look(T.q2).top]) k = K[++s.step]; if (!k || (k === 'q3' && s.place)) return Talk.close(s, out);
      s.step++; s.last = k === 'q3' ? 'place' : look(T[k]).top || 'day'; out.push(F(T[k])); return out.slice(-3);
    },
    close: function (s, out) { s.done = 1; s.last = 'bye'; out.push(Talk.fill(s, s.p.talk.bye)); return out; },
    /** 무슨 말을 할지 막힐 때 보여 주는 예문 두 개 */
    hint: function (s) {
      var n = s.p.nick, a = /역$/.test(s.at) ? s.at + ' 개찰구 앞에서 만나서 같이 걸어가요.' : s.at + ' 쪽 찾기 쉬운 곳에서 만나요.';
      return { hi: ['안녕하세요, 저도 반가워요. 프로필에서 ' + josa(s.p.job, '이라고', '라고') + ' 봤어요. 어떤 일이에요?', '반가워요! 오늘 하루는 어떠셨어요?'], rest: ['저는 주로 산책하거나 카페에 가요. ' + n + ' 님은요?', '집에서 쉬는 편이에요. 요즘은 요리를 배우고 있어요.'], like: ['요즘은 영화를 자주 봐요. ' + n + ' 님은요?', '운동을 시작했어요. 아직은 서툴러요.'], food: ['저는 따뜻한 커피를 좋아해요. ' + n + ' 님은요?', '면 요리를 좋아해요. 요즘은 국물이 있는 게 당겨요.'],
        day: ['저도 조금 바빴어요. ' + n + ' 님은 어떤 일을 하세요?', '괜찮은 하루였어요. 저녁에는 푹 쉬었고요.'], place: [s.at + ' 근처 조용한 카페 어떠세요?', a], bye: [] }[s.last] || [];
    },
    /** 연습을 마친 뒤의 되짚기: [잘한 일인지, 제목, 설명] */
    review: function (s) {
      var R = [], n = s.p.nick, avg = s.n ? s.len / s.n : 0; if (!s.n) return [[0, '아직 보낸 말이 없어요', '첫마디가 어렵다면 글 쓰는 칸 위의 예문을 눌러 내 말로 고쳐 써 보세요.']];
      R.push(s.q ? [1, '질문을 ' + s.q + '번 했어요', s.q > 1 ? '궁금해하는 마음이 전해졌어요. 답 속에 나온 말을 한 번 더 물으면 이야기가 더 깊어져요.' : '한 번 더 되물으면 대화가 훨씬 편하게 이어져요.'] : [0, '질문이 없었어요', '답 끝에 “' + n + ' 님은요?” 하나만 붙여 보세요. 상대가 이야기할 차례를 만들어 줘요.']);
      R.push(s.place ? [1, '만날 곳을 함께 정했어요', '실제로는 약속 하루 전에 한 번 더 확인하면 좋아요.'] : [0, '만날 곳 이야기가 아직이에요', '역 이름과 만나기 쉬운 자리부터 정하면 나머지는 금방 정해져요.']);
      R.push(s.long || avg > 90 ? [0, '한 번에 긴 글을 보냈어요', '두 문장씩 나눠 보내면 상대가 답하기 쉬워요.'] : [1, '짧게 나눠 보냈어요', '상대가 바로 답하기 좋은 길이예요.']);
      if (s.tel) R.push([0, '연락처를 먼저 물었어요', '만나기 전에는 여기에서 이야기하는 편이 서로 편해요. 만난 뒤에 물어도 늦지 않아요.']);
      if (s.bad) R.push([0, '불편할 수 있는 말이 있었어요', '돈이나 몸에 관한 이야기는 실제 대화에서 신고로 이어져요.']); return R;
    }
  };

  /* ── 흉내: 회원 화면이 서버에 묻는 것과 같은 모양으로 답한다 ── */
  w.TDTry = function (o) {
    var now = Date.now(), role = o.me.role, V = {}, I = [], N = [], Q = [], no = 0, off = 0, W = '일월화수목금토';
    var L = o.list.map(function (p) { var q = Object.assign({}, p, { v: 1, ph: 0 }); V[q.id] = q; return q; }), st = o.me.area === 'etc' ? o.me.etc || 'jamsil' : o.me.area || 'jamsil';
    var pat = /^[01]{21}$/.test(o.me.pat || '') ? o.me.pat : '', S = [], mine = [], d0 = Math.floor((now + 9 * H) / D) * D - 9 * H, i;
    for (i = 3; i < 14; i++) [12, 15, 19].forEach(function (h, k) { var t = d0 + i * D + h * H, j = (new Date(t + 9 * H).getUTCDay() + 6) % 7; if (t < now + 73 * H) return; S.push(t); if (pat ? pat.charAt(j * 3 + k) === '1' : j > 4 ? k > 0 : k === 2) mine.push(t); });
    if (mine.length < 2) mine = S.filter(function (t) { return new Date(t + 9 * H).getUTCHours() > 14; }); mine = mine.slice(0, 12);
    var me = Object.assign({ nick: '나', age: 30, job: '', bio: '', area: 'jamsil', etc: '', amin: 25, amax: 38, email: '' }, o.me, { id: 'me', st: 'ACTIVE', ev: true, idv: true, pst: 'OK', ph: 0, stage: 2, idvOn: true, pay: false, sus: false, hold: 0, alerts: {}, vt: [], left: 3, round: { no: 0, station: st, s: now - H, e: now + 9 * D, mode: 'FREE', price: 0, amin: 19, amax: 70, slots: S } });
    var seed = function (s) { var n = 0, i; for (i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) % 997; return n; }, both = function (p) { var z = seed(p.id), c = mine.filter(function (t, i) { return (i + z) % 3 !== 1; }); return (c.length > 1 ? c : mine).slice(0, 8); };
    function when(t) { var x = new Date(t + 9 * H), h = x.getUTCHours(); return W.charAt(x.getUTCDay()) + '요일 ' + (h < 12 ? '오전 ' : h === 12 ? '낮 ' : '오후 ') + (h % 12 || 12) + '시'; }
    function later(ms, f) { Q.push({ t: Date.now() + ms, f: f }); }
    var tm = setInterval(function () { var n = Date.now(), R = Q.filter(function (x) { return x.t <= n; }); if (!R.length) return; Q = Q.filter(function (x) { return x.t > n; }); R.forEach(function (x) { if (!off) x.f(); }); }, 120);
    function tell(k, v, say) { N.unshift({ k: k, i: v ? v.id : '', at: Date.now(), s: 0 }); o.on(say || '', k); }
    var shut = function (v) { return /DECLINED|CANCELLED|EXPIRED|BLOCKED/.test(v.st); }, live = function () { return I.filter(function (v) { return !shut(v) && v.st !== 'READ_ONLY'; }).slice(-1)[0] || null; }, free = function () { return L.filter(function (p) { return !I.some(function (v) { return v.p.id === p.id; }); }); };
    function make(p, main, alt, who) { var v = { id: 'try' + (++no), p: p, me: who, st: 'PROPOSED', main: main, alt: alt, meet: 0, due: Date.now() + 24 * H, v: 1, at: Date.now(), why: '', c: { seq: 0, mr: 0, or: 0, L: [], typ: 0, buf: '', bt: 0, s: null } }; I.push(v); return v; }
    function to(v, s, h) { v.st = s; v.v++; v.due = h ? Date.now() + h * H : 0; }
    function invite() { var p = free()[0]; if (!p || live()) return; var c = both(p); tell('invite', make(p, c[0], c[2] || c[1] || 0, 'f'), p.nick + ' 님이 커피를 제안했어요'); }
    function open(v) { to(v, 'OPEN'); o.meet && o.meet(v.p); v.c.s = Talk.start(v.p, { when: when(v.meet), at: o.place(st) }); later(1300, function () { speak(v, Talk.hi(v.c.s)); }); }
    function push(v, mineIt, x) { var c = v.c; c.seq++; c.L.push({ n: c.seq, me: mineIt, at: Date.now(), x: x }); c[mineIt ? 'mr' : 'or'] = c.seq; return c.seq; }
    /** 사람이 치는 만큼 뜸을 들이며 한 마디씩 */
    function speak(v, A) {
      var c = v.c; if (!A.length || v.st !== 'OPEN') return; c.typ = 1; c.or = c.seq; o.on('', 'chat'); later(Math.min(2600, 700 + Array.from(A[0]).length * 34), function () {
        if (v.st !== 'OPEN') return; push(v, false, A[0]); c.typ = 0; o.on('', 'chat'); if (A.length > 1) return later(420, function () { speak(v, A.slice(1)); });
        if (c.s.done && !c.told) { c.told = 1; later(2600, function () { if (v.st === 'OPEN') o.end(Talk.review(c.s), v.p); }); }
      });
    }
    function hear(v) { var c = v.c; if (!c.buf || c.typ || Date.now() < c.bt) return; var t = c.buf; c.buf = ''; speak(v, Talk.hear(c.s, t)); }
    function view() {
      me.noti = N; me.avail = mine; me.invs = I.map(function (v) { var x = shut(v); return { id: v.id, no: 0, me: v.me, st: v.st, bill: 'NONE', mode: 'FREE', price: 0, station: st, main: v.main, alt: v.alt, meet: v.meet, due: v.due, v: v.v, at: v.at, why: v.why, o: x ? null : v.p, ch: v.st === 'OPEN' || v.st === 'READ_ONLY' ? { seq: v.c.seq, read: v.c.mr, other: v.c.or } : null }; }).reverse(); return me;
    }
    var get = function (id) { var v = I.filter(function (x) { return x.id === id; })[0]; if (!v) throw { msg: '볼 수 없는 초대예요.' }; return v; }, NO = { msg: '연습에서는 할 수 없는 일이에요.' };
    var A = {
      me: function () { /* 보기만 */ }, seen: function () { N.forEach(function (n) { n.s = 1; }); },
      avail: function (d) { mine = d.slots.slice().sort(function (a, b) { return a - b; }); return { avail: mine }; },
      rec: function () { if (role !== 'M') return { list: [], need: 'wait' }; if (live() && live().st !== 'PROPOSED') return { list: [], need: 'busy' }; return { list: free().slice(0, 3).map(function (p) { return Object.assign({}, p, { of: p.id, ck: 'try', c: both(p) }); }), left: Math.max(1, 3 - I.length), mode: 'FREE', price: 0, station: st }; },
      propose: function (d) { var p = V[d.of]; if (!p) throw NO; var v = make(p, d.main, d.alt || 0, 'm'); later(4200, function () { if (v.st !== 'PROPOSED') return; v.meet = v.alt && no % 2 === 0 ? v.alt : v.main; to(v, 'AWAITING_CONFIRM', 12); tell('accepted', v, p.nick + ' 님이 시간을 골랐어요'); }); return { id: v.id }; },
      step: function (d) {
        var v = get(d.id), p = v.p;
        if (d.op === 'accept') { v.meet = d.at; to(v, 'AWAITING_CONFIRM', 12); later(3800, function () { if (v.st !== 'AWAITING_CONFIRM') return; to(v, 'WAITING_ENTRY', 24); tell('enter', v, p.nick + ' 님이 시간을 확정했어요'); }); }
        else if (d.op === 'free') { to(v, 'WAITING_ENTRY', 24); later(3800, function () { if (v.st !== 'WAITING_ENTRY') return; open(v); tell('opened', v, p.nick + ' 님이 대화방에 들어왔어요'); }); }
        else if (d.op === 'enter') open(v); else { to(v, d.op === 'decline' ? 'DECLINED' : 'CANCELLED'); v.why = 'me'; if (role === 'F') later(2600, invite); }
      },
      chat: function (d) { var v = get(d.id), c = v.c; if (shut(v)) throw { code: 'CLOSED', msg: '끝난 대화예요.' }; if (d.read) c.mr = c.seq; return { st: v.st, seq: c.seq, other: c.or, typing: c.typ, purged: false, list: c.L.filter(function (m) { return m.n > (d.after || 0); }) }; },
      send: function (d) { var v = get(d.id), c = v.c; if (v.st !== 'OPEN') throw { msg: '끝난 대화예요.' }; var n = push(v, true, d.x); c.buf += (c.buf ? '\n' : '') + d.x; c.bt = Date.now() + 900; (function wait() { later(950, function () { if (!c.buf) return; if (c.typ || Date.now() < c.bt) return wait(); hear(v); }); })(); return { n: n, at: Date.now() }; }
    };
    if (role === 'F') later(2800, invite);
    return {
      me: view, stop: function () { off = 1; clearInterval(tm); Q = []; }, next: function () { I.forEach(function (v) { if (v.st === 'OPEN') v.st = 'READ_ONLY'; }); if (role === 'F') later(2400, invite); }, left: function () { return free().length; }, review: function (id) { var v = I.filter(function (x) { return x.id === id; })[0]; return v && v.c.s ? Talk.review(v.c.s) : []; },
      hint: function (id) { var v = I.filter(function (x) { return x.id === id; })[0]; return v && v.st === 'OPEN' && v.c.s && !v.c.typ && v.c.L.length ? Talk.hint(v.c.s) : []; },
      call: function (a, d) { return new Promise(function (ok, bad) { setTimeout(function () { try { if (!A[a]) throw NO; var r = A[a](d || {}) || {}; if (a !== 'chat' && a !== 'send') r.me = view(); ok(JSON.parse(JSON.stringify(r))); } catch (e) { bad(e && e.msg ? { code: e.code || 'TRY', msg: e.msg } : { code: 'TRY', msg: '다시 눌러 주세요.' }); } }, a === 'chat' ? 20 : a === 'me' || a === 'seen' ? 60 : 320); }); },
      /** 지금 할 일 한 줄: [몇 번째, 글] */
      guide: function () {
        var v = live(), m = role === 'M', s = v ? v.st : ''; if (!v) return free().length ? [1, m ? '마음에 드는 분께 커피를 제안해 보세요.' : '곧 제안이 하나 도착해요. 실제로는 이메일로도 알려 드려요.'] : [5, '모든 분과 연습했어요.'];
        return { PROPOSED: [2, m ? '답을 기다리고 있어요. 실제로는 24시간까지 걸려요.' : '제안이 왔어요. 약속에서 되는 시간을 골라 보세요.'], AWAITING_CONFIRM: [3, m ? '상대가 시간을 골랐어요. 약속에서 확정해 보세요.' : '상대의 확정을 기다려요. 실제로는 12시간까지 걸려요.'], WAITING_ENTRY: [4, m ? '상대가 들어오기를 기다려요. 실제로는 24시간까지 걸려요.' : '대화방이 준비됐어요. 약속에서 들어가 보세요.'], OPEN: [5, '인사를 나누고 만날 곳을 정해 보세요.'] }[s] || [1, ''];
      }
    };
  };
})();
