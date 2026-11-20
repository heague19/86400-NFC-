// ActionCard / InfoCard — 86400-app 디자인
// ActionCard: 홈 메뉴 행(keyring__a-1) — 위 구분선 + 가운데 정렬 글자만 (아이콘·테두리 상자 없음)
// InfoCard: 상태 안내 — 면 없이 위·아래 구분선 사이 글자. 상태는 제목 색으로만 구분한다.

import React from 'react';
import { ImageSourcePropType, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppColors, AppOpacity, AppSizes, AppText } from '@/theme/tokens';

interface ActionCardProps {
  title: string;
  description: string;
  /** 구 디자인 호환용 — 새 디자인은 글자만 쓰므로 렌더링하지 않는다 */
  icon?: ImageSourcePropType;
  emoji?: string;
  iconBackgroundColor?: string;
  onPress: () => void;
}

export function AppActionCard({ title, description, onPress }: ActionCardProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.card, pressed && { opacity: AppOpacity.pressed }]}
    >
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.desc}>{description}</Text>
    </Pressable>
  );
}

type InfoVariant = 'neutral' | 'success' | 'error' | 'warning';

interface InfoCardProps {
  title?: string;
  message: string;
  variant?: InfoVariant;
}

const VARIANT_FG: Record<InfoVariant, string> = {
  neutral: AppColors.textPrimary,
  success: AppColors.success,
  error: AppColors.error,
  warning: AppColors.warning,
};

export function AppInfoCard({ title, message, variant = 'neutral' }: InfoCardProps) {
  const fg = VARIANT_FG[variant];
  return (
    <View style={styles.infoCard}>
      {title ? <Text style={[styles.infoTitle, { color: fg }]}>{title}</Text> : null}
      <Text style={[styles.infoMsg, variant !== 'neutral' && { color: fg }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: AppSizes.cardHeight,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 6,
  },
  title: { ...AppText.titleLarge },
  desc: { ...AppText.bodySmall },
  infoCard: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: AppColors.border,
    paddingVertical: 14,
  },
  infoTitle: { ...AppText.labelSmall, marginBottom: 6 },
  infoMsg: { ...AppText.bodyMedium },
});
