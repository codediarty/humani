from common import *
from home import grid
# 신청 · 회원 화면 · 운영 화면
def area_opts(skip=()): return "".join('<optgroup label="%s">%s</optgroup>' % (g, "".join('<option value="%s">%s</option>' % x for x in L if x[0] not in skip)) for g, L in AREAS)
AJS = "<script>window.TD_AREA=%s</script>" % json.dumps({k: v for _, L in AREAS for k, v in L}, ensure_ascii=False, separators=(",", ":"))
def apply():
    y = 2026
    b = ('<div class="apw"><div class="wrap"><form class="ap" id="ap" novalidate><div class="bar" aria-hidden="true"><i class="on"></i><i></i><i></i></div><p class="vh" id="an" aria-live="polite">3단계 가운데 1단계</p>'
         '<div data-step="1"><h1 class="hh" tabindex="-1">언제, 어디가 편하세요?</h1><p class="ld">되는 칸을 모두 눌러 주세요. 많이 고를수록 겹치기 쉬워요.</p>'
         '<fieldset class="q"><legend class="vh">되는 요일과 시간</legend>%s<p class="fine" style="margin-top:12px" id="pn">점심은 12시쯤, 오후는 2시에서 5시, 저녁은 6시 이후예요.</p></fieldset>'
         '<fieldset class="q"><legend>만나기 편한 동네</legend><div class="pk"><label><input type="radio" name="ar" value="jamsil" checked><span>잠실역<small>1회차 모으는 중</small></span></label><label><input type="radio" name="ar" value=""><span>다른 동네<small>모이는 순서대로 열어요</small></span></label></div>'
         '<div id="ax" hidden style="margin-top:12px"><label class="fl"><span class="vh">동네 고르기</span><select id="as"><option value="">동네를 골라 주세요</option>%s<option value="etc">목록에 없어요</option></select></label><label class="fl" id="ae" hidden style="margin-top:12px">원하는 역이나 동네<input id="at" maxlength="20" placeholder="예: 의정부역" autocomplete="off"></label></div></fieldset></div>'
         '<div data-step="2" hidden><h2 class="hh" tabindex="-1">어떤 분을 만나고 싶으세요?</h2><p class="ld">서로 바라는 나이가 맞을 때만 소개해요.</p>'
         '<fieldset class="q"><legend>나는</legend><div class="pk"><label><input type="radio" name="ro" value="M"><span>남성<small>여성을 소개받아요</small></span></label><label><input type="radio" name="ro" value="F"><span>여성<small>남성을 소개받아요</small></span></label></div></fieldset>'
         '<div class="q"><h2>태어난 해</h2><select class="in" id="by" aria-label="태어난 해"><option value="">골라 주세요</option>%s</select><p class="fine" style="margin-top:9px">나중에 휴대폰 본인확인으로 다시 확인해요. 만 19세부터 신청할 수 있어요.</p></div>'
         '<div class="q"><h2>만나고 싶은 나이<small>만 나이</small></h2><div class="rg"><select class="in" id="a1" aria-label="가장 적은 나이">%s</select><b>부터</b><select class="in" id="a2" aria-label="가장 많은 나이">%s</select></div></div></div>'
         '<div data-step="3" hidden><h2 class="hh" tabindex="-1">어디로 알려 드릴까요?</h2><p class="ld" id="sm"></p>'
         '<div class="q"><label class="fl">이메일<input type="email" id="em" inputmode="email" autocomplete="email" maxlength="100" placeholder="name@naver.com"></label><p class="fix" id="fx" hidden></p><p class="fine" style="margin-top:9px">비밀번호는 만들지 않아요. 이름과 전화번호도 받지 않아요.</p></div>'
         '<fieldset class="q"><legend class="vh">동의</legend><div class="ag"><label class="all"><input type="checkbox" id="c0"><span>모두 동의해요</span></label><label><input type="checkbox" id="c1"><span><em>필수</em>만 19세 이상이고, 지금 교제하거나 결혼한 상대가 없어요</span></label><label><input type="checkbox" id="c2"><span><em>필수</em><a href="/terms/" target="_blank">이용약관</a>에 동의해요</span></label><label><input type="checkbox" id="c3"><span><em>필수</em>신청 접수와 회차 안내를 위해 이메일, 성별, 태어난 해, 만나고 싶은 나이, 동네, 되는 시간을 취소할 때까지 보관하는 데 동의해요. <a href="/privacy/" target="_blank">자세히</a></span></label><label><input type="checkbox" id="c4"><span><em class="o">선택</em>새 동네와 행사 소식도 이메일로 받을게요(광고 포함)</span></label></div></fieldset>'
         '<input type="text" name="company" id="hp" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true"></div>'
         '<p class="er" id="er" role="alert" hidden></p><div class="nav2" style="margin-top:22px"><button type="button" class="btn w" id="bk" hidden>이전</button><button type="submit" class="btn" id="nx" style="grid-column:1/-1">다음</button></div></form></div></div>') % (
        grid(), area_opts(("jamsil",)), "".join('<option value="%d">%d년</option>' % (n, n) for n in range(y - 19, 1955, -1)), "".join('<option value="%d"%s>%d세</option>' % (n, " selected" if n == 27 else "", n) for n in range(19, 61)), "".join('<option value="%d"%s>%d세</option>' % (n, " selected" if n == 34 else "", n) for n in range(19, 61)))
    return page("/apply/", "소개팅 신청하기: 되는 시간만 고르면 끝 | 틴디", "틴디 1회차 신청. 되는 요일과 시간, 만나기 편한 동네, 만나고 싶은 나이를 고르고 이메일만 남기면 돼요. 이름, 전화번호, 사진은 받지 않아요. 첫 두 회차는 남녀 모두 무료예요.", b, [crumbs([("/apply/", "신청하기")])], js=("apply.js",), css=("form.css",), dock=False, head=AJS, og="/og.png")
def app():
    b = '<div class="appw"><div id="app" class="app"><div class="sk"><i></i><i></i><i></i></div></div></div><nav class="tabs" id="tabs" hidden aria-label="회원 메뉴"></nav><noscript><p style="padding:40px;text-align:center">이 화면을 쓰려면 브라우저의 자바스크립트를 켜 주세요.</p></noscript>'
    return page("/app/", "내 신청 | 틴디", "틴디 신청 내역을 확인하고 되는 시간과 동네를 바꾸는 회원 화면입니다. 이메일로 받은 코드나 메일의 버튼으로 들어올 수 있습니다.", b, noindex=True, js=("app.js",), css=("rest.css", "form.css", "app.css"), app=True, head='<meta name="referrer" content="no-referrer">' + AJS)
def admin():
    b = '<div class="adw"><div id="ad"></div></div>'
    return page("/admin/", "운영 화면 | 틴디", "틴디 운영자가 신청, 프로필 심사, 회차, 신고, 문의를 처리하는 화면입니다. 정해진 운영자 이메일로만 들어올 수 있습니다.", b, noindex=True, js=("admin.js",), css=("rest.css", "form.css", "app.css"), app="bare", head='<meta name="referrer" content="no-referrer">' + AJS)
def build(): return [("/apply/", apply(), True), ("/app/", app(), False), ("/admin/", admin(), False)]
