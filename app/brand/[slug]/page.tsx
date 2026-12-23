import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { snapshot, getModelShortName } from '@/lib/snapshot';
import { SCENARIOS, budgetLabel } from '@/lib/scenarios';
import { analyzeScenario } from '@/lib/consensus';
import { decide } from '@/lib/decision';
import { getPriceAdapter } from '@/lib/local-db';
import { genrankUrl, brandPath, categoryPath, pickPath, SITE_NAME } from '@/lib/seo';
import { dateLabel, shortDate, pct } from '@/lib/format';
import { brandUrlSlug, genrankSlugFromUrl } from '@/lib/slugs';

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(snapshot.brands).map((slug) => ({ slug: brandUrlSlug(slug) }));
}

type Props = { params: Promise<{ slug: string }> };

function brandFromParam(param: string) {
  const genrankSlug = genrankSlugFromUrl(param);
  return snapshot.brands[genrankSlug];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const b = brandFromParam(slug);
  if (!b) return {};
  const top = b.categories[0];
  const title = `${b.name} — AI 언급 4주 기록${top ? ` (${top.name} ${top.rank}위)` : ''}`;
  const description = `${b.name}${b.description ? `: ${b.description}` : ''} GenRank.com 측정 주 ${snapshot.weekStart} · ${top ? `${top.name} ${top.rank}/${top.total.toLocaleString('ko-KR')}위, ` : ''}4주 언급 ${top ? `${top.mentions4w}회` : '-'} · 출처: GenRank.com`;
  const path = brandPath(b.slug);
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'profile',
      url: path,
      siteName: SITE_NAME,
      locale: 'ko_KR',
      title,
      description,
      images: [{ url: '/og/home.png', width: 1200, height: 630, alt: b.name }],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/og/home.png'] },
  };
}

