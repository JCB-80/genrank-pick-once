import type { ConsensusAnalysis, FamilyStat } from './consensus';
import type { ScenarioDef } from './scenarios';
import type { PriceAdapter, PriceItem } from './local-db';
import { won } from './format';

export type DecisionKind = 'buy' | 'caution' | 'budget-alt' | 'hold' | 'skip';

export interface Decision {
  kind: DecisionKind;
  stamp: string;
  headline: string;
  subline: string;
  familyKey: string | null;
  leaderKey: string;
  price: PriceItem | null;
  budgetNote: string;
  altNote: string | null;
  reasons: string[];
  /** 합의 1위를 예산 안에 넣으려면 더 필요한 돈 (0이면 이미 안) */
  gapToLeader: number;
  compareKey: string | null;
}

export function budgetText(budget: number): string {
  if (budget >= 10000) {
    const man = budget / 10000;
    return Number.isInteger(man) ? `${man}만원` : `${Math.floor(man)}만 ${won(budget % 10000)}`;
  }
  return won(budget);
}

export function pickQuoteModel(sc: ScenarioDef): string | undefined {
  return sc.answerQuoteModel;
}

export function decide(sc: ScenarioDef, analysis: ConsensusAnalysis, budget: number, prices: PriceAdapter, weekStart: string): Decision {
  const priceOf = (f: FamilyStat): PriceItem | null => prices.items[`${sc.key}:${f.def.key}`] ?? null;
  const orderIdx = new Map(analysis.families.map((f, i) => [f.def.key, i]));
  const leader = analysis.leader;
  const leaderPrice = priceOf(leader);
  const verdict = analysis.verdict;

  const baseReasons = [
    `이번 주 GenRank.com 측정(${weekStart})에서 AI ${analysis.totalModels}곳 중 ${leader.surfacesThisWeek}곳이 ‘${leader.def.label}’을 추천`,
    `최근 4주 창에서는 ${leader.surfaces4w}곳에서 총 ${leader.mentions4w}회 언급`,
    leader.def.oneLine,
  ];

  // 1) 합의 없음 → 오늘은 사지 않는다
  if (verdict === 'none') {
    const altNote = leaderPrice
      ? `그래도 산다면 4주 언급이 가장 꾸준한 ‘${leader.def.label}’ — 샘플 시세 ${won(leaderPrice.min)}~${won(leaderPrice.max)}.`
      : null;
    return {
      kind: 'skip',
      stamp: '오늘은 사지 마세요',
      headline: 'AI 6곳이 서로 다른 이름을 말했습니다',
      subline: `가장 많이 겹친 후보도 ${leader.surfacesThisWeek}곳뿐. 지금 사면 당신의 선택이 아니라 AI 한 곳의 취향입니다.`,
      familyKey: null,
      leaderKey: leader.def.key,
      price: null,
      budgetNote: `예산 ${budgetText(budget)}과 상관없이, 이 질문은 오늘 보류가 맞습니다.`,
      altNote,
      reasons: baseReasons,
      gapToLeader: leaderPrice ? Math.max(0, leaderPrice.min - budget) : 0,
      compareKey: null,
    };
  }

  const leaderFits = !!leaderPrice && leaderPrice.min <= budget;

  // 2) 합의는 있는데 예산이 모자란다 → 예산 안 대안 찾기
  if (!leaderFits) {
    const gap = leaderPrice ? leaderPrice.min - budget : 0;
    const alt = analysis.families
      .filter((f) => f.def.key !== leader.def.key)
      .map((f) => ({ f, p: priceOf(f) }))
      .filter((x): x is { f: FamilyStat; p: PriceItem } => !!x.p && x.p.min <= budget)
      .sort((a, b) => b.f.surfacesThisWeek - a.f.surfacesThisWeek || (orderIdx.get(a.f.def.key) ?? 9) - (orderIdx.get(b.f.def.key) ?? 9))[0];

    if (alt) {
      return {
        kind: 'budget-alt',
        stamp: '예산 맞춤 대안',
        headline: `${alt.f.def.label} — ${alt.f.def.product}`,
        subline: `합의 1위 ‘${leader.def.label}’은 샘플 ${won(leaderPrice!.min)}부터. 예산 ${budgetText(budget)}보다 ${won(gap)} 부족해, 예산 안으로 고르면 이쪽입니다.`,
        familyKey: alt.f.def.key,
        leaderKey: leader.def.key,
        price: alt.p,
        budgetNote: `예산 ${budgetText(budget)} 안 · 샘플 시세 ${won(alt.p.min)}~${won(alt.p.max)} (${alt.p.unit})`,
        altNote: `${won(gap)}만 더 보태면 합의 1위 ‘${leader.def.label}’(${won(leaderPrice!.min)}~).`,
        reasons: [
          `합의 1위는 ‘${leader.def.label}’이지만 예산 밖 (샘플 최저 ${won(leaderPrice!.min)})`,
          `예산 안 후보 중 4주 언급 ${alt.f.surfaces4w}곳 ${alt.f.mentions4w}회 · 이번 주 ${alt.f.surfacesThisWeek}곳`,
          alt.f.def.oneLine,
        ],
        gapToLeader: gap,
        compareKey: leader.def.key,
      };
    }

    return {
      kind: 'hold',
      stamp: '오늘은 보류',
      headline: '예산 안에 합의 후보가 없습니다',
      subline: `합의 1위 ‘${leader.def.label}’은 샘플 ${won(leaderPrice?.min ?? 0)}부터 — 예산 ${budgetText(budget)}. 억지로 싼 걸 사느니 예산을 올리거나 상황을 바꾸세요.`,
      familyKey: null,
      leaderKey: leader.def.key,
      price: null,
      budgetNote: `예산 ${budgetText(budget)} · 합의 1위까지 ${won(gap)} 부족`,
      altNote: null,
      reasons: baseReasons,
      gapToLeader: gap,
      compareKey: null,
    };
  }

  // 3) 합의 1위가 예산 안 → 오늘 살 1개
  const compare = analysis.families
    .filter((f) => f.def.key !== leader.def.key)
    .map((f) => ({ f, p: priceOf(f) }))
    .filter((x) => x.p && x.p.min <= budget)
    .sort((a, b) => b.f.surfacesThisWeek - a.f.surfacesThisWeek || (orderIdx.get(a.f.def.key) ?? 9) - (orderIdx.get(b.f.def.key) ?? 9))[0];

  const caution = verdict === 'split';
  return {
    kind: caution ? 'caution' : 'buy',
    stamp: caution ? '조건부 구매' : '오늘 살 1개',
    headline: `${leader.def.label} — ${leader.def.product}`,
    subline: caution
      ? `이번 주 6곳 중 ${leader.surfacesThisWeek}곳만 같은 이름을 말했습니다. 절반이 다른 이름을 불렀으니 한 번 더 확인하고 사세요.`
      : verdict === 'strong'
        ? `이번 주 GenRank.com 측정에서 6곳 중 ${leader.surfacesThisWeek}곳이 같은 이름을 말했습니다. 예산 ${budgetText(budget)} 안.`
        : `이번 주 6곳 중 ${leader.surfacesThisWeek}곳이 같은 이름. 4주 내내 ${leader.surfaces4w}곳이 불렀습니다.`,
    familyKey: leader.def.key,
    leaderKey: leader.def.key,
    price: leaderPrice,
    budgetNote: `예산 ${budgetText(budget)} 안 · 샘플 시세 ${won(leaderPrice!.min)}~${won(leaderPrice!.max)} (${leaderPrice!.unit})`,
    altNote: compare
      ? `같이 비교해 볼 다른 후보: ${compare.f.def.label} (이번 주 ${compare.f.surfacesThisWeek}곳 · 샘플 ${won(compare.p!.min)}~)`
      : null,
    reasons: baseReasons,
    gapToLeader: 0,
    compareKey: compare?.f.def.key ?? null,
  };
}
