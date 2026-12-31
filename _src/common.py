# 틴디 사이트 공통 틀: 머리 · 바닥 · 검색 정보 · 지도
import html, json, re, datetime
SITE = "https://humanai.io.kr"; VER = "20261231e"; TODAY = "2026-12-30"
MOD = {p: "2026-12-31" for p in ("/", "/pricing/", "/faq/", "/terms/", "/privacy/", "/apply/", "/guide/", "/how-it-works/", "/about/")}   # 글을 고친 쪽만 날짜를 올린다
API = "https://script.google.com/macros/s/AKfycbwpv4iZqN7uMs-FkapfepX4fPvn-WNXcoPOuTqWPPb1yHYtydafQV6Q02aTPWfBaEc/exec"
BRAND, EN = "틴디", "Tindy"
BIZ = {"name": "성균관컨설팅", "ceo": "이채연", "no": "272-32-01885", "ecom": "제2026-경기송탄-0622", "addr": "경기도 수원시 장안구 서부로 2066 성균관대학교 브릿지팩토리(연구실)", "mail": "hello@humanai.io.kr"}
NAVER = "c0cbdb4c41677fd3560d0aebdc88914bcf7308cb"; BING = "6CFE39150A28BBBB4694B507E2E689C0"
AREAS = [("송파 · 강남", [("jamsil", "잠실역"), ("saenae", "잠실새내역"), ("seokchon", "석촌역"), ("gangnam", "강남역"), ("sinnonhyeon", "신논현역"), ("apgujeong", "압구정로데오역"), ("samseong", "삼성역"), ("munjeong", "문정역"), ("cheonho", "천호역"), ("sadang", "사당역")]),
 ("서울 동쪽 · 북쪽", [("seongsu", "성수역"), ("konkuk", "건대입구역"), ("wangsimni", "왕십리역"), ("hyehwa", "혜화역"), ("suyu", "수유역"), ("nowon", "노원역")]),
 ("서울 서쪽 · 가운데", [("hongdae", "홍대입구역"), ("hapjeong", "합정역"), ("sinchon", "신촌역"), ("gongdeok", "공덕역"), ("yeouido", "여의도역"), ("yeongdeungpo", "영등포구청역"), ("mokdong", "목동역"), ("snu", "서울대입구역"), ("hannam", "한남동"), ("jongno", "종로3가역"), ("euljiro", "을지로입구역")]),
 ("경기 · 인천", [("pangyo", "판교역"), ("seohyeon", "서현역"), ("suwon", "수원역"), ("gwanggyo", "광교중앙역"), ("anyang", "안양역"), ("ilsan", "정발산역"), ("bupyeong", "부평역"), ("songdo", "송도"), ("dongtan", "동탄역"), ("hanam", "미사역")]),
 ("그 밖의 도시", [("busan", "부산 서면"), ("haeundae", "부산 해운대"), ("daegu", "대구 동성로"), ("daejeon", "대전 둔산"), ("gwangju", "광주 상무지구"), ("cheonan", "천안"), ("cheongju", "청주"), ("jeonju", "전주"), ("jeju", "제주")])]
def esc(s): return html.escape(str(s), quote=True)
I = {
 "pin": '<path d="M12 21s7-6.1 7-11.4A7 7 0 0 0 5 9.6C5 14.900 12 21 12 21Z"/><circle cx="12" cy="9.700" r="2.500"/>',
 "menu": '<path d="M4 7h16M4 12h16M4 17h16"/>', "x": '<path d="m6 6 12 12M18 6 6 18"/>', "check": '<path d="m5 12.500 4.600 4.500L19 7.500"/>',
 "heart": '<path d="M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.200a4.300 4.300 0 0 1 7.500 2.600C19.500 15.400 12 20 12 20Z" fill="currentColor" stroke="none"/>',
}
def ico(n, c=""): return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"%s>%s</svg>' % (' class="%s"' % c if c else "", I[n])
NAV = [("/how-it-works/", "이용 방법"), ("/pricing/", "요금"), ("/safety/", "안전"), ("/jamsil/", "잠실 소개팅"), ("/guide/", "가이드")]
def img(n, w=150, alt="", lazy=True): return '<img src="/assets/img/%s.webp" width="%d" height="%d" alt="%s"%s decoding="async">' % (n, w, w, esc(alt), ' loading="lazy"' if lazy else "")

