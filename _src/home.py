from common import *
DAYS = "월화수목금토일"; BANDS = [("점심", "점심"), ("오후", "오후"), ("저녁", "저녁")]
def grid():
    o = ['<i></i>'] + ['<i>%s</i>' % d for d in DAYS]
    for b, (s, l) in enumerate(BANDS):
        o.append('<i class="r">%s</i>' % s)
        for d in range(7): o.append('<button type="button" aria-pressed="false" data-i="%d" aria-label="%s요일 %s">%s</button>' % (d * 3 + b, DAYS[d], l, ico("heart")))
    return '<div class="tg" id="tg" role="group" aria-label="되는 요일과 시간">%s</div>' % "".join(o)
QA = [("지금 신청하면 언제 만나나요?", "아직 1회차 신청을 모으는 단계예요. 남녀 각 20명 안팎이 모이고 성인 본인확인 준비가 끝나면 시작일을 정해 이메일로 알려 드려요. 그전에는 소개도, 비용도 없어요."),
      ("잠실이 아니어도 신청할 수 있나요?", "네. 신청할 때 편한 역을 고르면 그 동네 순서에 올려 둬요. 신청이 많이 모이는 동네부터 차례로 열고, 열리는 날 이메일로 먼저 알려 드려요."),
      ("여성은 왜 계속 무료인가요?", "안심하고 답할 수 있는 쪽이 많아야 소개가 이어지기 때문이에요. 유료 회차가 시작돼도 여성은 0원이고, 남성은 상대가 시간을 수락한 뒤 대화를 열 때만 한 건에 4,900원을 내요."),
      ("앱을 깔아야 하나요?", "아니요. 휴대폰 브라우저에서 바로 신청하고 대화해요. 새 소식은 이메일과 틴디 알림함으로 받아요."),
      ("다른 사람이 내 신청을 볼 수 있나요?", "볼 수 없어요. 회차가 열린 뒤 프로필 확인까지 마치면, 조건과 시간이 서로 맞는 분께만 별명 · 나이 · 하는 일 · 소개 · 사진이 보여요. 이메일과 전체 일정은 누구에게도 보이지 않아요."),
      ("신청을 취소하고 싶어요.", "신청 확인 메일의 버튼이나 <a href=\"/app/\">내 신청</a>에서 바로 취소할 수 있어요. 취소하면 이메일과 고른 시간을 지워요.")]
