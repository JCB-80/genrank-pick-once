#!/usr/bin/env node
/**
 * 대표 OG 이미지(1200x630)를 만들어 public/og 에 저장한다.
 *   CHROME_PATH=/path/to/chrome node scripts/make-og.mjs
 * 시스템에 Noto Sans CJK KR 이 있으면 함께 쓰고, Pretendard는 CDN에서 읽는다.
 */
import { chromium } from 'playwright-core';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, '..', 'public', 'og');
fs.mkdirSync(outDir, { recursive: true });

const CHROME =
  process.env.CHROME_PATH ||
  ['/workspace/pw-browsers/chromium-1255/chrome-linux64/chrome', '/usr/bin/chromium', '/usr/bin/google-chrome'].find((p) =>
    fs.existsSync(p),
  );

const cards = [
  { file: 'home.png', kicker: 'AI 6곳 합의 판정 · 예산 한도', title: '사기 전 딱 한 번', stamp: '오늘 살 1개, 아니면 오늘은 사지 마세요', sub: 'ChatGPT · 네이버 AI 브리핑 · 네이버 AI탭 · Claude · Gemini · 구글 AI 개요', foot: '측정 주 2026-12-20 · 방법론 v7.2 · 출처: GenRank.com' },
  { file: 'parents-beauty.png', kicker: '부모님 선물 화장품 · 예산 10만원', title: '부모님 선물 화장품,\n10만원이면?', stamp: '6곳 중 5곳 합의 → 예산 맞춤 대안', sub: '합의 1위 설화수(12만원~) · 10만원 대안 The History of Whoo', foot: '측정 주 2026-12-20 · 출처: GenRank.com' },
  { file: 'parents-health.png', kicker: '부모님 건강 선물 · 예산 5만원', title: '부모님 건강 선물,\n5만원이면?', stamp: '6곳이 서로 다른 이름 → 오늘은 사지 마세요', sub: '가장 많이 겹친 후보도 2곳뿐', foot: '측정 주 2026-12-20 · 출처: GenRank.com' },
  { file: 'kids-snack.png', kicker: '아이 간식 · 수입 과자 · 예산 2만원', title: '아이 간식,\n2만원이면?', stamp: '6곳 중 4곳 합의 → 오늘 살 1개', sub: '로아커 웨하스 — 4주로는 5곳 12회 언급', foot: '측정 주 2026-12-20 · 출처: GenRank.com' },
  { file: 'kids-icecream.png', kicker: '아이 간식 · 아이스크림 · 예산 2만원', title: '아이 아이스크림,\n2만원이면?', stamp: '6곳 중 3곳만 합의 → 조건부 구매', sub: '떼르드글라스 유기농 — 절반이 다른 이름을 말했습니다', foot: '측정 주 2026-12-20 · 출처: GenRank.com' },
  { file: 'air-fryer.png', kicker: '5만원 이하 에어프라이어', title: '5만원 이하\n에어프라이어면?', stamp: '6곳 중 5곳 합의 → 오늘 살 1개', sub: '재원전자 버디쿡 3.9L — 4주로도 5곳 14회', foot: '측정 주 2026-12-20 · 출처: GenRank.com' },
  { file: 'camping-chair.png', kicker: '캠핑 의자 · 예산 10만원', title: '캠핑 의자,\n10만원이면?', stamp: '합의 1위는 예산 밖 → 예산 맞춤 대안', sub: '헬리녹스 체어원(13만원~) 대신 마운트리버 X-체어', foot: '측정 주 2026-12-20 · 출처: GenRank.com' },
];

const html = (c) => `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{width:1200px;height:630px;overflow:hidden}
  body{background:#eef1f4;color:#0f2540;font-family:"Pretendard Variable",Pretendard,"Noto Sans CJK KR",sans-serif;letter-spacing:-0.02em}
  .wrap{position:absolute;inset:0;padding:54px 64px;display:flex;flex-direction:column;justify-content:space-between;
    background:
      radial-gradient(900px 420px at 88% -10%, rgba(0,108,230,.10), transparent 60%),
      linear-gradient(180deg,#f7f9fb 0%,#eef1f4 100%);}
  .top{display:flex;align-items:center;justify-content:space-between}
  .brand{display:flex;align-items:center;gap:14px;font-weight:850;font-size:28px}
  .mark{width:38px;height:38px;border-radius:10px;background:linear-gradient(180deg,#1a7cf6,#0063d6);
    box-shadow:inset 0 2px 0 rgba(255,255,255,.45),0 2px 0 #0052b4}
  .kicker{font-size:22px;font-weight:800;color:#004fae}
  h1{font-size:78px;line-height:1.08;font-weight:850;letter-spacing:-0.045em;white-space:pre-line}
  .plate{position:relative;border-radius:16px;padding:26px 30px;border:1px solid #0052b4;color:#fff;
    background:linear-gradient(180deg,#0a7bf5 0%,#006ce6 42%,#005fd0 100%);
    box-shadow:0 10px 30px rgba(0,84,180,.26), inset 0 2px 0 rgba(255,255,255,.3)}
  .plate::before{content:"";position:absolute;left:16px;right:16px;top:2px;height:2px;
    background:linear-gradient(90deg,transparent,rgba(255,255,255,.9),transparent)}
  .stamp{display:inline-block;font-size:24px;font-weight:850;padding:6px 16px;border-radius:12px;
    border:1.5px solid rgba(255,255,255,.55);background:rgba(255,255,255,.14);margin-bottom:12px}
  .sub{font-size:30px;font-weight:750;line-height:1.3}
  .foot{display:flex;justify-content:space-between;font-size:20px;font-weight:750;color:#4a5c6f}
  .foot b{color:#0f2540;font-weight:850}
</style></head><body>
<div class="wrap">
  <div class="top"><div class="brand"><span class="mark"></span>사기 전 딱 한 번</div><div class="kicker">${c.kicker}</div></div>
  <h1>${c.title}</h1>
  <div class="plate"><div class="stamp">${c.stamp}</div><div class="sub">${c.sub}</div></div>
  <div class="foot"><span>${c.foot}</span><span><b>GenRank.com API v2</b> · 참가 0545</span></div>
</div></body></html>`;

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--font-render-hinting=none'] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const c of cards) {
  await page.setContent(html(c), { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    if (document.fonts?.ready) await document.fonts.ready;
  });
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(outDir, c.file), type: 'png' });
  console.log('og', c.file);
}
await browser.close();
