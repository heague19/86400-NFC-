// 태그 용량 게이지 — 86400-app 디자인 (link-edit 상단)
// 가운데 정렬 "62 / 144 B" 코발트 w800 + "82B 남음" + 2px 진행선(흰색/구분선).
//
// 분모(capacity)는 추정하지 않는다. 태그가 getNdefStatus()로 보고한 실측값만 쓴다.
// 용량 불명일 때는 사용량만 표시하고 비율·남은 용량은 계산하지 않는다.

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppColors, AppSpacing, AppText } from '@/theme/tokens';
import { NdefSize } from '@/utils/ndefSize';

interface Props {
  /** 실제 쓰인 바이트 */
  used: number;
  /** 태그가 보고한 전체 용량 */
  total: number | undefined;
  /** 태그에 들어 있는 링크 개수. 링크 수가 아닌 진단(③)에서는 생략한다. */
  linkCount?: number;
}

const linkPrefix = (linkCount: number | undefined) => (linkCount === undefined ? '' : `링크 ${linkCount}개 · `);

export function AppCapacityGauge({ used, total, linkCount }: Props) {
  if (!NdefSize.isValidCapacity(total)) {
    return (
      <View style={styles.wrap}>
        <Text style={styles.headline}>{used} B</Text>
        <Text style={styles.remain}>{linkPrefix(linkCount)}용량 확인 불가</Text>
      </View>
    );
  }
  const ratio = Math.min(used / total, 1);
  const remain = Math.max(total - used, 0);

  const over = used > total;
  const tight = !over && remain <= 10;
  const fillColor = over ? AppColors.error : AppColors.textPrimary;

  return (
    <View style={styles.wrap}>
      <Text style={[styles.headline, over && { color: AppColors.error }]}>
        {used} / {total} B
      </Text>
      <Text style={[styles.remain, (tight || over) && { color: over ? AppColors.error : AppColors.warning }]}>
        {linkPrefix(linkCount)}
        {over ? `${used - total}B 초과` : `${remain}B 남음`}
      </Text>

      <View style={{ height: AppSpacing.md }} />
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${ratio * 100}%`, backgroundColor: fillColor }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'stretch' },
  headline: {
    ...AppText.headlineLarge,
    textAlign: 'center',
  },
  remain: {
    ...AppText.bodySmall,
    textAlign: 'center',
    marginTop: AppSpacing.xs,
  },
  track: {
    height: 2,
    backgroundColor: AppColors.border,
    overflow: 'hidden',
  },
  fill: { height: '100%' },
});
