# 틴디(humanai.io.kr) 사이트 원본

- 만들기: `python3 _src/build.py` → `docs/` 가 새로 써진다. 글꼴을 줄이려면 `fonttools`, `brotli` 와 Pretendard 가변 TTF 가 필요하다(`TTF=경로`). `npm pack pretendard` 로 받을 수 있다.
- 쪽: `home.py`(첫 화면) · `info.py`(매칭 이용 방법 · 요금 · 안전 · 자주 묻는 질문 · 소개) · `match.py`(케미 테스트와 결과를 나누는 16쪽) · `local.py`(지역별 소개팅 · 잠실 장소 · 가이드 목록 · 코스 · 스캠 · 가격) · `guides.py`(카톡 예문) · `tools.py`(대화 카드 · 약속 시간) · `legal.py`(약관 · 개인정보 · 문의 · 예전 고객 안내) · `appshell.py`(시작하기 · 회원 · 운영 화면)
- 고르는 말과 캐릭터: `kind.json` 과 `assets/js/kind.js` · `mate.js`(케미 셈)는 서버와 같은 원본에서 나온다. 여기서 직접 고치지 않는다.
- 카드 넘기기: `assets/js/taste.js`(어떤 카드를 낼지 · 결과 읽기) · `deck.js`(카드 더미 · 결과 화면 · 지역과 나이대 고르기) · `hero.js`(첫 화면) · `apply.js`(시작하기) · `app.js`(회원 화면)
- 캐릭터 그림: `assets/ch/`(16종, 웃는 얼굴 `_h`, 메일용 png)
- 운영 화면(`/admin/`): 틀은 `appshell.py` 의 `admin()`, 모양은 `assets/css/admin.css`, 동작은 `assets/js/ad-*.js`(ad-core 로그인과 공통 · ad-home 홈 · ad-people 회원과 사진 · ad-match 직접 소개, 관심과 대화, 가상 인물, 여는 곳과 규칙 · ad-more 결제, 문의, 메일, 설정 · ad-demo 지어낸 예시 자료). 검색 제외.
- 가상 인물(대화 연습 상대): 연습 흐름과 말 주고받기는 `assets/js/try.js`(서버로 아무것도 보내지 않음). 회원 화면에서는 늘 '가상 인물' 이름표가 붙고, 이 표시를 끄는 설정은 두지 않는다.
- 본인인증: 대화가 열릴 때 한 번만 한다. 인증을 마치면 `/app/?idv=1`, 그만두면 `/app/?idv=0` 으로 돌아온다(상점의 공통 코드가 넘겨준다). 서로 좋다고 하기 전에는 인증을 요구하는 화면을 두지 않는다.
- 초대 링크: 어느 쪽이든 주소 뒤에 `?r=코드`. `td.js` 가 `td_src` 에 담아 두었다가 가입할 때 함께 보낸다.
- 결제 도우미: `assets/js/td-pay.js`. 성균관컨설팅 상점의 공통 코드가 틴디 상품일 때만 부른다. 다른 상품의 주문서에는 손대지 않는다.
- 상점에 올린 그림: `_src/shop/`
- 공유 그림과 아이콘: `python3 _src/og.py`(글이 바뀔 때만)
- 서버 코드는 여기 없다. 이름 · 색 · 사업자 정보는 `common.py` 맨 위에서 바꾼다.
- `docs/assets/` 바로 아래의 예전 파일(auto.js, am.js 등)은 휴머나이에서 결제한 고객의 `/humani/tool/` 화면이 쓴다. 지우지 않는다.
- 만들 때 끊긴 링크, 긴 줄표, 쓰지 않기로 한 말, 제목과 설명 길이, 구조화 데이터를 함께 검사한다. '문제 0' 이 아니면 올리지 않는다.
