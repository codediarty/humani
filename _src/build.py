# 틴디 사이트 만들기: python3 _src/build.py → docs/
import os, sys, re, shutil, json, subprocess, hashlib, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.environ.get("OUT") or os.path.join(HERE, "../docs")
import importlib
MODS = [m for m in ("home", "info", "match", "local", "guides", "tools", "legal", "appshell") if os.path.exists(os.path.join(HERE, m + ".py"))]
PAGES = {}   # 주소: (html, 사이트맵에 넣을지, 제목, 설명)
def add(path, h, index=True): PAGES[path] = (h, index)
for m in MODS:
    M = importlib.import_module(m)
    if m == "home": add("/", M.build())
    else: [add(p, h, ix) for p, h, ix in M.build()]
def w(p, s, mode="w"):
    f = os.path.join(OUT, p.lstrip("/")); os.makedirs(os.path.dirname(f), exist_ok=True)
    with open(f, mode, **({} if "b" in mode else {"encoding": "utf8"})) as o: o.write(s)
for d in ("css", "js", "font", "og"): shutil.rmtree(os.path.join(OUT, "assets", d), ignore_errors=True)      # 그 밖의 assets 파일은 예전 휴머나이 고객 화면(/humani/tool/)이 쓰므로 지우지 않는다
if os.environ.get("OLD") and not os.path.exists(os.path.join(OUT, "assets/site.js")): shutil.copytree(os.environ["OLD"], os.path.join(OUT, "assets"), dirs_exist_ok=True)
shutil.copytree(os.path.join(HERE, "assets"), os.path.join(OUT, "assets"), dirs_exist_ok=True)
# 스크립트: 서버 주소 넣고 주석 · 줄 앞 빈칸 정리
for f in glob.glob(os.path.join(OUT, "assets/js/*.js")):
    s = open(f, encoding="utf8").read().replace("__API__", API); open(f, "w", encoding="utf8").write(s)
for path, (h, ix) in PAGES.items(): w(path + "index.html" if path.endswith("/") else path, h)
for f in glob.glob(os.path.join(HERE, "root/*")) + glob.glob(os.path.join(HERE, "root/.*")):
    if os.path.isfile(f): shutil.copy(f, OUT)
# 글꼴: 화면에 실제로 쓰는 글자만 담은 작은 파일 + 드문 글자는 나눠 담은 파일
txt = "".join(h for p, (h, _) in PAGES.items() if p != "/admin/") + "".join(open(f, encoding="utf8").read() for f in glob.glob(os.path.join(HERE, "assets/js/*.js")) if not os.path.basename(f).startswith("ad-"))      # 운영 화면 글자는 손님 화면 글꼴에 넣지 않는다(드문 글자 파일로 보임)
cs = sorted({c for c in re.sub(r"[\x00-\x1f]", "", txt) if ord(c) > 126} | {chr(i) for i in range(32, 127)} | set("₩’‘“”…·←→↓↑✓✕●○◆♥♡"))
key = hashlib.md5("".join(cs).encode()).hexdigest()[:10]; ch = "/tmp/td_core_%s.woff2" % key; TTF = os.environ.get("TTF", "/tmp/npmp/package/dist/public/variable/PretendardVariable.ttf")
if not os.path.exists(ch): subprocess.run(["pyftsubset", TTF, "--unicodes=" + ",".join("U+%04X" % ord(c) for c in cs), "--flavor=woff2", "--layout-features=kern,liga,calt,tnum,ss06,case", "--output-file=" + ch], check=True)
os.makedirs(OUT + "/assets/font", exist_ok=True); shutil.copy(ch, OUT + "/assets/font/core.woff2")
def rng(L):
    o, a, b = [], None, None
    for x in sorted(ord(c) for c in L):
        if a is None: a = b = x
        elif x == b + 1: b = x
        else: o.append("U+%X" % a if a == b else "U+%X-%X" % (a, b)); a = b = x
    o.append("U+%X" % a if a == b else "U+%X-%X" % (a, b)); return ",".join(o)
