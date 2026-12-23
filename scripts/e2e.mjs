#!/usr/bin/env node
/**
 * Playwright 검증: 320/390/430px 가로 넘침 0 · 콘솔 오류 0 · 의사결정 플로우 · 메타/JSON-LD.
 *   BASE_URL=http://localhost:3100 LD_LIBRARY_PATH=... node scripts/e2e.mjs
 */
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repo = path.join(__dirname, '..');
const BASE = (process.env.BASE_URL || 'http://localhost:3100').replace(/\/$/, '');
const P = process.env.BASE_PATH || ''; // GitHub Pages 하위 경로(/genrank-pick-once) 검증용
const SHOTS = process.env.SHOT_DIR || path.join(repo, 'screenshots');
fs.mkdirSync(SHOTS, { recursive: true });

const CHROME =
  process.env.CHROME_PATH ||
  ['/workspace/pw-browsers/chromium-1255/chrome-linux64/chrome', '/usr/bin/chromium', '/usr/bin/google-chrome'].find((p) =>
    fs.existsSync(p),
  );

const WIDTHS = [320, 390, 430];
const PAGES = [
  '/',
  '/pick/parents-beauty/100000/',
  '/pick/parents-beauty/200000/',
  '/pick/parents-health/50000/',
  '/pick/kids-snack/20000/',
  '/pick/kids-icecream/10000/',
  '/pick/air-fryer/50000/',
  '/pick/air-fryer/30000/',
  '/pick/camping-chair/100000/',
  '/brand/sulwhasoo/',
  '/category/products-beauty/',
  '/about/',
];

const failures = [];
const notes = [];
function fail(msg) {
  failures.push(msg);
  console.log('  FAIL', msg);
}
function ok(msg) {
  console.log('  ok  ', msg);
}

const browser = await chromium.launch({
  executablePath: CHROME,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none'],
});

// ── 1) 320/390/430 레이아웃·콘솔·메타 ─────────────────────────────────────
for (const width of WIDTHS) {
  const ctx = await browser.newContext({ viewport: { width, height: width === 320 ? 568 : 844 }, deviceScaleFactor: 1, locale: 'ko-KR' });
  const page = await ctx.newPage();
  let consoleErrors = [];
  let pageErrors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text());
  });
  page.on('pageerror', (e) => pageErrors.push(String(e)));

  for (const p of PAGES) {
    consoleErrors = [];
    pageErrors = [];
    const res = await page.goto(BASE + p, { waitUntil: 'load', timeout: 30000 });
    await page.waitForTimeout(250);
    if (!res || res.status() !== 200) fail(`${width}px ${p} status ${res?.status()}`);
    await page.waitForTimeout(120);
    const m = await page.evaluate(() => {
      const de = document.documentElement;
      const over = [];
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (r.right > de.clientWidth + 1 || r.left < -1) {
          const st = getComputedStyle(el);
          if (st.position === 'fixed') continue;
          over.push(`${el.tagName.toLowerCase()}.${(el.className || '').toString().split(' ')[0]} [${Math.round(r.left)}..${Math.round(r.right)}]`);
        }
      }
      const visibleText = document.body.innerText;
      const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => {
        try {
          JSON.parse(s.textContent);
          return true;
        } catch {
          return false;
        }
      });
      return {
        scrollW: de.scrollWidth,
        clientW: de.clientWidth,
        over: over.slice(0, 6),
        title: document.title,
        desc: document.querySelector('meta[name="description"]')?.content || '',
        ogImage: document.querySelector('meta[property="og:image"]')?.content || '',
        ogUrl: document.querySelector('meta[property="og:url"]')?.content || '',
        canonical: document.querySelector('link[rel="canonical"]')?.href || '',
        ldBad: ld.filter((x) => !x).length,
        ldCount: ld.length,
        hasSource: visibleText.includes('출처: GenRank.com'),
        hasWeek: /2026-12-20|2026년 12월 20일/.test(visibleText),
        len: visibleText.length,
      };
    });
    if (m.scrollW > m.clientW) fail(`${width}px ${p} horizontal overflow ${m.scrollW}>${m.clientW} ${m.over.join(' | ')}`);
    if (m.over.length) fail(`${width}px ${p} element past viewport: ${m.over.join(' | ')}`);
    if (!m.title || m.title.length < 8) fail(`${width}px ${p} title missing`);
    if (!m.desc || m.desc.length < 40) fail(`${width}px ${p} description short`);
    if (!m.ogImage.startsWith('http')) fail(`${width}px ${p} og:image missing`);
    if (!m.canonical.startsWith('http')) fail(`${width}px ${p} canonical missing`);
    if (m.ldBad) fail(`${width}px ${p} JSON-LD invalid ×${m.ldBad}`);
    if (!m.hasSource) fail(`${width}px ${p} '출처: GenRank.com' not visible`);
    if (!m.hasWeek) fail(`${width}px ${p} 측정 주 not visible`);
    if (consoleErrors.length) fail(`${width}px ${p} console error: ${consoleErrors[0].slice(0, 200)}`);
    if (pageErrors.length) fail(`${width}px ${p} page error: ${pageErrors[0].slice(0, 200)}`);
  }

  // 대표 스크린샷
  if (width === 390) {
    await page.goto(BASE + P + '/', { waitUntil: 'load' });
    await page.screenshot({ path: path.join(SHOTS, 'home-390.png'), fullPage: true });
    await page.goto(BASE + P + '/pick/parents-beauty/100000/', { waitUntil: 'load' });
    await page.screenshot({ path: path.join(SHOTS, 'pick-parents-beauty-100k-390.png'), fullPage: true });
    await page.goto(BASE + P + '/pick/air-fryer/50000/', { waitUntil: 'load' });
    await page.screenshot({ path: path.join(SHOTS, 'pick-air-fryer-50k-390.png'), fullPage: true });
    await page.goto(BASE + P + '/pick/parents-health/50000/', { waitUntil: 'load' });
    await page.screenshot({ path: path.join(SHOTS, 'pick-parents-health-50k-390.png'), fullPage: true });
    await page.goto(BASE + P + '/brand/sulwhasoo/', { waitUntil: 'load' });
    await page.screenshot({ path: path.join(SHOTS, 'brand-sulwhasoo-390.png'), fullPage: true });
  }
  if (width === 320) {
    await page.goto(BASE + P + '/pick/parents-beauty/100000/', { waitUntil: 'load' });
    await page.screenshot({ path: path.join(SHOTS, 'pick-parents-beauty-100k-320.png'), fullPage: true });
    await page.goto(BASE + P + '/', { waitUntil: 'load' });
    await page.screenshot({ path: path.join(SHOTS, 'home-320.png'), fullPage: true });
  }
  ok(`${width}px: ${PAGES.length} pages checked (overflow/console/meta/attribution)`);
  await ctx.close();
}

