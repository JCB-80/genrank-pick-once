import { brandUrlSlug } from './slugs';

/** 배포 주소(하위 경로 포함 가능). 예: https://jcb-80.github.io/genrank-pick-once */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3100').replace(/\/+$/, '');
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/+$/, '');
export const SITE_NAME = '사기 전 딱 한 번';
export const ATTRIBUTION = '출처: GenRank.com';

export function absoluteUrl(path: string): string {
  if (!path.startsWith('/')) path = `/${path}`;
  return `${SITE_URL}${path === '/' ? '/' : path}`;
}

export const genrankUrl = {
  home: 'https://www.genrank.com/ko-kr',
  question: (slug: string) => `https://www.genrank.com/ko-kr/q/${encodeURIComponent(slug)}`,
  brand: (slug: string) => `https://www.genrank.com/ko-kr/e/${encodeURIComponent(slug)}`,
  category: (key: string) => `https://www.genrank.com/ko-kr/c/${encodeURIComponent(key)}`,
  apiDocs: 'https://www.genrank.com/data/api',
};

export function pickPath(scenarioKey: string, budget?: number): string {
  return budget ? `/pick/${scenarioKey}/${budget}/` : `/pick/${scenarioKey}/`;
}

export function brandPath(genrankSlug: string): string {
  return `/brand/${brandUrlSlug(genrankSlug)}/`;
}

export function categoryPath(key: string): string {
  return `/category/${key}/`;
}
