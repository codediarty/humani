# -*- coding: utf-8 -*-
"""Humani(휴머나이) humanai.io.kr 정적 사이트 만들기

    python3 _src/build.py

docs/ 에 페이지 · sitemap.xml · robots.txt · llms.txt · llms-full.txt · rss.xml 을 씁니다(GitHub Pages 가 docs/ 를 그대로 서빙).
검사 · 휴머나이징 엔진은 AIMarker 서버(Apps Script 'AIMarker 서버' 프로젝트)의 같은 엔진, Humani 배포를 씁니다.
"""
import datetime
import difflib
import html
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "docs")
sys.path.insert(0, HERE)
from icons import ICONS  # noqa: E402
import pages as P  # noqa: E402
import landings as LP  # noqa: E402
import guides as G  # noqa: E402
import more_kw as MK  # noqa: E402
import legal as LG  # noqa: E402
import auto_home as AH  # noqa: E402  2026.12.01 AI 작성률 자동 개선(19,900원) 첫 화면 · 검색어 쪽
import tool1212 as TK  # noqa: E402   2026.12.12 대학 과제 · 자소서 무료 도구 쪽(형제끼리 겹치지 않게 사이트마다 하나, 글은 브라우저 안에서만)
import auto_pages as AP  # noqa: E402

# ---------------- 설정 ----------------
SITE = "https://humanai.io.kr"
HOST = "humanai.io.kr"
BRAND = "Humani"
BRAND_KO = "휴머나이"
BRAND_FULL = "Humani(휴머나이)"
BRAND_EN = "Humani AI Humanizer"
TAGLINE = "한국어 AI 말투 다듬기 서비스"   # 12.14 메인 검색어(AI 휴머나이징) 대신(예전: 한국어 AI 휴머나이징 전문 서비스)
VER = "20261218n"   # 2026.12.18 밤 문서 50만 자 · PDF 끝까지 읽는 textin.js(예전 20261205b)
TODAY = "2026-12-14"   # 12.14 토큰 판매 정리 · 메인과 겹치는 검색어 정리(예전 2026-12-01)
# Humani 배포(AIMarker 서버 프로젝트, 엔진과 같은 버전). 비어 있으면 AIMarker 배포 주소(am.js 기본값)를 씀
API = os.environ.get("HM_API", "https://script.google.com/macros/s/AKfycbwz6qZyFtTdlU9NT35b0kFxRSVgpSC1AdYyzd_5oB_9wvV7qgk3foWEftud5VoV5aZqXA/exec")
SHOP = "https://skkc.co.kr/shop_view?idx=%s&kaiec_buy=1"
# 성균관컨설팅(아임웹) Humani 전용 상품 번호. 서버는 스크립트 속성 HM_IDX 로 같은 번호를 hm1~hm4 로 봄
SHOP_IDX = {"lt": "158", "pl": "159", "pr": "160", "mx": "161"}   # 2026.11.21 등록
NAVER_VERIFY = "c0cbdb4c41677fd3560d0aebdc88914bcf7308cb"   # 네이버 서치어드바이저 humanai.io.kr (2026.11.21)
NAVER_VERIFY2 = "b8e86ca3e6f577213cc820c9bf5ad9431cc2d78e"   # 2026.11.24 22:14 대표 네이버 서치어드바이저 계정에 새로 등록한 소유확인(HTML 태그). 예전 값도 그대로 둠
GOOGLE_VERIFY = ""
BING_VERIFY = "6CFE39150A28BBBB4694B507E2E689C0"   # Bing 웹마스터 도구 https://humanai.io.kr/ (2026.11.21)
INDEXNOW_KEY = "3f9c2a7e5b1d4c8a9e6f0b2d7a4c1e85"
GOOGLE_FILES = ["google67694027f26c117c.html"]   # 서치 콘솔 https://humanai.io.kr/ (copyhuman2 계정, 2026.11.21)
BIZ = {"name": "성균관컨설팅", "ceo": "이채연", "no": "272-32-01885", "ecom": "제2026-경기송탄-0622",
       "addr": "경기도 수원시 장안구 서부로 2066 성균관대학교 브릿지팩토리(연구실)", "mail": "token@humanai.io.kr"}
# list = 예전 정가(2026.11.22 대표: 카피휴먼처럼 정가 · 50% 표시는 빼고 프로 · 맥스만 플러스 단가 기준 금액과 절약 배지, 값은 참고로 남김) · 판매가는 AIMarker 개인 토큰과 같음
PACKS = [
    {"id": "lt", "name": "라이트", "tok": 100, "price": 9900, "list": 19800, "per": "99원", "who": "자기소개서 · 짧은 과제", "chars": "약 16,600자", "pg": "약 10페이지"},
    {"id": "pl", "name": "플러스", "tok": 350, "price": 19900, "list": 39800, "per": "약 57원", "who": "레포트 · 과제 여러 편", "chars": "약 58,300자", "pg": "약 35페이지"},
    {"id": "pr", "name": "프로", "tok": 1000, "price": 39900, "list": 79800, "per": "약 40원", "who": "논문 · 학위논문", "chars": "약 166,600자", "pg": "약 100페이지", "best": "추천 요금제", "save": "플러스 대비 이용 단가 30% 절감"},
    {"id": "mx", "name": "맥스", "tok": 2000, "price": 69900, "list": 139800, "per": "약 34원", "who": "논문 전체 · 여러 편", "chars": "약 333,300자", "pg": "약 250페이지", "top": "최대 할인 혜택", "save": "플러스 대비 이용 단가 약 40% 절감"},
]


def esc(s):
    return html.escape(str(s), quote=True)


def ico(name, cls="ico"):
    return '<svg class="%s" viewBox="0 0 24 24" aria-hidden="true">%s</svg>' % (cls, ICONS.get(name, ""))


def won(n):
    return "{:,}원".format(n)


def shop(pid):
    ix = SHOP_IDX.get(pid) or ""
    return SHOP % ix if ix else ""


def mark_svg(uid="m"):   # 예전 H 마크(쓰지 않음, 기록용)
    return ('<svg viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="%s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b1730"/><stop offset="1" stop-color="#1b3266"/></linearGradient></defs>'
            '<rect width="40" height="40" rx="11" fill="url(#%s)"/><path d="M12.5 11v18M27.5 11v18" stroke="#fff" stroke-width="3.3" stroke-linecap="round"/><path d="M12.5 19.6q7.5 3.8 15 0" stroke="#fff" stroke-width="3.3" fill="none" stroke-linecap="round"/>'
            '<circle cx="31.6" cy="31.6" r="5.6" fill="#10b981" stroke="#0b1730" stroke-width="2"/><path d="m29.2 31.7 1.6 1.6 3.1-3.3" stroke="#fff" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>') % (uid, uid)


def robot_img(w=300, cls="bot-img", alt="Humani 마스코트 로봇", lazy=True, prio=False):
    """대표가 준 로봇 마스코트(배경 없이 딴 그림). 1x 300 · 2x 600"""
    h = round(w * 914 / 854)
    return ('<picture class="%s"><source type="image/webp" srcset="/assets/img/humani-robot-300.webp 1x, /assets/img/humani-robot-600.webp 2x">'
            '<img src="/assets/img/humani-robot-300.png" srcset="/assets/img/humani-robot-600.png 2x" width="%d" height="%d" alt="%s"%s%s></picture>') % (
        cls, w, h, alt, ' loading="lazy" decoding="async"' if lazy else "", ' fetchpriority="high"' if prio else "")


def logo(uid="lg"):
    return ('<a class="logo" href="/" aria-label="%s 홈"><picture><source type="image/webp" srcset="/assets/img/humani-head.webp">'
            '<img src="/assets/img/humani-head.png" width="52" height="45" alt=""></picture><span>Humani<small>휴머나이</small></span></a>') % BRAND_FULL


# 메뉴는 'AI 휴머나이저'(휴머나이징 도구) 하나로 합침(2026.11.21 대표 지시: 여러 개면 헷갈림)
NAV = [("ai-tone/", "AI 말투 특징"), ("ai-style/", "AI 문체 특징"), ("pricing/", "요금"), ("guide/", "가이드"), ("faq/", "자주 묻는 질문")]   # 12.14 메인(한국휴머나이저) 검색어 'AI 말투 없애기' · 'AI 문체 변환' 대신
# 예전 줄 설명:   # 2026.12.01 자동 개선 판: Humani 주제(AI 말투 · AI 문체)를 위 메뉴에. 토큰 도구(/humanize/)는 바닥글 · 토큰 충전 단추로
# 예전: NAV = [("humanize/", "AI 휴머나이저"), ("pricing/", "요금"), ("guide/", "가이드"), ("faq/", "자주 묻는 질문")]


# 2026.12.03 20:32 대표 '자동으로 해주는 사이트는 토큰 충전이 아니지않아? 우측 상단' → 20:38 '자동이라는 말이 싫다 … AI 작성률 낮추기 이걸로':
#   머리 오른쪽 '토큰 충전'(→ /pricing/) 을 'AI 작성률 낮추기'(→ 첫 화면 #price, 값 · 결제 칸)로. 손님에게 보이는 글에 '자동'을 쓰지 않음.
#   토큰 충전은 요금 쪽 아래 칸 · 바닥 '요금 · 토큰 충전'에 그대로

def header(path):
    nav = "".join('<a href="/%s"%s>%s</a>' % (p, ' aria-current="page"' if path == p else "", t) for p, t in NAV)
    mnav = "".join('<a href="/%s">%s</a>' % (p, t) for p, t in NAV)
    return ('<header class="hd" id="hd"><div class="wrap hd-in">%s<nav class="nav" aria-label="주요 메뉴">%s</nav>'
            '<div class="hd-r"><a class="btn btn-g btn-s hd-tk" href="/#price">AI 말투 다듬기</a><a class="btn btn-p btn-s" href="/#tool" data-tool><span class="hl">무료 말투 검사</span><span class="hs">무료 검사</span></a>'
            '<button class="menu-btn" id="menuBtn" type="button" aria-label="메뉴 열기" aria-expanded="false" aria-controls="mnav">%s</button></div></div></header>'
            '<nav class="mnav" id="mnav" aria-label="모바일 메뉴">%s<a href="/results/">실제 측정 결과</a><a href="/about/">회사 소개</a></nav>') % (
        logo(), nav, ico("menu"), mnav)


