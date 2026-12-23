import { snapshot, getModelShortName, getModelDisplayName } from './snapshot';
import type { FamilyDef, ScenarioDef } from './scenarios';
import type { ScenarioData } from './types';

export interface FamilyStat {
  def: FamilyDef;
  /** 이번 주 답변에서 이 계열이 나온 AI 서비스 → 최고 순위 */
  thisWeek: Record<string, { rank: number; entityName: string }>;
  surfacesThisWeek: number;
  /** 4주 창(현재 패널 6곳)에서 한 번이라도 언급한 서비스 수 */
  surfaces4w: number;
  /** 4주 창 언급 합계(현재 패널 6곳) */
  mentions4w: number;
  /** 이번 주 답변에서 매칭된 엔티티 출현 수 */
  hitsThisWeek: number;
  mentionsByModel4w: Record<string, number>;
}

export interface SurfacePick {
  name: string;
  rank: number;
  familyKey: string | null;
}

export interface SurfaceRow {
  modelId: string;
  short: string;
  name: string;
  status: string;
  picks: SurfacePick[];
  topPick: SurfacePick | null;
  matchedFamily: string | null;
  citationCount: number;
  topDomains: string[];
  responseText: string;
}

export interface CitationRow {
  url: string;
  domain: string;
  title: string;
  models: string[];
}

export interface ConsensusAnalysis {
  families: FamilyStat[];
  leader: FamilyStat;
  verdict: 'strong' | 'majority' | 'split' | 'none';
  totalModels: number;
  agreeModels: string[];
  disagreeModels: string[];
  surfaces: SurfaceRow[];
  citations: CitationRow[];
  emptyModels: string[];
}

export function analyzeScenario(sc: ScenarioDef, data: ScenarioData): ConsensusAnalysis {
  const models = snapshot.models; // 현재 패널 6곳 (api/v2/models)
  const modelIds = models.map((m) => m.modelId);
  const idToName = new Map(data.entities.map((e) => [e.id, e.name]));

  const aliasToFamily = new Map<string, string>();
  const familyByKey = new Map<string, FamilyDef>();
  for (const f of sc.families) {
    familyByKey.set(f.key, f);
    for (const a of f.aliases) aliasToFamily.set(a, f.key);
  }

  // 이번 주 응답
  const surfaces: SurfaceRow[] = models.map((m) => {
    const r = data.responses.find((x) => x.modelId === m.modelId);
    const picks: SurfacePick[] = r
      ? r.entities.map((e) => ({ name: e.name, rank: e.rank, familyKey: aliasToFamily.get(e.name) ?? null }))
      : [];
    const matched = picks.find((p) => p.familyKey)?.familyKey ?? null;
    const dom = new Map<string, number>();
    for (const c of r?.citations ?? []) dom.set(c.domain, (dom.get(c.domain) ?? 0) + 1);
    return {
      modelId: m.modelId,
      short: getModelShortName(m.modelId),
      name: getModelDisplayName(m.modelId),
      status: r?.status ?? 'empty',
      picks,
      topPick: picks.length ? [...picks].sort((a, b) => a.rank - b.rank)[0] : null,
      matchedFamily: matched,
      citationCount: r?.citations.length ?? 0,
      topDomains: [...dom.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([d]) => d),
      responseText: r?.responseText ?? '',
    };
  });

  // 가족별 집계
  const families: FamilyStat[] = sc.families.map((def) => {
    const thisWeek: Record<string, { rank: number; entityName: string }> = {};
    let hits = 0;
    for (const r of data.responses) {
      for (const e of r.entities) {
        if (!def.aliases.includes(e.name)) continue;
        hits += 1;
        const cur = thisWeek[r.modelId];
        if (!cur || e.rank < cur.rank) thisWeek[r.modelId] = { rank: e.rank, entityName: e.name };
      }
    }
    const mentionsByModel4w: Record<string, number> = {};
    let surfaces4w = 0;
    let mentions4w = 0;
    for (const c of data.cells4w) {
      if (!modelIds.includes(c.modelId)) continue; // 4주 창에 남은 퇴역 서비스 제외
      const name = idToName.get(c.entityId);
      if (!name || !def.aliases.includes(name)) continue;
      if (c.mentions > 0) {
        mentionsByModel4w[c.modelId] = (mentionsByModel4w[c.modelId] ?? 0) + c.mentions;
        mentions4w += c.mentions;
      }
    }
    surfaces4w = Object.keys(mentionsByModel4w).length;
    return {
      def,
      thisWeek,
      surfacesThisWeek: Object.keys(thisWeek).length,
      surfaces4w,
      mentions4w,
      hitsThisWeek: hits,
      mentionsByModel4w,
    };
  });

  const sorted = [...families].sort(
    (a, b) =>
      b.surfacesThisWeek - a.surfacesThisWeek ||
      b.surfaces4w - a.surfaces4w ||
      b.mentions4w - a.mentions4w ||
      b.hitsThisWeek - a.hitsThisWeek,
  );
  const leader = sorted[0];

  const n = leader.surfacesThisWeek;
  const verdict: ConsensusAnalysis['verdict'] = n >= 5 ? 'strong' : n === 4 ? 'majority' : n === 3 ? 'split' : 'none';

  const agreeModels = modelIds.filter((id) => leader.thisWeek[id]);
  const disagreeModels = modelIds.filter((id) => !leader.thisWeek[id]);

  // 인용 출처 모으기 (URL 기준 합치기)
  const citeMap = new Map<string, CitationRow>();
  for (const r of data.responses) {
    for (const c of r.citations) {
      const row = citeMap.get(c.url);
      if (row) {
        if (!row.models.includes(r.modelId)) row.models.push(r.modelId);
      } else {
        citeMap.set(c.url, { url: c.url, domain: c.domain, title: c.title || c.domain, models: [r.modelId] });
      }
    }
  }
  const citations = [...citeMap.values()].sort((a, b) => b.models.length - a.models.length).slice(0, 24);

  const emptyModels = surfaces.filter((s) => s.status === 'ok' && s.picks.length === 0).map((s) => s.modelId);

  return { families, leader, verdict, totalModels: models.length, agreeModels, disagreeModels, surfaces, citations, emptyModels };
}

export function verdictLabel(v: ConsensusAnalysis['verdict']): string {
  switch (v) {
    case 'strong':
      return '거의 만장일치';
    case 'majority':
      return '다수 합의';
    case 'split':
      return '반으로 갈림';
    default:
      return '합의 없음';
  }
}
