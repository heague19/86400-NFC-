// 주문 · 배송 조회 — 86400-app 디자인 (#orders)
// 주문 내역은 자리 표시용 예시 (서버 연동 전).

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PageHead, ShopAppBar, notReady } from '@/components/shop/ShopUI';
import { won, SHOP_IMAGES } from '@/shop/catalog';
import { AppColors, AppFonts, AppOpacity } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Orders'>;

const FILTERS = ['전체', '배송 중', '배송 완료', '취소 · 반품'] as const;
const STAGES = ['결제 완료', '상품 준비', '배송 중', '배송 완료'] as const;

const ORDERS = [
  {
    date: '2026.11.18',
    no: '86400-000002',
    image: SHOP_IMAGES.whiteSilver,
    name: 'WHITE SILVER 외 1',
    price: 34800,
    // 현재 단계 인덱스 (굵게+밑줄), 그 뒤는 흐리게
    stage: 2,
    status: '배송 중',
    action: '배송 조회' as const,
  },
  {
    date: '2026.11.02',
    no: '86400-000001',
    image: SHOP_IMAGES.christmas,
    name: 'CHRISTMAS · LIMITED',
    price: 19900,
    stage: 3,
    status: '배송 완료',
    action: 'Q&A 쓰기' as const,
  },
];

export function OrdersScreen({ navigation }: Props) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('전체');
  const visible = ORDERS.filter((order) => filter === '전체' || order.status === filter);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ShopAppBar left="back" />
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <PageHead title="ORDERS" />

        <View style={styles.filterBar}>
          {FILTERS.map((f) => (
            <Pressable key={f} onPress={() => setFilter(f)} style={styles.chip}>
              <Text style={[styles.chipText, filter === f && styles.chipActive]}>{f}</Text>
            </Pressable>
          ))}
        </View>

        {visible.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.chipText}>해당하는 주문이 없습니다.</Text>
          </View>
        ) : null}

        {visible.map((order) => (
          <View key={order.no} style={styles.card}>
            <View style={styles.cardHead}>
              <Text style={styles.meta}>{order.date}</Text>
              <Text style={styles.meta}>{order.no}</Text>
            </View>
            <View style={styles.cardBody}>
              <Image source={order.image} style={styles.image} resizeMode="contain" />
              <View>
                <Text style={styles.name}>{order.name}</Text>
                <Text style={styles.price}>{won(order.price)}</Text>
              </View>
            </View>
            <View style={styles.stages}>
              {STAGES.map((stage, index) => (
                <Text
                  key={stage}
                  style={[
                    styles.stage,
                    index === order.stage && styles.stageActive,
                    index > order.stage && styles.stageDim,
                  ]}
                >
                  {stage}
                </Text>
              ))}
            </View>
            <View style={styles.actions}>
              <Pressable
                onPress={() => (order.action === 'Q&A 쓰기' ? navigation.navigate('Qna') : notReady('배송 조회'))}
                style={styles.actionBtn}
              >
                <Text style={styles.actionPrimary}>{order.action}</Text>
              </Pressable>
              <Pressable onPress={() => notReady('주문 상세')} style={styles.actionBtn}>
                <Text style={styles.actionText}>주문 상세</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  filterBar: {
    paddingHorizontal: 24,
    flexDirection: 'row',
    gap: 24,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
  },
  chip: { height: 48, justifyContent: 'center' },
  chipText: { fontSize: 13, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
  chipActive: { fontFamily: AppFonts.bold, textDecorationLine: 'underline' },
  empty: { alignItems: 'center', paddingVertical: 40 },
  card: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: AppColors.border },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between' },
  meta: { fontSize: 12, fontFamily: AppFonts.regular, letterSpacing: 0.5, color: AppColors.textPrimary },
  cardBody: { marginTop: 12, flexDirection: 'row', gap: 16, alignItems: 'center' },
  image: { width: 80, height: 80 },
  name: { fontSize: 14, fontFamily: AppFonts.regular, letterSpacing: 0.5, color: AppColors.textPrimary },
  price: { marginTop: 6, fontSize: 13, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
  stages: { marginTop: 14, flexDirection: 'row', justifyContent: 'space-between' },
  stage: { fontSize: 12, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
  stageActive: { fontFamily: AppFonts.extraBold, textDecorationLine: 'underline' },
  stageDim: { opacity: 0.45 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 20 },
  actionBtn: { height: 48, justifyContent: 'center' },
  actionPrimary: { fontSize: 14, fontFamily: AppFonts.extraBold, color: AppColors.primary },
  actionText: { fontSize: 13, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
});
