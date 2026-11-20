// 링크 유형 선택 화면 — 86400-app 디자인 (#link-add 상단부)
// 프리셋 6종을 3열 글자 칩 격자(위·아래 구분선)로, 기타는 그 아래 별도 행으로 보여준다.
// 칩을 고르면 입력 화면으로 넘어간다 (디자인은 한 화면이지만 앱은 선택 → 입력 2단계 유지).

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CUSTOM_LINK_TYPE, LINK_TYPES, type LinkType } from '@/models/linkType';
import { useLinkWriter } from '@/state/LinkWriterContext';
import { AppColors, AppOpacity, AppSpacing, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'LinkTypeSelect'>;

export function LinkTypeSelectScreen({ navigation }: Props) {
  const { selectLinkType } = useLinkWriter();

  const onSelect = (linkType: LinkType) => {
    selectLinkType(linkType);
    if (linkType.inputMode === 'username') {
      navigation.navigate('InstagramInput');
    } else {
      navigation.navigate('CustomUrlInput');
    }
  };

  const presets = LINK_TYPES.filter((t) => t.id !== CUSTOM_LINK_TYPE.id);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.sectionTitleBox}>
          <Text style={AppText.headlineLarge}>ADD A LINK</Text>
        </View>
        <Text style={styles.intro}>계정명만 넣으면 링크를 만들어 드립니다.</Text>
        <View style={{ height: AppSpacing.lg }} />

        {/* 프리셋 칩 격자 — 디자인 link-add__div-1 */}
        <View style={styles.chipGrid}>
          {presets.map((linkType) => (
            <Pressable
              key={linkType.id}
              onPress={() => onSelect(linkType)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.chip, pressed && { opacity: AppOpacity.pressed }]}
            >
              <Text style={styles.chipText}>{linkType.label}</Text>
            </Pressable>
          ))}
        </View>

        {/* 기타 — 디자인 "기타 · 직접 입력" */}
        <Pressable
          onPress={() => onSelect(CUSTOM_LINK_TYPE)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.customRow, pressed && { opacity: AppOpacity.pressed }]}
        >
          <Text style={styles.customText}>기타 · 직접 입력</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  content: {
    paddingHorizontal: AppSpacing.screenPadding,
    paddingBottom: AppSpacing.bottomSafePadding,
  },
  sectionTitleBox: { height: 88, alignItems: 'center', justifyContent: 'center' },
  intro: { ...AppText.bodyMedium, textAlign: 'center' },
  chipGrid: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: AppColors.border,
    paddingVertical: 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chip: {
    width: '33.33%',
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: { ...AppText.labelMedium },
  customRow: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customText: { ...AppText.labelMedium },
});
