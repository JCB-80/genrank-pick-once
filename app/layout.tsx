import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import './globals.css';
import { SITE_URL, SITE_NAME } from '@/lib/seo';

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  title: {
    default: '사기 전 딱 한 번 — AI 6곳이 같은 말을 하는지, 예산 한도로 판정',
    template: '%s | 사기 전 딱 한 번',
  },
  description:
    '예산과 상황을 고르면 ChatGPT·네이버 AI 브리핑·네이버 AI탭·Claude·Gemini·구글 AI 개요 6곳이 어디까지 같은 브랜드를 말하는지 한 장으로 보여 주고, 오늘 살 딱 1개를 정해 줍니다. 출처: GenRank.com',
  applicationName: SITE_NAME,
  authors: [{ name: '하만코리아' }],
  keywords: ['GenRank', 'AI 추천 합의', '사기 전 딱 한 번', '예산', '구매 결정', 'AI 6곳'],
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    siteName: SITE_NAME,
    title: '사기 전 딱 한 번 — AI 6곳이 같은 말을 하는지, 예산 한도로 판정',
    description:
      '예산과 상황을 고르면 AI 6곳이 어디까지 합의하는지 한 장으로 보여 주고, 오늘 살 딱 1개를 정해 줍니다. 출처: GenRank.com',
    images: [{ url: '/og/home.png', width: 1200, height: 630, alt: '사기 전 딱 한 번' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: '사기 전 딱 한 번',
    description: 'AI 6곳이 어디까지 합의하는지, 예산 한도로 판정. 출처: GenRank.com',
    images: ['/og/home.png'],
  },
  robots: { index: true, follow: true },
  alternates: { canonical: '/' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#eef1f4',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <header className="c-header">
          <div className="c-header-inner">
            <Link href="/" className="brand" aria-label="사기 전 딱 한 번 홈">
              <span className="brand-mark" aria-hidden="true" />
              <span className="word">사기 전 딱 한 번</span>
            </Link>
            <nav className="nav" aria-label="안내">
              <Link href="/about/">원칙</Link>
              <Link href="/about/#ai-tools">AI 도구</Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="c-footer">
          <div className="c-footer-inner">
            <div>
              <b>출처: GenRank.com</b> — AI 예측 순위(젠랭크) API v2 데이터를 사용합니다. 이 서비스의 판정은 제품 품질이나
              판매 순위가 아니라, AI 서비스 6곳이 답변에 브랜드 이름을 얼마나 자주·앞에서 말했는지를 정리한 것입니다.
            </div>
            <div className="source-links">
              <a href="https://www.genrank.com/ko-kr" rel="noopener" target="_blank">
                GenRank.com 한국어 지수
              </a>
              <a href="https://www.genrank.com/data/api" rel="noopener" target="_blank">
                API 문서
              </a>
              <Link href="/about/">판정 방법과 한계</Link>
            </div>
            <div>하만코리아 · GenRank 개발·영상 공모전 2027 참가 번호 0545</div>
            <div className="netlify-credit">
              <a href="https://www.netlify.com" target="_blank" rel="noopener noreferrer">
                This site is powered by Netlify
              </a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
