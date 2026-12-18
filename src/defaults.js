// 사이트 기본 설정 — 관리자 > 사이트 편집에서 바꾼 값이 이 위에 덮어씌워집니다.
// 줄바꿈은 \n 으로 저장합니다.
export const DEFAULTS = {
  brand: {
    name: 'PRINT WINGS',
    logoBold: 'PRINT',
    logoLight: 'WINGS',
    logoImage: '', // 비우면 기본 날개 마크
    footerCopy: '디자인부터 인쇄, 굿즈 제작까지\n브랜드의 모든 접점을 만듭니다.',
  },
  theme: {
    accent: '#ff5b2e',
    ink: '#141720',
    beige: '#f7f4ef',
    bodyFont: 'Noto Sans KR',
    displayFont: '42dot Sans',
    shape: 'pill', // pill | round | square
  },
  announce: '첫 주문 10% 할인 · 5만원 이상 무료배송 · 평일 오후 2시 이전 주문 당일 출고',
  hero: {
    eyebrow: 'DESIGN · PRINT · GOODS',
    primaryCta: '디자인 의뢰하기',
    secondaryCta: '인쇄 상품 보기',
    image: '', // 넣으면 오른쪽 일러스트 대신 이미지 표시
    slides: [
      { title: '생각을 형태로,\n브랜드를 손끝으로.', image: '', badge: '', desc: '기획부터 디자인, 인쇄와 굿즈 제작, 배송까지.\n전담 디자이너와 품질 매니저가 처음부터 끝까지 함께합니다.' },
      { title: '첫 주문이라면,\n10% 할인부터.', desc: '회원가입 후 첫 주문 시 상품 금액의 10%를 자동으로 할인해 드려요.\n5만원 이상 주문은 무료배송입니다.', image: 'hero-sale.webp', badge: '첫 주문 혜택' },
      { title: '오후 2시 전 결제,\n오늘 바로 출고.', desc: '평일 오후 2시 이전 결제 건은 당일 출고됩니다.\n자체 공장에서 3단계 품질 검수를 거쳐요.', image: 'hero-ship.webp', badge: '오늘 출고' },
      { title: '기업 · 단체 주문은\n전담 매니저와 함께.', desc: '세금계산서 발행 · 후불 결제 · 분할 배송 · 샘플 제작까지\n맞춤 견적으로 도와드려요.', image: 'work-kit.webp', badge: '전담 매니저' },
    ],
    stats: [
      { value: '4.9', label: '고객 만족도' },
      { value: '120만+', label: '누적 제작 건수' },
      { value: '3일', label: '평균 출고' },
    ],
  },
  sections: {
    best: { eyebrow: 'BEST SELLER', title: '지금 가장 많이 만드는 제품', desc: '실제 주문 데이터를 기반으로 매주 업데이트됩니다.' },
    process: { eyebrow: 'HOW IT WORKS', title: '의뢰부터 배송까지, 다섯 단계면 충분합니다', desc: '진행 상황은 마이페이지와 카카오 알림톡으로 실시간 안내드려요.' },
    design: { eyebrow: 'DESIGN SERVICE', title: '브랜드를 아는 디자이너가\n처음부터 함께 만듭니다', desc: '로고 · 브랜드 아이덴티티 · 패키지 · 굿즈 디자인까지. 지금까지 4,200개 브랜드와 작업했어요.' },
    trust: { eyebrow: 'WHY PRINT WINGS', title: '숫자로 증명하는 품질과 신뢰', desc: '' },
    reviews: { eyebrow: 'REVIEWS', title: '고객이 먼저 추천하는 이유', desc: '포토 리뷰 52,000건 · 평균 평점 4.9' },
    news: { eyebrow: 'NEWS & STORY', title: '프린트윙스 소식', desc: '새 소식, 제작 팁, 이벤트를 전해드려요.' },
  },
  steps: [
    { title: '상담 · 견적', desc: '원하는 제품과 수량, 예산을 알려주시면 1시간 내 맞춤 견적을 드려요.' },
    { title: '디자인 작업', desc: '전담 디자이너가 브랜드 톤에 맞춰 시안을 제작합니다.' },
    { title: '시안 확인 · 수정', desc: '온라인 시안 페이지에서 바로 코멘트하고 2회까지 무료 수정.' },
    { title: '인쇄 · 제작', desc: '자체 공장에서 색상 교정 후 3단계 품질 검수를 거쳐요.' },
    { title: '포장 · 배송', desc: '안전 포장 후 평균 3일 내 출고, 5만원 이상 무료배송.' },
  ],
  works: [
    { image: 'work-cafe.webp', title: '카페 브랜딩', desc: '로고 · 컵홀더 · 스티커' },
    { image: 'work-kit.webp', title: '스타트업 굿즈 키트', desc: '에코백 · 머그 · 노트' },
    { image: 'work-cosmetic.webp', title: '코스메틱 패키지', desc: '단상자 · 리플렛' },
  ],
  plans: [
    { id: 'logo', name: '로고 · BI', desc: '시안 3종 · 수정 3회 · 원본 제공', price: '390,000원~' },
    { id: 'print', name: '명함 · 인쇄물 디자인', desc: '템플릿 커스텀부터 전문 디자인까지', price: '49,000원~' },
    { id: 'package', name: '패키지 · 굿즈 디자인', desc: '제작까지 원스톱 · 샘플 제공', price: '190,000원~' },
  ],
  stats: [
    { value: '1,240,000+', label: '누적 제작 건수' },
    { value: '78%', label: '재주문율' },
    { value: '4.9 / 5.0', label: '평균 고객 평점' },
    { value: '3,800+', label: '기업 · 기관 고객' },
  ],
  guarantees: [
    { title: '100% 재제작 보장', desc: '인쇄 불량 시 무상 재제작 또는 전액 환불' },
    { title: '당일 출고 시스템', desc: '평일 오후 2시 이전 결제 시 당일 출고' },
    { title: '실물 색상 교정', desc: '캘리브레이션 모니터 · 교정쇄 서비스' },
    { title: '전담 매니저 배정', desc: '기업 · 대량 주문은 1:1 매니저가 관리' },
  ],
  brands: [
    { name: 'NORDIC', style: 'b-black' }, { name: 'maison.', style: 'b-bold' }, { name: 'KOBO', style: 'b-black' },
    { name: 'Lumière', style: 'b-serif' }, { name: 'HANA LAB', style: 'b-black' }, { name: 'studio/8', style: 'b-bold' },
  ],
  b2b: {
    eyebrow: 'FOR BUSINESS',
    title: '기업 · 단체 대량 제작은\n전담 매니저가 맞춤 견적으로 도와드려요',
    sub: '세금계산서 발행 · 후불 결제 · 분할 배송 · 샘플 제작 지원',
  },
  cs: {
    phone: '010-3127-0284',
    quotePhone: '010-3127-0284', // 견적문의 전화
    email: 'brandwingslee@gmail.com', // 카톡문의 팝업의 이메일 문의 주소
    hours: '평일 09:00 – 18:00 (점심 12:00 – 13:00)\n토 · 일 · 공휴일 휴무',
    bankName: '우리은행',
    bankAccount: '1005-702-599378',
    bankHolder: '이태호',
  },
  footer: {
    company: '프린트윙스 | 대표 이태호 | 사업자등록번호 105-03-60662 | 통신판매업신고 제2021-서울종로-1066호\n서울특별시 종로구 자하문로 276 부원빌딩 4층 | brandwingslee@gmail.com | © 2026 PRINT WINGS. All rights reserved.',
  },
  seo: {
    title: 'PRINT WINGS · 디자인 · 인쇄 · 굿즈',
    description: '명함, 스티커, 포스터, 패키지, 굿즈까지. 디자인부터 인쇄, 배송까지 한 번에 — 프린트윙스.',
    keywords: '명함 인쇄, 스티커 제작, 굿즈 제작, 패키지 디자인, 로고 디자인, 프린트윙스',
    ogImage: '',
    naverVerification: '',
    googleVerification: '',
  },
  social: {
    instagram: '',
    youtube: '',
    blog: '',
    facebook: '',
    x: '',
    kakao: '', // 카카오톡 채널 URL (예: https://pf.kakao.com/_xxxx/chat)
  },
}

export const FONTS = {
  'Noto Sans KR': '300;400;500;700;900',
  '42dot Sans': '400;700',
  'IBM Plex Sans KR': '400;500;700',
  'Gothic A1': '400;500;700;900',
  'Nanum Gothic': '400;700;800',
  'Gowun Dodum': '400',
  'Do Hyeon': '400',
  'Black Han Sans': '400',
  'Jua': '400',
  'Noto Serif KR': '400;700;900',
  'Nanum Myeongjo': '400;700;800',
  'Gowun Batang': '400;700',
}

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v)
export function deepMerge(base, over) {
  if (!isObj(over)) return base
  const out = { ...base }
  for (const k of Object.keys(over)) {
    out[k] = isObj(base?.[k]) && isObj(over[k]) ? deepMerge(base[k], over[k]) : over[k]
  }
  return out
}
