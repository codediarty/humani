# 틴디(humanai.io.kr) 사이트 원본

- 만들기: `python3 _src/build.py` → `docs/` 가 새로 써진다. 글꼴을 줄이려면 `fonttools`, `brotli` 와 Pretendard 가변 TTF 가 필요하다(`TTF=경로`). `npm pack pretendard` 로 받을 수 있다.
- 쪽: `home.py`(첫 화면) · `info.py`(이용 방법 · 요금 · 안전 · 자주 묻는 질문 · 소개) · `local.py`(잠실 · 가이드 목록 · 코스 · 스캠 · 가격) · `guides.py`(카톡 예문) · `tools.py`(대화 카드 · 약속 시간) · `legal.py`(약관 · 개인정보 · 문의 · 예전 고객 안내) · `appshell.py`(신청 · 회원 · 운영 화면)
- 운영 화면(`/admin/`): 틀은 `appshell.py` 의 `admin()`, 모양은 `assets/css/admin.css`, 동작은 `assets/js/ad-*.js`(ad-core 로그인과 공통 · ad-home 홈 · ad-people 회원과 심사 · ad-round 회차 · ad-match 직접 소개, 제안, 가상 인물, 추천 규칙 · ad-more 결제, 문의, 메일, 설정 · ad-demo 지어낸 예시 자료). 검색 제외.
- 가상 인물(대화 연습 상대): 그림은 `assets/js/face.js`, 연습 흐름과 말 주고받기는 `assets/js/try.js`(서버로 아무것도 보내지 않음), 화면은 `assets/js/app.js` 의 '가상 인물과 연습'. 회원 화면에서는 늘 '가상 인물' 이름표가 붙고, 이 표시를 끄는 설정은 두지 않는다. 방문자용 안내는 `data-try` 가 붙은 자리(운영 화면에서 열어 두었을 때만 보임).
- 공유 그림과 아이콘: `python3 _src/og.py`(글이 바뀔 때만)
- 서버 코드는 여기 없다. 이름 · 색 · 사업자 정보는 `common.py` 맨 위에서 바꾼다.
- `docs/assets/` 바로 아래의 예전 파일(auto.js, am.js 등)은 휴머나이에서 결제한 고객의 `/humani/tool/` 화면이 쓴다. 지우지 않는다.
- 만들 때 끊긴 링크, 긴 줄표, 쓰지 않기로 한 말, 제목과 설명 길이, 구조화 데이터를 함께 검사한다. '문제 0' 이 아니면 올리지 않는다.
