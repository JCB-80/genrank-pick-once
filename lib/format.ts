export function won(n: number): string {
  return `${Math.round(n).toLocaleString('ko-KR')}원`;
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

export function dateLabel(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return `${y}년 ${m}월 ${d}일 (${WEEKDAYS[dt.getUTCDay()]})`;
}

export function shortDate(iso: string): string {
  const [, m, d] = iso.split('-');
  return `${Number(m)}/${Number(d)}`;
}

export function pct(n: number): string {
  return `${Math.round(n * 100)}%`;
}

/** AI 답변 원문에서 마크다운 장식만 걷어 낸다. 내용은 바꾸지 않는다. */
export function plainText(md: string): string {
  return md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '$1')
    .replace(/\(\s*https?:\/\/[^)]*\)/g, '')
    .replace(/[*_#>`]/g, '')
    .replace(/\r/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function excerpt(md: string, max = 180): string {
  const t = plainText(md).replace(/\s+/g, ' ').trim();
  return t.length <= max ? t : `${t.slice(0, max - 1)}…`;
}
