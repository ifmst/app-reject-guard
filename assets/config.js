/* 리젝가드 설정 — 결제·광고 링크는 여기만 고치면 사이트 전체에 반영됩니다. */
window.RG_CONFIG = {
  brand: '리젝가드',
  // 크몽 / Gumroad / 토스 후원 링크를 실제 상품 주소로 바꾸세요.
  links: {
    pro: '',       // 예: https://ifmst.gumroad.com/l/app-reject-report
    consult: '',   // 예: https://kmong.com/gig/123456
    feedback: ''   // 예: 구글폼 의견 수집
  },
  prices: { pro: '₩9,900', consult: '₩49,000' },
  adsense: {
    client: '',    // 예: ca-pub-XXXXXXXXXXXXXXXX
    slot: ''       // 예: 1234567890
  },
  // 자가진단 문항에 '토스 미니앱' 항목을 포함할지
  includeToss: true,
  // GitHub 스캔 시 한 번에 내려받는 최대 파일 수 (API 호출 제한 보호)
  maxFiles: 14
};
