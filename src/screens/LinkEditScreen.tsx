// 수정/만들기 화면 — HANDOFF.md §4.3
// 태그 접촉 2회(읽기 1 + 저장 1)가 일어나는 유일한 화면.
// 목록에 링크를 쌓고, 대표를 지정하고, 용량을 확인한 뒤 한 번에 태그에 쓴다.
//
// 홈에서는 먼저 읽는다. 전달받은 읽기 결과와 같은 편집의 입력 화면 복귀는 재읽기하지 않는다.

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Alert, findNodeHandle, Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppPrimaryButton, AppSecondaryButton } from '@/components/AppButton';
import { AppInfoCard } from '@/components/AppCards';
import { AppRingBadge } from '@/components/AppRingBadge';
import { PreservedRecords } from '@/components/PreservedRecords';
import { DraggableLinkList } from '@/components/DraggableLinkList';
import { WriteWaitingScreen } from '@/screens/WriteWaitingScreen';
import { WriteFailureScreen } from '@/screens/WriteFailureScreen';
import { AppCapacityGauge } from '@/components/AppCapacityGauge';
import { CUSTOM_LINK_TYPE } from '@/models/linkType';
import { useLinkWriter, type WriterLink } from '@/state/LinkWriterContext';
import { NfcService, type NfcWriteStage } from '@/nfc/nfcService';
import { describeWarnings, warningsForLink } from '@/utils/linkWarnings';
import { aarLabel, copyNativeRecords, isAarRecord, readAarRecords, type NativeNdefRecord } from '@/nfc/aar';
import { NdefSize } from '@/utils/ndefSize';
import { hostOf } from '@/utils/urlNormalizer';
import { AppColors, AppOpacity, AppSpacing, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type AarNotice = { primary: WriterLink; revision: number };

type Props = NativeStackScreenProps<RootStackParamList, 'LinkEdit'>;

export function LinkEditScreen({ navigation, route }: Props) {
  const { links, preservedRecords, capacity, aarEnabled, androidPackage, primaryRevision, enableAar, disableAar, replaceFromTag, clear, removeLink, setPrimary, reorder } = useLinkWriter();
  const [aarNotice, setAarNotice] = useState<AarNotice | null>(null);
  const consent = useRef<AarNotice | null>(null);
  const declineButton = useRef<View>(null);
  const dismissNotice = useCallback(() => {
    consent.current = null;
    setAarNotice(null);
  }, []);
  const failedWrite = useRef<{ urls: string[]; androidPackage?: string; preservedRecords: NativeNdefRecord[]; links: WriterLink[] } | null>(null);
  const [ready, setReady] = useState(false);
  const [reading, setReading] = useState(false);
  const [readError, setReadError] = useState<string | null>(null);
  const [readTimedOut, setReadTimedOut] = useState(false);
  // 읽기 전용·NDEF 아님·상태 조회 실패 — ③ 태그 상태 확인으로 안내할 이상 (D8)
  const [diagnosable, setDiagnosable] = useState(false);
  const diagnosing = useRef(false);
  const readRequest = useRef(0);
  const readPending = useRef(false);
  const readCancellation = useRef<AbortController | null>(null);
  const mounted = useRef(false);
  const [writing, setWriting] = useState(false);
  const [writeStage, setWriteStage] = useState<NfcWriteStage>('waiting');
  const writePending = useRef(false);
  const writeRequest = useRef(0);
  const writeCancellation = useRef<AbortController | null>(null);
  const [dragging, setDragging] = useState(false);
  const [dragEpoch, setDragEpoch] = useState(0);

  const cancelWrite = useCallback(() => {
    ++writeRequest.current;
    writeCancellation.current?.abort();
    writeCancellation.current = null;
    writePending.current = false;
    setWriting(false);
  }, []);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [writeTimedOut, setWriteTimedOut] = useState(false);

  const onRead = useCallback(async () => {
    if (readPending.current || !navigation.isFocused()) return;
    const request = ++readRequest.current;
    const cancellation = new AbortController();
    readCancellation.current = cancellation;
    readPending.current = true;
    failedWrite.current = null;
    setReady(false);
    setReading(true);
    setReadError(null);
    setReadTimedOut(false);
    setDiagnosable(false);
    clear(); // 읽기 전 이전 태그의 목록과 용량을 사용할 수 없게 한다.
    try {
      const result = await NfcService.readUrl(cancellation.signal);
      if (!mounted.current || request !== readRequest.current || !navigation.isFocused()) return;
      setReadTimedOut(result.reason === 'timeout');
      const urls = result.ok
        ? result.urls ?? (result.url ? [result.url] : undefined)
        : result.reason === 'no_url' && result.urls?.length === 0 ? result.urls : undefined;
      if (urls && result.writable === true && typeof result.capacity === 'number' &&
          Number.isSafeInteger(result.capacity) && result.capacity > 0) {
        replaceFromTag(urls, result.capacity, result.preservedRecords);
        setReady(true);
      } else {
        setDiagnosable(result.writable === false || result.ok ||
          result.reason === 'not_ndef' || result.reason === 'status_unknown' || result.reason === 'invalid_records');
        setReadError(result.writable === false
          ? '이 태그는 읽기 전용이라 수정할 수 없습니다.'
          : result.ok ? '태그 상태를 확인할 수 없습니다. 다시 읽어주세요.' : result.message);
      }
    } catch {
      if (mounted.current && request === readRequest.current && navigation.isFocused()) {
        setReadError('태그를 읽지 못했습니다. 다시 시도해주세요.');
      }
    } finally {
      if (mounted.current && request === readRequest.current) {
        readPending.current = false;
        readCancellation.current = null;
        setReading(false);
      }
    }
  }, [navigation, clear, replaceFromTag]);

  useEffect(() => {
    mounted.current = true;
    const unsubscribe = navigation.addListener('blur', () => {
      dismissNotice();
      setDragEpoch((value) => value + 1);
      if (writePending.current) cancelWrite();
      ++readRequest.current;
      if (readPending.current) {
        readCancellation.current?.abort();
        readCancellation.current = null;
        readPending.current = false;
        setReading(false);
        setReadError('태그 읽기가 중단되었습니다. 다시 읽어주세요.');
      }
    });
    failedWrite.current = null;
    setReady(false);
    setReadError(null);
    setReadTimedOut(false);
    setDiagnosable(false);
    if (route.params) {
      const { urls, preservedRecords: records, capacity: tagCapacity, writable } = route.params;
      clear();
      if (writable !== false && typeof tagCapacity === 'number' &&
          Number.isSafeInteger(tagCapacity) && tagCapacity > 0) {
        try {
          if (Platform.OS !== 'android' && records?.length) throw new Error('Unsupported record preservation');
          replaceFromTag(urls, tagCapacity, records);
          setReady(true);
        } catch {
          setDiagnosable(true);
          setReadError('기존 기록을 안전하게 보존할 수 없습니다. 다시 읽거나 태그 상태를 확인해주세요.');
        }
      } else {
        setDiagnosable(true);
        setReadError(writable === false
          ? '이 태그는 읽기 전용이라 수정할 수 없습니다.'
          : '태그 상태를 확인할 수 없습니다. 다시 읽어주세요.');
      }
    } else {
      void onRead();
    }
    return () => {
      mounted.current = false;
      ++writeRequest.current;
      writeCancellation.current?.abort();
      writeCancellation.current = null;
      writePending.current = false;
      ++readRequest.current;
      if (readPending.current) readCancellation.current?.abort();
      readCancellation.current = null;
      readPending.current = false;
      unsubscribe();
    };
  }, [navigation, route.params, clear, replaceFromTag, onRead, cancelWrite, dismissNotice]);

  const primary = links[0];
  useEffect(() => {
    if (consent.current && (consent.current.primary !== primary || consent.current.revision !== primaryRevision)) dismissNotice();
  }, [primary, primaryRevision, dismissNotice]);

  const urls = links.map((l) => l.normalizedUrl);
  const existingAars = readAarRecords(preservedRecords);
  const linkBytes = NdefSize.estimateMessageBytes(urls);
  const aarBytes = androidPackage ? NdefSize.aarBytes(androidPackage)
    : NdefSize.estimateMessageBytes([], undefined, preservedRecords.filter(isAarRecord));
  const usedBytes = NdefSize.estimateMessageBytes(urls, androidPackage, Platform.OS === 'android' ? preservedRecords : []);
  const totalCapacity = NdefSize.isValidCapacity(capacity) ? capacity : undefined;
  const overCapacity = totalCapacity !== undefined && usedBytes > totalCapacity;
  const cannotSave = totalCapacity === undefined || overCapacity;

  const onAarChange = (enabled: boolean) => {
    if (!ready || reading || writePending.current || dragging || !navigation.isFocused() || Platform.OS !== 'android') return;
    if (!enabled) { dismissNotice(); disableAar(); return; }
    if (!primary?.linkType.androidPackage || consent.current) return;
    const notice = { primary, revision: primaryRevision };
    consent.current = notice;
    setAarNotice(notice);
  };

  const onAcceptAar = () => {
    if (aarNotice && consent.current === aarNotice && mounted.current && navigation.isFocused() && ready && !writePending.current) {
      enableAar(aarNotice.primary, aarNotice.revision);
    }
    dismissNotice();
  };

  /**
   * 이상 안내·쓰기 실패 → ③ 태그 상태 확인 (D8·I4). 앞선 NFC 세션의 정리가 끝난 뒤에 연다.
   * ③의 나가는 길은 홈뿐이므로 ②를 남기지 않고 [홈, ③]으로 연다. 편집 중인 링크는 지우지 않는다
   * (다음 ② 진입은 K13대로 태그를 새로 읽어 교체한다).
   */
  const onOpenDiagnosis = async () => {
    if (diagnosing.current || readPending.current || writePending.current || !navigation.isFocused()) return;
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

  const onAddLink = () => {
    if (!ready || reading || writePending.current || dragging || !navigation.isFocused()) return;
    navigation.navigate('LinkTypeSelect');
  };

  const onEditLink = (index: number) => {
    if (!ready || reading || writePending.current || dragging || !navigation.isFocused()) return;
    const link = links[index];
    if (link.linkType.inputMode === 'username') {
      navigation.navigate('InstagramInput', { editIndex: index });
    } else {
      navigation.navigate('CustomUrlInput', { editIndex: index });
    }
  };

  const onPrimary = (index: number) => {
    if (dragging || writePending.current || !navigation.isFocused()) return;
    setPrimary(index);
  };

  const onRemoveLink = (index: number) => {
    if (dragging || writePending.current || !navigation.isFocused()) return;
    Alert.alert('링크 삭제', '이 링크를 목록에서 삭제할까요?', [
      { text: '취소', style: 'cancel' },
      { text: '삭제', style: 'destructive', onPress: () => {
        if (!dragging && !writePending.current && navigation.isFocused()) removeLink(index);
      } },
    ]);
  };

  const onSave = async () => {
    const saved = failedWrite.current ?? { urls: [...urls], androidPackage, preservedRecords: copyNativeRecords(preservedRecords), links: [...links] };
    if (!ready || reading || writePending.current || dragging || consent.current || !navigation.isFocused() ||
        saved.urls.length === 0 || !NdefSize.canStoreAll(saved.urls, capacity, saved.androidPackage, Platform.OS === 'android' ? saved.preservedRecords : [])) return;
    const request = ++writeRequest.current;
    const cancellation = new AbortController();
    writeCancellation.current = cancellation;
    writePending.current = true; // 렌더 전 연속 탭도 한 번만 저장한다.
    const snapshot = saved.urls;
    setWriteStage('waiting');
    setWriting(true);
    setErrorMsg(null);
    setWriteTimedOut(false);
    const active = () => mounted.current && request === writeRequest.current &&
      !cancellation.signal.aborted && navigation.isFocused();
    try {
      const result = await NfcService.writeUrls(snapshot, {
        androidPackage: saved.androidPackage,
        preservedRecords: saved.preservedRecords,
        signal: cancellation.signal,
        onStage: (stage) => { if (active()) setWriteStage(stage); },
      });
      if (!active()) return;
      // 완료 이동의 blur에서 이미 끝난 요청을 취소하지 않도록 먼저 해제한다.
      writePending.current = false;
      writeCancellation.current = null;
      setWriting(false);
      if (result.ok) {
        failedWrite.current = null;
        navigation.navigate('WriteComplete', { urls: snapshot, usedBytes: result.usedBytes, androidPackage: result.androidPackage });
      } else if (result.reason !== 'cancelled') {
        failedWrite.current = saved;
        setWriteTimedOut(result.reason === 'timeout');
        setErrorMsg(result.message);
      }
    } catch {
      if (active()) {
        failedWrite.current = saved;
        setErrorMsg('쓰기를 완료하지 못했습니다. 편집 내용은 유지됩니다. 전체 재쓰기로 다시 기록해주세요.');
      }
    } finally {
      if (mounted.current && request === writeRequest.current) {
        writePending.current = false;
        writeCancellation.current = null;
        setWriting(false);
      }
    }
  };

  if (writing) return <WriteWaitingScreen stage={writeStage} onCancel={cancelWrite} />;
  if (errorMsg) return <WriteFailureScreen message={errorMsg} timedOut={writeTimedOut} links={failedWrite.current?.links ?? links} capacity={capacity}
    onRewrite={onSave} onEdit={() => { failedWrite.current = null; setErrorMsg(null); }} onDiagnose={onOpenDiagnosis} />;

  if (!ready) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <ScrollView contentContainerStyle={[styles.content, { flexGrow: 1 }]}>
          <View style={styles.sectionTitleBox}>
            <Text style={AppText.headlineLarge}>TAP THE TAG</Text>
          </View>
          <Text style={styles.waitStrong}>키링을 폰 뒷면에 대세요</Text>
          <View style={{ height: 6 }} />
          <Text style={styles.waitSub}>먼저 태그를 읽어 기존 링크를 불러옵니다.</Text>
          <View style={styles.waitCenter}>
            <AppRingBadge label="NFC" active={reading} pulse={reading} size={200} />
          </View>
          {readError ? (
            <>
              <AppInfoCard title={readTimedOut ? '시간 초과' : '태그 읽기'} message={readError} variant="error" />
              <View style={{ height: AppSpacing.md }} />
            </>
          ) : null}
        </ScrollView>
        <View style={styles.footer}>
          <AppPrimaryButton label={reading ? '태그를 대세요…' : readTimedOut ? '다시 시도' : '다시 읽기'} onPress={onRead} loading={reading} />
          {diagnosable ? <AppSecondaryButton label="태그 상태 확인" onPress={onOpenDiagnosis} /> : null}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <DraggableLinkList links={links} cancelToken={dragEpoch}
        onReorder={(from, to) => { if (navigation.isFocused() && !writePending.current) reorder(from, to); }}
        onDragging={setDragging}
        header={<>
            {/* 용량 게이지 — 디자인 link-edit 상단 (62 / 144 B · 82B 남음 · 진행선) */}
            <View style={{ height: AppSpacing.md }} />
            <AppCapacityGauge used={usedBytes} total={totalCapacity} linkCount={links.length} />
            <View style={{ height: AppSpacing.sm }} />
            <Text style={styles.byteDetail}>
              링크 {linkBytes} B{Platform.OS === 'android' ? ` · 앱 바로 열기 ${aarBytes} B` : ''}
            </Text>

            <View style={{ height: AppSpacing.lg }} />

          {links.length === 0 ? (
            <>
              <AppInfoCard title="링크 없음" message="아래 '+ 링크 추가'로 첫 번째 링크를 만들어보세요." variant="neutral" />
              <View style={{ height: AppSpacing.md }} />
            </>
          ) : null}
        </>}
        renderRow={(link, index) => {
          const isPrimary = index === 0;
          // 경고는 배지일 뿐 저장을 막지 않는다 (K17). 다른 행이 바뀌면 중복 여부가 달라지므로 매번 계산한다.
          const warnings = warningsForLink(links, index);
          return (
            <View>
              {/* 링크 행 — 디자인 link-edit__div-4: 위 구분선, 제목 14 w600 + 주소 12, 대표 지정 밑줄, ✕ 삭제 */}
              <View style={styles.linkRow}>
                <Pressable style={styles.linkMain} onPress={() => onEditLink(index)}>
                  {/* 기타는 서비스 개념이 없다 — 전부 "직접 입력"으로 보이면 여러 개를 구분할 수 없다 (F6) */}
                  <Text style={styles.linkTitle}>
                    {link.linkType.id === CUSTOM_LINK_TYPE.id ? hostOf(link.normalizedUrl) : link.linkType.label}
                    {isPrimary ? ' · 대표' : ''}
                  </Text>
                  <Text style={styles.linkUrl} numberOfLines={1}>
                    {link.normalizedUrl}
                  </Text>
                </Pressable>

                {!isPrimary ? (
                  <Pressable style={styles.actionBtn} onPress={() => onPrimary(index)} hitSlop={6}>
                    <Text style={styles.actionBtnText}>대표 지정</Text>
                  </Pressable>
                ) : null}
                <Pressable
                  style={styles.deleteBtn}
                  onPress={() => onRemoveLink(index)}
                  accessibilityLabel={`${link.linkType.label} 삭제`}
                  hitSlop={6}
                >
                  <Text style={styles.deleteBtnText}>✕</Text>
                </Pressable>
              </View>
              {warnings.length > 0 ? (
                <View style={{ marginBottom: AppSpacing.sm }}>
                  <AppInfoCard {...describeWarnings(warnings)} variant="warning" />
                </View>
              ) : null}
            </View>
          );
        }}
        footer={<>
            {/* + 링크 추가 — 디자인 link-edit__button-8: 위 구분선, 흰 글자 행 */}
            <Pressable
              onPress={onAddLink}
              accessibilityRole="button"
              style={({ pressed }) => [styles.addRow, pressed && { opacity: AppOpacity.pressed }]}
            >
              <Text style={styles.addRowText}>+ 링크 추가</Text>
            </Pressable>

            {/* 앱 바로 열기 — 디자인 link-edit__div-9: 위·아래 구분선, 제목+설명+스위치 */}
            {Platform.OS === 'android' ? (
              <View style={styles.aarPanel}>
                <View style={styles.aarTextCol}>
                  <Text style={AppText.titleMedium}>앱 바로 열기</Text>
                  <Text style={styles.aarDesc}>
                    Android 전용. 브라우저 대신 대표{' '}
                    {primary ? (primary.linkType.id === CUSTOM_LINK_TYPE.id ? hostOf(primary.normalizedUrl) : primary.linkType.label) : '링크'}
                    의 앱이 열립니다.
                  </Text>
                  {existingAars.length ? (
                    <Text style={styles.aarDesc}>{`기존 앱 설정 유지: ${existingAars.map(aarLabel).join(', ')}`}</Text>
                  ) : null}
                </View>
                {primary?.linkType.androidPackage || existingAars.length ? (
                  <Switch
                    accessibilityLabel="앱 바로 열기"
                    accessibilityState={{ checked: aarEnabled, disabled: dragging || reading || !!aarNotice }}
                    value={aarEnabled}
                    onValueChange={onAarChange}
                    disabled={dragging || reading || !!aarNotice}
                    trackColor={{ false: AppColors.border, true: AppColors.primary }}
                    thumbColor={AppColors.textPrimary}
                  />
                ) : (
                  <Text style={AppText.labelSmall}>사용 불가</Text>
                )}
              </View>
            ) : null}
            {Platform.OS === 'android' && existingAars.length && primary?.linkType.androidPackage &&
              (existingAars.length !== 1 || existingAars[0].packageName !== primary.linkType.androidPackage) ? (
              <AppSecondaryButton label="대표 앱으로 변경" onPress={() => onAarChange(true)} disabled={dragging || reading || !!aarNotice} />
            ) : null}

            <PreservedRecords records={preservedRecords} editing />

            {overCapacity ? (
              <>
                <View style={{ height: 14 }} />
                <AppInfoCard
                  title="용량 초과"
                  message={`태그 용량을 초과했습니다. 링크를 줄여야 저장할 수 있습니다.${aarBytes ? ` 앱 바로 열기 설정을 끄면 ${aarBytes} B가 생깁니다.` : ''}`}
                  variant="error"
                />
              </>
            ) : null}

        </>}
      />

      <View style={styles.footer}>
        <AppPrimaryButton
          label="키링에 저장"
          onPress={onSave}
          disabled={!ready || reading || dragging || !!aarNotice || links.length === 0 || cannotSave}
          loading={writing}
        />
      </View>
      <Modal visible={!!aarNotice} transparent animationType="slide" onRequestClose={dismissNotice}
        onShow={() => {
          if (!consent.current) return;
          declineButton.current?.focus();
          const handle = findNodeHandle(declineButton.current);
          if (handle !== null) AccessibilityInfo.setAccessibilityFocus(handle);
        }}>
        <View style={styles.noticeBackdrop}>
          <ScrollView style={{ maxHeight: '90%' }} contentContainerStyle={styles.noticeSheet} accessibilityViewIsModal>
            <Text style={styles.noticeTitle}>{aarNotice?.primary.linkType.label} 앱으로 바로 열기</Text>
            <Text style={styles.noticeText}>{aarNotice?.primary.linkType.label}이 설치되지 않은 기기에서는 프로필 대신 앱 설치 화면이 열립니다. 링크는 열리지 않습니다.</Text>
            <Text style={styles.noticeText}>이 태그를 찍는 안드로이드 기기에서 브라우저를 거치지 않고 {aarNotice?.primary.linkType.label} 앱이 바로 열립니다.</Text>
            <Text style={AppText.bodyMedium}>· 아이폰에서는 이 설정과 무관하게 동작합니다{'\n'}· 태그 용량 {aarNotice?.primary.linkType.androidPackage ? NdefSize.aarBytes(aarNotice.primary.linkType.androidPackage) : 0} B를 사용합니다{'\n'}· 태그를 다시 쓰면 해제됩니다</Text>
            <Pressable ref={declineButton} focusable accessible accessibilityRole="button" accessibilityLabel="켜지 않음"
              style={({ pressed }) => [styles.declineButton, pressed && { opacity: AppOpacity.pressed }]} onPress={dismissNotice}>
              <Text style={styles.declineLabel}>켜지 않음</Text>
            </Pressable>
            <AppPrimaryButton label="켜기" onPress={onAcceptAar} />
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  // 읽기 전 (TAP THE TAG)
  sectionTitleBox: { height: 88, alignItems: 'center', justifyContent: 'center' },
  waitStrong: { ...AppText.bodyStrong, textAlign: 'center' },
  waitSub: { ...AppText.bodySmall, textAlign: 'center' },
  waitCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: AppSpacing.xl },
  // 편집
  byteDetail: { ...AppText.labelSmall, textAlign: 'center', opacity: AppOpacity.tertiary },
  linkRow: {
    minHeight: 68,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
  },
  linkMain: { flex: 1, minWidth: 0, gap: 4 },
  linkTitle: { ...AppText.titleMedium },
  linkUrl: { ...AppText.bodySmall },
  actionBtn: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 },
  actionBtnText: { ...AppText.bodySmall, textDecorationLine: 'underline' },
  deleteBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  deleteBtnText: { ...AppText.bodyLarge, fontSize: 16 },
  addRow: {
    height: 56,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addRowText: { ...AppText.labelMedium },
  aarPanel: {
    minHeight: 76,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: AppColors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  aarTextCol: { flex: 1, gap: 4 },
  aarDesc: { ...AppText.bodySmall, lineHeight: 18 },
  // 앱 바로 열기 동의 시트
  noticeBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#000000B3' },
  noticeSheet: {
    padding: AppSpacing.screenPadding,
    paddingBottom: AppSpacing.bottomSafePadding,
    backgroundColor: AppColors.background,
    borderTopWidth: 1,
    borderTopColor: AppColors.borderStrong,
  },
  noticeTitle: { ...AppText.headlineLarge, fontSize: 22, lineHeight: 29 },
  noticeText: { ...AppText.bodyMedium, marginVertical: AppSpacing.sm },
  declineButton: { alignItems: 'center', minHeight: 48, justifyContent: 'center', marginVertical: AppSpacing.sm },
  declineLabel: { ...AppText.labelMedium, textDecorationLine: 'underline' },
  content: {
    paddingHorizontal: AppSpacing.screenPadding,
    paddingTop: 8,
    paddingBottom: 20,
  },
  footer: {
    paddingHorizontal: AppSpacing.screenPadding,
    paddingBottom: AppSpacing.bottomSafePadding,
    paddingTop: 8,
  },
});