def footer(tm=False, home=False):
    # 11.22 대표 '카피킬러 AI 작성률 낮추기 같은 검색어도 하단에 적혀 노출되게': 첫 화면 밖 쪽의 바닥글에는 검사기 이름 검색어로(첫 화면은 그대로 일반 말)
    # 12.14 대표 '메인 검색이랑 색인 겹치면 안 돼': 바닥글 링크 글을 메인 검색어 대신 Humani 주제 말로(주소는 그대로)
    ck = ("/copykiller/", "표절 검사 결과 대비")
    gk = ("/gptkiller/", "AI 판정 결과 읽기")
    tt = ("/turnitin-plagiarism/", "유사도 검사 대비") if home else ("/turnitin-plagiarism/", "턴잇인 표절률 낮추기")   # 2026.11.25 19:37 더함(첫 화면은 검사기 이름 없이)
    cols = [
        ("서비스", [("/humanize/", "토큰 코드 사용"), ("/ai-check/", "무료 검사 하는 법"), ("/pricing/", "이용 요금"), ("/results/", "실제 측정 결과"), ("/faq/", "자주 묻는 질문"), ("/" + TK.PATH, "레포트 · 자소서 말투 점검")]),   # 2026.12.12 도구 쪽 더함
        ("많이 찾는 주제", [("/ai-humanizer/", "말투 다듬기 원리"), ("/humanizing/", "문체 다듬기 과정"), ("/lower-ai-rate/", "AI 판정 문장 줄이기"), ("/ai-plagiarism/", "AI 글 표절 대비"), ck,
                       ("/ai-bypass/", "AI 판정 대처법"), gk, ("/free/", "무료로 쓰는 법"), ("/best-ai-humanizer/", "말투 다듬기 서비스 고르기"),
                       ("/gpt-plagiarism/", "GPT 표절률 낮추기"), ("/all-ai-plagiarism/", "AI 모델별 표절 대비"), ("/ai-detector/", "AI 판정 도구 고르기")] + ([] if home else [("/copykiller-ai-plagiarism/", "카피킬러 AI 표절률 낮추는 법")])),   # 12.14 17:40 대표(첫 화면은 검사기 이름 없이 그대로)  # 20:48 AI 탐지기 더함   # 2026.11.25 새 검색 쪽
        ("용도별", [("/thesis/", "논문 말투 다듬기"), ("/report/", "레포트 말투 다듬기"), ("/resume/", "자기소개서 말투 다듬기"), ("/natural/", "자연스러운 문장 쓰기"), ("/ai-converter/", "문체 변환기 쓰기 전에"), ("/guide/", "말투 다듬기 가이드"),
                 ("/claude-plagiarism/", "클로드 표절률 낮추기"), ("/gemini-plagiarism/", "제미나이 표절률 낮추기"), ("/wrtn-plagiarism/", "뤼튼 AI 탐지 방어"), tt]),   # 2026.11.25 새 검색 쪽(바닥글 칸 수는 그대로)
        ("회사 · 정책", [("/about/", "회사 소개"), ("/terms/", "이용약관"), ("/privacy/", "개인정보처리방침"), ("mailto:" + BIZ["mail"], "문의 " + BIZ["mail"])]),
    ]
    c = "".join('<div><h2 class="ft-h">%s</h2><ul>%s</ul></div>' % (h, "".join('<li><a href="%s">%s</a></li>' % (u, t) for u, t in L)) for h, L in cols)
    return ('<footer class="ft"><div class="wrap"><div class="ft-top"><div>%s<p>%s.<br>AI 작성률을 검사하고, 걸리는 문장만 사람 문장으로 바꿉니다.</p><p class="ft-pay">%s결제는 운영사 성균관컨설팅 결제 페이지에서 · 넣은 글은 저장하지 않습니다</p></div>%s</div>'
            '<div class="ft-biz"><b>운영</b> %s · 대표 %s · 사업자등록번호 %s · 통신판매업 신고 %s<br>%s · %s<br>'
            '%sAI 작성률과 판정은 Humani 판정 기준으로 계산한 값입니다.<br>© 2026 %s. All rights reserved.</div></div></footer>'
            '<div class="mcta" id="mcta"><a class="btn btn-p" href="/#tool" data-tool>%s무료 검사</a><a class="btn btn-g" href="/pricing/">요금 보기</a></div>') % (
        logo("lgf"), TAGLINE, ico("lock"), c, BIZ["name"], BIZ["ceo"], BIZ["no"], BIZ["ecom"], BIZ["addr"], BIZ["mail"],
        "카피킬러, GPT킬러 등은 각 권리자의 상표이며 Humani는 해당 서비스와 제휴 관계가 없습니다. " if tm else "", BRAND_FULL, ico("search"))


# ---------------- 구조화 데이터 ----------------
ORG = {"@type": "Organization", "@id": SITE + "/#org", "name": BRAND, "alternateName": [BRAND_KO, BRAND_EN, HOST], "url": SITE + "/", "description": TAGLINE,
       "logo": {"@type": "ImageObject", "url": SITE + "/assets/img/logo-512.png", "width": 512, "height": 512},
       "parentOrganization": {"@type": "Organization", "name": BIZ["name"], "taxID": BIZ["no"], "url": "https://skkc.co.kr/"},
       "contactPoint": {"@type": "ContactPoint", "contactType": "customer support", "email": BIZ["mail"], "availableLanguage": ["ko"]},
       "address": {"@type": "PostalAddress", "streetAddress": "서부로 2066 성균관대학교 브릿지팩토리", "addressLocality": "수원시 장안구", "addressRegion": "경기도", "postalCode": "16419", "addressCountry": "KR"}}
WEBSITE = {"@type": "WebSite", "@id": SITE + "/#website", "name": BRAND, "alternateName": [BRAND_KO, BRAND_EN, BRAND + " AI 말투 다듬기"], "url": SITE + "/", "inLanguage": "ko-KR", "publisher": {"@id": SITE + "/#org"}}
APP = {"@type": "WebApplication", "@id": SITE + "/#app", "name": BRAND + " AI 말투 다듬기", "alternateName": [BRAND_KO, BRAND_EN], "url": SITE + "/", "applicationCategory": "UtilitiesApplication", "operatingSystem": "Web",
       "inLanguage": "ko-KR", "description": "한국어 AI 말투 다듬기 서비스. AI 말투가 남은 문장을 찾아 사람 문체로 다듬고, 원문의 의미는 지킨 채 같은 기준으로 AI 작성률을 다시 잽니다. 검사는 가입 없이 무료(20만 자), 문서 1건 39,000원.",
       "featureList": ["무료 검사(20만 자, 가입 없음)", "문장 단위 AI 말투 표시", "AI 말투 다듬기(한국어 전용 엔진)", "한글 HWP · HWPX · 워드 DOCX · PDF 파일 지원", "말투 맞춤(논문체 · 보고서체 · 자소서체)", "결과확인서 PDF"],
       "offers": {"@type": "AggregateOffer", "priceCurrency": "KRW", "lowPrice": "0", "highPrice": "39000", "offerCount": "2"}, "publisher": {"@id": SITE + "/#org"}}


def ld_faq(faq):
    return {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub(r"<[^>]+>", "", a)}} for q, a in faq]}


def ld_crumbs(trail):
    items = [{"@type": "ListItem", "position": 1, "name": "홈", "item": SITE + "/"}]
    items += [{"@type": "ListItem", "position": i + 2, "name": n, "item": SITE + "/" + u} for i, (n, u) in enumerate(trail)]
    return {"@type": "BreadcrumbList", "itemListElement": items}


def ld_howto(name, steps):
    return {"@type": "HowTo", "name": name, "inLanguage": "ko-KR", "totalTime": "PT2M", "tool": {"@type": "HowToTool", "name": BRAND + " AI 말투 다듬기"},
            "step": [{"@type": "HowToStep", "position": i + 1, "name": a, "text": b, "url": SITE + "/#tool"} for i, (a, b) in enumerate(steps)]}


def ld_offers():
    return {"@type": "Product", "@id": SITE + "/pricing/#product", "name": BRAND + " AI 휴머나이징 토큰", "brand": {"@type": "Brand", "name": BRAND},
            "description": "AI 작성률 검사와 AI 휴머나이징에 쓰는 토큰. 월 구독 없이 한 번 충전하고, 남은 토큰은 기한 없이 쓸 수 있습니다.",
            "image": [SITE + "/assets/product/hm-pr-1x1.jpg", SITE + "/assets/img/og.jpg"], "category": "디지털콘텐츠 이용권",
            "offers": [{"@type": "Offer", "name": "%s %d토큰" % (p["name"], p["tok"]), "price": str(p["price"]), "priceCurrency": "KRW", "availability": "https://schema.org/InStock",
                        "url": (shop(p["id"]).replace("&kaiec_buy=1", "") if shop(p["id"]) else (SITE + "/pricing/")), "seller": {"@type": "Organization", "name": BIZ["name"]}} for p in PACKS]}


# ---------------- 예시 화면(실제 엔진 값) ----------------
DEMO = json.load(open(os.path.join(HERE, "demo.json"), encoding="utf-8"))
SAMPLES = {s["k"]: s for s in DEMO["samples"]}


def _ex():
    """{EX_...} 자리에 넣을 실제 측정값"""
    m = {"EX_DATE": DEMO.get("date", TODAY)}
    for key, k in (("T", "thesis"), ("R", "report"), ("S", "resume"), ("G", "blog")):
        S = SAMPLES.get(k)
        if not S:
            continue
        m["EX_%s_B" % key] = str(S["before"]["rate"])
        m["EX_%s_A" % key] = str(S["after"]["rate"])
        m["EX_%s_BB" % key] = S["before"]["band"]
        m["EX_%s_AB" % key] = S["after"]["band"]
        m["EX_%s_CH" % key] = str(S.get("applied") or 0)   # 아래 DS 를 만든 뒤 화면에 보이는 바꾼 곳 수로 다시 씀
    m["EX_LIST"] = ", ".join("%s %s%% → %s%%" % (S["label"], S["before"]["rate"], S["after"]["rate"]) for S in DEMO["samples"])
    return m


EX = _ex()