def build():
    st = [("calendar", "되는 시간만 골라요", "요일과 시간을 누르면 돼요. 내 다른 일정은 나만 알아요.", "1분이면 끝나요"),
          ("pin", "겹치는 시간에 제안해요", "남성이 제안하고 여성은 한 번 눌러 답해요. 거절할 때 이유는 적지 않아도 돼요.", "24시간 안에 답하기"),
          ("clock", "서로 확인하면 대화가 열려요", "시간을 확정하고 여성이 직접 입장해야 시작돼요. 알림을 읽는 것만으로는 열리지 않아요.", "확정 12시간, 입장 24시간"),
          ("chat", "동네 카페에서 만나요", "장소는 대화하면서 함께 정해요. 직원이 있는 공개된 카페를 권해요.", "약속 뒤 7일까지 대화")]
    vs = [("며칠을 이야기했는데 만날 날이 안 잡혀요", "둘 다 되는 시간이 있을 때만 소개해요"), ("내 위치가 몇 km로 떠서 신경 쓰여요", "내가 고른 역만 보여요. 지금 위치는 묻지 않아요"), ("돈을 냈는데 답이 없어요", "상대가 대화방에 들어오기 전에는 전액 취소돼요"), ("만나기도 전에 전화번호를 물어요", "전화번호 없이 웹에서 대화해요")]
    b = ['<section class="hero"><div class="wrap hero-g"><div><p class="where">%s가까운 곳에서 시작하는 새로운 인연</p><h1>이번 주,<br><span class="mk">설레는 만남</span> 어때요?</h1><p class="lead">가까운 곳에서 나와 잘 맞는 사람을 만나보세요.<br>서로의 조건이 맞으면 바로 대화를 시작할 수 있어요.</p>'
         '<div class="acts"><a class="btn" href="/apply/">무료로 소개받기</a><a class="lnk" href="/how-it-works/">매칭은 어떻게 진행되나요?</a></div></div>'
         '<div class="stage"><picture><source media="(max-width:640px)" srcset="/assets/img/cups-820.webp"><img src="/assets/img/cups-1400.webp" width="1400" height="1083" alt="커피 두 잔과 만남 장소 표시" fetchpriority="high"></picture>'
         '<div class="tp"><div class="tp-h"><b>언제 시간 돼요?</b><span>되는 칸을 모두 눌러 보세요</span></div>%s<p class="tp-m" id="tm" aria-live="polite">칸을 누르면 겹치는 시간만 알려 드려요.</p><a class="btn full" href="/apply/" id="tgo">이 시간으로 신청하기</a></div></div>'
         '<ul class="facts"><li><b>첫 2회 매칭 무료</b>남녀 모두</li><li><b>여성 평생 무료</b>유료 회차가 와도</li><li><b>27~34세 또래 매칭</b>서울 잠실 지역 우선 오픈</li></ul></div></section>' % (ico("pin"), grid())]
    b.append('<section class="sec t"><div class="wrap"><div class="sec-h"><h2 class="h2">소개팅은 시간이 맞아야 시작돼요</h2><p class="sub">마음에 드는 사람을 찾아도 만날 날이 안 맞으면 거기서 끝나요. 그래서 틴디는 순서를 바꿨어요.</p></div><div class="vs-h"><span>이런 적 있다면</span><span>틴디에서는</span></div><ul class="vs">%s</ul></div></section>' % "".join("<li><p>%s</p><b>%s</b></li>" % x for x in vs))
    b.append('<section class="sec"><div class="wrap"><div class="sec-h sp"><h2 class="h2">첫 커피까지 네 걸음</h2><a class="lnk" href="/how-it-works/">두 사람 화면으로 직접 해 보기</a></div><ol class="st">%s</ol></div></section>' % "".join('<li>%s<h3>%s</h3><p>%s</p><span class="due">%s</span></li>' % (img(i), h, p, d) for i, h, p, d in st))
    b.append('<section class="sec t"><div class="wrap mapg"><div><h2 class="h2">첫 동네는<br>잠실이에요</h2><p class="sub">2 · 8호선 잠실역에서 걸어서 갈 수 있는 카페에서 만나요. 잠실새내역과 석촌역은 다음 순서로 준비하고 있어요.</p><p class="sub">다른 동네라면 신청할 때 골라 두세요. 신청이 모이는 동네부터 엽니다.</p><p style="margin-top:28px"><a class="btn k s" href="/jamsil/">잠실 소개팅 안내 보기</a></p></div><div class="map">%s</div></div></section>' % jamsil_map())
    b.append('<section class="sec"><div class="wrap"><div class="sec-h"><h2 class="h2">돈은 대화가 열릴 때만,<br>한 번 내요</h2></div><div class="pr"><div class="a"><h3>첫 2회 매칭</h3><p class="n">0<small>원</small></p><p>1회차와 2회차는 남녀 모두 무료예요.<br>카드 등록도, 예약금도 없어요.</p></div><div class="b"><h3>그다음 회차부터, 남성</h3><p class="n">4,900<small>원</small></p><p>대화 연결 한 건에 한 번 내요.<br>여성은 계속 0원이에요.</p></div></div>'
             '<ul class="pl"><li><b>제안과 거절은 무료</b>제안하고 답을 기다리는 동안에는 비용이 없어요.</li><li><b>입장 전에는 전액 취소</b>상대가 24시간 안에 들어오지 않거나 먼저 취소하면 결제 전액을 취소해요.</li><li><b>구독과 포인트 없음</b>매달 빠져나가는 돈도, 남아서 아까운 포인트도 없어요.</li></ul><p style="margin-top:34px"><a class="lnk" href="/pricing/">요금과 취소 기준 자세히 보기</a></p></div></section>')
    b.append('<section class="sec t"><div class="wrap safe"><div>%s<h2 class="h2">모르는 사람을<br>만나는 일이니까</h2></div><dl><div><dt>성인 본인확인</dt><dd>매칭을 시작하기 전에 모두 휴대폰 본인확인을 거쳐요. 만 19세 미만은 이용할 수 없어요.</dd></div><div><dt>프로필은 사람이 확인</dt><dd>사진과 소개를 운영자가 살펴본 뒤에만 다른 분께 소개해요.</dd></div><div><dt>연락처는 비공개</dt><dd>전화번호와 이메일은 상대에게 보이지 않아요. 알려 줄지는 내가 정해요.</dd></div><div><dt>언제든 차단과 신고</dt><dd>대화방에서 바로 할 수 있어요. 차단하면 서로 다시 소개되지 않아요.</dd></div></dl></div></section>' % img("shield", 310))
    b.append('<section class="sec"><div class="wrap"><div class="sec-h"><h2 class="h2">가입 없이 먼저 써 보세요</h2><p class="sub">이미 소개팅이 잡혀 있어도 쓸 수 있어요. 적은 내용은 이 기기에만 남아요.</p></div><div class="tools" style="--c:1">'
             '<a href="/talk/" style="background:var(--lav2)">%s<h3>소개팅 대화 주제 카드</h3><p>어색한 침묵이 걱정될 때 한 장씩 뽑아 쓰는 질문 60개</p></a><a href="/when/" style="background:var(--lav2)">%s<h3>약속 시간 맞추기</h3><p>서로 되는 시간을 링크 하나로 겹쳐 보고 바로 정하기</p></a><a href="/guide/after-first-date/" style="background:var(--lav2)">%s<h3>애프터 카톡 문구</h3><p>다시 만나고 싶을 때, 정중히 거절할 때 그대로 보내는 문장</p></a></div></div></section>' % (img("chat", 112), img("clock", 112), img("coins", 112)))
    b.append('<section class="sec t"><div class="wrap fq"><div><h2 class="h2">자주 묻는 질문</h2><p class="sub">신청하기 전에 알아 두면 좋은 것부터 모았어요.</p><a class="lnk" href="/faq/">모두 보기</a></div>%s</div></section>' % faq_html(QA))
    b.append('<section class="sec" style="padding-bottom:88px"><div class="wrap"><div class="end"><div><h2>되는 시간만 남겨 두세요</h2><p>남녀 각 20명 안팎이 모이면 1회차를 열고 이메일로 알려 드려요.</p></div><a class="btn l" href="/apply/">무료로 소개받기</a></div></div></section>')
    svc = {"@type": "Service", "@id": SITE + "/#service", "name": "틴디 소개팅", "serviceType": "소개팅 · 이상형 매칭", "provider": {"@id": SITE + "/#org"}, "areaServed": {"@type": "Place", "name": "서울 송파구 잠실역"}, "audience": {"@type": "PeopleAudience", "suggestedMinAge": 27, "suggestedMaxAge": 34}, "description": "두 사람이 고른 역과 되는 시간이 겹칠 때 소개하는 웹 소개팅. 첫 두 회차 무료, 이후 여성 무료 · 남성 대화 연결 1건 4,900원"}
    return page("/", "틴디 | 내 주변 이상형 매칭 서비스", "편한 동네와 되는 시간을 고르면 조건이 맞는 사람을 소개하는 앱 설치 없는 소개팅, 틴디(Tindy). 서울 잠실역부터 시작해요. 첫 두 회차는 모두 무료, 여성은 계속 무료예요.", "".join(b), [svc, faq_ld(QA)], js=("hero.js",))
