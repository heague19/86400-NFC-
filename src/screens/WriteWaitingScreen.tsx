// 쓰기 대기 — 86400-app 디자인 (#write-wait 14)
// HOLD 2–3 SEC / 태그를 대세요 / 단계 3행(위 구분선, 상태 글자) / 취소

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppSecondaryButton } from '@/components/AppButton';
import type { NfcWriteStage } from '@/nfc/nfcService';
import { AppColors, AppSpacing, AppText } from '@/theme/tokens';

const STEPS = ['태그 대기', '쓰는 중', '검증 중 · 다시 읽어 대조합니다'];

export function WriteWaitingScreen({ stage, onCancel }: { stage: NfcWriteStage; onCancel: () => void }) {
  // 현재 단계 번호: waiting=0, writing=1, verifying=2
  const current = stage === 'waiting' ? 0 : stage === 'writing' ? 1 : 2;
  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.content}>
        <View style={styles.sectionTitleBox}>
          <Text style={AppText.headlineLarge}>HOLD 2–3 SEC</Text>
        </View>
        <Text style={styles.strong}>태그를 대세요</Text>
        <View style={{ height: 6 }} />
        <Text style={styles.sub}>키링을 폰 뒷면에 붙이고, 끝날 때까지 떼지 마세요.</Text>

        <View style={{ height: AppSpacing.xl }} />
        {STEPS.map((label, index) => (
          <View key={label} style={styles.stepRow}>
            <Text style={[styles.stepLabel, index === current && styles.stepActive]}>
              {`0${index + 1}`}   {label}
            </Text>
            <Text style={styles.stepState}>
              {index < current ? '완료' : index === current ? '진행 중' : ''}
            </Text>
          </View>
        ))}
        <View style={styles.divider} />
      </View>
      <View style={styles.footer}>
        <AppSecondaryButton label="취소" onPress={onCancel} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  content: { flex: 1, paddingHorizontal: AppSpacing.screenPadding },
  sectionTitleBox: { height: 88, alignItems: 'center', justifyContent: 'center' },
  strong: { ...AppText.bodyStrong, textAlign: 'center' },
  sub: { ...AppText.bodySmall, textAlign: 'center' },
  stepRow: {
    minHeight: 60,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  stepLabel: { ...AppText.bodyLarge, fontSize: 14 },
  stepActive: { ...AppText.titleMedium },
  stepState: { ...AppText.bodyMedium },
  divider: { borderTopWidth: 1, borderTopColor: AppColors.border },
  footer: { paddingHorizontal: AppSpacing.screenPadding, paddingBottom: AppSpacing.bottomSafePadding },
});