def fill(s):
    for k, v in EX.items():
        s = s.replace("{" + k + "}", v)
    return s


def tok(s):
    return re.findall(r"\S+\s*", s)


def sent_split(t):
    return [x for x in re.split(r"(?<=[.!?])\s+", t.strip()) if x]


def _chg(x, y, mode):
    sx, sy = x.rstrip(), y.rstrip()
    tx, ty = x[len(sx):], y[len(sy):]
    if mode == "src":
        return ('<span class="x">%s</span>%s' % (esc(sx), esc(tx))) if sx else ""
    if mode == "dst":
        return ('<mark>%s</mark>%s' % (esc(sy), esc(ty))) if sy else ""
    return '<span class="x" data-n="%s">%s</span>%s' % (esc(sy + ty), esc(sx), esc(tx)) if (sx or sy) else ""


def _sent_ops(src, dst):
    """원문 문장마다 [(종류, 원래 말, 바뀐 말)]. 휴머나이징이 문장을 잇거나 나눠도 원문 문장 경계로 자름"""
    A, B = tok(src), tok(dst)
    sid, k = [], 0
    for t in A:
        sid.append(k)
        if re.search(r"[.!?]\s*$", t):
            k += 1
    n = (sid[-1] + 1) if sid else 0
    per = [[] for _ in range(n)]
    sm = difflib.SequenceMatcher(None, A, B, autojunk=False)
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        y = "".join(B[j1:j2])
        if i1 == i2:
            tgt = sid[i1 - 1] if i1 > 0 else 0
            per[tgt].append(("c", "", y))
            continue
        segs = []
        for i in range(i1, i2):
            if not segs or segs[-1][0] != sid[i]:
                segs.append([sid[i], []])
            segs[-1][1].append(A[i])
        for m, (si, toks) in enumerate(segs):
            x = "".join(toks)
            if op == "equal":
                per[si].append(("e", x, x))
            else:
                per[si].append(("c", x, y if m == 0 else ""))
    return per


def demo_samples():
    out = []
    for S in DEMO["samples"]:
        flags, scores = set(S.get("ai", [])), S.get("scores", {})
        bs, as_ = sent_split(S["src"]), sent_split(S["dst"])
        ascores = S.get("after_scores", {}) if len(bs) == len(as_) else {}
        per = _sent_ops(S["src"], S["dst"])
        anim, src, dst, nch = [], [], [], 0
        for i, ops in enumerate(per):
            n = sum(1 for o in ops if o[0] == "c")
            nch += n
            isai = i in flags
            p0, p1 = scores.get(str(i)), ascores.get(str(i))
            tag = ('<i class="demo-tag" data-p1="%s">AI %s%%</i>' % ("" if p1 is None else p1, p0)) if (isai and p0 is not None) else ""
            A_ = "".join(esc(o[1]) if o[0] == "e" else _chg(o[1], o[2], "anim") for o in ops)
            S_ = "".join(esc(o[1]) if o[0] == "e" else _chg(o[1], o[2], "src") for o in ops)
            D_ = "".join(esc(o[2]) if o[0] == "e" else _chg(o[1], o[2], "dst") for o in ops)
            anim.append('<span class="s%s">%s%s</span> ' % (" ai" if isai else "", A_.rstrip(), tag))
            src.append('<span class="s%s">%s%s</span> ' % (" ai" if isai else "", S_.rstrip(), tag.replace("demo-tag", "demo-tag st")))
            dst.append('<span class="s%s">%s</span> ' % (" hu" if n else "", D_.rstrip()))
        out.append({"k": S["k"], "label": S["label"], "file": S["file"], "before": S["before"], "after": S["after"], "changes": nch,
                    "doc": '<p class="ai-blk">' + "".join(anim).strip() + "</p>",
                    "src": '<p class="ai-blk">' + "".join(src).strip() + "</p>", "dst": '<p class="hu-blk">' + "".join(dst).strip() + "</p>"})
    return out


DS = demo_samples()
for _d in DS:   # 바꾼 곳 수는 예시 화면 · 결과 표와 같은 값(문장 비교로 센 곳)으로
    _key = {"thesis": "T", "report": "R", "resume": "S", "blog": "G"}.get(_d["k"])
    if _key:
        EX["EX_%s_CH" % _key] = str(_d["changes"])


def demo_json():
    return '<script type="application/json" id="hzDemoData">%s</script>' % json.dumps({"samples": DS, "measured": DEMO["measured"]}, ensure_ascii=False).replace("</", "<\\/")


def demo_card():
    tabs = "".join('<button type="button" role="tab" aria-selected="%s">%s</button>' % ("true" if i == 0 else "false", s["label"]) for i, s in enumerate(DS))
    first = DS[0]
    return ('<div class="demo" id="demo" aria-label="AI 작성률 검사와 휴머나이징 예시(실제 엔진 값)">'
            '<div class="demo-bar"><i></i><i></i><i></i><span class="fn">%s<span>%s</span></span><div class="demo-tabs" role="tablist" aria-label="예시 글 종류">%s</div></div>'
            '<div class="demo-scan" aria-hidden="true"></div>'
            '<div class="demo-meter"><div class="dm from bad"><small>휴머나이징 전 · AI 작성률</small><b>%s<small style="font-size:18px">%%</small> <em>%s</em></b><div class="dm-bar"><i style="width:%s%%"></i></div></div>'
            '<span class="dm-arr" aria-hidden="true">%s</span>'
            '<div class="dm to good wait"><small>휴머나이징 후 · AI 작성률</small><b>– <em>대기</em></b><div class="dm-bar"><i style="width:0"></i></div></div></div>'
            '<div class="demo-legend"><span class="a"><i></i>AI 작성률 검출 문장</span><span class="h"><i></i>사람 문장으로 바꾼 곳</span><span class="demo-state" aria-live="polite"></span></div>'
            '<div class="demo-doc">%s</div>'
            '<div class="demo-ft"><button class="btn btn-p btn-s" type="button" data-demo-run data-run="%s휴머나이징 보기" data-again="%s처음부터 다시">%s휴머나이징 보기</button>'
            '<a class="btn btn-g btn-s" href="#tool" data-tool>내 글로 해 보기</a><span class="note">%s</span></div></div>') % (
        ico("file"), esc(first["file"]), tabs, first["before"]["rate"], first["before"]["band"], first["before"]["rate"], ico("arrow"),
        first["doc"], esc(ico("sparkle")), esc(ico("refresh")), ico("sparkle"), esc(DEMO["measured"]))


def compare_block():
    """변환 전후 나란히(첫 예시는 미리 그려 둠: 스크립트 없이도 · 검색 엔진에도 보이게). 탭을 누르면 site.js 가 바꿔 넣음"""
    tabs = "".join('<button type="button" role="tab" aria-selected="%s">%s</button>' % ("true" if i == 0 else "false", s["label"]) for i, s in enumerate(DS))
    S = DS[0]
    bc = "good" if "안전" in S["before"]["band"] else "bad"
    ac = "good" if "안전" in S["after"]["band"] else "bad"
    foot = '<span>AI로 검출된 문장 <b>%s개 → %s개</b></span><span>바꾼 곳 <b>%s곳</b></span><span>숫자 · 이름 · 인용 <b>그대로</b></span>' % (S["before"].get("n", "-"), S["after"].get("n", "-"), S["changes"])
    return ('<div class="cmp-tabs" role="tablist" aria-label="예시 글 종류">%s</div><div class="cmp" id="cmp">'
            '<div class="cmp-col"><div class="cmp-h"><span>변환 전</span><span class="pill l %s">AI 작성률 %s%% · %s</span></div><div class="cmp-t l">%s</div></div>'
            '<div class="cmp-col"><div class="cmp-h"><span>변환 후</span><span class="pill r %s">AI 작성률 %s%% · %s</span></div><div class="cmp-t r">%s</div></div></div>'
            '<div class="cmp-foot">%s</div><p class="center mnote">%s</p>') % (
        tabs, bc, S["before"]["rate"], esc(S["before"]["band"]), S["src"], ac, S["after"]["rate"], esc(S["after"]["band"]), S["dst"], foot, esc(DEMO["measured"]))


# ---------------- 페이지 틀 ----------------
PAGES = []   # (path, title, desc, lastmod, priority)
# 2026.12.01 대표 'aimarker · 카피휴먼에 방해되지 않도록, 겹치지 않고 색인 통과되게': AIMarker · 카피휴먼(또는 다른 형제)이 맡은 검색어 쪽은
# 검색에서만 뺌(noindex,follow · 사이트맵 · llms.txt 에서 빠짐). 쪽은 그대로 열리고 링크도 그대로. 되돌리려면 이 묶음에서 주소를 지우면 됨
# Humani 가 맡는 주제: AI 말투 · AI 문체(ai-tone/ · ai-style/ · ai-converter/), 모든 AI 모델별 쪽(gpt · claude · gemini · wrtn · all-ai-plagiarism)
NOINDEX_1201 = {"ai-bypass/", "ai-check/", "ai-detector/", "ai-humanizer/", "ai-plagiarism/", "copykiller/", "gptkiller/", "free/", "best-ai-humanizer/",
                "humanizing/", "humanize/", "lower-ai-rate/", "natural/", "report/", "thesis/", "resume/", "turnitin-plagiarism/",
                "guide/gptkiller-tips/", "guide/copykiller-under-20/", "guide/chatgpt-tone/", "guide/thesis-checklist/", "guide/resume-ai/",
                "guide/copykiller-ai-rate-0/", "guide/how-ai-detectors-work/", "guide/ai-patterns/",
                "results/", "ai-converter/", "all-ai-plagiarism/"}   # 12.14 제목이 메인(한국휴머나이저 · 카피휴먼 · AIMarker) 검색어와 겹치는 쪽