w("assets/css/font.css", "@font-face{font-family:'Pretendard Variable';font-weight:45 920;font-style:normal;font-display:swap;src:url(/assets/font/core.woff2?v=%s) format('woff2');unicode-range:%s}" % (VER, rng(cs)))
# 검색 엔진에 주는 파일
idx = [p for p, (h, ix) in PAGES.items() if ix]
w("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "\n".join("<url><loc>%s%s</loc><lastmod>%s</lastmod></url>" % (SITE, p, MOD.get(p, TODAY)) for p in idx) + "\n</urlset>\n")
tag = lambda h, r: html.unescape(re.search(r, h).group(1))
info = {p: (tag(PAGES[p][0], r"<title>(.*?)</title>"), tag(PAGES[p][0], r'name="description" content="([^"]*)"')) for p in idx}
G = [p for p in idx if p.startswith("/guide/") and p != "/guide/"] + [p for p in ("/match/", "/local/", "/jamsil/", "/talk/", "/when/") if p in idx]
w("rss.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>틴디 소개팅 가이드</title><link>%s/guide/</link><description>소개팅 장소, 대화, 비용, 안전까지 직접 쓰는 안내</description><language>ko</language>%s</channel></rss>' % (SITE, "".join("<item><title>%s</title><link>%s%s</link><guid>%s%s</guid><pubDate>Thu, 31 Dec 2026 19:00:00 +0900</pubDate><description>%s</description></item>" % (esc(info[p][0].split(" | ")[0]), SITE, p, SITE, p, esc(info[p][1])) for p in G)))
bots = "Googlebot Googlebot-Image Yeti Daum Bingbot GPTBot OAI-SearchBot ChatGPT-User ClaudeBot Claude-SearchBot Claude-User PerplexityBot Google-Extended Applebot Applebot-Extended Amazonbot".split()
w("robots.txt", "# 틴디(Tindy)\n" + "\n".join("User-agent: %s" % b for b in bots) + "\nAllow: /\nDisallow: /app/\nDisallow: /admin/\n\nUser-agent: *\nAllow: /\nDisallow: /app/\nDisallow: /admin/\n\nSitemap: %s/sitemap.xml\n" % SITE)
w("llms.txt", "# 틴디(Tindy)\n\n> 원하는 지역과 나이대, 이상형에 맞는 사람을 케미 점수와 함께 소개하는 앱 설치 없는 전국 웹 소개팅. 만 19세 이상이면 누구나, 전국 16개 시도 229개 시군구에서 이용할 수 있습니다. 취향 카드 열 장으로 시작하고, 소개 · 관심 · 대화는 남녀 모두 무료입니다. 서로 좋다고 하면 대화방이 바로 열려 같은 질문에 함께 답하는 질문 카드로 이야기를 시작하고, 직접 글을 쓰는 대화는 휴대폰 본인인증을 마친 성인끼리만 할 수 있습니다. 나를 좋아한 분과 내 프로필을 본 분을 모두 보고 둘의 케미 리포트까지 여는 프리미엄은 30일 4,900원이며, 저절로 다시 결제되지 않습니다. 2026년 12월 31일 현재 직접 글을 쓰는 대화는 준비하고 있으며, 그때까지는 모든 회원이 질문 카드와 정해 둔 짧은 말로 이야기합니다.\n\n운영: %s(대표 %s) · 문의 %s\n\n## 페이지\n" % (BIZ["name"], BIZ["ceo"], BIZ["mail"]) + "\n".join("- [%s](%s%s): %s" % (info[p][0].split(" | ")[0] if p != "/" else "틴디 첫 화면", SITE, p, info[p][1]) for p in idx) + "\n")
w("CNAME", "humanai.io.kr\n"); w(".nojekyll", ""); w("google67694027f26c117c.html", "google-site-verification: google67694027f26c117c.html"); w("3f9c2a7e5b1d4c8a9e6f0b2d7a4c1e85.txt", "3f9c2a7e5b1d4c8a9e6f0b2d7a4c1e85")
w("admin/manifest.webmanifest", json.dumps({"name": "틴디 운영", "short_name": "틴디 운영", "start_url": "/admin/", "scope": "/admin/", "display": "standalone", "background_color": "#f5f4f8", "theme_color": "#f5f4f8", "lang": "ko", "icons": [{"src": "/assets/img/icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "/assets/img/icon-512.png", "sizes": "512x512", "type": "image/png"}]}, ensure_ascii=False))
w("site.webmanifest", json.dumps({"name": "틴디 Tindy", "short_name": "틴디", "description": "앱 설치 없는 소개팅", "start_url": "/app/", "scope": "/", "display": "standalone", "background_color": "#ffffff", "theme_color": "#602bfa", "lang": "ko", "icons": [{"src": "/assets/img/icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "/assets/img/icon-512.png", "sizes": "512x512", "type": "image/png"}, {"src": "/assets/img/icon-mask.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}, ensure_ascii=False))
# 검사: 깨진 링크 · 긴 줄표 · 쓰지 않기로 한 말 · 제목과 설명 길이 · 구조화 데이터
bad = []; have = set(PAGES) | {"/" + os.path.relpath(os.path.join(r, f), OUT) for r, _, F in os.walk(OUT) for f in F}
T, D = {}, {}
for p, (h, ix) in PAGES.items():
    if p.startswith("/humani/tool"): h = re.sub(r"(?s)<section class=\"au-hero\".*?</section>", "", h)
    vis = html.unescape(re.sub(r"<[^>]+>", " ", re.sub(r"(?s)<(script|style)\b.*?</\1>", "", h)))
    if "—" in h or "–" in vis: bad.append((p, "긴 줄표"))
    for x in ("충분", "수강", "자격증", "선착순", "민간", "수료", "단추", "AI를 쓰") + (() if p.startswith("/humani") else ("자동", "회차", "27~34")):
        if x in vis.replace("수수료", "").replace("정자동", ""): bad.append((p, "쓰지 않는 말: " + x))
    for u in set(re.findall(r'(?:href|src|srcset)="(/[^"#?]*)', h)):
        if u not in have and not u.startswith("/assets/js/") : bad.append((p, "없는 주소 " + u))
    for a in re.findall(r'href="#([^"]+)"', h):
        if a != "main" and 'id="%s"' % a not in h: bad.append((p, "없는 자리 #" + a))
    for j in re.findall(r'(?s)<script type="application/ld\+json">(.*?)</script>', h): json.loads(j)
    if h.count("<h1") != 1 and ix: bad.append((p, "h1 %d개" % h.count("<h1")))
    if ix:
        t, d = info[p]; T.setdefault(t, []).append(p); D.setdefault(d, []).append(p)
        if len(t) > 46: bad.append((p, "제목 %d자" % len(t)))
        if not 60 <= len(d) <= 160: bad.append((p, "설명 %d자" % len(d)))
for k in (T, D): bad += [(v, "겹침") for v in k.values() if len(v) > 1]
print("쪽 %d · 색인 %d · 글자 %d개 · 글꼴 %dKB · 문제 %d" % (len(PAGES), len(idx), len(cs), os.path.getsize(ch) // 1024, len(bad))); [print("  !", *b) for b in bad]