export default async function BrandPage({ params }: Props) {
  const { slug } = await params;
  const b = brandFromParam(slug);
  if (!b) notFound();
  const prices = await getPriceAdapter();
  const top = b.categories[0];
  const crumbCat = b.categories.find((c) => snapshot.categories[c.key]) ?? null;

  // 이 브랜드가 등장하는 상황 판정
  const appears = await Promise.all(
    SCENARIOS.filter((sc) => sc.families.some((f) => f.brandSlug === b.slug)).map(async (sc) => {
      const data = snapshot.scenarios[sc.key];
      const analysis = analyzeScenario(sc, data);
      const budget = sc.defaultBudget;
      const decision = decide(sc, analysis, budget, prices, data.weekStart);
      const fam = analysis.families.find((f) => f.def.brandSlug === b.slug)!;
      return { sc, budget, decision, fam, analysis };
    }),
  );

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: { '@type': 'Brand', name: b.name, url: `${genrankUrl.brand(b.slug)}`, ...(b.website ? { sameAs: `https://${b.site?.host ?? b.website}` } : {}) },
    isPartOf: { '@type': 'WebSite', name: SITE_NAME },
    about: b.description ?? undefined,
  };

  return (
    <div className="page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="crumbs" aria-label="위치">
        <Link href="/">사기 전 딱 한 번</Link>
        <span aria-hidden>›</span>
        {crumbCat ? (
          <>
            <Link href={categoryPath(crumbCat.key)}>{crumbCat.name}</Link>
            <span aria-hidden>›</span>
          </>
        ) : null}
        <span>{b.name}</span>
      </nav>

      <header className="brand-head">
        <div className="hero-kicker">GenRank.com 브랜드 4주 기록 · 측정 주 {snapshot.weekStart}</div>
        <h1>{b.name}</h1>
        {b.description && <p className="brand-desc">{b.description}</p>}
        <div className="pill-row" style={{ marginTop: 12 }}>
          {top && (
            <span className="tag tag-cobalt">
              {top.name} {top.rank}위 / {top.total.toLocaleString('ko-KR')}
            </span>
          )}
          {b.website && (
            <a className="pill-link" href={`https://${b.site?.host ?? b.website}`} target="_blank" rel="noopener nofollow">
              공식 사이트 {b.site?.host ?? b.website}
            </a>
          )}
        </div>
      </header>

      {appears.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2 className="section-title">이 브랜드가 나온 상황 판정</h2>
            <span className="section-sub">예산별 주소로 연결</span>
          </div>
          <div className="jump-list">
            {appears.map(({ sc, budget, decision, fam, analysis }) => (
              <Link key={sc.key} href={pickPath(sc.key, budget)} className="jump">
                <b>
                  {sc.title} · {budgetLabel(budget)} → {decision.headline.startsWith(fam.def.label) ? decision.stamp : decision.stamp + ' (예산 밖)'}
                </b>
                <span>
                  이번 주 {fam.surfacesThisWeek}/{analysis.totalModels}곳 · 4주 {fam.mentions4w}회
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <div className="section-head">
          <h2 className="section-title">카테고리별 순위</h2>
          <span className="section-sub">GenRank.com 점수 · 4주 언급</span>
        </div>
        <div className="rank-list">
          {b.categories.map((c) => (
            <div key={c.key} className="rank-row">
              <span className="rank-num">{c.rank}위</span>
              <span className="rank-name">
                {snapshot.categories[c.key] ? <Link href={categoryPath(c.key)}>{c.name}</Link> : c.name}
                <span style={{ color: 'var(--mute)', fontWeight: 600, fontSize: 12 }}> / {c.total.toLocaleString('ko-KR')}개</span>
              </span>
              <span className="rank-score">
                {c.score.toFixed(1)}점 · 4주 {c.mentions4w}회
              </span>
            </div>
          ))}
        </div>
      </section>

      {b.trend.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2 className="section-title">최근 4주 순위 추이</h2>
            <span className="section-sub">주차는 일요일 시작</span>
          </div>
          <div className="trend">
            {(() => {
              const weeks = [...new Set(b.trend.flatMap((t) => t.points.map((p) => p.weekStart)))].sort().slice(-4);
              return (
                <>
                  <div className="trend-row">
                    <span />
                    {weeks.map((w) => (
                      <span key={w} className="trend-head">
                        {Number(w.slice(5, 7))}/{Number(w.slice(8, 10))}
                      </span>
                    ))}
                  </div>
                  {b.trend.map((t) => (
                    <div className="trend-row" key={t.category.key}>
                      <b>{t.category.name}</b>
                      {weeks.map((w) => {
                        const p = t.points.find((x) => x.weekStart === w);
                        return (
                          <span
                            key={w}
                            className={`trend-cell ${w === weeks[weeks.length - 1] ? 'now' : ''}`}
                            title={p ? `${p.weekStart} · ${p.total}개 중 ${p.rank}위` : '기록 없음'}
                          >
                            {p ? `${p.rank}위` : '–'}
                          </span>
                        );
                      })}
                    </div>
                  ))}
                </>
              );
            })()}
          </div>
          <p className="fineprint" style={{ marginTop: 6 }}>
            최근 4주 창 {shortDate(snapshot.weekStart)} 기준. 순위가 낮아졌다 올랐다는 건 AI 답변의 이름 언급이 그만큼 흔들렸다는
            뜻입니다.
          </p>
        </section>
      )}

      {b.questions.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2 className="section-title">질문별 AI 6곳 언급</h2>
            <span className="section-sub">4주 포함률 · 평균 순위</span>
          </div>
          <div className="cites">
            {b.questions.slice(0, 6).map((q) => (
              <a key={q.slug} href={genrankUrl.question(q.slug)} target="_blank" rel="noopener" className="cite">
                <b>{q.text}</b>
                <small>
                  4주 포함률 {pct(q.inclusionRate4w)} · 평균 {q.meanRank ? `${q.meanRank.toFixed(1)}위` : '순위 없음'} ·{' '}
                  {q.models
                    .filter((m) => m.mentions > 0)
                    .map((m) => `${getModelShortName(m.modelId)} ${m.mentions}/${m.trials}`)
                    .join(' · ') || '최근 4주 언급 없음'}
                </small>
              </a>
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <div className="section-head">
          <h2 className="section-title">같이 불리는 브랜드</h2>
        </div>
        <div className="pill-row">
          {b.coMentions.map((c) => (
            <span key={c.id} className="tag" style={{ padding: '8px 10px', fontSize: 12 }}>
              {c.name} · {c.answers}답변
            </span>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2 className="section-title">답변이 인용한 출처</h2>
        </div>
        <div className="cites">
          {b.sources.map((s) => (
            <div key={s.domain} className="cite">
              <b>{s.domain}</b>
              <small>
                {s.type} · {s.answers}답변 · {s.surfaces}곳
              </small>
            </div>
          ))}
        </div>
      </section>

      <section className="source-box">
        <div className="attr">출처: GenRank.com</div>
        <div>
          측정 주 {dateLabel(snapshot.weekStart)} · 방법론 v{snapshot.methodologyVersion} · API {snapshot.apiVersion}. 이
          기록은 AI가 브랜드 이름을 얼마나 자주·앞에서 말했는지의 기록이며, 제품 품질·판매 순위가 아닙니다.
        </div>
        <div className="source-links">
          <a href={genrankUrl.brand(b.slug)} target="_blank" rel="noopener">
            GenRank.com {b.name} 원문 프로필
          </a>
          {top && (
            <a href={genrankUrl.category(top.key)} target="_blank" rel="noopener">
              {top.name} 순위
            </a>
          )}
        </div>
      </section>
    </div>
  );
}
