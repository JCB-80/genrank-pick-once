import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PickView, { buildPickMeta } from '@/components/PickView';
import { SCENARIOS, SCENARIO_MAP, budgetLabel } from '@/lib/scenarios';
import { snapshot } from '@/lib/snapshot';
import { pickPath, SITE_NAME } from '@/lib/seo';
import { verdictLabel } from '@/lib/consensus';

// 예산 칸(칩)마다 따로 열리는 주소를 만든다. 직접 입력한 예산은 가까운 칸으로 맞춘다.
export const dynamicParams = false;

export function generateStaticParams() {
  return SCENARIOS.flatMap((s) => s.budgets.map((b) => ({ scenario: s.key, budget: String(b) })));
}

type Props = { params: Promise<{ scenario: string; budget: string }> };

function parseBudget(raw: string): number | null {
  if (!/^\d{3,7}$/.test(raw)) return null;
  const n = Number(raw);
  if (n < 1000 || n > 5000000) return null;
  return n;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { scenario, budget: rawBudget } = await params;
  const sc = SCENARIO_MAP[scenario];
  const budget = parseBudget(rawBudget);
  if (!sc || !budget) return {};
  const { data, analysis, decision } = await buildPickMeta(sc, budget);
  const title = `${sc.title} ${budgetLabel(budget)} — ${decision.headline.split(' — ')[0]}, ${decision.stamp}`;
  const description = `${decision.stamp}: ${decision.subline} ${decision.budgetNote} · AI ${analysis.totalModels}곳 중 ${analysis.leader.surfacesThisWeek}곳 합의(${verdictLabel(analysis.verdict)}) · 출처: GenRank.com`;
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

export default async function PickBudgetPage({ params }: Props) {
  const { scenario, budget: rawBudget } = await params;
  const sc = SCENARIO_MAP[scenario];
  const budget = parseBudget(rawBudget);
  if (!sc || !budget || !snapshot.scenarios[sc.key]) notFound();
  return <PickView scenarioKey={sc.key} budget={budget} />;
}
