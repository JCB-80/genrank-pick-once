'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SCENARIOS, SCENARIO_MAP } from '@/lib/scenarios';

export default function NotFound() {
  const pathname = usePathname() || '';
  const m = pathname.match(/\/pick\/([^/]+)\/(\d+)/);
  const sc = m ? SCENARIO_MAP[m[1]] : undefined;
  const budget = m ? Number(m[2]) : null;

  return (
    <div className="page prose">
      <div className="hero-kicker" style={{ marginTop: 8 }}>
        404 · 없는 주소
      </div>
      <h1>이 주소에는 판정이 없습니다</h1>
      {sc && budget ? (
        <p>
          <b>{sc.title}</b>의 {budget.toLocaleString('ko-KR')}원 판정은 아직 정적 페이지로 만들어지지 않았습니다. 상비 예산 중
          하나로 바로 들어가거나, 홈에서 예산을 다시 고르세요.
        </p>
      ) : (
        <p>주소를 다시 확인하거나 홈에서 상황을 골라 주세요.</p>
      )}
      {sc && (
        <div className="pill-row" style={{ marginTop: 12 }}>
          {sc.budgets.map((b) => (
            <Link key={b} href={`/pick/${sc.key}/${b}/`} className="pill-link">
              {sc.title} · {(b / 10000).toFixed(0)}만원
            </Link>
          ))}
        </div>
      )}
      <div className="pill-row" style={{ marginTop: 12 }}>
        {SCENARIOS.map((s) => (
          <Link key={s.key} href={`/pick/${s.key}/${s.defaultBudget}/`} className="pill-link">
            {s.title}
          </Link>
        ))}
      </div>
      <p style={{ marginTop: 16 }}>
        <Link href="/">사기 전 딱 한 번 홈으로 →</Link>
      </p>
    </div>
  );
}
