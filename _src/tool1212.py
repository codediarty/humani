# -*- coding: utf-8 -*-
"""대학 과제 · 자소서 무료 도구 쪽(2026.12.12 대표 11:28 '사이트마다 거기에만 있는 기능이나 자료를 하나씩 … 형제들과 겹치지도 않게 대학과제, 자소서 쪽으로').
이 사이트만 맡는 도구: 레포트 · 자소서 말투 점검기(/tone-check/).
- 형제 4곳이 서로 겹치지 않게 나눔: 한국휴머나이징 자소서 글자수 세기 · AIHuman 참고문헌 만들기 · Humani 레포트 · 자소서 말투 점검 · 카피체크 레포트 표지 만들기
- 주력 4곳(카피클린 · AIMarker · 카피휴먼 · 한국휴머나이저)의 검색어(AI 작성률 검사 · 낮추기, 휴머나이저, 카피킬러, AI 활용 증빙서)는 제목 · 설명에 쓰지 않음
- 도구는 브라우저 안에서만 동작(글 · 개인 정보를 서버로 보내지 않음). 모양 assets/tools.css, 동작 assets/tone.js(원본 저장소 밖 _tools1212 와 같음)
- 손님 글에 '자동' · 긴 줄표를 쓰지 않음. 쓰는 곳: build.py __main__ 의 TK.build(globals())
"""
import json
import re

TKV = "20261212a"
K = 'hm'
PATH = 'tone-check/'