// ── 2) 의사결정 플로우 (390px) ────────────────────────────────────────────
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR' });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  page.on('pageerror', (e) => errs.push(String(e)));

  await page.goto(BASE + P + '/', { waitUntil: 'load' });
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: /10만원/ }).click();
  await page.getByRole('button', { name: /부모님 선물 화장품/ }).click();
  const href = await page.getByTestId('submit-pick').getAttribute('href');
  if (href.replace(P, '') !== '/pick/parents-beauty/100000/') fail(`flow: CTA href ${href}`);
  await page.getByTestId('submit-pick').click();
  await page.waitForURL('**/pick/parents-beauty/100000/');
  await page.waitForTimeout(700);

  let stamp = await page.getByTestId('stamp').innerText();
  let head = await page.getByTestId('verdict-headline').innerText();
  if (!stamp.includes('예산 맞춤 대안')) fail(`flow: 10만원 stamp=${stamp}`);
  if (!head.includes('The History of Whoo')) fail(`flow: 10만원 headline=${head}`);
  ok(`flow 1: 10만원 → ${stamp} · ${head}`);

  // 예산 20만원으로 바꾸면 결론이 바뀐다
  await page.getByRole('link', { name: '20만원', exact: true }).click();
  await page.waitForURL('**/pick/parents-beauty/200000/');
  await page.waitForTimeout(700);
  stamp = await page.getByTestId('stamp').innerText();
  head = await page.getByTestId('verdict-headline').innerText();
  if (!stamp.includes('오늘 살 1개')) fail(`flow: 20만원 stamp=${stamp}`);
  if (!head.includes('설화수')) fail(`flow: 20만원 headline=${head}`);
  ok(`flow 2: 20만원 → ${stamp} · ${head}`);

  // 답변 원문 펼치기
  const firstDetails = page.locator('.surface details').first();
  await firstDetails.locator('summary').click();
  const answerLen = await firstDetails.locator('.answer-text').innerText();
  if (answerLen.length < 100) fail('flow: answer text not expanded');
  const citeCount = await firstDetails.locator('.answer-cites a').count();
  ok(`flow 3: answer expanded (${answerLen.length}자, citations ${citeCount})`);

  // 서버 라이브 확인 버튼
  await page.getByRole('button', { name: /서버에서 최신 판 확인/ }).click();
  await page.waitForTimeout(1500);
  const live = await page.locator('.live-result').innerText().catch(() => '');
  if (!live) fail('flow: live check did not answer');
  else ok(`flow 4: live check → ${live.replace(/\s+/g, ' ').slice(0, 90)}`);

  // 브랜드 페이지로 이동
  await page.locator('a[href*="/brand/"]').first().click();
  await page.waitForURL('**/brand/**');
  await page.waitForTimeout(350);
  const brandH1 = await page.locator('h1').innerText();
  if (brandH1 !== '설화수') fail(`flow: brand page h1=${brandH1}`);
  ok(`flow 5: brand page → ${brandH1}`);

  // 예산 바꾸기 링크(내부 per-URL) 존재
  await page.goto(BASE + P + '/pick/air-fryer/30000/', { waitUntil: 'load' });
  const afStamp = await page.getByTestId('stamp').innerText();
  const afHead = await page.getByTestId('verdict-headline').innerText();
  if (!/홈플래닛/.test(afHead)) fail(`flow: air-fryer 3만원 headline=${afHead}`);
  ok(`flow 6: air-fryer 3만원 → ${afStamp} · ${afHead}`);

  await page.goto(BASE + P + '/pick/parents-health/50000/', { waitUntil: 'load' });
  const phStamp = await page.getByTestId('stamp').innerText();
  const phHead = await page.getByTestId('verdict-headline').innerText();
  if (!phStamp.includes('사지 마세요')) fail(`flow: parents-health stamp=${phStamp}`);
  ok(`flow 7: parents-health → ${phStamp} · ${phHead}`);

  // 직접 입력 예산 (서버 동적)
  await page.goto(BASE + P + '/', { waitUntil: 'load' });
  await page.waitForTimeout(800);
  await page.locator('#custom-budget').fill('75000');
  await page.getByRole('button', { name: /캠핑 의자/ }).click();
  const customHref = await page.getByTestId('submit-pick').getAttribute('href');
  if (customHref.replace(P, '') !== '/pick/camping-chair/50000/') fail(`flow: custom href=${customHref}`);
  const note = await page.locator('.budget-custom span').innerText();
  if (!note.includes('가까운 칸')) fail(`flow: custom note=${note}`);
  await page.getByTestId('submit-pick').click();
  await page.waitForURL('**/pick/camping-chair/50000/');
  await page.waitForTimeout(700);
  const cStamp = await page.getByTestId('stamp').innerText();
  ok(`flow 8: custom 75000 → ${note} → ${cStamp} · ${await page.getByTestId('verdict-headline').innerText()}`);

  if (errs.length) fail(`flow console errors: ${errs.join(' | ').slice(0, 300)}`);
  await ctx.close();
}

