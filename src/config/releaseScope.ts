// 출시 범위 스위치 — 어떤 기능을 앱에 보여 줄지 한곳에서 정한다.
//
// 2026-12-13 저장소 소유자 결정: 첫 출시는 NFC(MY KEYRING)와 좋아요만.
// 꺼 둔 기능의 화면·코드는 그대로 남아 있고 들어가는 길만 숨긴다.
// 기능을 열 때는 여기 값만 true로 바꾼다 (서버·결제 연동이 먼저 — docs/decisions/ADR-0001.md).

export const RELEASE_SCOPE = {
  /** 쇼핑: 상품·장바구니·주문·Q&A */
  shop: false,
  /** 계정: 로그인·마이 페이지 */
  account: false,
  /** 펀딩 */
  funding: false,
  /** 경매 */
  auction: false,
  /** 공유하기 */
  share: false,
} as const;
