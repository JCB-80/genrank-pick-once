/**
 * GenRank.com 브랜드 slug 는 한글일 수 있다. 주소(URL)에는 ASCII 슬러그를 써서
 * 정적 호스팅·한글 인코딩 차이에서도 404 가 나지 않게 한다.
 */
export const BRAND_URL_SLUGS: Record<string, string> = {
  설화수: 'sulwhasoo',
  'the-history-of-whoo': 'the-history-of-whoo',
  iope: 'iope',
  '로아커-웨하스': 'loacker-wafer',
  '구카-누가크래커': 'guca-nugacracker',
  '포테이토-크리스프': 'potato-crisp',
  '재원전자-버디쿡-에어프라이어-3-9l': 'jaewon-budicook-airfryer',
  '홈플래닛-af-611': 'homeplanet-af611',
  'oyeah-저소음-에어프라이어-4-5l': 'oyeah-airfryer',
  '헬리녹스-체어원': 'helinox-chair-one',
  '헬리녹스-체어제로': 'helinox-chair-zero',
  '마운트리버-x-체어': 'mountriver-x-chair',
  '정관장-에브리타임': 'kgc-everytime',
  '오므론-hem-7156t': 'omron-hem-7156t',
  '주영엔에스-뼈엔-엠비피': 'ju-young-mbp',
  '떼르드글라스-유기농-아이스크림': 'terredouce-organic-icecream',
  '상하목장-얼려먹는-아이스크림-밀크-초코': 'sangha-farm-icecream',
  라라스윗: 'lalasweet',
};

const REVERSE: Record<string, string> = Object.fromEntries(
  Object.entries(BRAND_URL_SLUGS).map(([genrank, url]) => [url, genrank]),
);

export function brandUrlSlug(genrankSlug: string): string {
  return BRAND_URL_SLUGS[genrankSlug] ?? genrankSlug;
}

export function genrankSlugFromUrl(urlSlug: string): string {
  return REVERSE[decodeURIComponent(urlSlug)] ?? decodeURIComponent(urlSlug);
}
