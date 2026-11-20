// 저장 실패 — 86400-app 디자인 (#write-failed 16) · HANDOFF §4.9
// NOT SAVED / 원인 문구 / 편집 내용 보존 안내 행 / 전체 재쓰기 · 편집으로 · 태그 상태 확인

import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppPrimaryButton, AppSecondaryButton } from '@/components/AppButton';
import type { WriterLink } from '@/state/LinkWriterContext';
import { AppColors, AppSpacing, AppText } from '@/theme/tokens';

export function WriteFailureScreen({ message, timedOut = false, links, capacity, onRewrite, onEdit, onDiagnose }: {
  message: string; links: WriterLink[]; capacity: number | undefined;
  timedOut?: boolean;
  onRewrite: () => void; onEdit: () => void; onDiagnose: () => void;
}) {
  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.sectionTitleBox}>
          <Text style={AppText.headlineLarge}>NOT SAVED</Text>
        </View>
        <Text style={styles.strong}>{timedOut ? '시간이 초과되었습니다' : '저장하지 못했습니다'}</Text>
        <View style={{ height: 6 }} />
        <Text style={styles.sub}>{message}</Text>

        <View style={{ height: AppSpacing.xl }} />
        <View style={styles.row}>
          <Text style={AppText.titleMedium}>편집한 링크 {links.length}개</Text>
          <Text style={AppText.bodyMedium}>그대로 남아 있음</Text>
        </View>
        {links.map((link, index) => (
          <View key={link.rowId} style={styles.row}>
            <Text style={styles.rowTitle}>
              {link.linkType.label}
              {index === 0 ? ' · 대표' : ''}
            </Text>
            <Text style={styles.rowUrl} numberOfLines={1}>
              {link.normalizedUrl}
            </Text>
          </View>
        ))}
        <View style={styles.row}>
          <Text style={styles.rowTitle}>태그 용량</Text>
          <Text style={AppText.bodyMedium}>{capacity === undefined ? '확인 불가' : `${capacity} B`}</Text>
        </View>
        <View style={styles.divider} />

        <View style={{ height: AppSpacing.lg }} />
        <Text style={styles.sub}>전체 재쓰기는 목록 전체를 처음부터 기록합니다.</Text>
      </ScrollView>
      <View style={styles.footer}>
        <AppPrimaryButton label={timedOut ? '다시 시도' : '전체 재쓰기'} onPress={onRewrite} />
        <AppSecondaryButton label="편집으로 돌아가기" onPress={onEdit} />
        {/* §4.9-5 보조 동선 — 태그 자체의 문제인지 가려낸다 */}
        <AppSecondaryButton label="태그 상태 확인" onPress={onDiagnose} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  content: { paddingHorizontal: AppSpacing.screenPadding },
  sectionTitleBox: { height: 88, alignItems: 'center', justifyContent: 'center' },
  strong: { ...AppText.bodyStrong, textAlign: 'center' },
  sub: { ...AppText.bodySmall, textAlign: 'center' },
  row: {
    minHeight: 60,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 10,
  },
  rowTitle: { ...AppText.titleMedium, flexShrink: 0 },
  rowUrl: { ...AppText.bodyMedium, flexShrink: 1, textAlign: 'right' },
  divider: { borderTopWidth: 1, borderTopColor: AppColors.border },
  footer: { paddingHorizontal: AppSpacing.screenPadding, paddingBottom: AppSpacing.bottomSafePadding },
});
