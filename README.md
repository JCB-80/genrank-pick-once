# 사기 전 딱 한 번

> **AI 6곳이 같은 말을 하는지, 예산 한도로 한 장에 판정합니다.**
> GenRank.com 개발·영상 공모전 2027 (참가 번호 0545 · 개발 부문) 출품작

- **배포 주소(GitHub Pages)**: https://jcb-80.github.io/genrank-pick-once/
- **데이터 출처**: **출처: GenRank.com** — [GenRank.com API v2](https://www.genrank.com/data/api) (측정 주 2026-12-20 / 2026-52주, 방법론 v7.2, AI 서비스 6곳)
- **문의**: 하만코리아 · contact@hamankorea.me

![홈 390px](docs/screenshots/home-390.png)

| 오늘 살 1개 (합의 5/6) | 예산 맞춤 대안 (합의 5/6, 예산 밖) | 오늘은 사지 마세요 (합의 0~2/6) |
| --- | --- | --- |
| ![](docs/screenshots/pick-air-fryer-50k-390.png) | ![](docs/screenshots/pick-parents-beauty-100k-390.png) | ![](docs/screenshots/pick-parents-health-50k-390.png) |

---

## 1. 무엇을 하나

브랜드 순위표·언급률 대시보드·AI 비교 리포트가 **아닙니다**. 사용자는 **상황 + 예산**만 고르고, 이 서비스는 **판정 한 줄**로 끝냅니다.

1. **상황 6가지** — GenRank.com 한국어 색인에 실제로 존재하는 질문을 1차 실조회(`/categories/{key}/questions`)해서 매핑했습니다.
   부모님 선물 화장품 · 부모님 건강 선물 · 아이 간식(수입 과자) · 아이 간식(아이스크림) · 5만원 이하 에어프라이어 · 가볍고 튼튼한 캠핑 의자
2. **AI 6곳의 답을 겹친다** — ChatGPT(GPT-6 Luna) · 네이버 AI 브리핑 · Claude(Haiku 5.5) · Gemini(3.5 Flash-Lite) · 구글 AI 개요 · 네이버 AI탭.
   이번 주 답변의 1순위 엔티티를 세어 `5~6곳=거의 만장일치 / 4곳=다수 합의 / 3곳=반으로 갈림(조건부 구매) / 2곳 이하=오늘은 사지 마세요`.
3. **예산이 결론을 바꾼다** — 합의 1위가 예산 밖이면 예산 안 대안으로, 대안도 없으면 “오늘은 보류”로 넘어갑니다.
4. **근거를 그대로 펼친다** — AI 6곳의 답변 원문·인용 출처·4주 추이·카테고리 순위를 보여 주고, 질문·브랜드·카테고리마다 **GenRank.com 원문 페이지**로 링크합니다.
5. **자체 데이터 한 겹** — 지글(Ziggl) 마트 시세 어댑터 · 따즈(TTaZ) 전성분 어댑터. 지금은 **명확히 “샘플” 표기**된 예시 값이며, 서버 환경변수(`ZIGGL_API_URL`·`TTAZ_API_URL`)를 연결하면 실서버 응답으로 바뀝니다.

### 판정 예시 (실데이터, 2026-12-20 측정 주)

| 상황 | 예산 | 이번 주 합의 | 판정 |
| --- | --- | --- | --- |
| 부모님 선물 화장품 | 5만원 | 설화수 5/6, 12만원~ | **예산 맞춤 대안** · IOPE |
| 부모님 선물 화장품 | 10만원 | 설화수 5/6, 12만원~ | **예산 맞춤 대안** · The History of Whoo |
| 부모님 선물 화장품 | 20만원 | 설화수 5/6 (4주 6/6, 22회) | **오늘 살 1개** · 설화수 윤조에센스 기획세트 |
| 부모님 건강 선물 | 5만원 | 가장 많이 겹친 후보조차 2/6 | **오늘은 사지 마세요** |
| 아이 간식 · 수입 과자 | 2만원 | 로아커 웨하스 4/6 (4주 5/6) | **오늘 살 1개** · 로아커 웨하스 |
| 아이 간식 · 아이스크림 | 2만원 | 떼르드글라스 3/6 | **조건부 구매** |
| 5만원 이하 에어프라이어 | 3만원 | 재원전자 5/6, 3.5만원~ | **예산 맞춤 대안** · 홈플래닛 |
| 5만원 이하 에어프라이어 | 5만원 | 재원전자 버디쿡 5/6 | **오늘 살 1개** |
| 캠핑 의자 | 10만원 | 헬리녹스 체어원 4/6, 13만원~ | **예산 맞춤 대안** · 마운트리버 X-체어 |
| 캠핑 의자 | 20만원 | 헬리녹스 체어원 4/6 (4주 5/6, 21회) | **오늘 살 1개** |

---

## 2. 심사 기준 대응

| 기준 | 이 작품에서 |
| --- | --- |
| **독창성** | 순위·언급률·비교 리포트가 아니라 “**오늘 사도 되는가**”라는 결정과 행동으로 끝냄. 합의가 없으면 **사지 말라고** 말합니다. 같은 질문이라도 **예산**이 결론을 바꿉니다. |
| **데이터의 새 쓰임** | GenRank.com 답변 원문·1순위 엔티티 + 4주 셀 + 브랜드 4주 추이 + 카테고리 순위를 **가격 어댑터(지글)·전성분 어댑터(따즈)** 와 엮어 “오늘 살 1개 / 예산 맞춤 대안 / 보류 / 사지 마세요” 5단계 판정을 만듭니다. |
| **사용자와 문제** | 아산의 40대 가장이 부모님 선물·아이 간식·집에 하나를 밤에 검색하다 지치는 상황. AI 6곳의 답을 일일이 열어 보는 대신 한 장으로 판단합니다. |
| **핵심 기능** | ① 합의 눈금(6칸) ② AI 6곳 1순위 목록·답변 원문·인용 출처 펼침 ③ 예산별 결론 비교 ④ 3분 체크리스트 ⑤ GenRank.com 원문 · 측정 주 · 갱신 확인 |
| **디자인과 만듦새** | 시안 C — 10px 무광 알루미늄 챔퍼 · 코발트 `#006CE6` · Pretendard. 이모지 아이콘·그라데이션 보라/파랑·색 띠 카드·비슷한 카드 격자·유리 효과 없음. `320×568`~`430×932` 가로 넘침 0 (자동 검사). |
| **검색 노출** | App Router 서버 컴포넌트. 상황·예산별 `/pick/{상황}/{예산}/`(18개), 브랜드별 `/brand/{ascii-slug}/`(18개), 카테고리별 `/category/{key}/`(6개), `/about/`. 페이지마다 고유 `<title>`·`<meta description>`·`og:title/description/image`·`canonical`·JSON-LD(BreadcrumbList·FAQPage·Brand)를 **첫 HTML에** 출력. `robots.txt`·`sitemap.xml` 허용(noindex 없음). |
| **GenRank.com 연결** | 화면마다 AI 6곳 답변·측정 주·방법론 버전 표기, 질문 `/ko-kr/q/{slug}` · 브랜드 `/ko-kr/e/{slug}` · 카테고리 `/ko-kr/c/{key}` 원문 링크, “다음 측정 주” 안내, 서버 라우트로 최신 판 확인. |
| **안정성** | 키는 **서버에서만** 읽음(브라우저 번들·저장소·로그에 키 없음). 429/503 대기·재시도, API 실패 시 `data/snapshot.json` 폴백, 빈 응답(“브랜드를 꺼내지 않음”) 처리, 404 안내 페이지. |
| **확산** | 공유용 OG 이미지 7장(홈+상황 6) 자동 생성, 짧은 주소 `/pick/air-fryer/50000/`. |

---

## 3. 실행 방법

```bash
# Node.js 20 이상
npm install
npm run dev          # http://localhost:3100
npm run build && npm start   # 프로덕션(서버 모드: SSR + /api/live/question/[slug])
npm run test:e2e     # Playwright 검증(서버가 3100에서 떠 있는 상태)
```

### 환경변수 (`.env.example` 참고)

| 이름 | 위치 | 설명 |
| --- | --- | --- |
| `GENRANK_API_KEY` | **서버만** | GenRank.com API 키. `NEXT_PUBLIC_` 접두사 금지. `scripts/refresh-data.mjs` 와 서버 라우트 `/api/live/question/[slug]` 에서만 읽습니다. 없으면 저장된 스냅샷으로 폴백합니다. |
| `NEXT_PUBLIC_SITE_URL` | 빌드 | 배포 주소(예: `https://jcb-80.github.io/genrank-pick-once`). canonical·og:url·sitemap 에 사용. |
| `NEXT_PUBLIC_BASE_PATH` | 빌드 | GitHub Pages 프로젝트 페이지처럼 하위 경로에 올릴 때만 (`/genrank-pick-once`). |
| `ZIGGL_API_URL` | 서버만 | (선택) 지글 마트 시세 어댑터. 응답 `{ items: { "<상황>:<후보>": {min,max,unit,basis} } }`. 없으면 `data/local/ziggl-prices.sample.json`. |
| `TTAZ_API_URL` | 서버만 | (선택) 따즈 전성분 어댑터. 없으면 `data/local/ttaz-ingredients.sample.json`. |

### 데이터 갱신 (한도 절약 전략)

공모전 키 한도는 **분당 30건 · 하루 1,000건 · 한 달 10,000건**입니다. 화면은 매 요청마다 API를 부르지 않고
`data/snapshot.json`(공개 데이터, 키 없음)을 읽습니다. 새 판(매주 일요일 00:00 KST 시작)은:

```bash
GENRANK_API_KEY=... npm run refresh     # 약 37회 호출: 모델 1 + 질문 6 + 브랜드 18 + 카테고리 6 + 순위 6
# 429/503 이면 Retry-After 만큼 기다렸다 재시도, 실패 시 기존 스냅샷 유지
```

실제로 2026-12-23 에 `npm run refresh` 로 스냅샷을 다시 받아 검증했습니다(오늘 남은 한도 883 → 갱신 후 값 유지).

### 빌드 두 가지

```bash
npm run build                                             # Vercel/Node: SSR + 서버 라우트
NEXT_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/genrank-pick-once \
  NEXT_PUBLIC_SITE_URL=https://jcb-80.github.io/genrank-pick-once npm run build:pages
# out/ → GitHub Pages (gh-pages 브랜치)
```

---

## 4. 사용한 GenRank.com API 경로 (v2.13.1)

| 경로 | 쓰는 곳 |
| --- | --- |
| `GET /api/v2/categories?language=ko&limit=1000` | 카테고리 키·이름·질문/브랜드 수 확인, 상황 매핑 |
| `GET /api/v2/categories/{key}/questions?language=ko` | 후보 카테고리의 한국어 질문 원문 확인 → 상황 6개 확정 |
| `GET /api/v2/questions/{slug}/results?language=ko` | AI 6곳 답변 원문·엔티티·순위·인용 출처·`cells_4w` |
| `GET /api/v2/entities/{id}/overview?language=ko` | 브랜드 카테고리 순위·4주 추이·함께 언급된 브랜드·인용 출처 |
| `GET /api/v2/categories/{key}/rankings?language=ko&limit=12` | 카테고리 종합 순위(지난주 대비) |
| `GET /api/v2/categories/{key}?language=ko` | 카테고리 메타(질문·브랜드 수) |
| `GET /api/v2/models?language=ko` | 현재 패널 6곳(가중치) |
| `GET /api/v2/regions?language=ko` | 지역 색인 확인(아산시 `asan` 존재 — 지역 판정은 다음 판 확장 후보) |

호출은 모두 **서버**(빌드 스크립트·서버 라우트)에서 하며, 브라우저는 GenRank.com 을 직접 부르지 않습니다(CORS 없음, 키 보호).

---

## 5. 구조

```
app/
  page.tsx                      홈: 상황·예산 선택 → 판정 링크
  pick/[scenario]/page.tsx      상황 기본 예산 (canonical → 예산 주소)
  pick/[scenario]/[budget]/     상황×예산 판정 (18개 정적 + 메타/JSON-LD/OG)
  brand/[slug]/                 브랜드 4주 기록 (ASCII 슬러그 18개)
  category/[key]/               카테고리 종합 순위 (6개)
  about/                        방법·한계·출처·AI 도구 명시
  api/live/question/[slug]/     서버 전용: GENRANK_API_KEY 로 최신 판 확인(실패 시 스냅샷)
  robots.ts, sitemap.ts, not-found.tsx, icon.svg
components/
  PickForm.tsx                  (클라이언트) 상황·예산 선택
  PickView.tsx                  (서버) 판정 페이지 렌더
  LiveCheck.tsx                 (클라이언트) “서버에서 최신 판 확인”
lib/
  scenarios.ts                  상황 6개·후보 계열(변형 제품명 묶음, 공개)·체크리스트
  consensus.ts                  합의 계산(이번 주 1순위, 4주 셀, 인용)
  decision.ts                   예산 규칙: 오늘 살 1개 / 조건부 / 예산 맞춤 대안 / 보류 / 사지 마세요
  local-db.ts                   지글·따즈 어댑터(실서버 또는 샘플)
  slugs.ts, seo.ts, format.ts, snapshot.ts, genrank-live.ts, types.ts
data/
  snapshot.json                 GenRank.com API v2 응답(공개 데이터, 키 없음, 약 700KB)
  local/ziggl-prices.sample.json, ttaz-ingredients.sample.json   “샘플” 표기된 어댑터 예시
scripts/
  refresh-data.mjs              스냅샷 갱신(서버 키)
  make-og.mjs                   OG 이미지 7장 생성(Playwright + Pretendard)
  e2e.mjs                       레이아웃·콘솔·메타·플로우 자동 검증
docs/screenshots/               대표 스크린샷
```

---

## 6. 판정 규칙 (코드 공개 요약)

1. **합의 세기**: 이번 주 6곳 응답의 엔티티 중 후보 계열(예: `설화수`, `The History of Whoo`, `IOPE`)에 맞는 것을 찾아 **AI 서비스별 최고 순위**를 기록. 서비스 수 = 합의 수.
2. **순위 결정**: 이번 주 합의 수 → 4주 창 언급 서비스 수 → 4주 언급 횟수 → 이번 주 출현 수 순으로 1위 후보를 정합니다.
3. **판정**:
   - `5~6곳` → “오늘 살 1개” 후보 / `4곳` → “다수 합의”/`3곳` → “조건부 구매”/`2곳 이하` → “오늘은 사지 마세요”
   - 합의 1위 샘플 최저가 ≤ 예산 → 그 후보 / 예산 밖 → 예산 안 후보 중 이번 주 합의 수가 많은 쪽 “예산 맞춤 대안” / 없으면 “오늘은 보류”
4. **4주 셀**에는 퇴역 서비스(구글 AI 모드·Copilot)가 남아 있어 **현재 패널 6곳만** 셉니다.

### 한계와 주의

- GenRank.com 점수는 **AI가 브랜드 이름을 얼마나 자주·앞에서 말했는지**의 지표입니다. 제품 품질·판매 순위가 아니며, GenRank.com이 이 서비스를 보증하지 않습니다.
- 질문 하나의 합의는 카테고리 전체 1위를 뜻하지 않습니다(브랜드 페이지에서 카테고리 순위를 함께 보여 줍니다).
- **가격은 지금 “샘플”** 입니다. 실제 결제 금액이 아니며, 화면·`/about` 에 모두 표기했습니다. `ZIGGL_API_URL` 을 연결하면 지글 실서버 시세로 바뀝니다.
- AI 답변은 검색 결과·모델 상태에 따라 주마다 달라집니다. 측정 주·방법론 버전을 항상 함께 표기합니다.

---

## 7. 데이터 출처·라이선스

- **출처: GenRank.com** — GenRank.com 데이터 약관 3조에 따라 출처를 표기하고 사용합니다. GenRank.com 지수·원자료를 데이터 상품처럼 재판매·전체 재배포하지 않습니다.
- GenRank.com API 키는 발급 계정의 서버 환경에서만 사용하며 저장소에 없습니다.
- 오픈소스: Next.js·React(MIT), Pretendard 폰트(SIL OFL, jsDelivr CDN).

## 8. AI 도구 사용 명시 (공모전 규정)

| 주체 | 한 일 |
| --- | --- |
| **AI 코딩 에이전트 (Pickle)** | Next.js 코드·화면 문구 초안, 데이터 정리(`scripts/refresh-data.mjs`), OG 이미지·검증 스크립트, README 초안 |
| **사람 (조철범 · 하만코리아)** | 기획(“사기 전 딱 한 번”·예산 판정), 시안 C 디자인 기준(10px 무광 챔퍼·코발트 `#006CE6`·Pretendard) 지정, 판정 규칙·표기 원칙 결정, 검수, 공모전 제출 |

## 9. 검증 결과 (2026-12-23)

- `next build`: 61개 페이지 정적 생성 성공(서버 모드·정적 내보내기 모두).
- `node scripts/e2e.mjs` (Playwright, Chromium 159 headless):
  - **320 / 390 / 430px** × 12개 대표 페이지: 가로 넘침 0, 콘솔 오류 0, `title`·`description`·`og:image`·`canonical`·JSON-LD 정상, 화면에 “출처: GenRank.com”·측정 주 표시 확인.
  - 플로우: 홈에서 상황·예산 선택 → 판정(10만원→예산 맞춤 대안 The History of Whoo, 20만원→오늘 살 1개 설화수) → 답변 원문 펼침 → 서버 최신 판 확인 → 브랜드 페이지 → 에어프라이어 3만원(홈플래닛) → 부모님 건강 선물(오늘은 사지 마세요) → 직접 입력 75,000원(가까운 칸 5만원). **ALL PASS**.
  - 상황 6 × 예산 17 조합 전부 200 응답·판정 표 출력 확인.
- 키 점검: `data/snapshot.json`·`out/`·`.next/static` 에 실제 키 문자열 0건 (`genrank-live.ts`·`refresh-data.mjs` 는 `process.env.GENRANK_API_KEY` 만 읽음).
- **라이브 URL 검증 (2026-12-23 17:32 KST)** — `BASE_URL=https://jcb-80.github.io BASE_PATH=/genrank-pick-once node scripts/e2e.mjs` → **ALL PASS** (320/390/430px 12개 페이지 넘침 0·콘솔 오류 0, 플로우 8단계). `sitemap.xml` 49개 URL 전수 200. 스크린샷: `docs/screenshots/`.

## 10. 배포

### GitHub Pages (현재 배포)

`main` 에 소스, `gh-pages` 브랜치에 `NEXT_EXPORT=1` 빌드 결과(`out/`)를 올립니다. 주소: https://jcb-80.github.io/genrank-pick-once/

```bash
bash scripts/deploy-pages.sh   # 빌드 → gh-pages 푸시 → Pages 활성화 → 실주소 10개 경로 확인
```

### Netlify (정적 배포)

`netlify.toml` 에 `NEXT_EXPORT=1` 정적 빌드(`out/`)와 `NEXT_PUBLIC_SITE_URL` 설정이 들어 있습니다. 저장소를 Netlify 에 연결하면 `main` 푸시마다 자동 배포됩니다. 주소: https://genrank-pick-once.netlify.app/

- 모든 페이지 푸터에 「This site is powered by Netlify」(https://www.netlify.com 링크)가 표시됩니다.
- 무료 플랜(Free)만 사용하며 결제 카드는 등록하지 않습니다.

### Vercel (서버 모드, 선택)

1. 저장소를 Vercel 에 연결 (Framework: Next.js, 빌드 `npm run build`, 설치 `npm install`).
2. Project → Settings → Environment Variables 에 **서버** 변수 `GENRANK_API_KEY` 를 넣습니다. (`NEXT_PUBLIC_` 금지)
3. `NEXT_PUBLIC_SITE_URL` 에 Vercel 도메인을 넣으면 canonical·og:url 이 그 주소로 바뀝니다. `NEXT_PUBLIC_BASE_PATH` 는 비웁니다.
4. 이 모드에서는 `/api/live/question/{slug}` 가 요청 시 `GENRANK_API_KEY` 로 GenRank.com 을 읽어 최신 판을 확인합니다(일일 한도 보호를 위해 결과를 5분 캐시, 실패 시 스냅샷 폴백).
