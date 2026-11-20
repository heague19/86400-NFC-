// 디자인 토큰 — 86400-app 디자인(프로젝트_NFC/86400-app, 2026-11) 기준
//
// 디자인 규칙 (README.md):
// - 배경 순수 블랙 #000000. 회색 면 없음
// - 큰 글자 코발트 #3657FF, weight 800 / 작은 글자 화이트
// - 구분선 1px #2A2A2A
// - 폰트 Pretendard / 모서리 border-radius 없음 (전부 직사각형)
// - 단색 배경 + 글자뿐인 컴포넌트(버튼·배지·칩)는 배경·테두리 없이 글자만
// - 터치 영역 최소 48px

export const AppColors = {
  /** 주요 행동·큰 글자 색 (디자인 --cobalt) */
  primary: '#3657FF',
  primaryPressed: '#2B46D9',
  background: '#000000',
  backgroundSubtle: '#0E0E0E',
  cardBackground: '#000000',
  textPrimary: '#FFFFFF',
  textSecondary: '#FFFFFF',
  textTertiary: '#8A8A8A',
  /** 구분선 (디자인 --line) */
  border: '#2A2A2A',
  borderStrong: '#FFFFFF',
  // NFC 대기 사각형 3겹 (디자인 read-wait: #2a2a2a / #5c5c5c / #ffffff)
  ringOuter: '#2A2A2A',
  ringInner: '#5C5C5C',
  // 상태색 — 디자인엔 없는 확장. 검정 배경에서 읽히는 명도로만 쓴다.
  success: '#4ADE80',
  successBackground: '#000000',
  error: '#FF5C4D',
  errorBackground: '#000000',
  link: '#FFFFFF',
  warning: '#FFB454',
  warningBackground: '#000000',
  shadow: 'transparent',
} as const;

/**
 * 불투명도 위계 — 흰 글자를 중요도에 따라 낮춘다.
 */
export const AppOpacity = {
  full: 1,
  secondary: 0.72,
  tertiary: 0.5,
  decorative: 0.3,
  pressed: 0.45,
  disabled: 0.35,
} as const;

export const AppSpacing = {
  screenPadding: 24,
  cardPadding: 18,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 44,
  itemGap: 12,
  sectionGap: 28,
  bottomSafePadding: 20,
} as const;

// 디자인 규칙: border-radius 없음 — 전부 0
export const AppRadius = {
  card: 0,
  input: 0,
  button: 0,
  badge: 0,
} as const;

export const AppSizes = {
  /** 주요 행동 버튼(글자만) 높이 — 디자인 shared-button-26 */
  buttonHeight: 56,
  /** 홈 메뉴 행 높이 — 디자인 keyring__a-1 */
  cardHeight: 96,
  cardIcon: 44,
  /** 최소 터치 영역 */
  touch: 48,
} as const;

/**
 * Pretendard 정적 웨이트 — android/app/src/main/assets/fonts/ 의 파일명과 일치해야 한다.
 * (Android는 fontFamily를 파일명으로 해석한다. fontWeight를 섞으면 합성 볼드가
 *  생기므로 글자 굵기는 반드시 이 family로만 바꾼다.)
 */
export const AppFonts = {
  regular: 'Pretendard-Regular',
  medium: 'Pretendard-Medium',
  semiBold: 'Pretendard-SemiBold',
  bold: 'Pretendard-Bold',
  extraBold: 'Pretendard-ExtraBold',
} as const;

// 공통 텍스트 스타일 — 디자인 글자 스타일(text-크기-굵기-색) 매핑
export const AppText = {
  /** 아주 큰 코발트 제목 (디자인 page-title 34 w800) */
  displaySmall: {
    fontSize: 34,
    fontFamily: AppFonts.extraBold,
    lineHeight: 42,
    letterSpacing: 0.4,
    color: AppColors.primary,
  },
  /** 화면 섹션 제목 (디자인 section-title 26 w800 cobalt) */
  headlineLarge: {
    fontSize: 26,
    fontFamily: AppFonts.extraBold,
    lineHeight: 34,
    letterSpacing: 0.5,
    color: AppColors.primary,
  },
  /** 메뉴 행 제목 (디자인 text-18-w600) */
  titleLarge: {
    fontSize: 18,
    fontFamily: AppFonts.semiBold,
    lineHeight: 24,
    letterSpacing: 0.3,
    color: AppColors.textPrimary,
  },
  /** 목록 행 제목 (디자인 text-14-w600) */
  titleMedium: {
    fontSize: 14,
    fontFamily: AppFonts.semiBold,
    lineHeight: 19,
    color: AppColors.textPrimary,
  },
  /** 강조 본문 (디자인 shared-div-22 16 w600) */
  bodyStrong: {
    fontSize: 16,
    fontFamily: AppFonts.semiBold,
    lineHeight: 25,
    color: AppColors.textPrimary,
  },
  bodyLarge: {
    fontSize: 15,
    fontFamily: AppFonts.regular,
    lineHeight: 22,
    color: AppColors.textPrimary,
  },
  /** 보조 설명 (디자인 text-13 / shared-div-15) */
  bodyMedium: {
    fontSize: 13,
    fontFamily: AppFonts.regular,
    lineHeight: 20,
    color: AppColors.textSecondary,
  },
  /** 작은 본문 (디자인 text-12) */
  bodySmall: {
    fontSize: 12,
    fontFamily: AppFonts.regular,
    lineHeight: 19,
    color: AppColors.textPrimary,
  },
  /** 주요 행동 버튼 라벨 (디자인 shared-button-26: 20 w800 cobalt) */
  labelLarge: {
    fontSize: 20,
    fontFamily: AppFonts.extraBold,
    lineHeight: 26,
    letterSpacing: 0.4,
    color: AppColors.primary,
  },
  /** 보조 행동 버튼 라벨 (디자인 shared-button-27: 14 w500) */
  labelMedium: {
    fontSize: 14,
    fontFamily: AppFonts.medium,
    lineHeight: 19,
    letterSpacing: 0.3,
    color: AppColors.textPrimary,
  },
  /** 작은 라벨 (디자인 text-11: ls 0.08em) */
  labelSmall: {
    fontSize: 11,
    fontFamily: AppFonts.regular,
    lineHeight: 15,
    letterSpacing: 0.9,
    color: AppColors.textPrimary,
  },
} as const;

// 디자인은 그림자 없음
export const cardShadow = {
  shadowColor: 'transparent',
  shadowOpacity: 0,
  shadowRadius: 0,
  elevation: 0,
} as const;