def header(path):
    cur = lambda u: ' aria-current="page"' if (path == u or (u == "/guide/" and path.startswith("/guide/"))) else ""
    links = "".join('<a href="%s"%s>%s</a>' % (u, cur(u), t) for u, t in NAV)
    return ('<a class="skip" href="#main">본문 바로가기</a><header class="hd" id="hd"><div class="wrap hd-in"><a class="logo" href="/" aria-label="틴디 Tindy 첫 화면"><img src="/assets/img/wordmark.svg" width="104" height="40" alt="틴디 Tindy"></a>'
            '<nav class="nav" aria-label="주요 메뉴">%s</nav><div class="hd-r"><a class="hd-my" href="/app/" rel="nofollow">내 신청</a><a class="hd-cta" href="/apply/">신청하기</a>'
            '<button class="mb" type="button" id="mb" aria-expanded="false" aria-controls="mm" aria-label="메뉴 열기">%s</button></div></div></header>'
            '<nav class="mm" id="mm" aria-label="휴대폰 메뉴">%s<a href="/faq/">자주 묻는 질문</a><a href="/app/" rel="nofollow">내 신청 보기</a><a class="btn" href="/apply/">1회차 신청하기</a></nav>') % (links, ico("menu"), links)
def footer():
    c = [("서비스", [("/how-it-works/", "이용 방법"), ("/pricing/", "요금과 취소"), ("/safety/", "안전 안내"), ("/jamsil/", "잠실 소개팅"), ("/faq/", "자주 묻는 질문")]),
         ("가입 없이 쓰기", [("/talk/", "소개팅 대화 주제 카드"), ("/when/", "약속 시간 맞추기"), ("/guide/after-first-date/", "애프터 카톡 문구"), ("/guide/", "소개팅 가이드")]),
         ("틴디", [("/about/", "운영 원칙"), ("/support/", "문의와 신고"), ("/terms/", "이용약관"), ("/privacy/", "<b>개인정보처리방침</b>"), ("/youth/", "청소년보호정책"), ("/humani/", "휴머나이 이용 고객 안내")])]
    cols = "".join('<div><h2>%s</h2><ul>%s</ul></div>' % (h, "".join('<li><a href="%s">%s</a></li>' % (u, t) for u, t in L)) for h, L in c)
    return ('<footer class="ft"><div class="wrap"><div class="ft-g"><div><a href="/" aria-label="틴디 첫 화면"><img src="/assets/img/wordmark.svg" width="92" height="36" alt="Tindy" loading="lazy"></a><p>되는 시간과 동네가 맞는 사람을 소개하는<br>앱 설치 없는 소개팅, 틴디</p></div>%s</div>'
            '<div class="ft-b">운영 %s · 대표 %s · 사업자등록번호 %s · 통신판매업 신고 %s<br>%s · <a href="mailto:%s">%s</a><br>틴디는 만 19세 이상만 이용할 수 있으며, 만남이나 교제를 보장하지 않습니다. © 2026 틴디</div></div></footer>') % (cols, BIZ["name"], BIZ["ceo"], BIZ["no"], BIZ["ecom"], BIZ["addr"], BIZ["mail"], BIZ["mail"])
ORG = {"@type": "Organization", "@id": SITE + "/#org", "name": BRAND, "alternateName": [EN, "틴디 소개팅"], "url": SITE + "/", "logo": {"@type": "ImageObject", "url": SITE + "/assets/img/icon-512.png", "width": 512, "height": 512},
       "description": "되는 시간과 동네가 맞는 사람을 소개하는 앱 설치 없는 소개팅", "email": BIZ["mail"], "areaServed": {"@type": "City", "name": "서울특별시"}, "parentOrganization": {"@type": "Organization", "name": BIZ["name"], "taxID": BIZ["no"]},
       "contactPoint": {"@type": "ContactPoint", "contactType": "customer support", "email": BIZ["mail"], "availableLanguage": ["ko"]}}
WEB = {"@type": "WebSite", "@id": SITE + "/#website", "name": BRAND, "alternateName": [EN, "틴디 소개팅"], "url": SITE + "/", "inLanguage": "ko-KR", "publisher": {"@id": SITE + "/#org"}}
def crumbs(L): return {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + u} for i, (u, n) in enumerate([("/", "틴디")] + L)]}
def faq_ld(qa): return {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub(r"<[^>]+>", "", a)}} for q, a in qa]}
def faq_html(qa, open1=False): return '<div class="qa">' + "".join('<details%s><summary>%s</summary><div class="an"><p>%s</p></div></details>' % (" open" if open1 and i == 0 else "", q, a) for i, (q, a) in enumerate(qa)) + "</div>"

