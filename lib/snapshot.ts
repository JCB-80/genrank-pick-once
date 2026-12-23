import raw from '@/data/snapshot.json';
import type { Snapshot } from './types';

/**
 * data/snapshot.json 은 scripts/refresh-data.mjs 가 GenRank.com API v2 에서
 * 받아 둔 공개 데이터다. 서버 키(GENRANK_API_KEY)는 이 파일에 들어가지 않는다.
 */
export const snapshot = raw as unknown as Snapshot;

export function getModelShortName(modelId: string): string {
  switch (modelId) {
    case 'openai/gpt-6-luna':
      return 'ChatGPT';
    case 'serpapi/naver-ai-overview':
      return '네이버 AI 브리핑';
    case 'anthropic/claude-haiku-5.5':
      return 'Claude';
    case 'google/gemini-3.5-flash-lite':
      return 'Gemini';
    case 'serpapi/google-ai-overview':
      return '구글 AI 개요';
    case 'serpapi/naver-ai-mode':
      return '네이버 AI탭';
    default:
      return modelId;
  }
}

export function getModelDisplayName(modelId: string): string {
  const m = snapshot.models.find((x) => x.modelId === modelId);
  return m ? m.name : modelId;
}