def page(path, title, desc, body, *, ld=None, tool=False, og=None, ptype="website", noindex=False, priority="0.7", lastmod=TODAY, extra_head="", tail=""):
    if path in NOINDEX_1201:
        noindex = True
    url = SITE + "/" + path
    ogimg = og or (SITE + "/assets/img/og.jpg")
    title, desc = fill(title), fill(desc)
    graph = [ORG, WEBSITE] + (ld or [])
    head = ['<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
            '<title>%s</title><meta name="description" content="%s">' % (esc(title), esc(desc)),
            '<link rel="canonical" href="%s">' % url,
            '<meta name="robots" content="%s">' % ("noindex,follow" if noindex else "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"),
            '<meta name="author" content="%s"><meta name="application-name" content="%s">' % (BRAND_FULL, BRAND),
            '<meta property="og:type" content="%s"><meta property="og:site_name" content="%s"><meta property="og:locale" content="ko_KR">' % (ptype, BRAND_FULL),
            '<meta property="og:title" content="%s"><meta property="og:description" content="%s"><meta property="og:url" content="%s">' % (esc(title), esc(desc), url),
            '<meta property="og:image" content="%s"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="%s">' % (ogimg, esc(BRAND_FULL + " · AI 작성률 검사와 휴머나이징")),
            '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="%s"><meta name="twitter:description" content="%s"><meta name="twitter:image" content="%s">' % (esc(title), esc(desc), ogimg),
            '<meta name="theme-color" content="#ffffff"><meta name="format-detection" content="telephone=no">',
            '<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/assets/img/favicon-96.png" sizes="96x96" type="image/png"><link rel="icon" href="/assets/img/favicon-192.png" sizes="192x192" type="image/png"><link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest">',
            '<link rel="alternate" type="application/rss+xml" title="%s 가이드" href="/rss.xml">' % BRAND]
    if NAVER_VERIFY:
        head.append('<meta name="naver-site-verification" content="%s">' % NAVER_VERIFY)
    if NAVER_VERIFY2:
        head.append('<meta name="naver-site-verification" content="%s">' % NAVER_VERIFY2)
    if GOOGLE_VERIFY:
        head.append('<meta name="google-site-verification" content="%s">' % GOOGLE_VERIFY)
    if BING_VERIFY:
        head.append('<meta name="msvalidate.01" content="%s">' % BING_VERIFY)
    head.append('<script>document.documentElement.className+=" js";setTimeout(function(){if(!window.HZ_SITE){var a=document.querySelectorAll(".rv");for(var i=0;i<a.length;i++)a[i].className+=" in"}},3000)</script>')
    head.append('<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin><link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">')
    if tool:
        head.append('<link rel="stylesheet" href="/assets/tool.css?v=%s">' % VER)
    head.append('<link rel="stylesheet" href="/assets/hm.css?v=%s">' % VER)
    if path == "":
        head.append('<link rel="preload" as="image" type="image/webp" href="/assets/img/humani-robot-300.webp" imagesrcset="/assets/img/humani-robot-300.webp 1x, /assets/img/humani-robot-600.webp 2x">')
    head.append(extra_head)
    head.append('<script type="application/ld+json">%s</script>' % json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, separators=(",", ":")))
    head.append("</head>")
    scripts = ['<script src="/assets/site.js?v=%s" defer></script>' % VER]
    if tool:
        scripts = (['<script>window.HZ_API=%s;</script>' % json.dumps(API)] if API else []) + [
            '<script src="/assets/products.js?v=%s" defer></script>' % VER,
            '<script src="/assets/am.js?v=%s" defer></script>' % VER,
            '<script src="/assets/textin.js?v=%s" defer></script>' % VER,
            '<script src="/assets/humanize.js?v=%s" defer></script>' % VER] + scripts
    tm = bool(re.search(r"카피킬러|GPT킬러", title + desc + body)) or path != ""   # 검사기 이름이 나오는 페이지(첫 화면 밖 바닥글 포함)에 상표 안내
    doc = "".join(head) + '<body data-root="/">' + '<a class="sr" href="#main">본문 바로가기</a>' + header(path) + '<main id="main">' + body + "</main>" + footer(tm, path == "") + "".join(scripts) + tail + "</body></html>"
    doc = fill(doc)
    fp = os.path.join(OUT, path, "index.html") if path else os.path.join(OUT, "index.html")
    if path == "404.html":
        fp = os.path.join(OUT, "404.html")
    os.makedirs(os.path.dirname(fp), exist_ok=True)
    with open(fp, "w", encoding="utf-8") as f:
        f.write(doc)
    if not noindex:
        PAGES.append((path, title, desc, lastmod, priority))


# ---------------- 검사 도구(엔진 화면, humanize.js 가 움직임) ----------------
def tool_html():
    packs = []
    for p in PACKS:
        cls = ' class="best"' if p.get("best") else (' class="top"' if p.get("top") else "")
        tag = '<i class="tg">%s</i>' % p["best"] if p.get("best") else ('<i class="tg top">%s</i>' % p["top"] if p.get("top") else "")
        sv = '<i class="hz17-sv">%s</i>' % p["save"] if p.get("save") else ""
        packs.append('<label%s><input type="radio" name="product" value="%s"%s><span>%s<b class="nm">%s</b><b class="tk">%s<small>토큰</small></b><b class="pr">%s<small>토큰당 %s</small></b>%s<small class="ds">%s · 검사와 휴머나이징 %s</small></span></label>' % (
            cls, p["id"], " checked" if p.get("best") else "", tag, p["name"], "{:,}".format(p["tok"]), won(p["price"]), p["per"], sv, p["who"], p["chars"]))
    return P.TOOL_TPL.format(ico_upload=ico("upload"), ico_search=ico("search"), ico_pen=ico("pen"), ico_lock=ico("lock"), ico_x=ico("x"), ico_spark=ico("sparkle"), ico_arrow=ico("arrow"),
                             packs="".join(packs), biz_no=BIZ["no"], mail=BIZ["mail"])


def faq_html(faq):
    return '<div class="faq">' + "".join('<details><summary>%s</summary><div class="a"><p>%s</p></div></details>' % (esc(q), a) for q, a in faq) + "</div>"


REP_LINE = "반복 변환할수록 AI 작성률은 계속 낮아집니다. 여러 번 변환하여 AI 작성 흔적을 극한까지 줄여보세요."   # 2026.11.22 대표: 요금 칸 아래 반복 변환 안내


PLUS_UNIT = 19900 / 350   # 2026.11.22 대표: 카피휴먼처럼 프로 · 맥스는 '플러스 단가로 샀을 때 금액'을 줄 그어 보여 줌
LIST_PRICE = {"pr": 60000, "mx": 120000}   # 2026.11.23 22:23 대표: 프로 · 맥스 정가 60,000원 · 120,000원(아임웹 정가와 같게, 줄 그어 보여 줌)
STRIKE = True   # 2026.11.24 23:09 대표 '취소선 가격 삭제'로 껐다가 23:38 대표 '프로랑 맥스는 취소선을 넣는게 좋을 것 같아 기존처럼 60,000 120,000'으로 다시 켬
PRICE_FN = "절감률은 플러스의 이용 단가(토큰당 약 57원)와 비교한 값이고, 줄 그은 금액은 정가입니다."   # 2026.11.24 23:09 대표(배지 · 혜택 문구, 취소선 가격 삭제). 예전: 절약률은 … 줄 그은 금액은 정가입니다.


def plus_strike(p):
    if not p.get("save") or not STRIKE:   # 2026.11.24 23:09 대표 '취소선 가격 삭제'
        return ""
    return '<s title="정가"><span class="sr">정가 </span>%s</s>' % won(LIST_PRICE.get(p["id"]) or int(round(p["tok"] * PLUS_UNIT)))


def save_badge(p, tag="span", cls="sv"):
    if not p.get("save"):
        return ""
    m = re.search(r"(?:약 )?\d+%", p["save"])
    return '<%s class="%s">플러스 대비 이용 단가 <b>%s 절감</b></%s>' % (tag, cls, m.group(0) if m else p["save"], tag)   # 2026.11.24 23:09 대표 문구(예전 '플러스 대비 토큰당 약 N% 절약')


def pricing_cards(cta_text="구매하기"):
    out = []
    for p in PACKS:
        cls = "pk best" if p.get("best") else ("pk top" if p.get("top") else "pk")
        tag = '<span class="tg">%s</span>' % p["best"] if p.get("best") else ('<span class="tg top">%s</span>' % p["top"] if p.get("top") else "")
        link = shop(p["id"])
        # 2026.11.25 18:21 대표 'AIMarker · 카피휴먼처럼 누르면 다시 고르는 충전 창(성균관컨설팅 운영 · 안전결제 안내)을 먼저': 충전 창으로.
        # 도구가 있는 쪽은 humanize.js [data-buy] 가 그 자리에서 창, 요금 쪽 등은 첫 화면 #buy-칸 으로 가서 창. 예전(바로 결제 페이지 새 창) 줄은 아래 주석
        # btn = ('<a class="btn %s" href="%s" target="_blank" rel="noopener" data-pack="%s">%s %s</a>' % ("btn-p" if p.get("best") else "btn-d", esc(link), p["id"], cta_text, ico("arrow"))) if link else \
        # ('<a class="btn %s" href="/humanize/#buy-%s">%s %s</a>' % ("btn-p" if p.get("best") else "btn-d", p["id"], cta_text, ico("arrow")))
        btn = '<a class="btn %s" href="/#buy-%s" data-buy="%s" data-pack="%s">%s %s</a>' % ("btn-p" if p.get("best") else "btn-d", p["id"], p["id"], p["id"], cta_text, ico("arrow"))
        feats = ["AI 작성률 검사와 휴머나이징 " + p["chars"] + "(" + p["pg"] + ")", "모든 문장 AI 표시 · 판정 근거", "결과상세내역서 PDF · 파일 그대로 받기", "내 문서 AI 작성률 낮추기"]
        lp = ""   # 2026.11.22: 정가 · 50% 줄은 뺌(카피휴먼처럼 프로 · 맥스만 줄 그은 금액)
        out.append('<div class="%s rv">%s<h3>%s</h3><p class="who">%s</p><p class="tk">%s토큰</p>%s<p class="pr">%s%s</p><p class="per">토큰당 %s · 부가세 포함</p>%s<ul>%s</ul>%s</div>' % (
            cls, tag, p["name"], p["who"], "{:,}".format(p["tok"]), lp, won(p["price"]), plus_strike(p), p["per"], save_badge(p) or '<span class="sv sv-ph" aria-hidden="true">&nbsp;</span>',   # 2026.11.25: 절감 배지가 없는 칸도 같은 높이를 비워 네 칸의 구분선 · 목록을 맞춤
            "".join("<li>%s%s</li>" % (ico("check"), f) for f in feats), btn))
    return '<div class="price">' + "".join(out) + "</div>" + '<p class="price-rep">%s</p>' % REP_LINE + '<p class="price-fn">%s</p>' % PRICE_FN + P.pay_section(ico)   # 2026.11.22 대표(AIMarker 13.31 과 같게)


