// 배송지 관리 — 86400-app 디자인 (#address)
// 주소는 자리 표시용 예시. 기본 배송지 지정만 로컬로 동작한다.

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PageHead, ShopAppBar, notReady } from '@/components/shop/ShopUI';
import { AppColors, AppFonts, AppOpacity } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Address'>;

const ADDRESSES = [
  { id: 'home', title: '집 · 홍길동', body: '서울시 OO구 OO로 00, 000호\n010-0000-0000' },
  { id: 'work', title: '회사 · 홍길동', body: '서울시 OO구 OO대로 000, 0층\n010-0000-0000' },
];

export function AddressScreen({ navigation: _navigation }: Props) {
  const [primary, setPrimary] = useState('home');

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ShopAppBar left="back" />
      <ScrollView>
        <PageHead title="ADDRESS" />
        <View style={styles.list}>
          {ADDRESSES.map((address) => (
            <View key={address.id} style={styles.card}>
              <View style={styles.cardHead}>
                <Text style={styles.cardTitle}>{address.title}</Text>
                {primary === address.id ? <Text style={styles.primaryBadge}>기본 배송지</Text> : null}
              </View>
              <Text style={styles.cardBody}>{address.body}</Text>
              <View style={styles.actions}>
                <Pressable onPress={() => notReady('배송지 수정')} style={styles.actionBtn}>
                  <Text style={styles.actionText}>수정</Text>
                </Pressable>
                <Pressable onPress={() => notReady('배송지 삭제')} style={styles.actionBtn}>
                  <Text style={styles.actionText}>삭제</Text>
                </Pressable>
                {primary !== address.id ? (
                  <Pressable onPress={() => setPrimary(address.id)} style={styles.actionBtn}>
                    <Text style={styles.actionText}>기본으로 지정</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.actionBar}>
        <Pressable onPress={() => notReady('배송지 추가')} style={({ pressed }) => [styles.addBtn, pressed && { opacity: AppOpacity.pressed }]}>
          <Text style={styles.addText}>+ 배송지 추가</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  list: { borderTopWidth: 1, borderTopColor: AppColors.border },
  card: { paddingHorizontal: 24, paddingTop: 18, paddingBottom: 6, borderBottomWidth: 1, borderBottomColor: AppColors.border },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  cardTitle: { fontSize: 15, fontFamily: AppFonts.bold, color: AppColors.textPrimary },
  primaryBadge: { fontSize: 12, fontFamily: AppFonts.bold, color: AppColors.primary },
  cardBody: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 22,
    fontFamily: AppFonts.regular,
    color: AppColors.textPrimary,
  },
  actions: { flexDirection: 'row', gap: 20 },
  actionBtn: { height: 48, justifyContent: 'center' },
  actionText: { fontSize: 13, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
  actionBar: {
    height: 60,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtn: { height: '100%', paddingHorizontal: 32, alignItems: 'center', justifyContent: 'center' },
  addText: { fontSize: 18, fontFamily: AppFonts.extraBold, letterSpacing: 0.4, color: AppColors.primary },
});
