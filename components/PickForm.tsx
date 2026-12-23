'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

export interface PickFormScenario {
  key: string;
  title: string;
  questionText: string;
  budgets: number[];
  defaultBudget: number;
}

function label(n: number): string {
  if (n >= 10000) {
    const man = n / 10000;
    return Number.isInteger(man) ? `${man}만원` : `${Math.floor(man)}만 ${(n % 10000).toLocaleString('ko-KR')}원`;
  }
  return `${n.toLocaleString('ko-KR')}원`;
}

function nearest(budgets: number[], n: number): number {
  return budgets.reduce((best, b) => (Math.abs(b - n) < Math.abs(best - n) ? b : best), budgets[0]);
}

export default function PickForm({ scenarios }: { scenarios: PickFormScenario[] }) {
  const [scenarioKey, setScenarioKey] = useState(scenarios[0].key);
  const [budget, setBudget] = useState(scenarios[0].defaultBudget);
  const [custom, setCustom] = useState('');

  const scenario = useMemo(
    () => scenarios.find((s) => s.key === scenarioKey) ?? scenarios[0],
    [scenarioKey, scenarios],
  );

  const href = `/pick/${scenario.key}/${budget}/`;

  function chooseScenario(key: string) {
    setScenarioKey(key);
    const next = scenarios.find((s) => s.key === key);
    if (!next) return;
    const customNum = Number(custom);
    if (customNum >= 1000) setBudget(nearest(next.budgets, customNum));
    else if (!next.budgets.includes(budget)) setBudget(next.defaultBudget);
  }

  return (
    <div className="pick-form">
      <div>
        <div className="step-label">
          1&nbsp;상황 <small>GenRank.com이 실제로 재는 질문에 맞춘 6가지</small>
        </div>
        <div className="situation-list" role="group" aria-label="상황 선택">
          {scenarios.map((s) => (
            <button
              key={s.key}
              type="button"
              className="situation"
              aria-pressed={scenarioKey === s.key}
              onClick={() => chooseScenario(s.key)}
            >
              <span>
                <span className="situation-title">{s.title}</span>
                <span className="situation-q">“{s.questionText}”</span>
              </span>
              <span className="situation-mark" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="step-label">
          2&nbsp;예산 <small>{scenario.title}에 맞춘 칸</small>
        </div>
        <div className="chips" role="group" aria-label="예산 선택">
          {scenario.budgets.map((b) => (
            <button
              key={b}
              type="button"
              className="chip"
              aria-pressed={budget === b}
              onClick={() => {
                setBudget(b);
                setCustom('');
              }}
            >
              {label(b)}
              {b === scenario.defaultBudget ? <small>기본</small> : null}
            </button>
          ))}
        </div>
        <div className="budget-custom">
          <label htmlFor="custom-budget" className="fineprint">
            직접 입력
          </label>
          <input
            id="custom-budget"
            inputMode="numeric"
            placeholder="예: 75000"
            value={custom}
            onChange={(e) => {
              const raw = e.target.value.replace(/[^0-9]/g, '').slice(0, 7);
              setCustom(raw);
              const n = Number(raw);
              if (n >= 1000) setBudget(nearest(scenario.budgets, n));
            }}
            aria-label="예산 직접 입력(원)"
          />
          <span>
            {custom && Number(custom) >= 1000
              ? `${Number(custom).toLocaleString('ko-KR')}원 → 가까운 칸 ${label(budget)}으로 판정`
              : `현재 ${label(budget)}`}
          </span>
        </div>
      </div>

      <div className="cta-row">
        <Link href={href} className="cobalt cta" data-testid="submit-pick">
          {scenario.title} · {label(budget)} 판정 보기
          <svg className="cta-arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </div>
      <p className="fineprint">
        예산은 저장하지 않습니다. 결과 주소는 <code>/pick/{scenario.key}/{budget}/</code> 처럼 상황·예산별로 따로 열리는
        주소가 됩니다.
      </p>
    </div>
  );
}
