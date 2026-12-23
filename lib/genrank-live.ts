import { snapshot } from './snapshot';
import type { ModelResponse, ScenarioData } from './types';

const API_BASE = 'https://www.genrank.com/api/v2';

export interface LiveResult {
  source: 'live' | 'snapshot';
  weekStart: string;
  methodologyVersion: string;
  data: ScenarioData;
  quotaNote?: string;
}

/**
 * 서버 전용: GENRANK_API_KEY 로 질문 하나의 최신 결과를 읽는다.
 * 키가 없거나 호출이 실패하면 snapshot 데이터로 폴백한다(빈 화면·오류 화면 방지).
 */
export async function fetchQuestionLive(scenarioKey: string, questionSlug: string): Promise<LiveResult> {
  const fallback = snapshot.scenarios[scenarioKey];
  const apiKey = process.env.GENRANK_API_KEY;
  const canCall = !!apiKey && process.env.NEXT_EXPORT !== '1';

  if (canCall) {
    try {
      const res = await fetch(`${API_BASE}/questions/${encodeURIComponent(questionSlug)}/results?language=ko`, {
        headers: { Authorization: `Bearer ${apiKey}`, Accept: 'application/json' },
        cache: 'no-store',
        signal: AbortSignal.timeout(4500),
      });
      if (res.ok) {
        const j = await res.json();
        const currentIds = new Set(snapshot.models.map((m) => m.modelId));
        const responses: ModelResponse[] = (j.responses ?? [])
          .filter((r: { model_id: string }) => currentIds.has(r.model_id))
          .map((r: Record<string, unknown> & { model_id: string; status: string; measured_at: string; response_text: string; entities?: unknown[]; citations?: unknown[] }) => ({
            modelId: r.model_id,
            status: r.status,
            measuredAt: r.measured_at,
            responseText: r.response_text ?? '',
            entities: (r.entities as ModelResponse['entities']) ?? [],
            citations: (r.citations as ModelResponse['citations']) ?? [],
          }));
        const data: ScenarioData = {
          ...fallback,
          weekStart: j.week_start,
          methodologyVersion: j.methodology_version,
          question: {
            ...fallback.question,
            text: j.question?.text ?? fallback.question.text,
            status: j.question?.status ?? fallback.question.status,
          },
          responses,
          cells4w: (j.cells_4w?.cells ?? []).map((c: Record<string, unknown>) => ({
            entityId: c.entity_id as string,
            modelId: c.model_id as string,
            trials: c.trials as number,
            mentions: c.mentions as number,
            meanRank: (c.mean_rank as number | null) ?? null,
          })),
          entities: j.entities ?? fallback.entities,
          cellsWindow: {
            fromWeek: j.cells_4w?.from_week ?? fallback.cellsWindow.fromWeek,
            toWeek: j.cells_4w?.to_week ?? fallback.cellsWindow.toWeek,
          },
        };
        return {
          source: 'live',
          weekStart: j.week_start,
          methodologyVersion: j.methodology_version,
          data,
          quotaNote: res.headers.get('x-quota-remaining') ? `남은 일일 호출 ${res.headers.get('x-quota-remaining')}` : undefined,
        };
      }
    } catch {
      /* 아래 스냅샷 폴백 */
    }
  }

  return {
    source: 'snapshot',
    weekStart: fallback.weekStart,
    methodologyVersion: fallback.methodologyVersion,
    data: fallback,
  };
}