S = {
 "title": "레포트 · 자소서 말투 점검 · 구어체 · 문체 섞임 · 맞춤법 찾기 | Humani",
 "desc": "레포트 · 자소서 말투 점검: 글을 붙여 넣으면 '~다'와 '~습니다'가 섞인 문장, 구어체 표현, 자주 틀리는 맞춤법을 찾아 고칠 말을 알려 드립니다. 가입 없이 무료, 넣은 글은 서버로 보내지 않아요.",
 "eyebrow": "무료 도구 · 가입 없이 바로",
 "h1": "레포트 · 자소서 말투 점검기",
 "lead": "레포트는 '~다', 자소서는 '~습니다'로 맞추는 것이 기본이에요. 글을 넣으면 말투가 섞인 문장과 구어체 표현, 자주 틀리는 맞춤법을 찾아 고칠 말을 알려 드립니다.",
 "tool": "<div class=\"tk tk-tone\" id=\"tkTone\"><div class=\"tk-card\"><div class=\"tk-bar\"><div class=\"tk-seg\" role=\"radiogroup\" aria-label=\"맞출 말투\"><label><input type=\"radio\" name=\"tkmode\" value=\"da\" checked><span>레포트 · '~다'로 맞추기</span></label><label><input type=\"radio\" name=\"tkmode\" value=\"hap\"><span>자소서 · '~습니다'로 맞추기</span></label></div><button type=\"button\" class=\"tk-btn tk-btn--g\" data-sample>예시 글 넣기</button></div><textarea class=\"tk-ta\" rows=\"10\" placeholder=\"레포트나 자소서 글을 붙여 넣으세요.\" aria-label=\"점검할 글\" data-text></textarea><div class=\"tk-acts\"><button type=\"button\" class=\"tk-btn tk-btn--p\" data-run>말투 점검하기</button><button type=\"button\" class=\"tk-btn tk-btn--g\" data-copy>글 복사</button></div><p class=\"tk-msg\" data-msg aria-live=\"polite\"></p><div data-res hidden><div class=\"tk-sum\" data-sum></div><div class=\"tk-view\" data-view></div><ul class=\"tk-finds\" data-finds></ul></div><p class=\"tk-note\" style=\"margin-top:12px\">자주 나오는 표현을 찾는 도구예요. 넣은 글은 이 브라우저 안에서만 점검하고 서버로 보내지 않습니다.</p></div></div>",
 "faq": [
  [
   "레포트는 꼭 '~다'로 써야 하나요?",
   "정해진 규칙은 없지만 대학 레포트는 보통 '~다'로 씁니다. 감상문이나 성찰 일지처럼 교수님이 다른 문체를 허용한 과제라면 그 안내를 따르세요."
  ],
  [
   "자소서는 '~습니다'와 '~다' 가운데 무엇이 좋나요?",
   "대부분 '~습니다'로 씁니다. '~다'로 써도 틀린 것은 아니지만, 한 문항 안에서 두 문체를 섞으면 읽는 사람이 어색하게 느낍니다."
  ],
  [
   "맞춤법 검사기와 무엇이 다른가요?",
   "이 점검기는 말투가 섞인 문장, 구어체 표현, 자주 틀리는 맞춤법처럼 레포트 · 자소서에서 흔히 나오는 것만 찾아 줍니다. 띄어쓰기를 포함한 전체 맞춤법은 맞춤법 검사기로 확인하세요."
  ],
  [
   "표시된 것은 모두 고쳐야 하나요?",
   "아니요. 인용한 말이나 대화를 옮긴 문장처럼 일부러 쓴 표현이라면 그대로 두세요. 표시는 한 번 더 살펴볼 곳이라는 뜻이에요."
  ],
  [
   "넣은 글이 저장되나요?",
   "아니요. 이 브라우저 안에서만 점검하며 서버로 보내지 않고 저장하지도 않습니다."
  ]
 ],
 "related": [
  [
   "ai-style/",
   "AI 문체 특징과 다듬는 순서"
  ],
  [
   "ai-tone/",
   "AI 말투 특징과 다듬는 순서"
  ],
  [
   "guide/",
   "가이드 전체"
  ]
 ],
 "cta": [
  "말투까지 다듬었다면, AI 작성률도 확인해 보세요",
  "글이나 파일을 넣으면 AI 작성률과 AI 패턴이 남은 문장을 무료로 보여 드려요.",
  "무료로 AI 작성률 검사"
 ],
 "js": "tone.js",
 "crumb": "레포트 · 자소서 말투 점검",
 "app": "레포트 · 자소서 말투 점검기",
 "sections": [
  [
   "레포트는 '~다', 자소서는 '~습니다'",
   "<p>대학 레포트는 보통 '~이다 · ~한다'로 끝내는 문체로 씁니다. 자기소개서는 읽는 사람에게 말하듯 '~습니다 · ~입니다'로 쓰는 경우가 대부분이에요. 어느 쪽을 고르든 <strong>한 글 안에서는 한 가지로 맞추는 것</strong>이 가장 중요합니다. 교수님이나 회사가 따로 정한 안내가 있다면 그 안내를 따르세요.</p><table class=\"au-tbl\"><thead><tr><th>문체</th><th>문장 끝</th><th>주로 쓰는 곳</th></tr></thead><tbody><tr><td>한다체</td><td>~다, ~한다, ~이다</td><td>레포트, 논문, 보고서</td></tr><tr><td>합쇼체</td><td>~습니다, ~입니다</td><td>자기소개서, 발표문, 안내문</td></tr><tr><td>해요체</td><td>~요, ~해요</td><td>블로그, 편지, 대화(레포트 · 자소서에는 잘 쓰지 않음)</td></tr><tr><td>명사형</td><td>~함, ~음</td><td>개조식 요약, 표(본문 문장에는 쓰지 않음)</td></tr></tbody></table>"
  ],
  [
   "구어체 표현은 이렇게 바꿔요",
   "<p>말할 때는 자연스러운 표현도 글에서는 가볍게 읽힙니다. 레포트 · 자소서에서 자주 보이는 구어체와 바꿔 쓸 말을 모았어요.</p><table class=\"au-tbl\"><thead><tr><th>구어체</th><th>글에 맞는 말</th></tr></thead><tbody><tr><td>근데</td><td>그런데 · 그러나</td></tr><tr><td>되게 · 엄청</td><td>매우(또는 빼기)</td></tr><tr><td>좀</td><td>조금 · 다소</td></tr><tr><td>뭐 · 뭔가</td><td>무엇 · 무언가</td></tr><tr><td>이거 · 그게</td><td>이것 · 그것이</td></tr><tr><td>하는 거</td><td>하는 것</td></tr><tr><td>친구한테</td><td>친구에게</td></tr><tr><td>친구랑</td><td>친구와</td></tr><tr><td>얘기</td><td>이야기</td></tr><tr><td>해 가지고</td><td>해서 · 하여</td></tr></tbody></table><p>'~인 것 같다'처럼 흐리는 말은 레포트에서 주장을 약하게 만들어요. 근거가 있다면 '~이다'로 단정하고, 추정이라면 '~로 보인다'처럼 근거와 함께 씁니다.</p>"
  ],
  [
   "자주 틀리는 맞춤법",
   "<p>레포트와 자소서에서 특히 자주 보이는 것들이에요. 점검기는 아래와 같은 표현을 찾아 맞는 말을 알려 드립니다.</p><table class=\"au-tbl\"><thead><tr><th>틀린 말</th><th>맞는 말</th><th>까닭</th></tr></thead><tbody><tr><td>됬다</td><td>됐다</td><td>'되었다'를 줄인 말</td></tr><tr><td>되요</td><td>돼요</td><td>'되어요'를 줄인 말</td></tr><tr><td>몇일</td><td>며칠</td><td>'며칠'이 표준어</td></tr><tr><td>역활</td><td>역할</td><td>한자어 役割</td></tr><tr><td>금새</td><td>금세</td><td>'금시에'를 줄인 말</td></tr><tr><td>오랫만</td><td>오랜만</td><td>'오래간만'을 줄인 말</td></tr><tr><td>할께요</td><td>할게요</td><td>'-ㄹ게'는 예사소리</td></tr><tr><td>성공율</td><td>성공률</td><td>모음 · ㄴ 받침 뒤에만 '율'</td></tr><tr><td>저희 나라</td><td>우리나라</td><td>나라는 낮추지 않음</td></tr><tr><td>그리고 나서</td><td>그러고 나서</td><td>'그러다'에 '-고 나서'</td></tr></tbody></table>"
  ],
  [
   "점검기 쓰는 순서",
   "<ol><li>맞출 말투를 고릅니다. 레포트는 '~다', 자소서는 '~습니다'.</li><li>글을 붙여 넣고 '말투 점검하기'를 누릅니다.</li><li>색으로 표시된 곳을 확인합니다. 빨강은 말투 섞임, 노랑은 구어체, 파랑은 맞춤법, 보라는 기호, 회색은 한 번 더 볼 곳이에요.</li><li>'바꾸기'로 고친 뒤 '글 복사'로 가져갑니다.</li></ol><p>이 점검기는 자주 나오는 표현만 찾아 주는 도구예요. 띄어쓰기를 포함한 모든 맞춤법을 보는 맞춤법 검사기를 대신하지 않으니, 마지막에는 맞춤법 검사기로 한 번 더 확인하세요.</p>"
  ]
 ]
}


