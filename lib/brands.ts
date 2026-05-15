export const BRANDS = {
  nike: {
    id: 'nike',
    name: 'Nike',
    emoji: '✔',
    color: 'bg-black',
    popular: ['Air Force 1', 'Air Max 90/95/97', 'Dunk Low/High', 'React Element'],
    checkpoints: [
      '스우시(Swoosh) 로고 끝부분이 날카롭고 선명한지',
      '설포(tongue) 라벨의 스티칭 균일성과 인쇄 선명도',
      '아웃솔 패턴의 깊이와 재질 질감',
      '상자 라벨의 SKU 코드·바코드·폰트 일치 여부',
      '인솔 로고의 위치와 선명도',
    ],
    guide: [
      { title: '스우시 로고', desc: '끝이 뾰족하고 깔끔해야 합니다. 가품은 끝이 뭉툭하거나 두께가 불균일합니다.' },
      { title: '상자 라벨', desc: 'SKU 번호, 사이즈, 바코드가 신발 안쪽 라벨과 정확히 일치해야 합니다.' },
      { title: '아웃솔', desc: '정품은 고무 질감이 고르고 패턴이 선명합니다. 가품은 표면이 거칠거나 패턴이 뭉개집니다.' },
      { title: '스티칭', desc: '모든 봉제선이 균일하고 실 끝처리가 깔끔해야 합니다.' },
    ],
    official: 'nike.com 또는 나이키 직영 매장',
  },
  adidas: {
    id: 'adidas',
    name: 'Adidas',
    emoji: '✔',
    color: 'bg-black',
    popular: ['Stan Smith', 'Superstar', 'Samba', 'UltraBoost', 'NMD R1'],
    checkpoints: [
      '쓰리스트라이프의 간격·각도·두께 균일성',
      'Boost 소재(흰색 알갱이형) 밑창 질감과 밀도',
      '삼엽초(Trefoil) 또는 퍼포먼스 로고 비율',
      '상자 라벨의 QR코드 스캔 가능 여부',
      'Heel tab(뒤 고리) 스티칭과 로고 인쇄 품질',
    ],
    guide: [
      { title: '쓰리스트라이프', desc: '세 줄의 간격이 완전히 균일해야 합니다. 가품은 간격이나 각도가 미묘하게 다릅니다.' },
      { title: 'Boost 밑창', desc: '정품 Boost는 알갱이가 촘촘하고 균일합니다. 가품은 알갱이 크기가 들쭉날쭉합니다.' },
      { title: 'QR 코드', desc: '박스 라벨의 QR을 스캔하면 아디다스 공식 페이지로 연결되어야 합니다.' },
      { title: '로고 위치', desc: '삼엽초 로고의 위치와 비율이 전·후·측면 모두 정확해야 합니다.' },
    ],
    official: 'adidas.com/kr 또는 아디다스 직영 매장',
  },
  newbalance: {
    id: 'newbalance',
    name: 'New Balance',
    emoji: '✔',
    color: 'bg-gray-700',
    popular: ['574', '990v5/v6', '993', '1906R', '2002R', '327'],
    checkpoints: [
      '"N" 로고의 비율·기울기·두께 균일성',
      '측면 패널 소재(스웨이드/메쉬)의 질감과 박음질',
      '인솔 브랜드명과 모델명 인쇄 선명도',
      '아웃솔 패턴 대칭성과 로고 각인 깊이',
      '상자 라벨의 공장 코드 형식(Made in USA/UK/etc.)',
    ],
    guide: [
      { title: 'N 로고', desc: 'N의 획 두께와 기울기 각도가 정확해야 합니다. 가품은 N이 너무 좁거나 기울기가 다릅니다.' },
      { title: '소재 질감', desc: '스웨이드는 촉감이 부드럽고 결이 살아있어야 합니다. 가품은 인조 소재 느낌이 납니다.' },
      { title: 'Made in USA', desc: '990·993 등 US 제조 라인은 내부 라벨에 "Made in USA" 표기와 함께 공장 코드가 있습니다.' },
      { title: '인솔', desc: '모델명, 사이즈, 로고가 선명하게 인쇄되어야 하며 글자가 번지거나 흐리면 의심합니다.' },
    ],
    official: 'newbalance.co.kr 또는 뉴발란스 직영 매장',
  },
  jordan: {
    id: 'jordan',
    name: 'Air Jordan',
    emoji: '✔',
    color: 'bg-red-700',
    popular: ['Jordan 1 Low/High', 'Jordan 3', 'Jordan 4', 'Jordan 11', 'Jordan 6'],
    checkpoints: [
      'Jumpman 로고의 실루엣 비율(팔·다리 길이)',
      'Air 유닛 창문의 투명도와 버블 형태',
      'Nike Air 태그의 폰트와 스티칭 품질',
      '상자 스티커의 폰트·색상·정렬 일치',
      '레이스홀(eyelet) 마감과 금속 링 품질',
    ],
    guide: [
      { title: 'Jumpman 로고', desc: '팔과 다리의 비율이 정확해야 합니다. 가품은 팔이 너무 짧거나 전체 실루엣이 다릅니다.' },
      { title: 'Air 유닛', desc: '투명 창 안의 공기 버블이 선명하게 보여야 합니다. 가품은 창이 흐리거나 버블 형태가 다릅니다.' },
      { title: 'Nike Air 태그', desc: '혀(tongue) 안쪽 Nike Air 태그의 폰트와 스티칭이 정확해야 합니다.' },
      { title: '박스 라벨', desc: '스티커의 폰트, 크기, 색상, 정렬이 모두 규격에 맞아야 합니다.' },
    ],
    official: 'nike.com (Jordan 브랜드) 또는 나이키 직영 매장',
  },
} as const;

export type BrandId = keyof typeof BRANDS;
export type Brand = (typeof BRANDS)[BrandId];
