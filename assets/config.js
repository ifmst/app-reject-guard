/* 리젝가드 설정 — 결제·광고 링크는 여기만 고치면 사이트 전체에 반영됩니다. */
window.RG_CONFIG = {
  brand: '리젝가드',
  links: {
    pro: 'https://storyteller110.gumroad.com/l/reject-guard-pro',
    consult: 'mailto:storyteller110@gmail.com',  // 1:1 진단 문의
    feedback: ''
  },
  prices: { pro: '$9', consult: '문의' },
  // Gumroad 상품 ID (임베드 위젯용) · storyteller110.gumroad.com/l/reject-guard-pro
  gumroad: { productId: 'bmpxew', url: 'https://storyteller110.gumroad.com/l/reject-guard-pro' },
  adsense: {
    client: '',    // 예: ca-pub-XXXXXXXXXXXXXXXX (승인 후 입력)
    slot: ''
  },
  includeToss: true,
  maxFiles: 14
};