// ── 3) 전 상황 × 예산 판정 표 ─────────────────────────────────────────────
{
  const rows = [
    ['parents-beauty', [50000, 100000, 200000]],
    ['parents-health', [30000, 50000, 100000]],
    ['kids-snack', [10000, 20000, 30000]],
    ['kids-icecream', [10000, 20000]],
    ['air-fryer', [30000, 50000, 70000]],
    ['camping-chair', [50000, 100000, 200000]],
  ];
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  console.log('\n  판정 표:');
  for (const [key, budgets] of rows) {
    for (const b of budgets) {
      const r = await page.goto(`${BASE}${P}/pick/${key}/${b}/`, { waitUntil: 'domcontentloaded' });
      const stamp = await page.getByTestId('stamp').innerText();
      const head = await page.getByTestId('verdict-headline').innerText();
      console.log(`   ${key.padEnd(15)} ${String(b).padStart(6)}  [${stamp}] ${head}`);
      if (!r || r.status() !== 200) fail(`matrix ${key}/${b} status`);
    }
  }
  await ctx.close();
}

await browser.close();
console.log(`\n${failures.length === 0 ? 'ALL PASS' : `FAILURES ${failures.length}`}`);
if (failures.length) {
  for (const f of failures) console.log(' -', f);
  process.exit(1);
}
