# K-VIBE — 한국 여행 플래너

도시·일수·취향을 고르면 하루 단위로 동선이 묶인 한국 여행 일정을 만들어 주는 웹앱입니다. 외국인 여행자를 대상으로 하고, 영어와 한국어를 지원합니다.

- 앱 위치: [`K-VIBE/`](K-VIBE/) (정적 사이트, 서버·DB 없음)
- 테스트: `cd K-VIBE && npm test`
- 로컬 실행: `cd K-VIBE && python3 -m http.server` 후 http://localhost:8000
- 배포: Vercel 프로젝트 `k-vibe` (팀 acme) — https://k-vibe-three.vercel.app
  - 현재는 `K-VIBE/` 폴더를 직접 업로드한 상태입니다. `main`에 병합한 뒤 Vercel에서 GitHub 저장소를 연결하고 Root Directory를 `K-VIBE`로 정하면, 이후에는 푸시할 때마다 자동으로 배포됩니다.

## 수익 구조
1. **제휴 링크**: 숙소, 투어, eSIM, 교통. `K-VIBE/js/data/partners.js`의 `YOUR_AFFILIATE_ID`를 각 제휴 프로그램에 가입해 받은 ID로 바꾸세요. 바꾸기 전까지는 수수료가 발생하지 않습니다.
2. **K-VIBE Pro 대기자 신청**: 결제 없이 수요를 검증합니다. `K-VIBE/js/config.js`의 `CONTACT_EMAIL`을 설정하면 신청이 메일로 들어옵니다.

## 데이터 추가
`K-VIBE/js/data/places.js`에 장소를 추가합니다. 도시마다 12곳 이상이어야 하며, 테스트가 이를 확인합니다.

설계: `docs/superpowers/specs/2026-12-13-k-vibe-design.md`
