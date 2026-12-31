# 공유 그림 · 아이콘 만들기: python3 og.py (글이 바뀔 때만)
import os, io, base64
from playwright.sync_api import sync_playwright
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__)); I=H+'/assets/img/'; TTF='/tmp/npmp/package/dist/public/variable/PretendardVariable.ttf'
b64=lambda p,m: 'data:%s;base64,%s'%(m,base64.b64encode(open(p,'rb').read()).decode())
FONT='@font-face{font-family:P;src:url(%s);font-weight:45 920}'%b64(TTF,'font/ttf'); WM=b64(I+'wordmark.svg','image/svg+xml')
L={'og':('이번 주,<br>설레는 만남 어때요?','가까운 곳에서 나와 잘 맞는 사람을 만나보세요','cups'),'jamsil':('잠실 소개팅,<br>시간부터 맞춰요','석촌호수, 송리단길, 롯데월드몰','pin'),'course':('잠실 첫 만남<br>90분 코스','맑은 낮, 비 오는 날, 퇴근 뒤','pin'),'scam':('로맨스 스캠<br>10가지 신호','돈 얘기 전에 알아채기','shield'),'cost':('소개팅 앱<br>가격 비교','구독, 포인트, 건당 결제','coins'),'guide':('소개팅 준비<br>가이드','대화 주제부터 애프터까지','calendar'),'first':('소개팅 첫 카톡<br>예문 24개','이름만 넣으면 완성','chat'),'after':('애프터 카톡과<br>거절 문자 22개','그대로 복사해 쓰세요','calendar'),'talk':('소개팅 대화 주제<br>카드 60장','한 장씩 뽑아 쓰는 질문','chat'),'when':('약속 시간<br>맞추기','링크 하나로 겹쳐 보기','clock')}
def html(t,s,i):
    art='<img src="%s" style="position:absolute;right:-34px;top:66px;width:650px;-webkit-mask-image:linear-gradient(90deg,transparent,#000 9%%),linear-gradient(transparent,#000 10%%,#000 90%%,transparent);-webkit-mask-composite:source-in">'%b64(I+'cups-1400.webp','image/webp') if i=='cups' else '<img src="%s" style="position:absolute;right:62px;top:96px;width:440px">'%b64(I+i+'.webp','image/webp')
    return '<style>%s*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#ece6ff;font-family:P;color:#16141b;position:relative;overflow:hidden;word-break:keep-all}</style>%s<div style="position:absolute;left:76px;top:72px"><img src="%s" style="width:178px"></div><div style="position:absolute;left:76px;bottom:78px;width:680px"><h1 style="font-size:%dpx;line-height:1.16;letter-spacing:-.052em;font-weight:800">%s</h1><p style="font-size:%dpx;font-weight:600;color:#4b4857;margin-top:22px;letter-spacing:-.03em">%s</p></div>'%(FONT,art,WM,70 if i=='cups' else 84,t,29 if i=='cups' else 33,s)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); g=b.new_page(viewport={'width':1200,'height':630}); os.makedirs(H+'/assets/og',exist_ok=True)
    for k,(t,s,i) in L.items():
        g.set_content(html(t,s,i)); g.wait_for_timeout(500); im=Image.open(io.BytesIO(g.screenshot())).convert('RGB')
        f=H+'/root/og.png' if k=='og' else H+'/assets/og/%s.jpg'%k
        (im.quantize(200,dither=Image.Dither.FLOYDSTEINBERG).save(f,optimize=True) if k=='og' else im.save(f,quality=86,optimize=True,progressive=True)); print(k,os.path.getsize(f)//1024,'KB')
    def icon(n,r,s):   # r: 모서리, s: 글자 크기 비율
        q=b.new_page(viewport={'width':n,'height':n}); q.set_content('<style>*{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="%d" height="%d"><rect width="40" height="40" rx="%s" fill="#602bfa"/><g transform="translate(20 20) scale(%s) translate(-20.5 -20.5)"><path d="M9 9H33L32 15H24L21 32H14L17 15H8Z" fill="#fff"/></g></svg>'%(n,n,r,s)); x=Image.open(io.BytesIO(q.screenshot(omit_background=True))); q.close(); return x
    icon(180,0,.92).convert('RGB').save(H+'/root/apple-touch-icon.png',optimize=True); icon(192,11,1).save(I+'icon-192.png',optimize=True); icon(512,11,1).save(I+'icon-512.png',optimize=True); icon(512,0,.74).convert('RGB').save(I+'icon-mask.png',optimize=True)
    icon(48,11,1).save(H+'/root/favicon.ico',sizes=[(16,16),(32,32),(48,48)]); b.close()
