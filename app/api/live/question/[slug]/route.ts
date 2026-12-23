import { NextResponse } from 'next/server';
import { SCENARIOS } from '@/lib/scenarios';
import { snapshot } from '@/lib/snapshot';
import { fetchQuestionLive } from '@/lib/genrank-live';
import { analyzeScenario, verdictLabel } from '@/lib/consensus';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return SCENARIOS.map((s) => ({ slug: snapshot.scenarios[s.key].question.slug }));
}

/**
 * GET /api/live/question/{question-slug}
 * 서버에서만 GENRANK_API_KEY 를 읽어 최신 판을 확인한다. 응답에는 키가 들어가지 않는다.
 * 정적 배포(GitHub Pages)에서는 빌드 시점의 스냅샷 요약이 구워진다.
 */
export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const scenario = SCENARIOS.find((s) => snapshot.scenarios[s.key].question.slug === slug);
  if (!scenario) {
    return NextResponse.json({ error: '이 질문은 이 서비스의 상황 6개에 없습니다.', code: 'NOT_FOUND' }, { status: 404 });
  }
  const live = await fetchQuestionLive(scenario.key, slug);
  const analysis = analyzeScenario(scenario, live.data);
  return NextResponse.json(
    {
      questionSlug: slug,
      source: live.source,
      weekStart: live.weekStart,
      methodologyVersion: live.methodologyVersion,
      verdict: analysis.verdict,
      verdictLabel: verdictLabel(analysis.verdict),
      leader: {
        key: analysis.leader.def.key,
        label: analysis.leader.def.label,
        surfacesThisWeek: analysis.leader.surfacesThisWeek,
        surfaces4w: analysis.leader.surfaces4w,
        totalModels: analysis.totalModels,
      },
      attribution: '출처: GenRank.com',
      quota: live.quotaNote ?? null,
    },
    { headers: { 'Cache-Control': 'public, max-age=300, s-maxage=600', 'X-GenRank-Source': live.source } },
  );
}
