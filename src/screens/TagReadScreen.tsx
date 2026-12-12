// NFC 태그 읽기 화면 — 86400-app 디자인 (#read-wait 09 / #read-result 10)
// 읽기 전: TAP THE TAG + 동심 사각형. 읽은 후: N LINKS + 구분선 행 목록.
//
// NFC 읽기는 2026-08-25 에 연결됨 (nfcService.ts).
// ⚠️ 에뮬레이터에는 NFC 하드웨어가 없어 "미지원" 분기만 확인 가능 — 실기기 필요.

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Clipboard from '@react-native-clipboard/clipboard';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppPrimaryButton, AppSecondaryButton } from '@/components/AppButton';
import { AppInfoCard } from '@/components/AppCards';
import { PreservedRecords } from '@/components/PreservedRecords';
import { AppRingBadge } from '@/components/AppRingBadge';
import { detectLinkTypeFromUrl } from '@/models/linkType';
import { NfcService } from '@/nfc/nfcService';
import { aarLabel, copyNativeRecords, type AarRecord, type NativeNdefRecord } from '@/nfc/aar';
import { NdefSize } from '@/utils/ndefSize';
import { hostOf } from '@/utils/urlNormalizer';
import { AppColors, AppOpacity, AppSpacing, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'TagRead'>;

/** 읽어낸 태그 정보 — 수정하기로 넘기기 전까지 이 화면이 들고 있는다 */
interface ReadTag {
  /** 대표 링크 (NDEF 첫 레코드) */
  url: string;
  /** 태그에 들어 있는 전체 링크 */
  urls: string[];
  preservedRecords: NativeNdefRecord[];
  preservationBlocked?: boolean;
  capacity?: number;
  writable?: boolean;
  aarRecords?: AarRecord[];
  usedBytes?: number;
}

export function TagReadScreen({ navigation }: Props) {
  const [reading, setReading] = useState(false);
  const [tag, setTag] = useState<ReadTag | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [nfcAvailable, setNfcAvailable] = useState(true);
  // 읽기 전용·NDEF 아님·상태 조회 실패 — ③ 태그 상태 확인으로 안내할 이상 (D8)
  const [diagnosable, setDiagnosable] = useState(false);
  const readRequest = useRef(0);
  const readPending = useRef(false);
  const readCancellation = useRef<AbortController | null>(null);
  const diagnosing = useRef(false);
  const mounted = useRef(false);
  const initialReadStarted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    const unsubscribe = navigation.addListener('blur', () => {
      ++readRequest.current;
      readCancellation.current?.abort();
      readCancellation.current = null;
      if (readPending.current) {
        readPending.current = false;
        setReading(false);
      }
    });
    return () => {
      mounted.current = false;
      ++readRequest.current;
      readCancellation.current?.abort();
      readCancellation.current = null;
      readPending.current = false;
      unsubscribe();
    };
  }, [navigation]);

  const onRead = useCallback(async () => {
    if (!mounted.current || readPending.current || !navigation.isFocused()) return;
    const request = ++readRequest.current;
    // 화면을 떠나면 이 요청의 NFC 세션도 취소해야 다른 NFC 화면(③ 등)이 바로 열린다.
    const cancellation = new AbortController();
    readCancellation.current = cancellation;
    readPending.current = true;
    setReading(true);
    setErrorMsg(null);
    setTimedOut(false);
    setDiagnosable(false);
    setTag(null); // 새 읽기가 실패/취소돼도 이전 태그로 수정하기에 진입하지 않는다.
    try {
      const supported = await NfcService.isSupported().catch(() => false);
      if (!mounted.current || request !== readRequest.current || !navigation.isFocused()) return;
      setNfcAvailable(supported);
      if (!supported) return;
      const result = await NfcService.readUrl(cancellation.signal);
      if (!mounted.current || request !== readRequest.current || !navigation.isFocused()) return;
      setTimedOut(result.reason === 'timeout');
      setDiagnosable(result.writable === false || result.reason === 'not_ndef' || result.reason === 'status_unknown' || result.reason === 'invalid_records');
      if ((result.url && (result.ok || result.reason === 'invalid_records')) || (result.reason === 'no_url' && result.urls?.length === 0)) {
        setTag({
          url: result.url ?? '',
          urls: [...(result.urls ?? (result.url ? [result.url] : []))],
          preservedRecords: copyNativeRecords(result.preservedRecords ?? []),
          preservationBlocked: result.reason === 'invalid_records',
          capacity: result.capacity,
          writable: result.writable,
          aarRecords: result.aarRecords,
          usedBytes: result.usedBytes,
        });
        if (!result.ok && result.reason !== 'no_url') setErrorMsg(result.message);
      } else {
        setErrorMsg(result.message);
      }
    } catch {
      if (mounted.current && request === readRequest.current && navigation.isFocused()) {
        setErrorMsg('태그를 읽지 못했습니다. 다시 시도해주세요.');
      }
    } finally {
      if (mounted.current && request === readRequest.current) {
        readPending.current = false;
        readCancellation.current = null;
        setReading(false);
      }
    }
  }, [navigation]);

  useEffect(() => {
    const startInitialRead = () => {
      if (initialReadStarted.current || !navigation.isFocused()) return;
      initialReadStarted.current = true;
      void onRead();
    };
    const unsubscribe = navigation.addListener('focus', startInitialRead);
    startInitialRead();
    return unsubscribe;
  }, [navigation, onRead]);

  /** U6 — 탭하면 브라우저로 열기 */
  const onOpen = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('링크 열기', '링크를 열지 못했습니다. 다시 시도해 주세요.');
    }
  };

  /** U6 — 길게 누르면 URL 복사 */
  const onCopy = async (url: string) => {
    let copied = true;
    try {
      Clipboard.setString(url);
    } catch {
      copied = false;
    }
    Alert.alert(
      copied ? '주소 복사' : '복사 실패',
      copied ? 'URL을 클립보드에 복사했습니다.' : 'URL을 복사하지 못했습니다. 다시 시도해 주세요.',
    );
  };

  /**
   * 이상 안내 → ③ 태그 상태 확인 (D8). 앞선 NFC 세션의 정리가 끝난 뒤에 연다.
   * ③의 나가는 길은 홈뿐이므로 ①을 남기지 않고 [홈, ③]으로 연다.
   */
  const onOpenDiagnosis = async () => {
    if (diagnosing.current || readPending.current || !navigation.isFocused()) return;
    diagnosing.current = true;
    const request = readRequest.current;
    try {
      await NfcService.whenIdle();
      if (!mounted.current || request !== readRequest.current || !navigation.isFocused()) return;
      navigation.reset({ index: 1, routes: [{ name: 'Home' }, { name: 'TagInfo' }] });
    } finally {
      diagnosing.current = false;
    }
  };

  const canEdit = !tag?.preservationBlocked && tag?.writable === true && typeof tag.capacity === 'number' &&
    Number.isSafeInteger(tag.capacity) && tag.capacity > 0;

  const onEditTag = () => {
    if (!tag || !canEdit || readPending.current || !navigation.isFocused()) return;
    navigation.navigate('LinkEdit', {
      urls: [...tag.urls],
      preservedRecords: copyNativeRecords(tag.preservedRecords),
      capacity: tag.capacity,
      writable: tag.writable,
    });
  };

  // AAR을 포함한 native 전체 메시지의 사용량만 표시한다.
  const bytes = tag?.usedBytes;
  const total = tag?.capacity;

  // ── 읽기 전 (디자인 #read-wait) ─────────────────────────────────
  if (!tag) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <View style={styles.waitRoot}>
          <View style={styles.sectionTitleBox}>
            <Text style={AppText.headlineLarge}>TAP THE TAG</Text>
          </View>
          <Text style={styles.waitStrong}>키링을 폰 뒷면에 대세요</Text>
          <View style={{ height: 6 }} />
          <Text style={styles.waitSub}>읽기만 합니다. 키링의 내용은 바뀌지 않습니다.</Text>

          <View style={styles.waitCenter}>
            <AppRingBadge label="NFC" active={reading} pulse={reading} />
          </View>

          {!nfcAvailable ? (
            <View style={styles.waitNotice}>
              <AppInfoCard
                title="NFC 미지원"
                message="이 기기는 NFC를 지원하지 않아 태그를 읽을 수 없습니다."
                variant="warning"
              />
            </View>
          ) : null}
          {errorMsg ? (
            <View style={styles.waitNotice}>
              <AppInfoCard title={timedOut ? '시간 초과' : '읽기 실패'} message={errorMsg} variant="error" />
            </View>
          ) : null}

          <View style={styles.waitFooter}>
            <AppPrimaryButton
              label={reading ? '태그를 대세요…' : timedOut ? '다시 시도' : '태그 읽기'}
              onPress={onRead}
              disabled={!nfcAvailable || reading}
            />
            <Pressable
              onPress={onOpenDiagnosis}
              style={({ pressed }) => [styles.checkLink, pressed && { opacity: AppOpacity.pressed }]}
            >
              <Text style={styles.checkLinkText}>
                {diagnosable ? '태그 상태 확인' : '인식이 안 되나요? 태그 상태 확인'}
              </Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // ── 읽은 후 (디자인 #read-result) ───────────────────────────────
  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.sectionTitleBox}>
          <Text style={AppText.headlineLarge}>
            {tag.urls.length} {tag.urls.length === 1 ? 'LINK' : 'LINKS'}
          </Text>
        </View>
        <Text style={styles.resultIntro}>
          이 키링에 담긴 링크입니다.
          {bytes !== undefined ? `  ·  ${bytes}${total !== undefined ? ` / ${total}` : ''} B` : ''}
        </Text>
        <View style={{ height: AppSpacing.lg }} />

        {tag.urls.map((u, i) => {
          const t = detectLinkTypeFromUrl(u);
          const size = NdefSize.estimateUrlRecordBytes(u);
          return (
            <Pressable
              key={`${u}-${i}`}
              onPress={() => onOpen(u)}
              onLongPress={() => onCopy(u)}
              style={({ pressed }) => [styles.linkRow, pressed && { opacity: AppOpacity.pressed }]}
            >
              <View style={styles.linkTextCol}>
                <Text style={styles.linkTitle}>
                  {t?.label ?? hostOf(u)}
                  {i === 0 ? ' · 대표' : ''}
                </Text>
                <Text style={styles.linkUrl} numberOfLines={1}>
                  {u}
                </Text>
              </View>
              <Text style={styles.linkSize}>{size} B</Text>
            </Pressable>
          );
        })}

        {tag.urls.length ? (
          <>
            <View style={{ height: AppSpacing.sm }} />
            <Text style={styles.hint}>탭하면 링크 열기 · 길게 누르면 주소 복사</Text>
          </>
        ) : (
          <AppInfoCard title="링크 없음" message="태그를 읽었습니다. 저장된 링크는 없습니다." variant="neutral" />
        )}
        <PreservedRecords records={tag.preservedRecords} />
        {tag.aarRecords?.map((record, index) => (
          <View key={index} style={styles.aarRow}>
            <Text style={styles.linkTitle}>앱 바로 열기</Text>
            <Text style={styles.linkUrl}>{aarLabel(record)} · 태그에 저장됨</Text>
          </View>
        ))}
        {tag.writable === false ? (
          <>
            <View style={{ height: AppSpacing.lg }} />
            <AppInfoCard
              title="읽기 전용 태그"
              message="이 태그는 잠겨 있어 수정할 수 없습니다. 태그 상태 확인에서 자세한 상태를 볼 수 있습니다."
              variant="warning"
            />
          </>
        ) : null}

        {errorMsg ? (
          <>
            <View style={{ height: 14 }} />
            <AppInfoCard title={timedOut ? '시간 초과' : '읽기 실패'} message={errorMsg} variant="error" />
          </>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        <AppPrimaryButton label="수정하기" onPress={onEditTag} disabled={!canEdit} />
        {diagnosable ? <AppSecondaryButton label="태그 상태 확인" onPress={onOpenDiagnosis} /> : null}
        <AppSecondaryButton label="다시 읽기" onPress={onRead} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  sectionTitleBox: {
    height: 88,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // 읽기 전
  waitRoot: { flex: 1, paddingHorizontal: AppSpacing.screenPadding },
  waitStrong: { ...AppText.bodyStrong, textAlign: 'center' },
  waitSub: { ...AppText.bodySmall, textAlign: 'center' },
  waitCenter: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  waitNotice: { marginBottom: AppSpacing.md },
  waitFooter: { paddingBottom: AppSpacing.bottomSafePadding, paddingTop: 8 },
  checkLink: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  checkLinkText: { ...AppText.bodyMedium, textDecorationLine: 'underline' },
  // 읽은 후
  content: {
    paddingHorizontal: AppSpacing.screenPadding,
    paddingBottom: 20,
  },
  resultIntro: { ...AppText.bodyMedium, textAlign: 'center' },
  linkRow: {
    minHeight: 60,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  aarRow: {
    minHeight: 60,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    justifyContent: 'center',
    paddingVertical: 10,
    marginTop: AppSpacing.sm,
  },
  linkTextCol: { flex: 1, gap: 4 },
  linkTitle: { ...AppText.titleMedium },
  linkUrl: { ...AppText.bodySmall },
  linkSize: { ...AppText.bodySmall, opacity: AppOpacity.tertiary },
  hint: {
    ...AppText.labelSmall,
    opacity: AppOpacity.tertiary,
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: AppSpacing.screenPadding,
    paddingBottom: AppSpacing.bottomSafePadding,
    paddingTop: 8,
  },
});
