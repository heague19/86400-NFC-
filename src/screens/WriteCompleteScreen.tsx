// 저장 완료 — 86400-app 디자인 (#saved 15) · HANDOFF §4.8
// SAVED / 저장하고, 검증까지 끝났습니다 / 저장된 링크·사용량·앱 바로 열기 행 / 홈으로 · 링크 더 추가하기

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppPrimaryButton, AppSecondaryButton } from '@/components/AppButton';
import { detectLinkTypeFromUrl } from '@/models/linkType';
import { aarLabel } from '@/nfc/aar';
import { hostOf } from '@/utils/urlNormalizer';
import { AppColors, AppSpacing, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'WriteComplete'>;

export function WriteCompleteScreen({ route, navigation }: Props) {
  const { urls, usedBytes, androidPackage } = route.params;
  const onDone = () => {
    if (!navigation.isFocused()) return;
    navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
  };

  const onNext = () => {
    if (!navigation.isFocused()) return;
    // 원래 LinkEdit는 스택에 남긴다. 입력 완료의 popTo가 그 편집으로 돌아간다.
    navigation.replace('LinkTypeSelect');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.sectionTitleBox}>
          <Text style={AppText.headlineLarge}>SAVED</Text>
        </View>
        <Text style={styles.strong}>저장하고, 검증까지 끝났습니다</Text>
        <View style={{ height: 6 }} />
        <Text style={styles.sub}>이제 키링을 떼어도 됩니다.</Text>

        <View style={{ height: AppSpacing.xl }} />
        {urls.map((u, i) => {
          const t = detectLinkTypeFromUrl(u);
          return (
            <View key={`${u}-${i}`} style={styles.row}>
              <Text style={styles.rowTitle}>
                {t?.label ?? hostOf(u)}
                {i === 0 ? ' · 대표' : ''}
              </Text>
              <Text style={styles.rowValue} numberOfLines={1} selectable>
                {u}
              </Text>
            </View>
          );
        })}
        <View style={styles.row}>
          <Text style={styles.rowPlain}>사용량</Text>
          <Text style={styles.rowValue}>{usedBytes} B</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowPlain}>앱 바로 열기</Text>
          <Text style={styles.rowValue}>
            {androidPackage ? `켜짐 · ${aarLabel({ packageName: androidPackage })}` : '꺼짐'}
          </Text>
        </View>
        <View style={styles.divider} />
      </ScrollView>

      <View style={styles.footer}>
        <AppPrimaryButton label="홈으로" onPress={onDone} />
        <AppSecondaryButton label="링크 더 추가하기" onPress={onNext} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  content: { paddingHorizontal: AppSpacing.screenPadding, paddingBottom: 20 },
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
  rowPlain: { ...AppText.bodyLarge, fontSize: 14 },
  rowValue: { ...AppText.bodyMedium, flexShrink: 1, textAlign: 'right' },
  divider: { borderTopWidth: 1, borderTopColor: AppColors.border },
  footer: {
    paddingHorizontal: AppSpacing.screenPadding,
    paddingBottom: AppSpacing.bottomSafePadding,
    paddingTop: 8,
  },
});