def cta_band(h="제출하기 전, 30초면 확인합니다", p="지금 쓴 글의 AI 작성률부터 무료로 확인하세요. 가입도, 카드 등록도 필요 없습니다."):
    return ('<section class="sec-s cta-s"><div class="wrap"><div class="cta"><div class="cta-c"><h2>%s</h2><p>%s</p><div class="btns"><a class="btn btn-p btn-l" href="/#tool" data-tool>%s무료로 검사하기</a>'
            '<a class="btn btn-w btn-l" href="/pricing/">요금 보기</a></div></div>%s</div></div></section>') % (h, p, ico("search"), robot_img(260, "cta-bot", ""))


def crumbs_html(trail):
    return '<nav class="crumb" aria-label="현재 위치"><a href="/">홈</a>' + "".join('<span>›</span>' + ('<a href="/%s">%s</a>' % (u, esc(n)) if i < len(trail) - 1 else '<span aria-current="page">%s</span>' % esc(n)) for i, (n, u) in enumerate(trail)) + "</nav>"


def visor():
    """AI 작성률 계기판(로봇 얼굴 화면처럼 짙은 남색 유리 + 빛나는 숫자). 실제 측정값(학위논문 결론)"""
    S = SAMPLES.get("thesis") or DEMO["samples"][0]
    b, a = S["before"]["rate"], S["after"]["rate"]
    ch = next((d["changes"] for d in DS if d["k"] == S["k"]), 0)
    return ('<div class="visor" data-visor data-from="%d" data-to="%d"><p class="v-h"><span>AI 작성률</span><em>실측</em></p>'
            '<div class="v-n"><div class="v-b"><small>변환 전</small><b>%d<i>%%</i></b></div><span class="v-ar" aria-hidden="true"></span><div class="v-a"><small>변환 후</small><b><span data-visor-n>%d</span><i>%%</i></b></div></div>'
            '<div class="v-bar" aria-hidden="true"><i class="v-was" style="width:%d%%"></i><i class="v-now" style="width:%d%%"></i></div>'
            '<p class="v-c">%s · 한 번 휴머나이징<br>%s → %s · 바꾼 곳 %d곳</p></div>') % (
        b, a, b, a, b, max(3, a), esc(S["label"]), esc(S["before"]["band"]), esc(S["after"]["band"]), ch)


def hero_with_tool(eyebrow, h1, lead, pts=None, cls="hero", ex="#example"):
    pts = pts or ["회원가입 없이 바로", "한글 · 워드 · PDF 그대로", "넣은 글은 저장하지 않음"]
    # 2026.11.25 18:32 대표 '메인화면이 밋밋 · 흰 바탕에 어울리는 고급스럽고 비싸 보이는 배경': 첫 화면(홈)만 정밀 다이얼(시계 베젤 같은 눈금 · 점 고리)이
    # 제목 뒤에서 아주 천천히 돌고, 빛 한 줄기가 테를 따라 돎. 뒤로 파랑 · 보라 · 하늘색 빛 번짐이 천천히 움직임(hm.css .hm-lux). 움직임 줄이기 설정이면 멈춤
    lux = ('<div class="hm-lux" aria-hidden="true"><i class="hm-glow g1"></i><i class="hm-glow g2"></i><i class="hm-glow g3"></i><svg class="hm-dial" viewBox="0 0 1000 1000" focusable="false"><defs><linearGradient id="hmArc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d63ed" stop-opacity="0"/><stop offset=".55" stop-color="#1d63ed" stop-opacity=".95"/><stop offset="1" stop-color="#7c3aed" stop-opacity="0"/></linearGradient><radialGradient id="hmDot"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#8fb4ff"/><stop offset="1" stop-color="#1d63ed" stop-opacity="0"/></radialGradient></defs><g class="d1" fill="none"><circle cx="500" cy="500" r="492" stroke="#1d4ed8" stroke-opacity=".18"/><circle cx="500" cy="500" r="474" stroke="#1d4ed8" stroke-opacity=".26" stroke-width="14" stroke-dasharray="1.00 15.55"/><circle cx="500" cy="500" r="468" stroke="#1d4ed8" stroke-opacity=".34" stroke-width="26" stroke-dasharray="1.60 80.08"/><circle cx="500" cy="500" r="452" stroke="#1d4ed8" stroke-opacity=".16"/></g><g class="d2" fill="none"><circle cx="500" cy="500" r="404" stroke="#7c3aed" stroke-opacity=".3" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="0.01 35.25"/><circle cx="500" cy="500" r="386" stroke="#0ea5e9" stroke-opacity=".14"/><circle cx="500" cy="500" r="300" stroke="#1d4ed8" stroke-opacity=".08"/></g><g class="d3" fill="none"><circle cx="500" cy="500" r="492" stroke="url(#hmArc)" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="432.8 2658.5"/><circle cx="992" cy="500" r="11" fill="url(#hmDot)" stroke="none"/></g><g class="d4" fill="none"><circle cx="500" cy="500" r="404" stroke="url(#hmArc)" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="228.5 2310.0"/></g></svg></div>') if "home-hero" in cls else ""
    return ('<section class="%s" id="top">' + lux + '<div class="wrap"><div class="hero-copy">'
            '<p class="hero-pill">%s</p><h1 class="h1">%s</h1><p class="lead">%s</p>'
            '<div class="hero-cta"><a class="btn btn-p btn-l" href="#tool" data-tool>무료로 검사하기</a><a class="btn btn-g btn-l" href="%s">변환 전후 예시 보기</a></div>'
            '<ul class="hero-pts">%s</ul></div>'
            '<div id="tool" class="tool-w">%s</div></div></section>') % (
        cls, eyebrow, h1, lead, ex, "".join("<li>%s%s</li>" % (ico("check"), t) for t in pts), tool_html())


def example_section(h="변환 전후 AI 작성률을<br>직접 비교해 보세요", sub="네 편 모두 Humani 엔진에 그대로 넣어 잰 실제 값입니다. 보라색은 AI 작성 흔적이 발견된 문장, 초록색은 사람 문장으로 바꾼 곳입니다.", cls="sec"):
    return ('<section class="%s" id="example"><div class="wrap">%s<div class="hx">%s</div>'
            '<p class="ex-more"><a class="txt-link" href="/results/">실제 측정 결과 전체 보기 %s</a></p></div></section>') % (
        cls, P.sh(h, sub), compare_block(), ico("arrow"))


def price_section(h="월 구독 없이, 쓴 만큼만", sub="많이 충전할수록 토큰당 가격이 낮아집니다. 한 번 충전하면 글자 수만큼만 빠지고, 남은 토큰은 기한 없이 쓸 수 있습니다."):
    return ('<section class="sec alt" id="price"><div class="wrap">%s%s'
            '<p class="price-note">AI 작성률 검사 무료 · AI 휴머나이징 1,000자 6토큰 · 무료 검사(요약)는 0토큰</p></div></section>') % (P.sh(h, sub), pricing_cards())


# ---------------- 홈 ----------------

def faq_block(faq, h="궁금한 점, 먼저 답해 드립니다", more=True):
    return ('<section class="sec" id="faq"><div class="wrap faq-g">%s<div>%s%s</div></div></section>') % (
        P.sh(h, "검사, 휴머나이징, 결제와 토큰에 대해 가장 많이 받는 질문입니다."), faq_html(faq),
        ('<p class="faq-more"><a class="txt-link" href="/faq/">질문 더 보기 %s</a></p>' % ico("arrow")) if more else "")


def build_home():
    """2026.12.01 첫 화면을 'AI 작성률 자동 개선'(19,900원, 정가 39,000원) 판매 화면으로: 무료 검사 → 블라인드 결과 → 결제 → 자동 개선 → 같은 형식 파일.
    검사 칸 · 결과 · 결제 뒤 흐름은 assets/auto.js(카피클린과 같은 스크립트). 토큰 도구는 /humanize/(메일 버튼 · ?pass= · #buy 는 그리로 넘김).
    예전 첫 화면 구성(토큰 도구 · 기능 · 비교 표 · 쓰임 · 토큰 요금)은 git 기록과 P.HOME 에 그대로"""
    k = "hm"
    C = AH.COPY[k]
    ex = demo_json() + example_section()
    body = AH.hero(k) + AH.how(k) + P.alarm_section(ico) + AH.price(k) + ex + AH.niche(k) + AH.faq(k) + AH.final(k) + AH.cfg_div(k) + P.search_chips(ico)
    page("", C["title"], C["desc"], body, ld=[APP] + AH.ld(k), tool=False, priority="1.0", extra_head=AH.head_extra(k), tail=AH.tail_scripts(VER))


def build_humanize():
    trail = [("휴머나이징 도구", "humanize/")]
    body = hero_with_tool('<b>도구</b> AI 작성률 검사 · 휴머나이징', '<span class="u">AI 휴머나이징</span> 프로그램', '글을 붙여 넣거나 파일을 올리면 AI 작성률부터 무료로 보여 드립니다. 걸리는 문장은 휴머나이징으로 사람 문장으로 바꾸고, 같은 기준으로 다시 잽니다. 메일로 받은 토큰 코드 버튼을 누르면 이 화면으로 와서 하던 글을 이어서 합니다.', cls="hero lp-hero")
    body += demo_json() + example_section(cls="sec alt") + P.how_section(ico)
    body += '<section class="sec-s"><div class="wrap-n prose">%s</div></section>' % MK.HUMANIZE_BODY   # 11.23 3차: 도구 쪽만의 쓰는 법 · 질문
    body += '<section class="sec alt"><div class="wrap-n"><h2 class="h2 center">휴머나이징 도구 자주 묻는 질문</h2>%s</div></section>' % faq_html(MK.HUMANIZE_FAQ)
    body += price_section() + cta_band()
    page("humanize/", "AI 휴머나이징 프로그램 · AI 작성률 검사 도구 | Humani", "Humani(휴머나이) AI 휴머나이징 프로그램. 글이나 한글 · 워드 · PDF 파일을 넣으면 AI 작성률과 AI로 검출된 문장을 보여 주고, 사람 문장으로 바꿔 드립니다. 가입 없이 무료 검사부터.",
         body, ld=[APP, ld_crumbs(trail), ld_howto("AI 휴머나이징 프로그램 쓰는 법", P.HOW_STEPS), ld_faq(MK.HUMANIZE_FAQ)], tool=True, priority="0.9")


