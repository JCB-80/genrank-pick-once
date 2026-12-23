import type { Metadata } from 'next';
import Link from 'next/link';
import { snapshot } from '@/lib/snapshot';
import { getPriceAdapter } from '@/lib/local-db';
import { genrankUrl } from '@/lib/seo';
import { dateLabel } from '@/lib/format';

export const metadata: Metadata = {
  title: '판정 방법·한계·AI 도구 사용 명시',
  description:
    '사기 전 딱 한 번이 AI 6곳의 합의를 세는 방법, 예산 판정 규칙, 쓰는 GenRank.com API 경로, 가격 어댑터의 샘플 표기, 그리고 AI 도구를 어디에 썼는지 밝힙니다.',
  alternates: { canonical: '/about/' },
  openGraph: {
    url: '/about/',
    title: '판정 방법과 한계 — 사기 전 딱 한 번',
    description: '합의 눈금, 예산 규칙, GenRank.com API 경로, AI 도구 사용 명시.',
    images: [{ url: '/og/home.png', width: 1200, height: 630, alt: '판정 방법과 한계' }],
  },
};

export default async function AboutPage() {
  const prices = await getPriceAdapter();
  return (
    <div className="page prose">
      <div className="hero-kicker" style={{ marginTop: 8 }}>
        원칙 · 방법 · 한계
      </div>
      <h1>어떻게 판정하는가</h1>
      <p>
        <b>사기 전 딱 한 번</b>은 브랜드 순위를 다시 보여 주는 사이트가 아닙니다. 예산과 상황을 정하면, AI 서비스 6곳의
        답변을 겹쳐 <b>“오늘 사도 되는가”</b> 한 줄로 끝냅니다.
      </p>

      <h2>1. 합의 눈금</h2>
      <ul>
        <li>
          이번 주 GenRank.com 응답 <code>/questions/{'{slug}'}/results</code>에서 AI 6곳(<code>/models</code>: GPT-6 Luna,
          네이버 AI 브리핑, Claude Haiku 5.5, Gemini 3.5 Flash-Lite, 구글 AI 개요, 네이버 AI탭)의 답변에 나온 1순위 엔티티를
          셉니다.
        </li>
        <li>같은 브랜드·계열의 변형 제품명은 하나로 묶습니다(상황마다 묶음 목록을 코드에 그대로 공개).</li>
        <li>
          <b>5~6곳 → “거의 만장일치”, 4곳 → “다수 합의”, 3곳 → “반으로 갈림(조건부 구매)”, 2곳 이하 → “오늘은 사지 마세요”.</b>
        </li>
        <li>4주 창(<code>cells_4w</code>, 현재 패널 6곳만)의 언급 횟수는 동점일 때와 “그래도 산다면” 안내에 씁니다.</li>
      </ul>

      <h2>2. 예산이 결론을 바꾸는 방식</h2>
      <ul>
        <li>합의 1위의 샘플 시세 최저가가 예산 안이면 그 제품을 “오늘 살 1개”로 고릅니다.</li>
        <li>예산 밖이면, 예산 안에 들어오는 다른 후보 중 4주 언급이 가장 많은 쪽을 “예산 맞춤 대안”으로 제시합니다.</li>
        <li>대안도 없으면 “오늘은 보류” — 억지로 싼 것을 사라고 하지 않습니다.</li>
        <li>
          가격은 <b>{prices.label}</b>에서 읽습니다.{' '}
          {prices.source === 'sample'
            ? '지금은 실제 판매가가 아닌 예시 값이며, 화면 곳곳에 “샘플”이라고 표시합니다. 서버 환경변수 ZIGGL_API_URL을 연결하면 실제 지글 마트 시세로 바뀝니다.'
            : '서버 환경변수 ZIGGL_API_URL의 실서버 응답을 쓰고 있습니다.'}
        </li>
      </ul>

      <h2>3. 쓰는 GenRank.com API 경로</h2>
      <ul>
        <li>
          <code>GET /api/v2/categories?language=ko</code> — 카테고리 이름·질문/브랜드 수
        </li>
        <li>
          <code>GET /api/v2/categories/{'{key}'}/questions</code> — 한국어 질문 원문 확인·상황 매핑
        </li>
        <li>
          <code>GET /api/v2/questions/{'{slug}'}/results?language=ko</code> — AI 6곳 답변 원문·엔티티·인용 출처·4주 셀
        </li>
        <li>
          <code>GET /api/v2/entities/{'{id}'}/overview?language=ko</code> — 브랜드 4주 추이·카테고리 순위·함께 언급된 브랜드
        </li>
        <li>
          <code>GET /api/v2/categories/{'{key}'}/rankings?language=ko</code> — 카테고리 종합 순위
        </li>
        <li>
          <code>GET /api/v2/models?language=ko</code>, <code>GET /api/v2/runs?language=ko</code> — 패널과 측정 상태
        </li>
      </ul>
      <p>
        공모전 API 한도(분당 30건·하루 1,000건·한 달 10,000건)를 아끼려고, 받은 응답을 <code>data/snapshot.json</code>에
        저장해 두고 화면은 그 스냅샷으로 그립니다. 새 판은 <code>npm run refresh</code>(서버에서만 키 사용)로 갱신하며,
        페이지의 “서버에서 최신 판 확인” 버튼은 <code>/api/live/question/{'{slug}'}</code> 서버 라우트를 통해 키를
        서버에서만 읽습니다. 키는 브라우저 번들·저장소·로그 어디에도 들어가지 않습니다.
      </p>

      <h2>4. 하지 않는 것과 한계</h2>
      <ul>
        <li>AI 추천 순위를 제품 품질이나 판매량 순위처럼 말하지 않습니다. GenRank.com은 이 서비스를 보증하지 않습니다.</li>
        <li>질문 하나의 합의는 카테고리 전체 1위를 뜻하지 않습니다. 카테고리 순위를 함께 보여 주는 이유입니다.</li>
        <li>AI 답변은 검색 결과와 모델 상태에 따라 주마다 달라집니다. 측정 주와 방법론 버전을 항상 함께 표기합니다.</li>
        <li>가격은 샘플이며 실제 결제 금액이 아닙니다. 결제 전 체크리스트로 한 번 더 확인하세요.</li>
      </ul>

      <h2 id="ai-tools">5. AI 도구 사용 명시</h2>
      <p>공모전 규정에 따라 AI 도구와 사람이 한 일의 범위를 나눠 적습니다.</p>
      <ul>
        <li>
          <b>AI 코딩 에이전트(Pickle)</b>: Next.js 코드·문구 초안, 데이터 정리 스크립트, Playwright 검증 스크립트, README 초안
          작성.
        </li>
        <li>
          <b>사람(조철범 · 하만코리아)</b>: 기획(사기 전 딱 한 번·예산 판정), 시안 C 디자인 기준(10px 무광 챔퍼·코발트{' '}
          <code>#006CE6</code>·Pretendard) 지정, 판정 규칙·표기 원칙 결정, 검수, 공모전 제출.
        </li>
        <li>
          <b>오픈소스·외부 자원</b>: Next.js·React(MIT), Pretendard 폰트(jsDelivr CDN, SIL OFL), 데이터 GenRank.com API v2.
        </li>
      </ul>

      <h2>6. 출처와 라이선스</h2>
      <p>
        <b>출처: GenRank.com</b> — GenRank.com 데이터는 약관 3조에 따라 출처를 밝히고 사용합니다. 이 서비스는 GenRank.com
        지수나 원자료를 데이터 상품처럼 재판매·전체 재배포하지 않으며, 질문·브랜드·카테고리마다 GenRank.com 원문 페이지로
        링크합니다.
      </p>
      <div className="source-links">
        <a href={genrankUrl.home} target="_blank" rel="noopener">
          GenRank.com 한국어 지수
        </a>
        <a href={genrankUrl.apiDocs} target="_blank" rel="noopener">
          API 문서
        </a>
        <Link href="/">홈으로</Link>
      </div>
      <p className="fineprint" style={{ marginTop: 16 }}>
        데이터 기준: 측정 주 {dateLabel(snapshot.weekStart)} ({snapshot.edition}주) · 방법론 v{snapshot.methodologyVersion} ·
        API {snapshot.apiVersion} · 스냅샷 생성 {snapshot.builtAt.slice(0, 10)} (KST)
      </p>
    </div>
  );
}
