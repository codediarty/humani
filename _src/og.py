# 공유 그림 · 아이콘 만들기: python3 og.py (글이나 캐릭터가 바뀔 때만)
import os, io, json, base64
from playwright.sync_api import sync_playwright
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__)); I=H+'/assets/img/'; C=H+'/assets/ch/'; TTF='/tmp/npmp/package/dist/public/variable/PretendardVariable.ttf'; K=json.load(open(H+'/kind.json',encoding='utf8'))['ch']
b64=lambda p,m: 'data:%s;base64,%s'%(m,base64.b64encode(open(p,'rb').read()).decode())
FONT='@font-face{font-family:P;src:url(%s);font-weight:45 920}'%b64(TTF,'font/ttf'); WM=b64(I+'logo.svg','image/svg+xml'); cp=lambda k,h=0:b64(C+k+('_h' if h else '')+'.webp','image/webp')
BASE='<style>%s*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;font-family:P;color:#16141b;position:relative;overflow:hidden;word-break:keep-all}h1{letter-spacing:-.055em;font-weight:800;line-height:1.16}p{font-weight:600;color:#4b4857;letter-spacing:-.035em}img{display:block}</style>'%FONT
G={'jamsil':('잠실 소개팅,<br>어디서 만날까요?','석촌호수, 송리단길, 롯데월드몰','pin'),'course':('잠실 첫 만남<br>90분 코스','맑은 낮, 비 오는 날, 퇴근 뒤','pin'),'scam':('로맨스 스캠<br>10가지 신호','돈 얘기 전에 알아채기','shield'),'cost':('소개팅 앱<br>가격 비교','구독, 포인트, 건당 결제','coins'),'guide':('소개팅 준비<br>가이드','대화 주제부터 애프터까지','calendar'),'first':('소개팅 첫 카톡<br>예문 24개','이름만 넣으면 완성','chat'),'after':('애프터 카톡과<br>거절 문자 22개','그대로 복사해 쓰세요','calendar'),'talk':('소개팅 대화 주제<br>카드 60장','한 장씩 뽑아 쓰는 질문','chat'),'when':('약속 시간<br>맞추기','링크 하나로 겹쳐 보기','clock')}
def text(t,s,z=80,w=700): return '<img src="%s" style="position:absolute;left:72px;top:64px;height:62px"><div style="position:absolute;left:76px;bottom:76px;width:%dpx"><h1 style="font-size:%dpx">%s</h1><p style="font-size:31px;margin-top:20px">%s</p></div>'%(WM,w,z,t,s)
def cards(L,h=1): return ''.join('<div style="position:absolute;right:%dpx;top:%dpx;width:264px;height:%dpx;border-radius:44px;background:%s;overflow:hidden;transform:rotate(%sdeg);box-shadow:0 30px 60px -26px rgba(40,20,110,.4)"><img src="%s" style="position:absolute;bottom:0;left:4px;width:256px"></div>'%(x,y,z,K[k]['c'],r,cp(k,h)) for k,x,y,z,r in L)
def main(): return BASE+'<body style="background:#f7f5ff">'+text('새로운 인연,<br>지금 만나보세요.','전국 어디서나, 나와 잘 맞는 사람을',72,640)+cards([('rabbit',300,150,360,-8),('koala',18,190,360,9),('fox',156,96,392,1)])
def test(): return BASE+'<body style="background:#602bfa;color:#fff"><style>p{color:rgba(255,255,255,.86)!important}</style>'+text('나와 잘 맞는<br>캐릭터는?','카드 열 장, 20초 케미 테스트',84,640).replace(WM,b64(I+'logo-w.svg','image/svg+xml'))+cards([('dog',300,150,360,-8),('otter',18,190,360,9),('deer',156,96,392,1)])
def local(): return BASE+'<body style="background:#eee8ff">'+text('지역별 소개팅,<br>전국 어디서나','원하는 지역과 이상형을 선택하세요',76,680)+cards([('bear',290,150,360,-7),('penguin',40,120,392,6)])
def char(k): v=K[k]; return BASE+'<body style="background:%s">'%v['c']+'<img src="%s" style="position:absolute;right:20px;bottom:0;width:560px">'%cp(k,1)+'<img src="%s" style="position:absolute;left:72px;top:64px;height:58px"><div style="position:absolute;left:76px;bottom:84px;width:640px"><p style="font-size:32px">나와 잘 맞는 캐릭터는</p><h1 style="font-size:%dpx;margin:8px 0 18px">%s</h1><p style="font-size:30px">너는 누구랑 잘 맞아?</p></div>'%(WM,78 if len(v['ti'])<10 else 68,v['ti'].replace(' '+v['n'],'<br>'+v['n']))
def guide(t,s,i): return BASE+'<body style="background:#eee8ff">'+text(t,s,82)+'<img src="%s" style="position:absolute;right:62px;top:104px;width:430px">'%b64(I+i+'.webp','image/webp')
APP=open(I+'symbol.svg').read(); APP=APP[APP.index('>')+1:APP.rindex('</svg>')].replace('#b9a4ff','#c9b8ff').replace('#602bfa','#fff').replace('#2b1173','#3a14b8')
one=open(I+'symbol.svg').read(); lg=open(I+'logo.svg').read(); open(I+'logo-w.svg','w').write(lg.replace('#602bfa','#fff').replace('#b9a4ff','#c9b8ff').replace('#2b1173','#3a14b8'))
def appsvg(n,r,z,y=23.5): return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="%d" height="%d"><rect width="48" height="48" rx="%s" fill="#602bfa"/><g transform="translate(24 24.400) scale(%s) translate(-24 -%s)">%s</g></svg>'%(n,n,r,z,y,APP)
open(H+'/root/favicon.svg','w').write(appsvg(48,12,.86))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); g=b.new_page(viewport={'width':1200,'height':630}); os.makedirs(H+'/assets/og',exist_ok=True)
    def shot(h,f):
        g.set_content(h); g.wait_for_timeout(420); im=Image.open(io.BytesIO(g.screenshot())).convert('RGB')
        (im.quantize(230,dither=Image.Dither.FLOYDSTEINBERG).save(f,optimize=True) if f.endswith('png') else im.save(f,quality=84,optimize=True,progressive=True)); print(os.path.basename(f),os.path.getsize(f)//1024,'KB')
    shot(main(),H+'/root/og.png'); shot(test(),H+'/assets/og/match.jpg'); shot(local(),H+'/assets/og/local.jpg')
    for k,v in G.items(): shot(guide(*v),H+'/assets/og/%s.jpg'%k)
    for k in K: shot(char(k),H+'/assets/og/m-%s.jpg'%k)
    def icon(n,r,z):
        q=b.new_page(viewport={'width':n,'height':n}); q.set_content('<style>*{margin:0}svg{display:block}</style>'+appsvg(n,r,z)); x=Image.open(io.BytesIO(q.screenshot(omit_background=True))); q.close(); return x
    icon(180,0,.8).convert('RGB').save(H+'/root/apple-touch-icon.png',optimize=True); icon(192,11,.82).save(I+'icon-192.png',optimize=True); icon(512,11,.82).save(I+'icon-512.png',optimize=True); icon(512,0,.62).convert('RGB').save(I+'icon-mask.png',optimize=True)
    icon(48,12,.9).save(H+'/root/favicon.ico',sizes=[(16,16),(32,32),(48,48)]); b.close()