def build_pricing():
    trail = [("요금", "pricing/")]
    # 2026.12.14 대표 '카피체크 자동 개선인데 왜 토큰이고 상품도 그렇지 … 형제들도 언매칭 아니야?': 요금 쪽은 AI 말투 다듬기(문서 1건 19,900원) 하나만.
    #   예전 아래 칸 '여러 문서를 직접 다듬는다면, 토큰 충전'(pricing_cards) · P.pricing_detail · MK.PRICING_MORE · P.PRICE_FAQ 는 이 쪽에서 뺌(함수는 남김). 제목 · 설명은 메인 검색어 없이
    body = ('<section class="ph ph-price"><div class="wrap">%s<h1 class="h1">Humani 요금</h1><p class="lead">검사는 언제나 무료이고, AI 말투 다듬기는 문서 1건 39,000원이에요(20만 자까지). 결제하면 바로 시작해 보통 5분 이내에 올린 것과 같은 형식의 파일로 드려요.</p></div></section>' % crumbs_html(trail)
            + AH.price("hm") + AH.how("hm"))
    body += '<section class="sec alt"><div class="wrap-n"><h2 class="h2 center">결제 · 이용 자주 묻는 질문</h2>%s</div></section>' % faq_html(AH.faq_items("hm"))
    body += cta_band("먼저 무료로 검사해 보세요", "AI 작성률이 높게 나왔을 때만 결제하면 됩니다. 문서 1건, 20만 자까지 같은 값입니다.")
    page("pricing/", "요금 · 문서 1건 39,000원, 검사는 무료 | Humani", "Humani 요금. 검사는 무료이고, AI 말투 다듬기는 문서 1건 39,000원(정가 300,000원, 20만 자까지)입니다. 결제하면 바로 시작해 같은 형식의 파일과 결과확인서(PDF)를 드립니다.",
         body, ld=AH.ld("hm")[:1] + [ld_faq(AH.faq_items("hm")), ld_crumbs(trail)], priority="0.9", extra_head=AH.css_link("hm"))


# 2026.12.14 자주 묻는 질문 쪽: 토큰 · 코드 이야기를 뺀 질문만(토큰 코드가 있는 손님 질문은 AH.faq_items 에 하나 남음). 제목 · 큰 제목에서 메인 검색어(AI 휴머나이저) 뺌
FAQ_SKIP_W = ("토큰", "16자리", "코드는 언제", "충전")


def faq_ok(q, a):
    return not any(w in q + a for w in FAQ_SKIP_W)


def build_faq():
    trail = [("자주 묻는 질문", "faq/")]
    allq = AH.faq_items("hm") + [x for x in P.HOME["faq"] + P.MORE_FAQ + P.PRICE_FAQ if faq_ok(*x)]
    body = '<section class="ph"><div class="wrap">%s<h1 class="h1">Humani 자주 묻는 질문</h1><p class="lead">AI 말투 다듬기와 AI 작성률, 문서 1건 결제, 글 보관에 대해 자주 받는 질문을 모았습니다.</p></div></section>' % crumbs_html(trail)
    body += '<section class="sec-s"><div class="wrap-n">%s</div></section>' % faq_html(allq)
    body += cta_band()
    page("faq/", "자주 묻는 질문 · AI 말투 다듬기 FAQ | Humani", "Humani 자주 묻는 질문. 어디까지 무료인지, AI 말투 다듬기는 어떻게 진행되는지, 글이 저장되는지, 결제는 어떻게 하는지 답해 드립니다.",
         body, ld=[ld_faq(allq), ld_crumbs(trail)], priority="0.8")


# 12.14 '함께 보면 좋은 페이지' 링크 글(메인 검색어 대신 Humani 주제 말, 주소는 그대로)
REL_1214 = {"ai-bypass/": "AI 판정 대처법", "ai-check/": "무료 검사 하는 법", "ai-converter/": "문체 변환기 쓰기 전에", "ai-detector/": "AI 판정 도구 고르기",
            "ai-humanizer/": "말투 다듬기 원리", "ai-plagiarism/": "AI 글 표절 대비", "all-ai-plagiarism/": "AI 모델별 표절 대비", "best-ai-humanizer/": "말투 다듬기 서비스 고르기",
            "copykiller/": "표절 검사 결과 대비", "free/": "무료로 쓰는 법", "gptkiller/": "AI 판정 결과 읽기", "guide/ai-patterns/": "AI 말투 버릇",
            "guide/chatgpt-tone/": "챗GPT 말투 고르기", "guide/gptkiller-tips/": "AI 판정 줄이는 습관", "guide/how-ai-detectors-work/": "검사기가 보는 신호",
            "guide/thesis-checklist/": "학위논문 제출 전 점검", "guide/copykiller-ai-rate-0/": "표절 검사 0% 이야기", "guide/copykiller-under-20/": "검사 결과 20% 미만 만들기",
            "guide/resume-ai/": "자소서 말투 다듬기", "humanizing/": "문체 다듬기 과정", "lower-ai-rate/": "AI 판정 문장 줄이기", "natural/": "자연스러운 문장 쓰기",
            "pricing/": "이용 요금", "report/": "레포트 말투 다듬기", "resume/": "자기소개서 말투 다듬기", "thesis/": "논문 말투 다듬기"}


def build_landings():
    for L in LP.LANDINGS:
        trail = [(L["crumb"], L["path"])]
        body = AH.land_hero("hm", L["eyebrow"], L["h1"], L["lead"])   # 2026.12.01: 토큰 도구(hero_with_tool) 대신 자동 개선 검사 칸
        body += demo_json()
        body += '<section class="sec-s"><div class="wrap-n">%s<div class="answer">%s</div><div class="prose">%s</div></div></section>' % (crumbs_html(trail), L["answer"], L["body"])
        body += ('<section class="sec alt" id="example"><div class="wrap"><div class="center"><p class="kick">%s실제 엔진으로 잰 결과</p><h2 class="h2">%s</h2><p class="sub">보라색은 AI로 검출된 문장, 초록색은 사람 문장으로 바꾼 곳입니다.</p></div>%s</div></section>') % (ico("eye"), L.get("cmp_h") or "휴머나이징 전과 후, 직접 비교해 보세요", compare_block())
        body += AH.how("hm")   # 12.14 토큰 결제 흐름(P.how_section) 대신 문서 개선 흐름
        body += '<section class="sec"><div class="wrap-n"><h2 class="h2 center">%s 자주 묻는 질문</h2>%s<div class="rel"><h3>함께 보면 좋은 페이지</h3><div class="links">%s</div></div></div></section>' % (
            esc(L["crumb"]), faq_html(L["faq"]), "".join('<a href="/%s">%s</a>' % (u, REL_1214.get(u, t)) for u, t in L["related"]))
        body += AH.price("hm")   # 2026.12.01(예전: 토큰 요금 price_section)
        body += cta_band() + AH.cfg_div("hm")
        page(L["path"], L["title"], L["desc"], body, ld=[APP, ld_faq(L["faq"]), ld_crumbs(trail), ld_howto(L["h1t"], P.HOW_STEPS)], tool=False, priority=L.get("prio", "0.9"),
             extra_head=AH.css_link("hm"), tail=AH.tail_scripts(VER))


def build_niche():
    """2026.12.01 Humani 만 맡는 검색어 쪽(AI 말투 · AI 문체). 글은 auto_pages.py"""
    for S in AP.PAGES["hm"]:
        trail = [(S["crumb"], S["path"])]
        secs = [(h, AP.fill("hm", "Humani", x)) for h, x in S["sections"]]
        body = AH.art("hm", crumbs_html(trail), S["h1"], S["lead"], secs, S["faq"])
        page(S["path"], S["title"], S["desc"], body, ld=[ld_crumbs(trail)] + AH.ld_article("hm", S["path"], S["h1"], S["desc"], S["faq"], TODAY),
             priority="0.8", extra_head=AH.css_link("hm"))


def results_table():
    rows = []
    for S in DS:
        R = SAMPLES[S["k"]]
        rows.append('<tr><td><b>%s</b><small>%s</small></td><td><span class="pill bad">%s%% · %s</span></td><td><span class="pill good">%s%% · %s</span></td><td>%s개 → %s개</td><td>%s곳</td></tr>' % (
            S["label"], esc(S["file"]), S["before"]["rate"], S["before"]["band"], S["after"]["rate"], S["after"]["band"], S["before"].get("n", "-"), S["after"].get("n", "-"), S["changes"]))
    return ('<div class="tbl-w"><table class="tbl res-t"><thead><tr><th>글</th><th>휴머나이징 전</th><th>한 번 휴머나이징 뒤</th><th>AI 검출 문장</th><th>바꾼 곳</th></tr></thead><tbody>%s</tbody></table></div>'
            '<p class="mnote">%s</p>') % ("".join(rows), esc(DEMO["measured"]))


