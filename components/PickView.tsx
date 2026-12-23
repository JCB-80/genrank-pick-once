import Link from 'next/link';
import LiveCheck from '@/components/LiveCheck';
import { snapshot, getModelShortName } from '@/lib/snapshot';
import { SCENARIOS, SCENARIO_MAP, budgetLabel, type ScenarioDef } from '@/lib/scenarios';
import { analyzeScenario, verdictLabel } from '@/lib/consensus';
import { decide, budgetText } from '@/lib/decision';
import { getPriceAdapter, getIngredientAdapter } from '@/lib/local-db';
import { genrankUrl, brandPath, categoryPath, pickPath, SITE_URL } from '@/lib/seo';
import { won, dateLabel, shortDate, plainText, excerpt, pct } from '@/lib/format';

export async function buildPickMeta(sc: ScenarioDef, budget: number) {
  const data = snapshot.scenarios[sc.key];
  const analysis = analyzeScenario(sc, data);
  const prices = await getPriceAdapter();
  const decision = decide(sc, analysis, budget, prices, data.weekStart);
  return { data, analysis, decision, prices };
}

export default async function PickView({ scenarioKey, budget }: { scenarioKey: string; budget: number }) {
  const sc = SCENARIO_MAP[scenarioKey];
  const { data, analysis, decision, prices } = await buildPickMeta(sc, budget);
  const ingredients = await getIngredientAdapter();
  const cat = snapshot.categories[sc.categoryKey];
  const leader = analysis.leader;
  const leaderBrand = snapshot.brands[leader.def.brandSlug];
  const pickFamily = decision.familyKey ? analysis.families.find((f) => f.def.key === decision.familyKey) ?? null : null;
  const pickBrand = pickFamily ? snapshot.brands[pickFamily.def.brandSlug] : leaderBrand;
  const verdictClass = decision.kind === 'skip' || decision.kind === 'hold' ? 'verdict-ink' : decision.kind === 'caution' || decision.kind === 'budget-alt' ? 'verdict-warn' : '';

  const otherBudgets = sc.budgets.filter((b) => b !== budget).map((b) => ({ b, d: decide(sc, analysis, b, prices, data.weekStart) }));
  const nextWeek = nextWeekStart(data.weekStart);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '사기 전 딱 한 번', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: cat.name_ko, item: `${SITE_URL}${categoryPath(cat.key)}` },
          { '@type': 'ListItem', position: 3, name: `${sc.title} · ${budgetText(budget)}`, item: `${SITE_URL}${pickPath(sc.key, budget)}` },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: `${sc.title} (예산 ${budgetText(budget)}), AI 6곳은 뭐라고 했나?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: `${decision.stamp}. ${decision.subline} ${decision.budgetNote}. 데이터: GenRank.com API v2, 측정 주 ${data.weekStart}, 방법론 v${data.methodologyVersion}. 출처: GenRank.com`,
            },
          },
          {
            '@type': 'Question',
            name: `원래 질문은?`,
            acceptedAnswer: { '@type': 'Answer', text: data.question.text },
          },
        ],
      },
    ],
  };

  const tazItem = pickFamily ? ingredients.items[pickFamily.def.label] ?? ingredients.items[pickBrand?.name ?? ''] : undefined;

  return (
    <div className="page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav className="crumbs" aria-label="위치">
        <Link href="/">사기 전 딱 한 번</Link>
        <span aria-hidden>›</span>
        <Link href={categoryPath(cat.key)}>{cat.name_ko}</Link>
        <span aria-hidden>›</span>
        <span>{sc.title}</span>
      </nav>

      <header className="pick-head">
        <div className="hero-kicker">예산 {budgetText(budget)} · AI {analysis.totalModels}곳 합의 판정</div>
        <h1>
          {sc.title}, {budgetLabel(budget)}이면?
        </h1>
        <p className="situation-text">{sc.situation}</p>
        <div className="qline">
          <b>GenRank.com 질문</b> · “{data.question.text}”
          <span className="qmeta">
            측정 주 {dateLabel(data.weekStart)} ({snapshot.edition}주) · 방법론 v{data.methodologyVersion} · 4주 창{' '}
            {shortDate(data.cellsWindow.fromWeek)}~{shortDate(data.cellsWindow.toWeek)}
          </span>
        </div>
      </header>

      <section className={`verdict ${verdictClass}`} aria-label="판정 결과" data-testid="verdict">
        <div className="verdict-top">
          <span className="stamp" data-testid="stamp">
            {decision.stamp}
          </span>
          <span className="verdict-agree">
            {verdictLabel(analysis.verdict)} · 이번 주 {leader.surfacesThisWeek}/{analysis.totalModels}곳 · 4주 {leader.surfaces4w}/
            {analysis.totalModels}곳
          </span>
        </div>
        <h2 data-testid="verdict-headline">{decision.headline}</h2>
        <p>{decision.subline}</p>
        <div className="meter" aria-label={`이번 주 ${analysis.totalModels}곳 중 ${leader.surfacesThisWeek}곳이 같은 이름을 말함`}>
          <span className="meter-dots" aria-hidden="true">
            {analysis.surfaces.map((s) => (
              <span key={s.modelId} className={`meter-dot ${leader.thisWeek[s.modelId] ? 'on' : ''}`}>
                {leader.thisWeek[s.modelId] ? '✓' : ''}
              </span>
            ))}
          </span>
          <span style={{ fontSize: 12, fontWeight: 700 }}>
            {analysis.totalModels}칸 중 {leader.surfacesThisWeek}칸이 ‘{leader.def.label}’을 말했습니다
          </span>
        </div>
        <div className="budget-line">
          <span>{decision.budgetNote}</span>
          {decision.altNote && <small>{decision.altNote}</small>}
          {prices.source === 'sample' && <small>{prices.label} 기준 가격대입니다. 실제 판매가가 아닙니다.</small>}
        </div>
      </section>

      <div className="pill-row" style={{ marginTop: 12 }} aria-label="예산 바꿔 보기">
        <span className="tag" style={{ alignSelf: 'center' }}>
          예산 바꾸기
        </span>
        {sc.budgets.map((b) => (
          <Link
            key={b}
            href={pickPath(sc.key, b)}
            className={b === budget ? 'cobalt pill-link' : 'pill-link'}
            aria-current={b === budget ? 'page' : undefined}
          >
            {budgetLabel(b)}
          </Link>
        ))}
      </div>

      <section className="section" aria-labelledby="surfaces-title">
        <div className="section-head">
          <h2 className="section-title" id="surfaces-title">
            AI 6곳, 이번 주에 뭐라고 했나
          </h2>
          <span className="section-sub">1순위 기준 · 원문 펼침</span>
        </div>
        <div className="surfaces">
          {analysis.surfaces.map((s) => {
            const match = s.matchedFamily ? leader.def.key === s.matchedFamily : false;
            const fam = s.matchedFamily ? analysis.families.find((f) => f.def.key === s.matchedFamily) : null;
            const m4 = fam ? fam.mentionsByModel4w[s.modelId] ?? 0 : 0;
            const text = s.responseText ? plainText(s.responseText) : '';
            return (
              <div className="surface" key={s.modelId} data-testid={`surface-${s.modelId}`}>
                <div className="surface-name">{s.short}</div>
                <div className="surface-pick">
                  {s.topPick ? (
                    <>
                      <span className={match ? 'agree' : undefined}>{s.topPick.name}</span>
                      <small>
                        {match
                          ? `합의 후보 ‘${leader.def.label}’ 계열 · 4주 ${m4}회 언급`
                          : leader.thisWeek[s.modelId]
                            ? `1순위는 다른 이름 · 답변에 ‘${leader.def.label}’ ${leader.thisWeek[s.modelId].rank}순위로 언급`
                            : `다른 이름 · ${s.short}의 1순위`}
                        {s.picks.length > 1 ? ` · 이 답변에서 ${s.picks.length}개 브랜드 언급` : ''}
                      </small>
                    </>
                  ) : (
                    <>
                      <span>브랜드를 꺼내지 않음</span>
                      <small>{s.short} 답변에 추천 브랜드가 없었습니다</small>
                    </>
                  )}
                </div>
                <span className={`surface-rank ${match ? '' : 'dim'}`}>{s.topPick ? `${s.topPick.rank}순위` : '없음'}</span>
                {text && (
                  <details>
                    <summary>
                      {s.short} 답변 원문·인용 {s.citationCount}건 {s.topDomains.length ? `(${s.topDomains.slice(0, 2).join(', ')})` : ''}
                    </summary>
                    <div className="answer-text">{text}</div>
                    {s.citationCount > 0 && (
                      <div className="answer-cites">
                        {analysis.citations
                          .filter((c) => c.models.includes(s.modelId))
                          .slice(0, 6)
                          .map((c) => (
                            <a key={c.url} href={c.url} target="_blank" rel="noopener nofollow">
                              {c.title}
                              <span>{c.domain}</span>
                            </a>
                          ))}
                      </div>
                    )}
                  </details>
                )}
              </div>
            );
          })}
        </div>
        {sc.capNote && <p className="fineprint" style={{ marginTop: 8 }}>{sc.capNote}</p>}
      </section>

      <section className="section" aria-labelledby="why-title">
        <div className="section-head">
          <h2 className="section-title" id="why-title">
            왜 이 판정인가
          </h2>
          <span className="section-sub">근거 숫자와 원문</span>
        </div>
        <dl className="facts">
          <div className="fact">
            <dt>이번 주 합의</dt>
            <dd>
              <b>
                {analysis.totalModels}곳 중 {leader.surfacesThisWeek}곳
              </b>{' '}
              이 ‘{leader.def.label}’을 언급 · {verdictLabel(analysis.verdict)}
              <small>
                {analysis.agreeModels.length > 0 && `찬성: ${analysis.agreeModels.map(getModelShortName).join(', ')}`}
                {analysis.disagreeModels.length > 0 && ` / 이탈·미언급: ${analysis.disagreeModels.map(getModelShortName).join(', ')}`}
              </small>
            </dd>
          </div>
          <div className="fact">
            <dt>4주 추이</dt>
            <dd>
              <b>
                {leader.surfaces4w}곳 · {leader.mentions4w}회
              </b>{' '}
              언급 ({shortDate(data.cellsWindow.fromWeek)}~{shortDate(data.cellsWindow.toWeek)})
              <small>4주 창에서 퇴역한 서비스(구글 AI 모드·Copilot)는 빼고 현재 패널 6곳만 셉니다.</small>
            </dd>
          </div>
          <div className="fact">
            <dt>반대 의견</dt>
            <dd>
              {analysis.disagreeModels.length === 0
                ? '6곳 모두 같은 이름을 말했습니다.'
                : analysis.disagreeModels
                    .map((id) => {
                      const s = analysis.surfaces.find((x) => x.modelId === id);
                      return `${getModelShortName(id)} → ${s?.topPick ? s.topPick.name : '브랜드 없음'}`;
                    })
                    .join(' / ')}
              <small>이탈 의견은 아래 ‘AI 6곳’ 단락의 원문에서 확인할 수 있습니다.</small>
            </dd>
          </div>
          {pickBrand && pickBrand.categories[0] && (
            <div className="fact">
              <dt>카테고리 순위</dt>
              <dd>
                <b>
                  {pickBrand.categories[0].name} {pickBrand.categories[0].rank}위
                </b>{' '}
                / {pickBrand.categories[0].total.toLocaleString('ko-KR')}개 브랜드
                <small>
                  한 질문의 합의가 카테고리 전체 1위를 뜻하지는 않습니다.{' '}
                  <Link href={brandPath(pickBrand.slug)} style={{ textDecoration: 'underline' }}>
                    {pickBrand.name} 4주 기록 보기
                  </Link>
                </small>
              </dd>
            </div>
          )}
          {decision.kind === 'budget-alt' && (
            <div className="fact">
              <dt>예산 판단</dt>
              <dd>
                합의 1위 ‘{leader.def.label}’까지 <b>{won(Math.max(0, decision.gapToLeader))}</b> 부족
                <small>예산을 올릴 수 있으면 합의 1위를, 지금 예산을 지키려면 이 대안을 고르세요.</small>
              </dd>
            </div>
          )}
        </dl>
      </section>

      <section className="section" aria-labelledby="budget-title">
        <div className="section-head">
          <h2 className="section-title" id="budget-title">
            예산을 바꾸면 결론도 바뀐다
          </h2>
          <span className="section-sub">같은 질문·같은 판, 다른 예산</span>
        </div>
        <div className="budget-compare">
          {SCENARIOS.length > 0 &&
            [budget, ...otherBudgets.map((x) => x.b)].sort((a, b) => a - b).map((b) => {
              const d = b === budget ? decision : otherBudgets.find((x) => x.b === b)?.d ?? decision;
              const p = d.price;
              return (
                <Link key={b} href={pickPath(sc.key, b)} className={`bc-row ${b === budget ? 'active' : ''}`}>
                  <span className="bc-name">
                    {budgetLabel(b)} → {d.stamp}: {d.kind === 'skip' || d.kind === 'hold' ? d.headline : d.headline.split(' — ')[0]}
                    <small>{d.kind === 'skip' || d.kind === 'hold' ? d.subline : d.familyKey ? d.budgetNote : ''}</small>
                  </span>
                  <span className="bc-price">
                    {p ? `${won(p.min)}~` : '구매 안 함'}
                    {prices.source === 'sample' && p && <small>샘플 시세</small>}
                  </span>
                </Link>
              );
            })}
        </div>
      </section>

      <section className="section" aria-labelledby="local-title">
        <div className="section-head">
          <h2 className="section-title" id="local-title">
            GenRank 밖 데이터 한 겹
          </h2>
          <span className="section-sub">{prices.source === 'sample' ? '어댑터 샘플 표기' : '실서버 연동'}</span>
        </div>
        <div className="budget-compare">
          {analysis.families.map((f) => {
            const p = prices.items[`${sc.key}:${f.def.key}`];
            if (!p) return null;
            return (
              <div key={f.def.key} className={`bc-row ${decision.familyKey === f.def.key ? 'active' : ''}`}>
                <span className="bc-name">
                  {f.def.product}
                  <small>
                    {f.def.label} · 이번 주 {f.surfacesThisWeek}/{analysis.totalModels}곳 · 4주 {f.mentions4w}회 · {p.unit}
                  </small>
                </span>
                <span className="bc-price">
                  {won(p.min)}~{won(p.max)}
                  <small>{prices.source === 'sample' ? '지글 시세 샘플' : '지글 시세'}</small>
                </span>
              </div>
            );
          })}
        </div>
        <p className="fineprint" style={{ marginTop: 6 }}>
          {prices.label}: {prices.note}
        </p>

        {tazItem && (
          <div className="plate" style={{ marginTop: 12 }}>
            <div className="section-head" style={{ marginBottom: 6 }}>
              <h3 className="section-title" style={{ fontSize: 15 }}>
                전성분 체크 — {tazItem.product}
              </h3>
              <span className={`tag ${ingredients.source === 'sample' ? 'tag-warn' : 'tag-cobalt'}`}>
                {ingredients.source === 'sample' ? '따즈 어댑터 샘플' : '따즈 전성분'}
              </span>
            </div>
            <dl className="facts">
              {tazItem.signals.map((s) => (
                <div className="fact" key={s.label}>
                  <dt>{s.label}</dt>
                  <dd>
                    <b>{s.value}</b>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="fineprint" style={{ marginTop: 8 }}>
              {tazItem.tip} · {ingredients.note}
            </p>
          </div>
        )}
      </section>

      <section className="section" aria-labelledby="check-title">
        <div className="section-head">
          <h2 className="section-title" id="check-title">
            결제 전 3분 체크리스트
          </h2>
          <span className="section-sub">{sc.title}</span>
        </div>
        <div className="checklist">
          {sc.checklist.map((c) => (
            <div className="check-item" key={c}>
              <span className="check-box" aria-hidden="true" />
              <span>{c}</span>
            </div>
          ))}
        </div>
      </section>

      {analysis.citations.length > 0 && (
        <section className="section" aria-labelledby="cite-title">
          <div className="section-head">
            <h2 className="section-title" id="cite-title">
              AI 6곳이 인용한 출처
            </h2>
            <span className="section-sub">GenRank.com이 기록한 답변 인용</span>
          </div>
          <div className="cites">
            {analysis.citations.slice(0, 12).map((c) => (
              <a key={c.url} href={c.url} target="_blank" rel="noopener nofollow" className="cite">
                <b>{c.title}</b>
                <small>
                  {c.domain} · {c.models.map(getModelShortName).join(', ')}
                </small>
              </a>
            ))}
          </div>
        </section>
      )}

      <section className="source-box" aria-label="출처와 원문 링크">
        <div className="attr">출처: GenRank.com</div>
        <div>
          이 페이지의 모든 AI 추천·언급 숫자는 GenRank.com API v2에서 받은 것입니다. 측정 주{' '}
          <b>{dateLabel(data.weekStart)}</b>, 다음 측정 주 {dateLabel(nextWeek)}. GenRank.com 점수는 AI가 브랜드를 얼마나
          자주·앞에서 말했는지를 잰 지표이며 제품 품질·판매 순위가 아닙니다.
        </div>
        <div className="source-links">
          <a href={genrankUrl.question(data.question.slug)} target="_blank" rel="noopener">
            GenRank.com 질문 원문 “{data.question.text}”
          </a>
          {analysis.families.map((f) => (
            <a key={f.def.key} href={genrankUrl.brand(f.def.brandSlug)} target="_blank" rel="noopener">
              {f.def.label} 페이지
            </a>
          ))}
          <a href={genrankUrl.category(cat.key)} target="_blank" rel="noopener">
            {cat.name_ko} 순위
          </a>
        </div>
        <LiveCheck questionSlug={data.question.slug} pageWeekStart={data.weekStart} />
      </section>

      <section className="section">
        <div className="section-head">
          <h2 className="section-title">다른 상황도 한 장으로</h2>
        </div>
        <div className="jump-list">
          {SCENARIOS.filter((s) => s.key !== sc.key).map((s) => (
            <Link key={s.key} href={pickPath(s.key, s.defaultBudget)} className="jump">
              <b>{s.title}</b>
              <span>
                {excerpt(snapshot.scenarios[s.key].question.text, 24)} · {budgetLabel(s.defaultBudget)}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <p className="fineprint">
          {cat.name_ko} · {cat.questions}개 질문 · {cat.brands.toLocaleString('ko-KR')}개 브랜드 ·{' '}
          {pct(leader.mentions4w / Math.max(1, leader.surfaces4w * 4))} 4주 언급률(모델·회차 기준) ·{' '}
          <Link href="/about/" style={{ textDecoration: 'underline' }}>
            판정 방법과 한계
          </Link>
        </p>
      </section>
    </div>
  );
}

function nextWeekStart(weekStart: string): string {
  const [y, m, d] = weekStart.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + 7));
  return dt.toISOString().slice(0, 10);
}
