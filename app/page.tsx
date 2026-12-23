import type { Metadata } from 'next';
import Link from 'next/link';
import PickForm from '@/components/PickForm';
import { snapshot, getModelShortName } from '@/lib/snapshot';
import { SCENARIOS, budgetLabel } from '@/lib/scenarios';
import { getPriceAdapter } from '@/lib/local-db';
import { SITE_URL, genrankUrl } from '@/lib/seo';
import { dateLabel } from '@/lib/format';

export const metadata: Metadata = {
  title: { absolute: '사기 전 딱 한 번 — AI 6곳이 같은 말을 하는지, 예산 한도로 판정' },
  description:
    '5만원, 10만원. 예산과 상황을 고르면 ChatGPT·네이버 AI 브리핑·네이버 AI탭·Claude·Gemini·구글 AI 개요 6곳이 어디까지 같은 브랜드를 말하는지 한 장으로 보여 주고 “오늘 살 딱 1개”를 정합니다. 출처: GenRank.com',
  alternates: { canonical: '/' },
  openGraph: {
    url: '/',
    title: '사기 전 딱 한 번 — AI 6곳 합의 판정',
    description: '예산과 상황을 고르면 AI 6곳의 합의·분열을 한 장으로. 오늘 살 딱 1개까지.',
    images: [{ url: '/og/home.png', width: 1200, height: 630, alt: '사기 전 딱 한 번 — AI 6곳 합의 판정' }],
  },
};

export default async function HomePage() {
  const prices = await getPriceAdapter();
  const formScenarios = SCENARIOS.map((s) => ({
    key: s.key,
    title: s.title,
    questionText: snapshot.scenarios[s.key].question.text,
    budgets: s.budgets,
    defaultBudget: s.defaultBudget,
  }));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: '사기 전 딱 한 번',
        url: `${SITE_URL}/`,
        inLanguage: 'ko-KR',
        description:
          '예산과 상황을 고르면 AI 6곳이 어디까지 합의하는지 한 장으로 보여 주고 오늘 살 1개를 정하는 의사결정 도구.',
        publisher: { '@type': 'Organization', name: '하만코리아' },
      },
      {
        '@type': 'WebApplication',
        name: '사기 전 딱 한 번',
        applicationCategory: 'ShoppingApplication',
        operatingSystem: 'All',
        url: `${SITE_URL}/`,
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' },
      },
    ],
  };

  return (
    <div className="page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="hero">
        <div className="hero-kicker">AI 6곳 합의 판정 · 예산 한도</div>
        <h1>
          사기 전
          <br />
          딱 한 번.
        </h1>
        <p className="lead">
          ChatGPT, 네이버 AI 브리핑, 네이버 AI탭, Claude, Gemini, 구글 AI 개요. 여섯 곳이 <b>같은 이름을 말하는지</b>,
          아니면 <b>서로 다른 소리를 하는지</b> 한 장으로 갈라 봅니다. 결론은 “오늘 살 1개”, 아니면 “오늘은 사지 마세요”.
        </p>
      </section>

      <section className="plate" aria-label="예산과 상황 선택">
        <PickForm scenarios={formScenarios} />
      </section>

      <section className="section">
        <div className="section-head">
          <h2 className="section-title">상황별 판정 바로가기</h2>
          <span className="section-sub">측정 주 {dateLabel(snapshot.weekStart)}</span>
        </div>
        <div className="pill-row">
          {SCENARIOS.map((s) => (
            <Link key={s.key} href={`/pick/${s.key}/${s.defaultBudget}/`} className="pill-link">
              {s.title} <span style={{ fontWeight: 600, color: 'var(--mute)', fontSize: 12 }}>&nbsp;{budgetLabel(s.defaultBudget)}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2 className="section-title">이 서비스의 세 가지 규칙</h2>
        </div>
        <div className="principles">
          <div className="principle">
            <div className="principle-num">01</div>
            <div>
              <b>순위표가 아니라 판정이다</b>
              <span>브랜드 순위를 다시 그리지 않습니다. 6곳의 답을 겹쳐 “오늘 사도 되는가”만 정합니다.</span>
            </div>
          </div>
          <div className="principle">
            <div className="principle-num">02</div>
            <div>
              <b>예산이 결론을 바꾼다</b>
              <span>
                합의 1위가 예산 밖이면 예산 안 대안으로, 대안도 없으면 “오늘은 보류”로 넘어갑니다. 시세는{' '}
                {prices.source === 'sample' ? '지글 어댑터 샘플' : prices.label}입니다.
              </span>
            </div>
          </div>
          <div className="principle">
            <div className="principle-num">03</div>
            <div>
              <b>근거를 그대로 펼친다</b>
              <span>
                AI 6곳의 답변 원문·인용 출처·측정 주·4주 추이를 숨기지 않고, GenRank.com 원문 페이지로 바로 연결합니다.
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="source-box">
          <div className="attr">출처: GenRank.com</div>
          <div>
            측정 주 {dateLabel(snapshot.weekStart)} ({snapshot.edition}주) · 방법론 v{snapshot.methodologyVersion} · 패널{' '}
            {snapshot.panelLabel} (
            {snapshot.models.map((m) => getModelShortName(m.modelId)).join(', ')}) · API {snapshot.apiVersion}
          </div>
          <div className="source-links">
            <a href={genrankUrl.home} target="_blank" rel="noopener">
              GenRank.com 한국어 지수
            </a>
            <a href={genrankUrl.apiDocs} target="_blank" rel="noopener">
              API 문서
            </a>
            <Link href="/about/">판정 방법과 한계</Link>
          </div>
          <div>
            GenRank.com 점수는 AI가 브랜드를 얼마나 자주·앞에서 말했는지 나타내는 지표이며, 제품 품질이나 판매량 순위가
            아닙니다. GenRank.com이 이 서비스를 보증하지 않습니다.
          </div>
        </div>
      </section>
    </div>
  );
}
