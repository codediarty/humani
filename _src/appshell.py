from common import *
from home import deck0, JS
# 시작하기 · 회원 화면 · 운영 화면
def apply():
    b = '<div class="apw"><div class="wrap"><h1 class="vh">무료로 시작하기: 나와 잘 맞는 캐릭터부터 찾아보세요</h1><div id="ap"><div class="ap-d">%s</div></div></div></div>' % deck0()
    return page("/apply/", "무료로 시작하기: 나와 잘 맞는 인연 찾기 | 틴디", "카드 열 장을 넘기면 나와 잘 맞는 캐릭터가 나와요. 성별, 나이대, 원하는 지역과 이메일만 고르면 틴디 소개팅을 바로 시작할 수 있어요. 이름, 전화번호, 사진은 받지 않아요.", b, [crumbs([("/apply/", "무료로 시작하기")])], js=JS[:-1] + ("apply.js",), css=("form.css",), dock=False)
def app():
    b = '<div class="appw"><div id="app" class="app"><div class="sk"><i></i><i></i></div></div></div><nav class="tabs" id="tabs" hidden aria-label="회원 메뉴"></nav><noscript><p style="padding:40px;text-align:center">이 화면을 쓰려면 브라우저의 자바스크립트를 켜 주세요.</p></noscript>'
    return page("/app/", "내 매칭 | 틴디", "틴디 소개와 관심, 대화를 보는 회원 화면입니다. 이메일로 받은 코드나 메일의 버튼으로 들어올 수 있습니다.", b, noindex=True, js=JS[:-1] + ("app.js",), css=("form.css", "app.css"), app=True, head='<meta name="referrer" content="no-referrer">')
PG = {"/": "첫 화면", "/how-it-works/": "매칭 이용 방법", "/match/": "케미 테스트", "/local/": "지역별 소개팅", "/pricing/": "요금", "/safety/": "안전", "/faq/": "자주 묻는 질문", "/about/": "틴디 소개", "/jamsil/": "잠실 소개팅 장소", "/guide/": "가이드 목록", "/guide/jamsil-first-date/": "잠실 소개팅 코스", "/guide/romance-scam/": "로맨스 스캠 확인", "/guide/dating-app-cost/": "앱 가격 비교", "/guide/first-message/": "첫 카톡 예문", "/guide/after-first-date/": "애프터 문구", "/talk/": "대화 주제 카드", "/when/": "약속 시간 맞추기", "/terms/": "이용약관", "/privacy/": "개인정보처리방침", "/youth/": "청소년 보호", "/support/": "문의", "/apply/": "시작하기", "/app/": "내 매칭", "/humani/": "휴머나이 손님 안내"}
def admin():
    """운영 화면: 사이트 공통 디자인과 따로 서는 쪽. 검색에서 빠지고, 홈 화면에 추가하면 앱처럼 열린다"""
    css = "".join('<link rel="stylesheet" href="/assets/css/%s?v=%s">' % (c, VER) for c in ("font.css", "admin.css")); js = "".join('<script src="/assets/js/%s?v=%s" defer></script>' % (j, VER) for j in ("td.js", "kind.js", "mate.js", "ad-icons.js", "ad-core.js", "ad-home.js", "ad-people.js", "ad-match.js", "ad-more.js"))
    return ('<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>운영 화면 | 틴디</title><meta name="description" content="틴디 운영자가 회원, 사진, 매칭, 결제, 문의를 처리하는 화면입니다."><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#f5f4f8"><meta name="format-detection" content="telephone=no"><meta name="apple-mobile-web-app-title" content="틴디 운영"><meta name="apple-mobile-web-app-capable" content="yes">'
            '<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/admin/manifest.webmanifest">%s%s<script>window.TD_PG=%s</script></head><body><div id="ad"></div><noscript><p style="padding:40px;text-align:center">이 화면을 쓰려면 브라우저의 자바스크립트를 켜 주세요.</p></noscript>%s</body></html>') % (css, "", json.dumps(PG, ensure_ascii=False, separators=(",", ":")), js)
def build(): return [("/apply/", apply(), True), ("/app/", app(), False), ("/admin/", admin(), False)]
