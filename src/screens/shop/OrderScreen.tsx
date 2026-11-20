// 주문서 — 86400-app 디자인 (#order)
// ⚠️ 결제 연동(PG) 전 — "결제하기"는 주문 완료 화면으로 넘어가는 목업 흐름이다.

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PageHead, ShopAppBar } from '@/components/shop/ShopUI';
import { useShop } from '@/state/ShopContext';
import { productById, won, SHIPPING_FEE } from '@/shop/catalog';
import { AppColors, AppFonts, AppOpacity, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Order'>;

const PAY_OPTIONS = ['신용 · 체크카드', '카카오페이', '네이버페이', '무통장 입금'];

export function OrderScreen({ navigation, route }: Props) {
  const { cart, itemsTotal, clearCart } = useShop();
  const [pay, setPay] = useState(0);

  // 바로 구매면 그 상품 1건, 아니면 장바구니 전체
  const buyNow = route.params?.buyNow;
  const items = buyNow ? [{ productId: buyNow.productId, qty: buyNow.qty }] : cart;
  const subTotal = buyNow ? productById(buyNow.productId).salePrice * buyNow.qty : itemsTotal;
  const shipping = items.length === 0 ? 0 : SHIPPING_FEE;
  const total = subTotal + shipping;
  const count = items.reduce((sum, item) => sum + item.qty, 0);

  const onPay = () => {
    if (items.length === 0) return;
    if (!buyNow) clearCart();
    navigation.replace('Ordered');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ShopAppBar left="back" />
      <ScrollView>
        <PageHead title="ORDER" />

        {/* 배송지 */}
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>배송지</Text>
            <Pressable onPress={() => navigation.navigate('Address')} hitSlop={8} style={styles.sectionLink}>
              <Text style={styles.sectionLinkText}>변경</Text>
            </Pressable>
          </View>
          <Text style={styles.addressText}>홍길동 · 010-0000-0000{'\n'}서울시 OO구 OO로 00, 000호</Text>
        </View>

        {/* 주문 상품 */}
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>주문 상품</Text>
            <Text style={styles.sectionLinkText}>{count}개</Text>
          </View>
          <View style={styles.thumbRow}>
            {items.map((item) => (
              <Image key={item.productId} source={productById(item.productId).image} style={styles.thumb} resizeMode="contain" />
            ))}
          </View>
        </View>

        {/* 결제 수단 */}
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>결제 수단</Text>
          </View>
          <View style={styles.payGrid}>
            {PAY_OPTIONS.map((label, index) => (
              <Pressable key={label} onPress={() => setPay(index)} style={styles.payOption}>
                <View style={[styles.payBox, pay === index && styles.payBoxOn]} />
                <Text style={[styles.payLabel, pay === index && styles.payLabelOn]}>{label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* 금액 */}
        <View style={styles.totals}>
          <View style={styles.totalRow}>
            <Text style={AppText.bodyMedium}>상품 금액</Text>
            <Text style={styles.totalValue}>{won(subTotal)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={AppText.bodyMedium}>배송비</Text>
            <Text style={styles.totalValue}>{won(shipping)}</Text>
          </View>
          <View style={[styles.totalRow, { height: 56 }]}>
            <Text style={AppText.bodyMedium}>결제 금액</Text>
            <Text style={styles.grand}>{won(total)}</Text>
          </View>
        </View>
        <View style={{ height: 16 }} />
      </ScrollView>

      <View style={styles.actionBar}>
        <Pressable onPress={onPay} style={({ pressed }) => [styles.payBtn, pressed && { opacity: AppOpacity.pressed }]}>
          <Text style={styles.payBtnText}>{won(total)} 결제하기</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  section: { paddingHorizontal: 24, borderTopWidth: 1, borderTopColor: AppColors.border },
  sectionHead: { height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { fontSize: 18, fontFamily: AppFonts.extraBold, letterSpacing: 0.4, color: AppColors.primary },
  sectionLink: { height: 48, justifyContent: 'center' },
  sectionLinkText: { fontSize: 12, fontFamily: AppFonts.regular, color: AppColors.textPrimary, textDecorationLine: 'underline' },
  addressText: { ...AppText.bodyMedium, lineHeight: 22, paddingBottom: 14 },
  thumbRow: { flexDirection: 'row', gap: 4, paddingBottom: 14 },
  thumb: { width: 72, height: 72 },
  payGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingBottom: 8 },
  payOption: { width: '50%', height: 48, flexDirection: 'row', alignItems: 'center', gap: 10 },
  payBox: { width: 14, height: 14, borderWidth: 1, borderColor: AppColors.textPrimary, backgroundColor: AppColors.background },
  payBoxOn: { backgroundColor: AppColors.primary, borderColor: AppColors.primary },
  payLabel: { fontSize: 14, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
  payLabelOn: { fontFamily: AppFonts.bold },
  totals: { marginTop: 8, paddingHorizontal: 24, paddingTop: 8, borderTopWidth: 1, borderTopColor: AppColors.border },
  totalRow: { height: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  totalValue: { fontSize: 14, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
  grand: { fontSize: 24, fontFamily: AppFonts.extraBold, color: AppColors.primary },
  actionBar: {
    height: 60,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.background,
  },
  payBtn: { height: '100%', paddingHorizontal: 32, alignItems: 'center', justifyContent: 'center' },
  payBtnText: { fontSize: 18, fontFamily: AppFonts.extraBold, letterSpacing: 0.4, color: AppColors.primary },
});
