// 알림 설정 — 86400-app 디자인 (#notification)
// ⚠️ 푸시 서버가 없다 — 설정 UI만 로컬 상태로 동작한다.

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PageHead, ShopAppBar, SquareSwitch } from '@/components/shop/ShopUI';
import { AppColors, AppFonts } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Notification'>;

const ITEMS = [
  { key: 'order', title: '주문 · 배송 알림', desc: '결제, 발송, 배송 완료를 알려드립니다.', initial: true },
  { key: 'qna', title: 'Q&A 답변 알림', desc: '내가 쓴 문의에 답변이 달리면 알려드립니다.', initial: true },
  { key: 'news', title: '신상품 · 작가 소식', desc: '새 상품과 새 작가를 알려드립니다.', initial: true },
  { key: 'event', title: '이벤트 · 혜택', desc: '할인과 쿠폰 소식을 알려드립니다.', initial: false },
  { key: 'night', title: '야간 알림', desc: '밤 9시부터 아침 8시까지도 받습니다.', initial: false },
];

export function NotificationScreen({ navigation: _navigation }: Props) {
  const [values, setValues] = useState<Record<string, boolean>>(
    Object.fromEntries(ITEMS.map((item) => [item.key, item.initial])),
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ShopAppBar left="back" />
      <ScrollView>
        <PageHead title="NOTIFICATION" />
        <View style={styles.list}>
          {ITEMS.map((item) => (
            <View key={item.key} style={styles.row}>
              <View style={styles.textCol}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.desc}>{item.desc}</Text>
              </View>
              <SquareSwitch
                label={item.title}
                value={values[item.key]}
                onChange={(next) => setValues((prev) => ({ ...prev, [item.key]: next }))}
              />
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  list: { borderTopWidth: 1, borderTopColor: AppColors.border },
  row: {
    minHeight: 72,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  textCol: { flex: 1, gap: 4 },
  title: { fontSize: 14, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
  desc: { fontSize: 12, fontFamily: AppFonts.regular, color: AppColors.textPrimary, opacity: 0.7 },
});
