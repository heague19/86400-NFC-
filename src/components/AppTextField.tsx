// 텍스트 입력 필드 — 86400-app 디자인 (link-add__input-5)
// 검정 배경 + 1px 흰 테두리 직사각형, 굵은 흰 글자. 라벨은 작은 자간 라벨.

import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { AppColors, AppFonts, AppSpacing, AppText } from '@/theme/tokens';

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  label?: string;
  hasError?: boolean;
  errorText?: string;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  keyboardType?: 'default' | 'url';
}

export function AppTextField({
  value,
  onChangeText,
  placeholder,
  label,
  hasError,
  errorText,
  autoCapitalize = 'none',
  keyboardType = 'default',
}: Props) {
  return (
    <View>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={AppColors.textTertiary}
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        keyboardType={keyboardType}
        cursorColor={AppColors.primary}
        selectionColor={AppColors.primary}
        style={[styles.input, hasError && styles.inputError]}
      />
      {hasError && errorText ? <Text style={styles.error}>{errorText}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { ...AppText.labelSmall, marginBottom: AppSpacing.sm },
  input: {
    height: 56,
    backgroundColor: AppColors.background,
    borderWidth: 1,
    borderColor: AppColors.borderStrong,
    borderRadius: 0,
    paddingHorizontal: 14,
    fontSize: 18,
    fontFamily: AppFonts.semiBold,
    color: AppColors.textPrimary,
  },
  inputError: { borderColor: AppColors.error },
  error: { ...AppText.bodySmall, color: AppColors.error, marginTop: 6 },
});