def build_results():
    R = LP.RESULTS
    trail = [(R["crumb"], R["path"])]
    body = AH.land_hero("hm", R["eyebrow"], R["h1"], R["lead"])   # 12.14 토큰 도구(hero_with_tool) 대신 문서 개선 검사 칸
    body += demo_json()
    body += '<section class="sec-s"><div class="wrap">%s<div class="answer">%s</div><h2 class="h2">휴머나이징 전후 AI 작성률(실제 엔진 측정값)</h2>%s</div></section>' % (crumbs_html(trail), R["answer"], results_table())
    body += ('<section class="sec alt" id="example"><div class="wrap"><div class="center"><p class="kick">%s원문과 다듬은 글</p><h2 class="h2">어디가 어떻게 바뀌었는지 직접 보세요</h2><p class="sub">보라색은 AI로 검출된 문장, 초록색은 사람 문장으로 바꾼 곳입니다. 숫자와 이름, 인용은 그대로입니다.</p></div>%s</div></section>') % (ico("eye"), compare_block())
    body += ('<section class="sec-s"><div class="wrap-n prose"><h2>어떻게 쟀나요</h2><ul><li>원문을 Humani 도구에 그대로 넣어 AI 작성률을 검사했습니다(Humani 판정 기준).</li><li>같은 원문을 한 번 휴머나이징하고, 다듬은 글을 같은 기준으로 다시 검사했습니다.</li><li>사람이 손으로 고치지 않았고, 다시 시도해 좋은 값만 고르지 않았습니다. 같은 글은 다시 검사해도 같은 값이 나옵니다.</li></ul>'
             '<h2>AI 작성률 0%%에 얼마나 가까워질까</h2><p>한 번의 휴머나이징으로 대부분 안전 구간(20%% 미만)까지 내려갑니다. 보라색 문장이 남아 있으면 그 글로 한 번 더 다듬으면 0%%에 가까워집니다. 다만 0%%라는 숫자보다 중요한 것은 표시될 문장이 남지 않게 하는 것입니다. 방법은 <a href="/guide/copykiller-ai-rate-0/">카피킬러 AI 작성률 0%% 가이드</a>에 정리했습니다.</p>'
             '<h2>왜 후기 대신 측정값인가</h2><p>후기와 별점은 꾸며낼 수 있지만 측정값은 누구나 다시 재 볼 수 있습니다. 휴머나이는 지어낸 후기 · 별점 · 이용자 수를 싣지 않습니다.</p></div></section>')
    body += '<section class="sec"><div class="wrap-n"><h2 class="h2 center">실제 측정 결과 자주 묻는 질문</h2>%s<div class="rel"><h3>함께 보면 좋은 페이지</h3><div class="links">%s</div></div></div></section>' % (
        faq_html(R["faq"]), "".join('<a href="/%s">%s</a>' % (u, REL_1214.get(u, t)) for u, t in R["related"]))
    body += AH.price("hm")   # 12.14 토큰 요금(price_section) 대신
    body += cta_band("내 글도 직접 재 보세요", "가입 없이 무료로 AI 작성률을 검사하고, 결과를 본 뒤 필요할 때만 결제하세요.") + AH.cfg_div("hm")
    ds = {"@type": "Dataset", "name": "Humani AI 휴머나이징 전후 AI 작성률 실측", "description": fill(R["answer"]).replace("<b>", "").replace("</b>", ""), "inLanguage": "ko-KR",
          "creator": {"@id": SITE + "/#org"}, "license": SITE + "/terms/", "dateModified": DEMO.get("date", TODAY), "url": SITE + "/results/",
          "variableMeasured": ["AI 작성률(휴머나이징 전)", "AI 작성률(휴머나이징 뒤)", "AI 검출 문장 수", "바꾼 곳 수"]}
    page(R["path"], R["title"], R["desc"], body, ld=[APP, ds, ld_faq(R["faq"]), ld_crumbs(trail)], tool=False, priority="0.8", extra_head=AH.css_link("hm"), tail=AH.tail_scripts(VER))


HUB_1214 = [("copykiller-ai-plagiarism/", "카피킬러", "카피킬러 AI 표절률 낮추는 법", "카피킬러 AI 표절률이 높게 나왔을 때 AI 안 걸리게 하는 여섯 단계와 고친 예."),   # 2026.12.14 17:40 대표
            ("ai-tone/", "말투", "AI 말투 특징과 다듬는 순서", "문장 끝 반복 · 접속사 · 상투어처럼 AI 말투가 티 나는 곳 여섯 가지와 직접 다듬는 순서."),
            ("ai-style/", "문체", "AI 문체 특징과 다듬는 순서", "공식 같은 짜임 · 고른 문단 길이 · 개조식 남용 같은 AI 문체와 글 종류별로 다듬는 순서."),
            ("tone-check/", "도구", "레포트 · 자소서 말투 점검기", "구어체 · 문체 섞임 · 맞춤법을 이 브라우저 안에서 바로 찾아 줍니다."),
            ("gpt-plagiarism/", "모델별", "GPT로 쓴 글 다듬는 순서", "챗GPT로 쓴 글이 표절 검사에 걸리는 까닭과 걸린 문장만 다듬는 순서."),
            ("claude-plagiarism/", "모델별", "클로드로 쓴 글 다듬는 순서", "길고 조심스러운 클로드 문장을 짧게 나눠 다듬는 법."),
            ("gemini-plagiarism/", "모델별", "제미나이로 쓴 글 다듬는 순서", "정리된 제미나이 문장을 풀어 쓰는 법."),
            ("wrtn-plagiarism/", "모델별", "뤼튼으로 쓴 글 다듬는 순서", "뤼튼 결과를 다시 재고 다듬는 순서.")]


