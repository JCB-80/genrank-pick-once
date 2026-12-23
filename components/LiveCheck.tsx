'use client';

import { useState } from 'react';

interface LiveResponse {
  source: 'live' | 'snapshot';
  weekStart: string;
  verdictLabel: string;
  leader: { label: string; surfacesThisWeek: number; totalModels: number };
  error?: string;
}

export default function LiveCheck({
  questionSlug,
  pageWeekStart,
}: {
  questionSlug: string;
  pageWeekStart: string;
}) {
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [res, setRes] = useState<LiveResponse | null>(null);
  const [err, setErr] = useState('');

  async function check() {
    setState('loading');
    setErr('');
    try {
      const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
      const url = `${base}/api/live/question/${encodeURIComponent(questionSlug)}`;
      let r = await fetch(url, { cache: 'no-store' });
      if (!r.ok) r = await fetch(`${url}/`, { cache: 'no-store' }); // 정적 호스트는 끝 슬래시를 요구할 수 있다
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const j = (await r.json()) as LiveResponse;
      setRes(j);
      setState('done');
    } catch (e) {
      setErr(e instanceof Error ? e.message : '호출 실패');
      setState('error');
    }
  }

  return (
    <div className="live-box">
      <button type="button" className="chamfer live-btn" onClick={check} disabled={state === 'loading'}>
        {state === 'loading' ? '서버에 확인 중…' : '서버에서 최신 판 확인'}
      </button>
      {state === 'done' && res && (
        <div className="live-result" role="status">
          {res.source === 'live' ? (
            <>
              서버가 GenRank.com API에서 방금 읽음 · 측정 주 <b>{res.weekStart}</b>
              {res.weekStart === pageWeekStart ? ' — 이 페이지와 같은 판입니다.' : ` — 이 페이지(${pageWeekStart})보다 새 판입니다.`}
            </>
          ) : (
            <>
              서버 응답: 측정 주 <b>{res.weekStart}</b> · {res.verdictLabel} ({res.leader.label} {res.leader.surfacesThisWeek}/
              {res.leader.totalModels}). 지금은 저장된 스냅샷을 읽었습니다(키 미설정 또는 정적 배포).
            </>
          )}
        </div>
      )}
      {state === 'error' && (
        <div className="live-result" role="alert">
          확인하지 못했습니다({err}). 화면은 저장된 스냅샷 기준으로 그대로 유효합니다.
        </div>
      )}
    </div>
  );
}
