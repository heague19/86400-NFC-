// 기타(직접 입력) 전용 URL 입력 화면 — 86400-app 디자인 (#link-add) · HANDOFF.md §4.6
// 프리셋 6종은 계정명 입력 화면(InstagramInputScreen)이 맡는다. 이 화면은 허용 문자 검증 없이
// 어떤 http(s) URL이든 받으므로, 프리셋이 여기로 새어 들어오면 안 된다 (STATUS 판정 2).

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppPrimaryButton } from '@/components/AppButton';
import { AppInfoCard } from '@/components/AppCards';
import { AppTextField } from '@/components/AppTextField';
import { CUSTOM_LINK_TYPE, type UrlDraft } from '@/models/linkType';
import { useLinkWriter } from '@/state/LinkWriterContext';
import { NdefSize } from '@/utils/ndefSize';
import { describeWarnings, findDuplicate } from '@/utils/linkWarnings';
import { normalizeCustomInput, removeTrackingParams } from '@/utils/urlNormalizer';
import { AppColors, AppFonts, AppSpacing, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'CustomUrlInput'>;

export function CustomUrlInputScreen({ navigation, route }: Props) {
  const { links, addLink, updateLink } = useLinkWriter();
  const editIndex = route.params?.editIndex;
  const isEditing = editIndex !== undefined;
  const linkType = CUSTOM_LINK_TYPE;
  // initialText: 프리셋 입력 화면에서 "기타로 추가"로 넘어온 붙여넣기 원문
  const [text, setText] = useState(() =>
    route.params?.initialText ?? (isEditing ? links[editIndex]?.originalInput ?? '' : '')
  );
  const [removeTracking, setRemoveTracking] = useState(true);

  const input = useMemo(() => normalizeCustomInput(text), [text]);
  const normalizedUrl = useMemo(() => {
    if (input.url === null) return null;
    // 형식이 이상한 URL은 removeTrackingParams가 그대로 돌려준다.
    return removeTracking ? removeTrackingParams(input.url) : input.url;
  }, [input, removeTracking]);

  const hasInput = text.trim().length > 0;
  const showError = hasInput && normalizedUrl === null;
  // 기타 중복은 저장 URL이 완전히 같을 때만. 기존 행을 고치는 중이면 그 행(editIndex)은 뺀다.
  const duplicate = normalizedUrl ? findDuplicate(links, { linkType, normalizedUrl }, editIndex) : null;
  const warnings = duplicate ? [...input.warnings, duplicate] : input.warnings;

  const onNext = () => {
    if (normalizedUrl === null) return;
    const draft: UrlDraft = {
      linkType,
      originalInput: text.trim(),
      normalizedUrl,
      estimatedBytes: NdefSize.estimateUrlRecordBytes(normalizedUrl),
      isValid: true,
    };
    if (isEditing) {
      updateLink(editIndex, draft);
    } else {
      addLink(draft);
    }
    navigation.popTo('LinkEdit', undefined, { merge: true });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        // Android도 'padding' 필요 — targetSdk 35+의 edge-to-edge 강제에서는
        // adjustResize가 무시되어 키보드가 입력칸을 덮는다. 창이 실제로 줄어드는
        // 기기에서는 겹침이 0으로 계산되어 이 padding이 중복 적용되지 않는다.
        behavior="padding"
      >
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.sectionTitleBox}>
            <Text style={AppText.headlineLarge}>CUSTOM LINK</Text>
          </View>
          <Text style={styles.intro}>{linkType.description}</Text>
          <View style={{ height: AppSpacing.lg }} />

          <AppTextField
            value={text}
            onChangeText={setText}
            label="URL"
            placeholder={linkType.placeholder}
            keyboardType="url"
            hasError={showError}
            errorText="http/https 웹 주소만 추가할 수 있습니다."
          />

          {/* 추적 파라미터 제거 — 위·아래 구분선 행 + 스위치 */}
          <View style={{ height: AppSpacing.lg }} />
          <Pressable style={styles.switchRow} onPress={() => setRemoveTracking((v) => !v)}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.switchTitle}>추적 파라미터 제거</Text>
              <Text style={styles.switchDesc}>utm_source 등 불필요한 값을 URL에서 지웁니다.</Text>
            </View>
            <Switch
              value={removeTracking}
              onValueChange={setRemoveTracking}
              trackColor={{ false: AppColors.border, true: AppColors.primary }}
              thumbColor={AppColors.textPrimary}
            />
          </Pressable>

          {normalizedUrl ? (
            <>
              <Text style={styles.resultLabel}>
                생성될 링크 · {NdefSize.estimateUrlRecordBytes(normalizedUrl)}B
              </Text>
              <Text style={styles.resultUrl}>{normalizedUrl}</Text>
            </>
          ) : null}

          {warnings.length > 0 ? (
            <>
              <View style={{ height: AppSpacing.md }} />
              <AppInfoCard {...describeWarnings(warnings)} variant="warning" />
            </>
          ) : null}
        </ScrollView>

        <View style={styles.footer}>
          <AppPrimaryButton label="다음" onPress={onNext} disabled={normalizedUrl === null} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  sectionTitleBox: { height: 88, alignItems: 'center', justifyContent: 'center' },
  intro: { ...AppText.bodyMedium, textAlign: 'center' },
  switchRow: {
    minHeight: 76,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: AppColors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  switchTitle: { ...AppText.titleMedium },
  switchDesc: { ...AppText.bodySmall, lineHeight: 18 },
  resultLabel: { ...AppText.labelSmall, marginTop: 20, marginBottom: AppSpacing.sm },
  resultUrl: {
    fontSize: 15,
    fontFamily: AppFonts.semiBold,
    lineHeight: 21,
    color: AppColors.textPrimary,
  },
  content: {
    paddingHorizontal: AppSpacing.screenPadding,
    paddingBottom: 20,
  },
  footer: {
    paddingHorizontal: AppSpacing.screenPadding,
    paddingBottom: AppSpacing.bottomSafePadding,
    paddingTop: 8,
  },
});
