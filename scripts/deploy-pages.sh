#!/usr/bin/env bash
# GitHub Pages 배포: 정적 내보내기(out/) → gh-pages 브랜치 → Pages 활성화 → 실주소 확인
#   bash scripts/deploy-pages.sh
# 전제: JCB-80/genrank-pick-once 공개 저장소가 이미 있고, gh 가 그 저장소에 쓸 수 있어야 한다.
set -euo pipefail
cd "$(dirname "$0")/.."

REPO="JCB-80/genrank-pick-once"
SITE="https://jcb-80.github.io/genrank-pick-once"

echo "1/4 정적 내보내기 (basePath=/genrank-pick-once)"
rm -rf out
NEXT_TELEMETRY_DISABLED=1 NEXT_EXPORT=1 \
  NEXT_PUBLIC_BASE_PATH=/genrank-pick-once \
  NEXT_PUBLIC_SITE_URL="$SITE" \
  npx next build

test -f out/.nojekyll || touch out/.nojekyll
test -f out/index.html

echo "2/4 gh-pages 브랜치로 푸시"
WORK="$(mktemp -d)"
cp -a out/. "$WORK/"
(
  cd "$WORK"
  git init -q -b gh-pages
  git config user.name "JOCHULBUM"
  git config user.email "seo4401@gmail.com"
  git add -A
  git commit -q -m "deploy: 사기 전 딱 한 번 ($(date -u +%Y-%m-%dT%H:%MZ))"
  git remote add origin "https://github.com/${REPO}.git"
  git push -q -f origin gh-pages
)
rm -rf "$WORK"

echo "3/4 GitHub Pages 활성화"
if ! gh api "repos/${REPO}/pages" >/dev/null 2>&1; then
  gh api -X POST "repos/${REPO}/pages" -f "source[branch]=gh-pages" -f "source[path]=/" >/dev/null || true
fi

echo "4/4 실주소 확인: ${SITE}/"
for i in $(seq 1 20); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "${SITE}/" || true)
  if [ "$code" = "200" ]; then break; fi
  sleep 6
done
for p in "/" "/pick/parents-beauty/100000/" "/pick/air-fryer/50000/" "/brand/sulwhasoo/" "/category/products-beauty/" "/about/" "/og/home.png" "/api/live/question/beauty-best-general-4" "/sitemap.xml" "/robots.txt"; do
  printf "%s %s\n" "$(curl -s -o /dev/null -w '%{http_code}' "${SITE}${p}")" "$p"
done
