export interface FamilyDef {
  key: string;
  label: string;
  product: string;
  aliases: string[];
  brandSlug: string;
  oneLine: string;
}

export interface ScenarioDef {
  key: string;
  title: string;
  shortTitle: string;
  situation: string;
  categoryKey: string;
  budgets: number[];
  defaultBudget: number;
  families: FamilyDef[];
  checklist: string[];
  capNote?: string;
  answerQuoteModel?: string;
}

export const SCENARIOS: ScenarioDef[] = [
  {
    key: 'parents-beauty',
    title: '부모님 선물 화장품',
    shortTitle: '부모님 화장품',
    situation: '환갑 넘은 부모님께 드릴 화장품. 포장보다 “안 쓰시던 걸 사서 창고행”이 더 무섭다.',
    categoryKey: 'products-beauty',
    budgets: [50000, 100000, 200000],
    defaultBudget: 100000,
    families: [
      {
        key: 'sulwhasoo',
        label: '설화수',
        product: '설화수 윤조에센스 기획세트',
        aliases: ['설화수'],
        brandSlug: '설화수',
        oneLine: '이번 주 6곳 중 5곳이 1순위로 불렀습니다.',
      },
      {
        key: 'whoo',
        label: 'The History of Whoo',
        product: '공진향 탄력 2종 세트',
        aliases: ['The History of Whoo'],
        brandSlug: 'the-history-of-whoo',
        oneLine: '격식 있는 세트로 자주 언급됩니다.',
      },
      {
        key: 'iope',
        label: 'IOPE',
        product: 'IOPE 기초 세트',
        aliases: ['IOPE'],
        brandSlug: 'iope',
        oneLine: '4주 동안 6곳 모두가 한 번 이상 언급한 예산 지킴이.',
      },
    ],
    checklist: [
      '부모님이 지금 쓰시는 제품 이름을 먼저 확인',
      '기획세트 구성(정품+증정)과 유통기한 확인',
      '백화점·올리브영·공식몰 3곳 가격 비교',
      '민감 피부면 매장에서 손등 패치 후 구매',
    ],
    answerQuoteModel: 'openai/gpt-6-luna',
  },
  {
    key: 'parents-health',
    title: '부모님 건강 선물',
    shortTitle: '부모님 건강',
    situation: '홍삼이니 영양제니 하는데, AI들이 서로 다른 걸 말한다. 억지로 하나 고르지 않는다.',
    categoryKey: 'products-health',
    budgets: [30000, 50000, 100000],
    defaultBudget: 50000,
    families: [
      {
        key: 'kgc',
        label: '정관장 에브리타임',
        product: '정관장 홍삼정 에브리타임 30포',
        aliases: ['정관장 에브리타임', '정관장 홍삼정 에브리타임 밸런스 30포', '정관장 에브리타임 리미티드'],
        brandSlug: '정관장-에브리타임',
        oneLine: '4주 동안 3곳이 꾸준히 언급했습니다.',
      },
      {
        key: 'omron',
        label: '오므론 HEM-7156T',
        product: '오므론 HEM-7156T 가정용 혈압계',
        aliases: ['오므론 HEM-7156T'],
        brandSlug: '오므론-hem-7156t',
        oneLine: '이번 주 2곳이 추천했습니다.',
      },
      {
        key: 'mbp',
        label: '주영엔에스 뼈엔 엠비피',
        product: '주영엔에스 뼈엔 엠비피',
        aliases: ['주영엔에스 뼈엔 엠비피', '주영엔에스 관절엔 콘드로이친 1200 소연골 유래'],
        brandSlug: '주영엔에스-뼈엔-엠비피',
        oneLine: '네이버 AI탭이 1순위로 꼽았습니다.',
      },
    ],
    checklist: [
      '부모님이 드시는 약(혈압·당뇨·와파린)을 약사에게 먼저 보여주기',
      '건강식품은 기능성 문구와 1일 섭취량 확인',
      '혈압계·보청기는 AS 되는 공식몰에서 구매',
      '명절 선물세트는 가격 변동이 크니 2곳 이상 비교',
    ],
  },
  {
    key: 'kids-snack',
    title: '아이 간식 — 수입 과자',
    shortTitle: '아이 간식',
    situation: '주말에 아이들이랑 나눠 먹을 수입 과자 한 봉지. 다 아는 이름인지 한 번 걸러 본다.',
    categoryKey: 'products-food-snacks',
    budgets: [10000, 20000, 30000],
    defaultBudget: 20000,
    families: [
      {
        key: 'loacker',
        label: '로아커 웨하스',
        product: '로아커 웨하스 175g',
        aliases: ['로아커 웨하스', '로아커 웨하스 헤이즐넛', '로아커 (Loacker)'],
        brandSlug: '로아커-웨하스',
        oneLine: '이번 주 4곳, 4주로는 5곳이 언급했습니다.',
      },
      {
        key: 'guca',
        label: '구카 누가크래커',
        product: '구카 누가크래커',
        aliases: ['구카 누가크래커'],
        brandSlug: '구카-누가크래커',
        oneLine: '이번 주 2곳이 언급했습니다.',
      },
      {
        key: 'potato',
        label: '포테이토 크리스프',
        product: '포테이토 크리스프',
        aliases: ['포테이토 크리스프'],
        brandSlug: '포테이토-크리스프',
        oneLine: '이번 주 2곳이 언급했습니다.',
      },
    ],
    checklist: [
      '견과류 알레르기 표시 확인',
      '개봉 후 밀봉 클립으로 3일 안에',
      '소분 포장 개수로 낱개 단가 계산',
    ],
    answerQuoteModel: 'anthropic/claude-haiku-5.5',
  },
  {
    key: 'kids-icecream',
    title: '아이 간식 — 아이스크림',
    shortTitle: '아이 아이스크림',
    situation: '저녁 먹고 아이들이 찾는 아이스크림 한 통. 유기농이니 저당이니 하는데, AI가 반으로 갈렸다.',
    categoryKey: 'products-food-frozen',
    budgets: [10000, 20000],
    defaultBudget: 20000,
    families: [
      {
        key: 'terredouce',
        label: '떼르드글라스 유기농',
        product: '떼르드글라스 유기농 아이스크림 파인트',
        aliases: ['떼르드글라스 유기농 아이스크림', '떼르드글라스 유기농 저당아이스크림'],
        brandSlug: '떼르드글라스-유기농-아이스크림',
        oneLine: '이번 주 3곳 — 6곳 중 절반.',
      },
      {
        key: 'sangha',
        label: '상하목장 얼려먹는',
        product: '상하목장 얼려먹는 아이스크림',
        aliases: ['상하목장 얼려먹는 아이스크림 (밀크 / 초코)'],
        brandSlug: '상하목장-얼려먹는-아이스크림-밀크-초코',
        oneLine: '네이버 AI탭이 1순위로 꼽았습니다.',
      },
      {
        key: 'lalasweet',
        label: '라라스윗',
        product: '라라스윗 파인트',
        aliases: ['라라스윗', '라라스윗 저당 멜론바'],
        brandSlug: '라라스윗',
        oneLine: '이번 주 2곳 — 저당 쪽에서 불렀습니다.',
      },
    ],
    checklist: [
      '우유·견과 알레르기 표시 확인',
      '파인트는 개봉 후 1주 안에',
      '저당 제품은 당알코올 과량 섭취 시 배탈 주의',
    ],
    capNote: '이번 주 답변 6곳 중 한 곳(네이버 AI 브리핑)은 브랜드를 하나도 꺼내지 않았습니다.',
  },
  {
    key: 'air-fryer',
    title: '5만원 이하 에어프라이어',
    shortTitle: '에어프라이어',
    situation: '질문 자체가 ‘5만원 이하 가성비 에어프라이어’. 예산을 바꾸면 답이 달라지는지 본다.',
    categoryKey: 'products-home-appliances-small',
    budgets: [30000, 50000, 70000],
    defaultBudget: 50000,
    families: [
      {
        key: 'jaewon',
        label: '재원전자 버디쿡',
        product: '재원전자 버디쿡 에어프라이어 3.9L',
        aliases: ['재원전자 버디쿡 에어프라이어 3.9L', '재원전자 버디쿡 BD8002S', '재원전자 대용량 실속형 바스켓 에어프라이어'],
        brandSlug: '재원전자-버디쿡-에어프라이어-3-9l',
        oneLine: '이번 주 6곳 중 5곳, 4주로도 5곳이 언급했습니다.',
      },
      {
        key: 'homeplanet',
        label: '홈플래닛',
        product: '홈플래닛 AF-611 에어프라이어',
        aliases: ['홈플래닛 AF-611', '홈플래닛 5L 에어프라이어', '홈플래닛 미니 에어프라이어', '홈플래닛 2L'],
        brandSlug: '홈플래닛-af-611',
        oneLine: '이번 주 4곳, 4주 언급 횟수는 17회로 가장 많습니다.',
      },
      {
        key: 'oyeah',
        label: 'OYEAH',
        product: 'OYEAH 저소음 에어프라이어 4.5L',
        aliases: ['OYEAH 저소음 에어프라이어 4.5L'],
        brandSlug: 'oyeah-저소음-에어프라이어-4-5l',
        oneLine: '이번 주 2곳이 언급했습니다.',
      },
    ],
    checklist: [
      '용량 먼저 정하기 (3.9L 1~2인 / 5L 3~4인)',
      '코팅 벗겨짐 후기와 바스켓 분리 세척 여부 확인',
      'AS 기간과 소모품(호일·석쇠) 구하기 확인',
    ],
    capNote: '이 질문은 애초에 ‘5만원 이하’ 조건입니다. 예산을 7만원으로 올려도 AI 답의 뼈대는 달라지지 않습니다.',
  },
  {
    key: 'camping-chair',
    title: '가볍고 튼튼한 캠핑 의자',
    shortTitle: '캠핑 의자',
    situation: '차 트렁크에 하나 더 넣을 경량 캠핑 의자. 이름값인지, 비슷한 대안이 있는지 가린다.',
    categoryKey: 'products-sports-camping',
    budgets: [50000, 100000, 200000],
    defaultBudget: 100000,
    families: [
      {
        key: 'chairone',
        label: '헬리녹스 체어원',
        product: '헬리녹스 체어원',
        aliases: ['헬리녹스 체어원', '헬리녹스 체어원 블랙', '헬리녹스 체어원 엑스라지 블랙', '헬리녹스 체어원 하이백 re 블루블록', '헬리녹스 체어원 (re)', '헬리녹스 체어원 택티컬체어'],
        brandSlug: '헬리녹스-체어원',
        oneLine: '이번 주 4곳이 1~2순위로 불렀고, 4주로는 5곳 21회.',
      },
      {
        key: 'zero',
        label: '헬리녹스 체어제로',
        product: '헬리녹스 체어 제로',
        aliases: ['헬리녹스 체어제로', '헬리녹스 체어 제로 LT', '헬리녹스 체어 제로'],
        brandSlug: '헬리녹스-체어제로',
        oneLine: '이번 주 3곳 — 같은 브랜드의 더 가벼운 계열.',
      },
      {
        key: 'mountriver',
        label: '마운트리버 X-체어',
        product: '마운트리버 X-체어',
        aliases: ['마운트리버 X-체어'],
        brandSlug: '마운트리버-x-체어',
        oneLine: '이번 주 1곳 — 5만원 안의 대안.',
      },
    ],
    checklist: [
      '내 체중에서 한 단계 위 하중(kg) 확인',
      '수납 크기(트렁크·백팩) 실측해 보기',
      '다리 고무 캡·부품을 따로 살 수 있는지 확인',
    ],
  },
];

export const SCENARIO_MAP: Record<string, ScenarioDef> = Object.fromEntries(
  SCENARIOS.map((s) => [s.key, s]),
);

export function budgetLabel(budget: number): string {
  if (budget >= 10000 && budget % 10000 === 0) return `${budget / 10000}만원`;
  if (budget >= 1000) return `${Math.floor(budget / 10000)}만 ${budget % 10000 ? `${(budget % 10000) / 1000}천` : ''}`.trim() + '원';
  return `${budget.toLocaleString('ko-KR')}원`;
}

export function won(n: number): string {
  return `${Math.round(n).toLocaleString('ko-KR')}원`;
}