def _tbl(head, rows):
    return '<table class="au-tbl"><thead><tr>%s</tr></thead><tbody>%s</tbody></table>' % (
        "".join("<th>%s</th>" % h for h in head), "".join("<tr>%s</tr>" % "".join("<td>%s</td>" % c for c in r) for r in rows))


def _strip(s):
    return re.sub(r"<[^>]+>", "", s).replace("&middot;", "·").replace("&amp;", "&")


def body(ns):
    esc, AH = ns["esc"], ns["AH"]
    crumbs = ns["crumbs_html"]([(S["crumb"], PATH)])
    head = ('<section class="au-ph"><div class="au-wrap au-wrap--n">%s<p class="au-kick tk-kick">%s</p><h1 class="au-h1 au-h1--s">%s</h1><p class="au-lead">%s</p></div></section>'
            % (crumbs, esc(S["eyebrow"]), esc(S["h1"]), S["lead"]))
    tool = '<section class="tk-sec" aria-label="%s"><div class="au-wrap">%s</div></section>' % (esc(S["h1"]), S["tool"])
    toc = "".join('<li><a href="#s%d">%s</a></li>' % (i + 1, esc(h)) for i, (h, _) in enumerate(S["sections"]))
    secs = "".join('<section id="s%d"><h2>%s</h2>%s</section>' % (i + 1, esc(h), x) for i, (h, x) in enumerate(S["sections"]))
    qa = "".join('<details class="au-qa"><summary>%s<span>%s</span><i aria-hidden="true"></i></summary><p>%s</p></details>' % (AH.ic("q"), esc(q), a) for q, a in S["faq"])
    rel = "".join('<a class="au-chip" href="/%s">%s%s</a>' % (u, esc(t), AH.ic("arrow")) for u, t in S["related"])
    cta = ('<div class="au-artcta"><b>%s</b><p>%s</p><a class="au-btn au-btn--p" href="/#tool" data-tool>%s%s</a></div>'
           % (esc(S["cta"][0]), S["cta"][1], AH.ic("scan"), esc(S["cta"][2])))
    art = ('<div class="au-wrap au-wrap--n au-art"><nav class="au-toc" aria-label="이 글의 차례"><b>이 글의 차례</b><ol>%s</ol></nav>%s'
           '<section class="au-art__faq"><h2>자주 묻는 질문</h2><div class="au-faq">%s</div></section>'
           '<section class="au-art__rel"><h2>함께 보면 좋은 글</h2><div class="au-chips">%s</div></section>%s</div>') % (toc, secs, qa, rel, cta)
    return head + tool + art


def build(ns):
    SITE, BRAND = ns["SITE"], ns["BRAND"]
    url = SITE + "/" + PATH
    app = {"@type": "WebApplication", "@id": url + "#app", "name": S["app"], "url": url, "description": S["desc"],
           "applicationCategory": "UtilitiesApplication", "operatingSystem": "Web", "inLanguage": "ko-KR", "isAccessibleForFree": True,
           "offers": {"@type": "Offer", "price": "0", "priceCurrency": "KRW"}, "publisher": {"@type": "Organization", "name": BRAND}}
    faq = {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": _strip(a)}} for q, a in S["faq"]]}
    ns["page"](PATH, S["title"], S["desc"], body(ns), ld=[ns["ld_crumbs"]([(S["crumb"], PATH)]), app, faq], priority="0.8", lastmod="2026-12-12",
               extra_head=ns["AH"].css_link(K) + '<link rel="stylesheet" href="/assets/tools.css?v=%s">' % TKV,
               tail='<script src="/assets/%s?v=%s" defer></script>' % (S["js"], TKV))


def llms_lines(site):
    return ["- [%s](%s/%s): %s" % (S["title"].split(" | ")[0], site, PATH, S["desc"])]
