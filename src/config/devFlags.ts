// 개발·검수용 임시 플래그 모음
//
// ⚠️ 배포 전 반드시 전부 false로 되돌릴 것.

/**
 * true면 NFC 읽기(readUrl/inspectTag)를 실제 태그 없이 "빈 태그를 읽은 것"으로 처리한다.
 * 에뮬레이터나 태그 없는 환경에서 링크 편집·입력 화면 UI를 확인하기 위한 임시 스위치.
 * 쓰기(writeUrls)는 그대로 실제 NFC를 사용한다.
 */
export const DEV_SKIP_NFC_READ = false;

/** DEV_SKIP_NFC_READ일 때 가짜 태그의 용량(byte) — 실제 제품 태그(NTAG213) 기준 */
export const DEV_FAKE_TAG_CAPACITY = 144;
