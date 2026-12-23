#!/usr/bin/env node
/**
 * GenRank.com API v2 → data/snapshot.json 갱신 (서버에서만 키를 읽는다).
 *
 *   GENRANK_API_KEY=... node scripts/refresh-data.mjs
 *   node scripts/refresh-data.mjs --dry-run
 *
 * 호출 수: 모델 1 + 질문 6 + 브랜드 18 + 카테고리 6 + 카테고리 순위 6 = 약 37회
 * (공모전 키 한도: 분당 30 / 하루 1,000 / 한 달 10,000). 결과는 받은 날짜를 builtAt 에 남긴다.
 * 이미 받아 둔 스냅샷의 질문·브랜드·카테고리 목록을 그대로 따라가므로 새 키는 필요 없다.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repo = path.join(__dirname, '..');
const SNAP = path.join(repo, 'data', 'snapshot.json');
const API = 'https://www.genrank.com/api/v2';
const dryRun = process.argv.includes('--dry-run');

const key = process.env.GENRANK_API_KEY;
if (!key && !dryRun) {
  console.error('GENRANK_API_KEY 환경변수가 필요합니다. (서버에서만 읽습니다)');
  process.exit(1);
}

const old = JSON.parse(fs.readFileSync(SNAP, 'utf8'));
const questions = Object.entries(old.scenarios).map(([k, v]) => [k, v.question.slug]);
const brands = Object.entries(old.brands).map(([slug, b]) => [slug, b.id]);
const cats = Object.keys(old.categories);
console.log(`갱신 대상: 질문 ${questions.length} · 브랜드 ${brands.length} · 카테고리 ${cats.length}`);
if (dryRun) {
  console.log('dry-run: API 호출 없음');
  process.exit(0);
}

let calls = 0;
let quotaDay = null;
let quotaMonth = null;

async function api(p, tries = 3) {
  for (let attempt = 1; attempt <= tries; attempt++) {
    const res = await fetch(`${API}${p}`, {
      headers: { Authorization: `Bearer ${key}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(15000),
    });
    calls += 1;
    quotaDay = res.headers.get('x-quota-remaining') ?? quotaDay;
    quotaMonth = res.headers.get('x-quota-month-remaining') ?? quotaMonth;
    if (res.ok) return res.json();
    if (res.status === 429 || res.status === 503) {
      const wait = Math.min(70, Math.max(2, Number(res.headers.get('retry-after') || 10)));
      console.log(`  ${res.status} ${p} — ${wait}초 대기 후 재시도`);
      await new Promise((r) => setTimeout(r, wait * 1000));
      continue;
    }
    throw new Error(`${res.status} ${p}: ${(await res.text()).slice(0, 200)}`);
  }
  throw new Error(`재시도 초과: ${p}`);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  // 1) 모델 패널
  const modelsJson = await api('/models?language=ko');
  const models = modelsJson.models
    .slice()
    .sort((a, b) => b.weight - a.weight)
    .map((m) => ({ modelId: m.model_id, name: m.name, provider: m.provider, weight: m.weight, webSearch: m.web_search, collection: m.collection }));
  const modelOrder = new Map(models.map((m, i) => [m.modelId, i]));

  const next = JSON.parse(JSON.stringify(old));
  next.models = models;

  // 2) 질문 결과 6개
  for (const [sk, slug] of questions) {
    await sleep(400);
    const j = await api(`/questions/${encodeURIComponent(slug)}/results?language=ko`);
    const prev = old.scenarios[sk];
    const responses = (j.responses ?? [])
      .filter((r) => modelOrder.has(r.model_id))
      .sort((a, b) => modelOrder.get(a.model_id) - modelOrder.get(b.model_id))
      .map((r) => ({
        modelId: r.model_id,
        status: r.status,
        measuredAt: r.measured_at,
        responseText: (r.response_text ?? '').slice(0, 4200),
        entities: (r.entities ?? []).map((e) => ({ id: e.id, slug: e.slug, name: e.name, rank: e.rank })),
        citations: (r.citations ?? []).slice(0, 14).map((c) => ({ url: c.url, domain: c.domain, title: c.title, type: c.type ?? null })),
      }));
    next.scenarios[sk] = {
      ...prev,
      question: {
        id: j.question?.id ?? prev.question.id,
        slug: j.question?.slug ?? slug,
        text: j.question?.text ?? prev.question.text,
        intent: j.question?.intent ?? prev.question.intent,
        topic: j.question?.topic ?? prev.question.topic,
        categories: j.question?.categories ?? prev.question.categories,
        status: j.question?.status ?? prev.question.status,
      },
      weekStart: j.week_start,
      methodologyVersion: j.methodology_version,
      cellsWindow: { fromWeek: j.cells_4w?.from_week ?? prev.cellsWindow.fromWeek, toWeek: j.cells_4w?.to_week ?? prev.cellsWindow.toWeek },
      responses,
      cells4w: (j.cells_4w?.cells ?? [])
        .filter((c) => modelOrder.has(c.model_id))
        .map((c) => ({ entityId: c.entity_id, modelId: c.model_id, trials: c.trials, mentions: c.mentions, meanRank: c.mean_rank ?? null })),
      entities: (j.entities ?? prev.entities).map((e) => ({ id: e.id, slug: e.slug, name: e.name })),
    };
    next.weekStart = j.week_start;
    next.methodologyVersion = j.methodology_version;
    console.log(`  질문 ${slug}: 측정 주 ${j.week_start}, 응답 ${responses.length}`);
  }

  // 3) 브랜드 overview 18개
  for (const [slug, id] of brands) {
    await sleep(300);
    const o = await api(`/entities/${encodeURIComponent(id)}/overview?language=ko`);
    const e = o.entity;
    next.brands[slug] = {
      id: e.id,
      slug: e.slug,
      name: e.name,
      website: e.website ?? null,
      description: e.description ?? null,
      categories: (o.categories ?? []).map((c) => ({
        key: c.key,
        name: c.name_ko,
        rank: c.rank,
        total: c.total,
        score: Math.round(c.score * 10) / 10,
        mentions4w: c.mentions_4w,
        questions: c.questions,
      })),
      questions: (o.questions ?? []).slice(0, 8).map((q) => ({
        slug: q.slug,
        text: q.text,
        status: q.status,
        inclusionRate4w: q.inclusion_rate_4w,
        meanRank: q.mean_rank ?? null,
        models: (q.models ?? [])
          .filter((m) => modelOrder.has(m.model_id))
          .map((m) => ({ modelId: m.model_id, trials: m.trials, mentions: m.mentions, meanRank: m.mean_rank ?? null })),
      })),
      coMentions: (o.co_mentions ?? []).slice(0, 8).map((x) => ({ id: x.id, slug: x.slug, name: x.name, answers: x.answers, questions: x.questions, surfaces: x.surfaces })),
      sources: (o.sources ?? []).slice(0, 8).map((x) => ({ domain: x.domain, type: x.type, answers: x.answers, questions: x.questions, surfaces: x.surfaces })),
      trend: (o.trend ?? []).map((t) => ({
        category: { key: t.category.key, name: t.category.name_ko },
        points: t.points.map((p) => ({ weekStart: p.week_start, rank: p.rank, total: p.total })),
      })),
      site: e.site ? { host: e.site.host, citedAnswers: e.site.cited_answers ?? null } : null,
      runs: (o.runs ?? []).slice(0, 3).map((r) => ({ weekStart: r.week_start, status: r.status, completedAt: r.completed_at ?? null })),
      meta: { weekStart: o.meta?.week_start ?? null, methodologyVersion: o.meta?.methodology_version ?? null },
    };
    console.log(`  브랜드 ${e.name}: 최고 ${o.categories?.[0]?.rank ?? '-'}위`);
  }

  // 4) 카테고리 상세 + 순위
  for (const ck of cats) {
    await sleep(300);
    const c = await api(`/categories/${encodeURIComponent(ck)}?language=ko`);
    const cat = c.category;
    const rk = await api(`/categories/${encodeURIComponent(ck)}/rankings?language=ko&limit=12`);
    next.categories[ck] = {
      key: cat.key,
      name_ko: cat.name_ko,
      level: cat.level,
      geo_mode: cat.geo_mode ?? null,
      questions: cat.questions,
      regional_questions: cat.regional_questions,
      brands: cat.brands,
      leaders: (cat.leaders ?? []).slice(0, 3).map((l) => ({ id: l.id, slug: l.slug, name: l.name, score: Math.round(l.score * 10) / 10 })),
      rankings: {
        weekStart: rk.week_start,
        previousWeek: rk.previous_week ?? null,
        total: rk.total,
        rows: rk.rankings.map((r) => ({ id: r.id, slug: r.slug, name: r.name, rank: r.rank, score: Math.round(r.score * 10) / 10, previousRank: r.previous_rank ?? null })),
      },
    };
    console.log(`  카테고리 ${cat.name_ko}: ${rk.rankings.length}행`);
  }

  next.apiVersion = 'v2.13.1';
  next.edition = editionOf(next.weekStart);
  next.builtAt = new Date().toISOString();
  fs.writeFileSync(SNAP, JSON.stringify(next));
  console.log(`\n저장: ${SNAP}`);
  console.log(`측정 주 ${next.weekStart} (${next.edition}주) · 방법론 v${next.methodologyVersion} · 호출 ${calls}회`);
  console.log(`남은 한도 — 오늘 ${quotaDay ?? '?'} / 이번 달 ${quotaMonth ?? '?'}`);
}

function editionOf(weekStart) {
  // GenRank.com 주차는 새해 첫 주(1월 1일이 든 주)를 1주로 센다. 예: 2026-12-20 → 2026-52
  const [y, m, d] = weekStart.split('-').map(Number);
  const cur = Date.UTC(y, m - 1, d);
  const jan1 = new Date(Date.UTC(y, 0, 1));
  const firstSunday = Date.UTC(y, 0, 1) - jan1.getUTCDay() * 86400000;
  const week = Math.floor((cur - firstSunday) / 604800000) + 1;
  return `${y}-${String(week).padStart(2, '0')}`;
}

main().catch((e) => {
  console.error('갱신 실패:', e.message);
  console.error(`진행 ${calls}회 호출 후 중단 — 기존 data/snapshot.json 은 그대로입니다.`);
  process.exit(1);
});
