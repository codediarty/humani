from common import *
from home import deck0, zoo, JS, say
# 케미 테스트와 캐릭터 열여섯 쪽(친구에게 보낸 주소로 들어오는 곳)
def animal(a, b):
    x, y = CH[a]["x"], CH[b]["x"]; e = 1 - abs(abs(x[0] - y[0]) - 22) / 60; w = (x[1] + y[1]) / 200; p = 1 - abs(x[2] - y[2]) / 60; s = max(x[3], y[3]) / 95
    return max(0, min(1, .3 * e + .3 * w + .22 * p + .18 * s))
def top(k): return sorted([q for q in CH if q != k], key=lambda q: -animal(k, q))[:3]
def jo(s, a, b): return s + (a if (ord(s[-1]) - 0xAC00) % 28 else b)
WT = [x[0] for _, L in K["wt"] for x in L]
def tile(k, sub, a=True): t = ("a", ' href="/match/%s/"' % k) if a else ("div", ""); return '<%s%s style="--c:%s"><b>%s</b><small>%s</small>%s</%s>' % (t[0], t[1], CH[k]["c"], CH[k]["ti"], sub, ch(k, 400), t[0])
def hub():
    qa = [("케미 테스트는 어떻게 계산하나요?", "카드 열 장의 답에서 활발함, 다정함, 엉뚱함, 든든함 네 가지 성향을 읽어 내 캐릭터를 고르고, 성향이 잘 어울리고 좋아한다고 답한 모습에 가까운 캐릭터를 찾아요."), ("결과가 저장되나요?", "답은 지금 쓰는 기기에만 남아요. 틴디를 시작할 때만 취향으로 함께 쓰고, 테스트만 하면 어디에도 보내지 않아요."), ("성격 검사인가요?", "아니요. 재미로 보는 테스트예요. 심리 검사나 진단이 아니니 가볍게 즐겨 주세요."), ("친구와 비교할 수 있나요?", "네. 결과 화면에서 자랑하기를 누르면 캐릭터 그림과 함께 주소를 보낼 수 있어요. 친구도 바로 해 볼 수 있어요.")]
    b = ('<div class="wrap mh"><div><p class="where">카드 열 장, 20초</p><h1>케미 테스트,<br>나와 잘 맞는<br>캐릭터는?</h1><p class="lead" style="margin-top:20px">좋아요, 별로예요만 눌러 보세요.<br>내 캐릭터와 나와 가장 잘 맞는 캐릭터가 나와요.</p></div><div><div id="deck">%s</div></div></div>'
         '<section class="sec t"><div class="wrap"><div class="sec-h"><h2 class="h2">열여섯 캐릭터</h2><p class="sub">눌러 보면 성향과 잘 맞는 캐릭터를 볼 수 있어요.</p></div>%s</div></section>'
         '<section class="sec"><div class="wrap fq"><div><h2 class="h2">자주 묻는 질문</h2></div>%s</div></section>') % (deck0(), zoo(), faq_html(qa))
    return page("/match/", "케미 테스트: 나와 잘 맞는 캐릭터 찾기 | 틴디", "카드 열 장을 넘기면 내 연애 캐릭터와 나와 잘 맞는 캐릭터가 나오는 20초 케미 테스트. 다정한 강아지부터 센스쟁이 여우까지 열여섯 캐릭터 가운데 나는 누구인지 무료로 확인해 보세요.", b,
        [crumbs([("/match/", "케미 테스트")]), faq_ld(qa)], js=JS, css=("how.css",), og="/assets/og/match.jpg", dock=False)
def one(k):
    v = CH[k]; T = top(k); n = v["n"]
    b = ('<div class="wrap mh"><div class="big1" style="--c:%s">%s</div><div><p class="where">나와 잘 맞는 캐릭터</p><h1>%s</h1><p class="lead" style="margin-top:18px">%s. %s.</p><div class="acts" style="justify-content:flex-start"><a class="btn" href="/match/">나도 해 보기</a><a class="lnk" href="/">틴디 둘러보기</a></div></div></div>'
         '<section class="sec t"><div class="wrap"><div class="sec-h" style="margin-bottom:30px"><h2 class="h2" style="font-size:clamp(27px,3.2vw,38px)">%s 잘 맞는 캐릭터</h2></div><div class="gd">%s</div><h2 class="h2" style="font-size:clamp(24px,2.8vw,32px);margin:52px 0 16px">이런 모습이 매력이에요</h2><div class="rgn">%s</div></div></section>') % (
        v["c"], ch(k, 400, True, lazy=False, alt=v["ti"]), v["ti"], v["s"], v["t"], jo(n, "과", "와"), "".join(tile(q, "어울림 %d%%" % round(60 + 38 * animal(k, q))) for q in T), "".join('<a href="/apply/">%s</a>' % say(WT[i]) for i in v["g"]))
    return page("/match/%s/" % k, "%s: 나와 잘 맞는 캐릭터 | 틴디 케미 테스트" % v["ti"], "나와 잘 맞는 캐릭터는 %s. %s. 카드 열 장이면 나와 잘 맞는 캐릭터를 알 수 있어요. 너는 누구랑 잘 맞는지 확인해 봐." % (v["ti"], v["s"]), b, noindex=True, css=("how.css",), og="/assets/og/m-%s.jpg" % k, dock=False)
def build(): return [("/match/", hub(), True)] + [("/match/%s/" % k, one(k), False) for k in CH]
