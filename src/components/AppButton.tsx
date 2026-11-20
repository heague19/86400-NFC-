// Primary / Secondary 버튼 — 86400-app 디자인
// 규칙: 단색 배경 + 글자뿐인 컴포넌트는 배경·테두리 없이 글자만 보여준다.
// 주요 행동 = 코발트 굵은 글자(shared-button-26), 보조 행동 = 흰 글자(shared-button-27)

import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { AppColors, AppOpacity, AppSizes, AppText } from '@/theme/tokens';

interface Props {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
}

export function AppPrimaryButton({ label, onPress, disabled, loading }: Props) {
  const inactive = disabled || loading;
  return (
    <Pressable
      onPress={inactive ? undefined : onPress}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactive }}
      style={({ pressed }) => [
        styles.base,
        pressed && !inactive && { opacity: AppOpacity.pressed },
        disabled && !loading && { opacity: AppOpacity.disabled },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={AppColors.primary} />
      ) : (
        <Text style={styles.primaryLabel}>{label}</Text>
      )}
    </Pressable>
  );
}

export function AppSecondaryButton({ label, onPress, disabled }: Props) {
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        styles.secondaryBase,
        pressed && !disabled && { opacity: AppOpacity.pressed },
        disabled && { opacity: AppOpacity.disabled },
      ]}
    >
      <Text style={styles.secondaryLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: AppSizes.buttonHeight,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  primaryLabel: {
    ...AppText.labelLarge,
  },
  secondaryBase: {
    height: AppSizes.touch,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  secondaryLabel: {
    ...AppText.labelMedium,
  },
});
