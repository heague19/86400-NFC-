// 좋아요 · 공유 · 펀딩 · 경매 공용 UI.
// 디자인 규칙(src/theme/tokens.ts) 그대로: 배경·테두리 없는 글자 버튼, 직각, 터치 영역 48px.

import React from 'react';
import { Alert, Pressable, Share, StyleSheet, Text, View } from 'react-native';

import { RELEASE_SCOPE } from '@/config/releaseScope';
import { useCommunity, type LikeKind } from '@/state/CommunityContext';
import { AppColors, AppFonts, AppOpacity, AppText } from '@/theme/tokens';

// U+FE0E: iOS가 하트를 컬러 이모지로 바꿔 그리지 않게 글자 모양으로 고정한다
const HEART_ON = '♥︎';
const HEART_OFF = '♡︎';

interface LikeButtonProps {
  kind: LikeKind;
  id: string;
  base: number;
  /** 접근성 이름에 쓸 대상 이름 */
  name: string;
  /** 사진 위 등 좁은 자리용 — 글자 크기만 줄인다 */
  compact?: boolean;
}

/** 하트 + 수. 누르면 켜고 끈다 */
export function LikeButton({ kind, id, base, name, compact }: LikeButtonProps) {
  const { isLiked, toggleLike, likeCount } = useCommunity();
  const liked = isLiked(kind, id);
  const count = likeCount(kind, id, base);
  return (
    <Pressable
      onPress={() => toggleLike(kind, id)}
      hitSlop={compact ? 8 : 0}
      accessibilityRole="button"
      accessibilityLabel={`${name} 좋아요, ${count}개`}
      accessibilityState={{ selected: liked }}
      style={({ pressed }) => [ui.btn, pressed && { opacity: AppOpacity.pressed }]}
    >
      <Text style={[compact ? ui.heartSmall : ui.heart, liked && ui.heartOn]}>{liked ? HEART_ON : HEART_OFF}</Text>
      <Text style={[compact ? ui.countSmall : ui.count, liked && ui.countOn]}>{count}</Text>
    </Pressable>
  );
}

/** 시스템 공유 시트를 연다 */
export async function shareText(message: string) {
  try {
    await Share.share({ message });
  } catch {
    Alert.alert('공유할 수 없습니다', '잠시 후 다시 시도해 주세요.');
  }
}

export function ShareButton({ message, name }: { message: string; name: string }) {
  return (
    <Pressable
      onPress={() => shareText(message)}
      accessibilityRole="button"
      accessibilityLabel={`${name} 공유하기`}
      style={({ pressed }) => [ui.btn, pressed && { opacity: AppOpacity.pressed }]}
    >
      <Text style={ui.share}>공유하기</Text>
    </Pressable>
  );
}

/** 좋아요 | 공유하기 한 줄 (위아래 구분선). 공유를 꺼 둔 출시 범위에서는 좋아요만 */
export function EngageBar({ kind, id, base, name, message }: LikeButtonProps & { message: string }) {
  return (
    <View style={ui.bar}>
      <View style={ui.barCell}>
        <LikeButton kind={kind} id={id} base={base} name={name} />
      </View>
      {RELEASE_SCOPE.share ? (
        <>
          <View style={ui.barDivider} />
          <View style={ui.barCell}>
            <ShareButton message={message} name={name} />
          </View>
        </>
      ) : null}
    </View>
  );
}

/** 직각 진행 막대 — 100%를 넘어도 막대는 가득 찬 상태로 둔다 */
export function ProgressBar({ percent }: { percent: number }) {
  const width = Math.max(0, Math.min(100, percent));
  return (
    <View style={ui.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: width }}>
      <View style={[ui.fill, { width: `${width}%` }]} />
    </View>
  );
}

/** 라벨 + 값 한 줄 */
export function InfoRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={ui.infoRow}>
      <Text style={ui.infoLabel}>{label}</Text>
      <Text style={[ui.infoValue, strong && ui.infoStrong]}>{value}</Text>
    </View>
  );
}

/** 예시 데이터·정책 안내 문단 */
export function Notice({ lines }: { lines: string[] }) {
  return (
    <View style={ui.notice}>
      {lines.map((line) => (
        <Text key={line} style={ui.noticeText}>
          · {line}
        </Text>
      ))}
    </View>
  );
}

const ui = StyleSheet.create({
  btn: { minHeight: 48, minWidth: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  heart: { fontSize: 20, color: AppColors.textPrimary },
  heartSmall: { fontSize: 16, color: AppColors.textPrimary },
  heartOn: { color: AppColors.primary },
  count: { fontSize: 14, fontFamily: AppFonts.regular, letterSpacing: 0.5, color: AppColors.textPrimary },
  countSmall: { fontSize: 12, fontFamily: AppFonts.regular, letterSpacing: 0.5, color: AppColors.textPrimary },
  countOn: { fontFamily: AppFonts.bold },
  share: { fontSize: 14, fontFamily: AppFonts.regular, letterSpacing: 0.5, color: AppColors.textPrimary },
  bar: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: AppColors.border,
  },
  barCell: { flex: 1, alignItems: 'center' },
  barDivider: { width: 1, height: 20, backgroundColor: AppColors.border },
  track: { height: 4, backgroundColor: AppColors.border },
  fill: { height: 4, backgroundColor: AppColors.primary },
  infoRow: {
    minHeight: 48,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  infoLabel: { ...AppText.bodyMedium },
  infoValue: { fontSize: 14, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
  infoStrong: { fontSize: 16, fontFamily: AppFonts.extraBold, color: AppColors.primary },
  notice: { paddingHorizontal: 24, paddingVertical: 16, gap: 6 },
  noticeText: { ...AppText.bodySmall, opacity: AppOpacity.secondary },
});
