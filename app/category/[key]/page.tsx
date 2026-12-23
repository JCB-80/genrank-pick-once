import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { snapshot } from '@/lib/snapshot';
import { SCENARIOS, budgetLabel } from '@/lib/scenarios';
import { analyzeScenario } from '@/lib/consensus';
import { genrankUrl, categoryPath, brandPath, pickPath, SITE_NAME } from '@/lib/seo';
import { dateLabel } from '@/lib/format';

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(snapshot.categories).map((key) => ({ key }));
}

type Props = { params: Promise<{ key: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { key } = await params;
  const c = snapshot.categories[key];
  if (!c) return {};
  const title = `${c.name_ko} — AI 6곳 추천 순위와 이 카테고리에서 살 것인가`;
  const description = `GenRank.com ${c.name_ko} 지수(측정 주 ${snapshot.weekStart}, 방법론 v${snapshot.methodologyVersion}). 질문 ${c.questions}개, 브랜드 ${c.brands.toLocaleString('ko-KR')}개. 아산 아빠의 예산별 판정으로 연결합니다. 출처: GenRank.com`;
  const path = categoryPath(key);
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      url: path,
      siteName: SITE_NAME,
      locale: 'ko_KR',
      title,
      description,
      images: [{ url: '/og/home.png', width: 1200, height: 630, alt: c.name_ko }],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/og/home.png'] },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { key } = await params;
  const c = snapshot.categories[key];
  if (!c) notFound();
  const rows = c.rankings?.rows ?? [];

  const scenarios = SCENARIOS.filter((s) => s.categoryKey === key).map((sc) => {
    const analysis = analyzeScenario(sc, snapshot.scenarios[sc.key]);
    return { sc, analysis };
  });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${c.name_ko} — GenRank.com 지수`,
    url: `${SITE_NAME}`,
    about: { '@type': 'Thing', name: c.name_ko },
    isBasedOn: genrankUrl.category(key),
  };

  return (
    <div className="page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="crumbs" aria-label="위치">
        <Link href="/">사기 전 딱 한 번</Link>
        <span aria-hidden>›</span>
        <span>{c.name_ko}</span>
      </nav>

      <header className="cat-head">
        <div className="hero-kicker">GenRank.com 지수 · 측정 주 {dateLabel(c.rankings?.weekStart ?? snapshot.weekStart)}</div>
        <h1>{c.name_ko}</h1>
        <p className="brand-desc">
          질문 {c.questions}개 · 브랜드 {c.brands.toLocaleString('ko-KR')}개 · 방법론 v{snapshot.methodologyVersion}. 아래 순위는
          이 카테고리 질문 전체를 합친 GenRank.com 점수 순위입니다.
        </p>
      </header>

      {scenarios.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2 className="section-title">이 카테고리의 상황 판정</h2>
            <span className="section-sub">예산별로 결론이 달라집니다</span>
          </div>
          <div className="jump-list">
            {scenarios.map(({ sc, analysis }) => (
              <Link key={sc.key} href={pickPath(sc.key, sc.defaultBudget)} className="jump">
                <b>
                  {sc.title} · {budgetLabel(sc.defaultBudget)}
                </b>
                <span>
                  “{snapshot.scenarios[sc.key].question.text}” · {analysis.leader.def.label} {analysis.leader.surfacesThisWeek}/
                  {analysis.totalModels}곳
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <div className="section-head">
          <h2 className="section-title">GenRank.com {c.name_ko} 상위 {rows.length}개</h2>
          <span className="section-sub">이번 주 · 지난주 대비</span>
        </div>
        <div className="rank-list">
          {rows.map((r) => {
            const inHouse = !!snapshot.brands[r.slug];
            const diff = r.previousRank ? r.previousRank - r.rank : null;
            return (
              <div key={r.id} className="rank-row">
                <span className="rank-num">{r.rank}</span>
                <span className="rank-name">
                  {inHouse ? <Link href={brandPath(r.slug)}>{r.name}</Link> : r.name}
                </span>
                <span className="rank-score">
                  {r.score.toFixed(1)}점{' '}
                  {diff !== null && diff !== 0 && (
                    <span className={diff > 0 ? 'up' : 'down'}>
                      {diff > 0 ? `▲${diff}` : `▼${-diff}`}
                    </span>
                  )}
                </span>
              </div>
            );
          })}
        </div>
        <p className="fineprint" style={{ marginTop: 6 }}>
          GenRank.com 점수는 같은 카테고리·같은 주 안에서만 비교합니다. 순위는 AI가 이름을 자주·앞에서 말했는지의 기록이며,
          품질이나 판매량 순위가 아닙니다.
        </p>
      </section>

      <section className="source-box">
        <div className="attr">출처: GenRank.com</div>
        <div>
          측정 주 {dateLabel(c.rankings?.weekStart ?? snapshot.weekStart)} ({snapshot.edition}주) · 방법론 v
          {snapshot.methodologyVersion} · API {snapshot.apiVersion}
        </div>
        <div className="source-links">
          <a href={genrankUrl.category(key)} target="_blank" rel="noopener">
            GenRank.com {c.name_ko} 원문 순위
          </a>
          <a href={genrankUrl.home} target="_blank" rel="noopener">
            GenRank.com 한국어 지수
          </a>
        </div>
      </section>
    </div>
  );
}
