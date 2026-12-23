import pricesSample from '@/data/local/ziggl-prices.sample.json';
import ttazSample from '@/data/local/ttaz-ingredients.sample.json';

export interface PriceItem {
  min: number;
  max: number;
  unit: string;
  basis: string;
}

export interface PriceAdapter {
  source: 'sample' | 'live';
  label: string;
  note: string;
  items: Record<string, PriceItem>;
}

export interface IngredientSignal {
  label: string;
  value: string;
  tone: 'ok' | 'check';
}

export interface IngredientItem {
  product: string;
  signals: IngredientSignal[];
  tip: string;
}

export interface IngredientAdapter {
  source: 'sample' | 'live';
  label: string;
  note: string;
  items: Record<string, IngredientItem>;
}

/**
 * 자체 데이터 어댑터.
 * - 지글(Ziggl) 마트 시세: ZIGGL_API_URL 이 서버에 설정돼 있으면 그 응답({ items })을 쓰고,
 *   없으면 data/local/ziggl-prices.sample.json (명확히 "샘플" 표기) 을 쓴다.
 * - 따즈(TTaZ) 전성분: TTAZ_API_URL, 같은 방식.
 * 키가 필요한 내부 주소는 서버 환경변수에만 둔다.
 */
async function tryLive<T>(url: string | undefined, label: string): Promise<T | null> {
  if (!url) return null;
  if (process.env.NEXT_EXPORT === '1') return null; // 정적 내보내기 빌드는 네트워크에 기대지 않는다
  try {
    const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(1800) });
    if (!res.ok) return null;
    const json = (await res.json()) as T & { items?: Record<string, unknown> };
    if (!json || typeof json !== 'object' || !json.items) return null;
    return json;
  } catch {
    return null;
  }
}

export async function getPriceAdapter(): Promise<PriceAdapter> {
  const live = await tryLive<Omit<PriceAdapter, 'source'>>(process.env.ZIGGL_API_URL, '지글');
  if (live) {
    return { ...live, source: 'live', label: live.label || '지글 마트 시세 어댑터 (실서버)' };
  }
  return {
    source: 'sample',
    label: pricesSample.label,
    note: pricesSample.note,
    items: pricesSample.items as Record<string, PriceItem>,
  };
}

export async function getIngredientAdapter(): Promise<IngredientAdapter> {
  const live = await tryLive<Omit<IngredientAdapter, 'source'>>(process.env.TTAZ_API_URL, '따즈');
  if (live) {
    return { ...live, source: 'live', label: live.label || '따즈 전성분 어댑터 (실서버)' };
  }
  return {
    source: 'sample',
    label: ttazSample.label,
    note: ttazSample.note,
    items: ttazSample.items as Record<string, IngredientItem>,
  };
}