def page(path, title, desc, body, ld=None, noindex=False, js=(), css=(), og=None, kind="website", dock=True, app=False, head=""):
    url = SITE + path; og = og or "/og.png"
    g = [ORG, WEB, {"@type": "WebPage", "@id": url + "#page", "url": url, "name": title, "description": desc, "inLanguage": "ko-KR", "isPartOf": {"@id": SITE + "/#website"}, "dateModified": MOD.get(path, TODAY)}] + (ld or [])
    m = ['<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>%s</title><meta name="description" content="%s">' % (esc(title), esc(desc)),
         '<link rel="canonical" href="%s"><meta name="robots" content="%s">' % (url, "noindex,nofollow" if noindex else "index,follow,max-image-preview:large,max-snippet:-1"),
         '<meta name="application-name" content="틴디"><meta name="theme-color" content="#ffffff"><meta name="format-detection" content="telephone=no">',
         '<meta property="og:type" content="%s"><meta property="og:site_name" content="틴디"><meta property="og:locale" content="ko_KR"><meta property="og:title" content="%s"><meta property="og:description" content="%s"><meta property="og:url" content="%s"><meta property="og:image" content="%s"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">' % (kind, esc(title), esc(desc), url, SITE + og),
         '<meta name="naver-site-verification" content="%s"><meta name="msvalidate.01" content="%s">' % (NAVER, BING) if path == "/" else "",
         '<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest"><link rel="alternate" type="application/rss+xml" title="틴디 가이드" href="/rss.xml">',
         '<link rel="preload" href="/assets/font/core.woff2?v=%s" as="font" type="font/woff2" crossorigin>' % VER,
         '<link rel="stylesheet" href="/assets/css/font.css?v=%s"><link rel="stylesheet" href="/assets/css/td.css?v=%s">' % (VER, VER)] + ['<link rel="stylesheet" href="/assets/css/%s?v=%s">' % (c, VER) for c in css]
    if not noindex: m.append('<script type="application/ld+json">%s</script>' % json.dumps({"@context": "https://schema.org", "@graph": g}, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/"))
    s = "".join('<script src="/assets/js/%s?v=%s" defer></script>' % (j, VER) for j in ("td.js",) + tuple(js))
    dk = '<div class="dock" id="dock"><a class="btn" href="/apply/">1회차 신청하기</a></div>' if dock and not app else ""
    return '<!doctype html><html lang="ko"><head>%s%s</head><body%s>%s<main id="main">%s</main>%s%s%s</body></html>' % ("".join(m), head, ' class="is-app"' if app else "", "" if app == "bare" else header(path), body, "" if app else footer(), dk, s)

def article(path, name, h1, ans, toc, body, side=None, meta="", parent=None, nxt=(), src=""):
    bc = '<nav class="bc" aria-label="현재 위치"><a href="/">틴디</a>%s<span>%s</span></nav>' % ('<span><a href="%s">%s</a></span>' % parent if parent else "", name)
    side = side or ("되는 시간만 골라 두세요", "잠실역 1회차 신청을 받고 있어요. 첫 두 회차는 모두 무료예요.", "1회차 신청하기", "/apply/")
    n = '<div class="next">%s</div>' % "".join('<a href="%s">%s<small>%s</small></a>' % x for x in nxt) if nxt else ""
    return ('<div class="pg"><div class="wrap"><div class="pg-n"><article>%s<h1>%s</h1><p class="ans">%s</p>%s<div class="ar">%s</div>%s%s</article><aside class="side"><div class="box"><b>%s</b><p>%s</p><a class="btn s full" href="%s">%s</a></div>%s</aside></div></div></div>') % (
        bc, h1, ans, '<p class="meta">%s</p>' % meta if meta else "", body, n, '<div class="src"><b>참고한 자료</b><br>%s</div>' % src if src else "", side[0], side[1], side[3], side[2], '<nav class="toc" aria-label="이 글의 차례">%s</nav>' % "".join('<a href="#%s">%s</a>' % t for t in toc) if toc else "")

def jamsil_map(labels=True, title="잠실역 주변 지도: 잠실역, 잠실새내역, 석촌역, 송파나루역, 몽촌토성역과 석촌호수, 송리단길, 올림픽공원"):
    W, H = 1000, 620; x0, x1, y0, y1 = 127.0755, 127.1275, 37.5268, 37.5012
    P = lambda la, lo: (round((lo - x0) / (x1 - x0) * W, 1), round((y0 - la) / (y0 - y1) * H, 1))
    S = {"잠실역": (37.5133, 127.1001), "잠실새내역": (37.5116, 127.0863), "석촌역": (37.5054, 127.1069), "송파나루역": (37.5104, 127.1122), "몽촌토성역": (37.5174, 127.1127), "한성백제역": (37.5165, 127.1164)}
    p = {k: P(*v) for k, v in S.items()}; o = []
    pl = lambda pts: " ".join("%s,%s" % P(a, b) for a, b in pts)
    path = lambda pts, close=False: "M" + "L".join("%s %s" % P(a, b) for a, b in pts) + ("Z" if close else "")
    # 한강 · 공원 · 호수
    o.append('<path d="M0 0H%s C%s %s %s %s 640 58 S 300 118 0 150Z" fill="#cfdcff"/>' % (W * .86, W * .8, 40, W * .74, 44))
    ox, oy = P(37.5200, 127.1215); o.append('<path d="M%s %s c70 -34 150 -20 190 24 s34 128 -36 150 s-176 4 -204 -52 s-14 -92 50 -122Z" fill="#e3f7b0"/>' % (ox - 70, oy - 62))
    w1, w2 = P(37.5108, 127.0982), P(37.5110, 127.1049)
    # 큰길
    R = [[(37.5268, 127.0915), (37.5133, 127.1001), (37.5054, 127.1069), (37.5012, 127.1105)], [(37.5108, 127.0755), (37.5116, 127.0863), (37.5133, 127.1001), (37.5174, 127.1127), (37.5215, 127.1275)], [(37.5012, 127.0905), (37.5054, 127.1069), (37.5104, 127.1122), (37.5165, 127.1164), (37.5268, 127.1190)], [(37.5215, 127.0790), (37.5116, 127.0863), (37.5012, 127.0935)], [(37.5085, 127.0755), (37.5072, 127.1000), (37.5104, 127.1122), (37.5130, 127.1275)]]
    for r in R: o.append('<path d="%s" fill="none" stroke="#fff" stroke-width="17" stroke-linejoin="round"/>' % path(r))
    o.append('<path d="M%s %s c-52 -20 -118 -10 -126 26 s34 52 84 46 s86 -14 90 -36 s-14 -28 -48 -36Z" fill="#a9c4ff"/>' % (w1[0] + 18, w1[1] - 22))
    o.append('<path d="M%s %s c-40 2 -62 16 -58 38 s46 32 92 22 s72 -26 62 -46 s-52 -16 -96 -14Z" fill="#a9c4ff"/>' % (w2[0] - 4, w2[1] - 18))
    T = lambda x, y, t, s=22, c="#4b4857", a="middle", w=700: o.append('<text x="%s" y="%s" font-size="%s" fill="%s" text-anchor="%s" font-weight="%s" paint-order="stroke" stroke="#f3f0fb" stroke-width="6" stroke-linejoin="round">%s</text>' % (x, y, s, c, a, w, t))
    if labels:
        T(168, 66, "한강", 23, "#5a76c9"); T(ox + 24, oy + 26, "올림픽공원", 23, "#5b7d12"); T(w1[0] - 40, w1[1] + 82, "석촌호수 서호", 20, "#4767c4"); T(w2[0] + 44, w2[1] + 74, "석촌호수 동호", 20, "#4767c4")
        sx, sy = P(37.5074, 127.1098); T(sx + 74, sy + 14, "송리단길", 23, "#602bfa")
        tx, ty = P(37.5128, 127.1029); o.append('<path d="M%s %s l7 -46 l7 46Z" fill="#8f7bd6"/>' % (tx + 14, ty + 4))
    for k in ("송파나루역", "몽촌토성역", "한성백제역"):
        x, y = p[k]; o.append('<circle cx="%s" cy="%s" r="8.500" fill="#fff" stroke="#8a8598" stroke-width="5"/>' % (x, y)); 
        if k != "한성백제역": T(x + (18 if k == "송파나루역" else -16), y + (8 if k == "송파나루역" else -18), k, 20, "#6b6778", "start" if k == "송파나루역" else "middle")
    for k, dy in (("잠실새내역", -26), ("석촌역", 42)):
        x, y = p[k]; o.append('<circle cx="%s" cy="%s" r="12" fill="#fff" stroke="#602bfa" stroke-width="7"/>' % (x, y)); T(x, y + dy, k, 24, "#16141b", w=800); T(x, y + dy + (-26 if dy < 0 else 26), "다음 순서", 18, "#602bfa")
    x, y = p["잠실역"]; o.append('<g transform="translate(%s %s)"><path d="M0 4 C-34 -34 -46 -58 -46 -82 a46 46 0 0 1 92 0 C46 -58 34 -34 0 4Z" fill="#602bfa"/><circle cy="-82" r="19" fill="#d0ff56"/></g>' % (x, y))
    o.append('<g transform="translate(%s %s)"><rect x="-86" y="-31" width="172" height="58" rx="29" fill="#16141b"/><text y="7" font-size="25" font-weight="800" fill="#fff" text-anchor="middle">잠실역 1회차</text></g>' % (x, y - 168))
    return '<svg viewBox="0 0 %d %d" role="img" aria-label="%s">%s</svg>' % (W, H, title, "".join(o))