def build_guides():
    trail0 = [("가이드", "guide/")]
    # 12.14 모음 카드: 검색에 나가는 Humani 쪽만(예전: G.GUIDES 전체, 제목이 메인 검색어라 검색에서 뺀 글들). 가이드 글 쪽은 그대로
    cards = "".join('<a class="gcard rv" href="/%s"><small>%s</small><h2>%s</h2><p>%s</p></a>' % (u, c, esc(h), esc(d)) for u, c, h, d in HUB_1214)
    body = ('<section class="ph"><div class="wrap">%s<h1 class="h1">AI 말투 다듬는 법 · 말투 가이드</h1><p class="lead">검사기가 무엇을 보고 AI 작성률을 매기는지, 어떻게 하면 AI 말투가 남지 않는 글이 되는지 정리했습니다.</p></div></section>'
            '<section class="sec-s"><div class="wrap"><div class="gcards">%s</div></div></section>') % (crumbs_html(trail0), cards)
    body += MK.GUIDE_HUB   # 11.23: 가이드 모음 쪽만의 읽는 순서 · 쓰는 방식
    body += cta_band()
    page("guide/", "AI 말투 다듬는 법 · 말투 가이드 | Humani", "AI 말투를 다듬는 법을 정리한 Humani 가이드. 검사 결과 20% 미만 만들기, 판정 결과 읽는 법, 검사기가 보는 신호, 말투 버릇 고치기까지.",   # 12.14 메인 검색어 뺌
         body, ld=[ld_crumbs(trail0), {"@type": "CollectionPage", "name": BRAND + " 말투 가이드", "url": SITE + "/guide/", "inLanguage": "ko-KR"}], priority="0.8")
    for g in G.GUIDES:
        trail = [("가이드", "guide/"), (g["h1"], "guide/%s/" % g["slug"])]
        toc = re.findall(r'<h2 id="([^"]+)">([^<]+)</h2>', g["body"])
        toc_html = ('<nav class="toc" aria-label="목차"><b>목차</b><ol>%s</ol></nav>' % "".join('<li><a href="#%s">%s</a></li>' % (i, t) for i, t in toc)) if toc else ""
        others = [o for o in G.GUIDES if o["slug"] != g["slug"]][:3]
        rel = "".join('<a class="gcard" href="/guide/%s/"><small>%s</small><h3>%s</h3><p>%s</p></a>' % (o["slug"], o["cat"], esc(o["h1"]), esc(o["desc"])) for o in others)
        faqh = ('<h2 id="faq">자주 묻는 질문</h2>' + faq_html(g["faq"])) if g.get("faq") else ""
        gmod = g.get("mod", g["date"])   # 11.23: 고친 날
        body = ('<article><section class="ph"><div class="wrap-n">%s<p class="kick">%s</p><h1 class="h1">%s</h1><p class="meta"><span>%s 편집팀</span><span>%s</span><span>읽는 데 %d분</span></p></div></section>'
                '<section class="sec-s"><div class="wrap-n"><div class="answer">%s</div>%s<div class="prose">%s%s</div>'
                '<div class="cta cta-in"><h2>내 글의 AI 작성률, 지금 바로 확인하세요</h2><p>가입 없이 무료 · 문장마다 AI 검출 여부를 보여 드립니다.</p><div class="btns"><a class="btn btn-p btn-l" href="/humanize/">%s무료로 검사하기</a></div></div>'
                '</div></section></article><section class="sec-s alt"><div class="wrap"><h2 class="h2">함께 읽으면 좋은 글</h2><div class="gcards">%s</div></div></section>') % (
            crumbs_html(trail), g["cat"], esc(g["h1"]), BRAND, gmod.replace("-", "."), max(2, len(re.sub(r"<[^>]+>", "", g["body"])) // 650), g["answer"], toc_html, g["body"], faqh, ico("search"), rel)
        art = {"@type": "Article", "headline": g["h1"], "description": g["desc"], "inLanguage": "ko-KR", "datePublished": g["date"], "dateModified": gmod,
               "author": {"@type": "Organization", "name": BRAND + " 편집팀", "url": SITE + "/about/"}, "publisher": {"@id": SITE + "/#org"},
               "mainEntityOfPage": SITE + "/guide/%s/" % g["slug"], "image": [SITE + "/assets/img/og.jpg"], "articleSection": g["cat"]}
        ld = [art, ld_crumbs(trail)] + ([ld_faq(g["faq"])] if g.get("faq") else [])
        page("guide/%s/" % g["slug"], g["title"], g["desc"], body, ld=ld, ptype="article", priority="0.7", lastmod=gmod,
             extra_head='<meta property="article:published_time" content="%sT09:00:00+09:00"><meta property="article:modified_time" content="%sT09:00:00+09:00"><meta property="article:section" content="%s">' % (g["date"], gmod, esc(g["cat"])))


def build_static():
    for S in LG.STATIC:
        trail = [(S["crumb"], S["path"])]
        body = '<section class="ph"><div class="wrap-n">%s<h1 class="h1">%s</h1>%s</div></section><section class="sec-s"><div class="wrap-n prose">%s</div></section>' % (
            crumbs_html(trail), S["h1"], ('<p class="lead">%s</p>' % S["lead"]) if S.get("lead") else "", S["body"])
        page(S["path"], S["title"], S["desc"], body, ld=[ld_crumbs(trail)], priority=S.get("prio", "0.4"))
    body = '<section class="ph"><div class="wrap-n"><h1 class="h1">페이지를 찾을 수 없습니다</h1><p class="lead">주소가 바뀌었거나 없는 페이지입니다.</p><p class="btns-l"><a class="btn btn-p" href="/">홈으로</a> <a class="btn btn-g" href="/humanize/">휴머나이징 도구</a> <a class="btn btn-g" href="/pricing/">요금 보기</a></p></div></section>'
    page("404.html", "페이지를 찾을 수 없습니다 | " + BRAND, "요청한 페이지를 찾을 수 없습니다. 홈이나 휴머나이징 도구, 요금 페이지로 이동하세요.", body, noindex=True)


# ---------------- 검색 · AI 검색용 파일 ----------------
def llms_txt(pages):
    L = ["# Humani (휴머나이) · Humani AI Humanizer", "",
         "> 한국어 AI 말투 다듬기 서비스. AI 작성률은 낮추고, 원문의 의미는 그대로. AI 말투가 남은 문장을 찾아 사람 문체로 다듬고, 같은 기준으로 다시 잽니다.", "",
         "- 사이트: %s/" % SITE, "- 이름: Humani(휴머나이), 영문 Humani AI Humanizer", "- 운영: 성균관컨설팅(사업자등록번호 272-32-01885, 통신판매업 제2026-경기송탄-0622) · 문의 token@humanai.io.kr",
         "- 엔진: 같은 운영사 AIMarker의 검사 · 휴머나이징 엔진과 같은 버전(출시 전 교차 검증). 인간화는 생성 AI 없이 한국어 규칙 엔진(용언 사전 15,659개, 사람 글 약 10억 자)",
         "- 판정 기준(Humani 판정 기준): AI 작성률 20% 미만 안전 · 20~40% 고위험 · 40% 이상 부적합. 같은 글은 다시 검사해도 같은 값",
         "- 요금: 검사 무료 · AI 말투 다듬기 문서 1건 39,000원(정가 300,000원, 20만 자까지, 부가세 포함, 월 구독 없음)",   # 12.14 토큰 대신
         "- 받는 것: 올린 것과 같은 형식의 파일 · 결과확인서(PDF), 결제하면 바로 시작해 보통 5분 이내",
         "- 결제: 운영사 성균관컨설팅 결제 페이지(skkc.co.kr)에서 회원가입 없이 이메일만 적고 결제, 결과 파일은 화면과 주문 이메일로",
         "- 실측 예시(%s, Humani 판정 기준, 한 번의 개선): %s" % (EX["EX_DATE"], EX["EX_LIST"]),
         "- 상표: 카피킬러, GPT킬러 등은 각 권리자의 상표이며 Humani는 해당 서비스와 제휴 관계가 없습니다", "", "## 페이지", ""]
    for path, title, desc, lm, pr in pages:
        L.append("- [%s](%s/%s): %s" % (title.split(" | ")[0], SITE, path, desc))
    return "\n".join(L) + "\n"


def llms_full():
    def strip(s):
        return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", fill(s))).strip()
    out = [llms_txt([]), "## 자주 묻는 질문", ""]
    for q, a in AH.faq_items("hm") + [x for x in P.HOME["faq"] + P.MORE_FAQ if faq_ok(*x)]:   # 12.14
        out.append("### " + q + "\n" + strip(a) + "\n")
    for L in LP.LANDINGS:
        out.append("## " + L["crumb"] + " (" + SITE + "/" + L["path"] + ")\n" + strip(L["answer"]) + "\n\n" + strip(L["body"]) + "\n")
        for q, a in L["faq"]:
            out.append("### " + q + "\n" + strip(a) + "\n")
    out.append("## 실제 측정 결과 (" + SITE + "/results/)\n" + strip(LP.RESULTS["answer"]) + "\n")
    for g in G.GUIDES:
        out.append("## " + g["h1"] + " (" + SITE + "/guide/" + g["slug"] + "/)\n" + strip(g["answer"]) + "\n" + strip(g["body"]) + "\n")
    return "\n".join(out)


def build_seo():
    urls = []
    for path, title, desc, lastmod, pr in PAGES:
        img = '<image:image><image:loc>%s/assets/img/og.jpg</image:loc></image:image>' % SITE if path in ("", "pricing/") else ""
        urls.append("<url><loc>%s/%s</loc><lastmod>%s</lastmod><changefreq>%s</changefreq><priority>%s</priority>%s</url>" % (SITE, path, lastmod, "weekly" if pr >= "0.8" else "monthly", pr, img))
    open(os.path.join(OUT, "sitemap.xml"), "w", encoding="utf-8").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + "\n".join(urls) + "\n</urlset>\n")
    bots = ["Googlebot", "Googlebot-Image", "Yeti", "Daum", "Bingbot", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User",
            "Google-Extended", "Applebot", "Applebot-Extended", "CCBot", "Meta-ExternalAgent", "cohere-ai", "DuckAssistBot", "MistralAI-User", "Amazonbot", "YandexBot"]
    rob = "# Humani(휴머나이) · 검색 엔진과 AI 검색이 모두 읽을 수 있게 엽니다\n" + "".join("User-agent: %s\nAllow: /\n\n" % b for b in bots) + "User-agent: *\nAllow: /\nDisallow: /assets/vendor/\n\nSitemap: %s/sitemap.xml\n" % SITE
    open(os.path.join(OUT, "robots.txt"), "w", encoding="utf-8").write(rob)
    open(os.path.join(OUT, "llms.txt"), "w", encoding="utf-8").write(llms_txt(PAGES))
    open(os.path.join(OUT, "llms-full.txt"), "w", encoding="utf-8").write(llms_full())
    items = "".join("<item><title>%s</title><link>%s/guide/%s/</link><guid>%s/guide/%s/</guid><pubDate>%s</pubDate><description>%s</description></item>" % (
        esc(g["h1"]), SITE, g["slug"], SITE, g["slug"], datetime.datetime.strptime(g["date"], "%Y-%m-%d").strftime("%a, %d %b %Y 09:00:00 +0900"), esc(g["desc"])) for g in G.GUIDES)
    open(os.path.join(OUT, "rss.xml"), "w", encoding="utf-8").write('<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>%s 가이드</title><link>%s/guide/</link><description>AI 작성률 낮추기와 AI 휴머나이징 가이드</description><language>ko</language>%s</channel></rss>' % (BRAND_FULL, SITE, items))
    open(os.path.join(OUT, "site.webmanifest"), "w", encoding="utf-8").write(json.dumps({"name": BRAND + " AI 말투 다듬기", "short_name": BRAND, "description": TAGLINE, "start_url": "/", "display": "standalone", "background_color": "#ffffff", "theme_color": "#ffffff", "lang": "ko",
                                                                                         "icons": [{"src": "/assets/img/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any maskable"}, {"src": "/assets/img/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable"}]}, ensure_ascii=False))
    open(os.path.join(OUT, INDEXNOW_KEY + ".txt"), "w").write(INDEXNOW_KEY)
    for gf in GOOGLE_FILES:   # 구글 서치 콘솔 소유 확인 파일(지우지 말 것)
        open(os.path.join(OUT, gf), "w").write("google-site-verification: " + gf)
    open(os.path.join(OUT, "CNAME"), "w").write(HOST + "\n")
    open(os.path.join(OUT, ".nojekyll"), "w").write("\n")
    prods = {"shop": SHOP, "idx": {k: v for k, v in SHOP_IDX.items() if v}, "items": {p["id"]: {"name": p["name"], "tok": p["tok"], "price": p["price"], "list": p.get("list", 0)} for p in PACKS}}
    open(os.path.join(OUT, "assets", "products.js"), "w", encoding="utf-8").write("/* %s 상품(빌드가 만듦: _src/build.py SHOP_IDX · PACKS) */\nwindow.AMP = %s;\n" % (BRAND, json.dumps(prods, ensure_ascii=False)))


def verify():
    bad, titles = [], {}
    for dp, dn, fn in os.walk(OUT):
        if "/assets" in dp:
            continue
        for f in fn:
            if not f.endswith((".html", ".txt", ".xml")):
                continue
            fp = os.path.join(dp, f)
            s = open(fp, encoding="utf-8").read()
            rel = os.path.relpath(fp, OUT)
            if "—" in s:
                bad.append("줄표(—) " + rel)
            if re.search(r"\{EX_[A-Z_]+\}", s):
                bad.append("측정값 자리 남음 " + rel)
            if re.search(r"한국휴머나이저|humanizer\.co\.kr", s):
                bad.append("다른 브랜드 이름 " + rel)
            if not f.endswith(".html") or f in GOOGLE_FILES:
                continue
            for m in re.finditer(r'href="(/[^"#?]*)', s):
                u = m.group(1)
                if u.startswith("/assets/") or u.endswith((".png", ".svg", ".ico", ".xml", ".webmanifest", ".txt")):
                    continue
                t = os.path.join(OUT, u.lstrip("/"), "index.html") if u.endswith("/") else os.path.join(OUT, u.lstrip("/"))
                if not os.path.exists(t):
                    bad.append("링크 " + u + " in " + rel)
            for m in re.finditer(r'<script type="application/ld\+json">(.*?)</script>', s, re.S):
                try:
                    json.loads(m.group(1))
                except Exception as e:
                    bad.append("JSON-LD " + rel + " " + str(e))
            h1 = len(re.findall(r"<h1[ >]", s))
            if h1 != 1:
                bad.append("H1 %d개 %s" % (h1, rel))
            t = re.search(r"<title>(.*?)</title>", s).group(1)
            d = re.search(r'<meta name="description" content="([^"]*)"', s).group(1)
            if f != "404.html":
                titles.setdefault(t, []).append(rel)
                if not (60 <= len(html.unescape(d)) <= 160):
                    bad.append("설명 길이 %d %s" % (len(html.unescape(d)), rel))
    for t, L in titles.items():
        if len(L) > 1:
            bad.append("같은 제목 " + t + " " + ",".join(L))
    return sorted(set(bad))


if __name__ == "__main__":
    build_home()
    build_humanize()
    build_pricing()
    build_faq()
    build_landings()
    build_niche()
    build_results()
    build_guides()
    build_static()
    TK.build(globals())   # 2026.12.12 대학 과제 · 자소서 무료 도구 쪽(tool1212.py)
    build_seo()
    problems = verify()
    print("pages", len(PAGES), "problems", len(problems))
    for p in problems[:60]:
        print(" -", p)
