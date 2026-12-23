import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PickView, { buildPickMeta } from '@/components/PickView';
import { SCENARIOS, SCENARIO_MAP, budgetLabel } from '@/lib/scenarios';
import { snapshot } from '@/lib/snapshot';
import { absoluteUrl, pickPath, SITE_NAME } from '@/lib/seo';
import { verdictLabel } from '@/lib/consensus';

export const dynamicParams = false;

export function generateStaticParams() {
  return SCENARIOS.map((s) => ({ scenario: s.key }));
}

type Props = { params: Promise<{ scenario: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { scenario } = await params;
  const sc = SCENARIO_MAP[scenario];
  if (!sc) return {};
  const budget = sc.defaultBudget;
  const { data, analysis, decision } = await buildPickMeta(sc, budget);
  const title = `${sc.title} ${budgetLabel(budget)} — AI 6곳 중 ${analysis.leader.surfacesThisWeek}곳 합의, ${decision.stamp}`;
  const description = `${decision.headline}. ${decision.subline} ${decision.budgetNote} · GenRank.com 측정 주 ${data.weekStart}, 방법론 v${data.methodologyVersion} · 출처: GenRank.com`;
  const canonical = pickPath(sc.key, budget);
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: 'article',
      url: canonical,
      siteName: SITE_NAME,
      locale: 'ko_KR',
      title,
      description,
      images: [{ url: `/og/${sc.key}.png`, width: 1200, height: 630, alt: `${sc.title} — ${decision.stamp}` }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [`/og/${sc.key}.png`] },
    other: {
      'genrank:week_start': data.weekStart,
      'genrank:question': data.question.slug,
      'genrank:verdict': verdictLabel(analysis.verdict),
    },
  };
}

export default async function PickDefaultPage({ params }: Props) {
  const { scenario } = await params;
  const sc = SCENARIO_MAP[scenario];
  if (!sc || !snapshot.scenarios[sc.key]) notFound();
  return <PickView scenarioKey={sc.key} budget={sc.defaultBudget} />;
}
