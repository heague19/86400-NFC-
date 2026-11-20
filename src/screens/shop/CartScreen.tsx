// 장바구니 — 86400-app 디자인 (#cart)

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PageHead, ShopAppBar } from '@/components/shop/ShopUI';
import { useShop } from '@/state/ShopContext';
import { productById, won } from '@/shop/catalog';
import { AppColors, AppFonts, AppOpacity, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Cart'>;

export function CartScreen({ navigation }: Props) {
  const { cart, cartCount, itemsTotal, shippingFee, grandTotal, setQty, removeFromCart } = useShop();

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ShopAppBar left="back" />
      <ScrollView contentContainerStyle={{ paddingBottom: 16 }}>
        <PageHead title="CART" sub={`상품 ${cartCount}개`} />

        {cart.length === 0 ? (
          <View style={styles.empty}>
            <Text style={AppText.bodyMedium}>장바구니가 비어 있습니다.</Text>
            <Pressable onPress={() => navigation.navigate('ShopHome')} style={styles.emptyLink}>
              <Text style={styles.emptyLinkText}>쇼핑 계속하기</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.list}>
            {cart.map((item) => {
              const product = productById(item.productId);
              return (
                <View key={item.productId} style={styles.row}>
                  <Image source={product.image} style={styles.image} resizeMode="contain" />
                  <View style={styles.rowBody}>
                    <Text style={styles.rowName}>{product.name}</Text>
                    <Text style={styles.rowSub}>{product.subtitle}</Text>
                    <View style={styles.rowBottom}>
                      <View style={styles.qtyControls}>
                        <Pressable onPress={() => setQty(item.productId, item.qty - 1)} accessibilityLabel="수량 줄이기" style={styles.qtyBtn}>
                          <Text style={styles.qtyGlyph}>−</Text>
                        </Pressable>
                        <Text style={styles.qtyValue}>{item.qty}</Text>
                        <Pressable onPress={() => setQty(item.productId, item.qty + 1)} accessibilityLabel="수량 늘리기" style={styles.qtyBtn}>
                          <Text style={styles.qtyGlyph}>+</Text>
                        </Pressable>
                      </View>
                      <Text style={styles.rowPrice}>{won(product.salePrice * item.qty)}</Text>
                    </View>
                    <Pressable onPress={() => removeFromCart(item.productId)} style={styles.removeBtn}>
                      <Text style={styles.removeText}>삭제</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {cart.length > 0 ? (
          <View style={styles.totals}>
            <View style={styles.totalRow}>
              <Text style={AppText.bodyMedium}>상품 금액</Text>
              <Text style={styles.totalValue}>{won(itemsTotal)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={AppText.bodyMedium}>배송비</Text>
              <Text style={styles.totalValue}>{won(shippingFee)}</Text>
            </View>
            <View style={[styles.totalRow, { height: 56 }]}>
              <Text style={AppText.bodyMedium}>합계</Text>
              <Text style={styles.grand}>{won(grandTotal)}</Text>
            </View>
          </View>
        ) : null}
      </ScrollView>

      {cart.length > 0 ? (
        <View style={styles.actionBar}>
          <Pressable onPress={() => navigation.navigate('Order')} style={({ pressed }) => [styles.orderBtn, pressed && { opacity: AppOpacity.pressed }]}>
            <Text style={styles.orderText}>주문하기</Text>
          </Pressable>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  empty: { alignItems: 'center', paddingVertical: 48, gap: 8 },
  emptyLink: { height: 48, justifyContent: 'center' },
  emptyLinkText: { ...AppText.labelMedium, textDecorationLine: 'underline' },
  list: { borderTopWidth: 1, borderTopColor: AppColors.border },
  row: {
    flexDirection: 'row',
    gap: 16,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
  },
  image: { width: 96, height: 96 },
  rowBody: { flex: 1, minWidth: 0 },
  rowName: { fontSize: 14, fontFamily: AppFonts.regular, letterSpacing: 0.5, color: AppColors.textPrimary },
  rowSub: { ...AppText.bodySmall, marginTop: 4 },
  rowBottom: {
    marginTop: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  qtyControls: { flexDirection: 'row', alignItems: 'center', marginLeft: -12 },
  qtyBtn: { width: 40, height: 48, alignItems: 'center', justifyContent: 'center' },
  qtyGlyph: { fontSize: 18, color: AppColors.textPrimary, fontFamily: AppFonts.regular },
  qtyValue: { width: 20, textAlign: 'center', fontSize: 14, color: AppColors.textPrimary, fontFamily: AppFonts.regular },
  rowPrice: { fontSize: 14, fontFamily: AppFonts.regular, letterSpacing: 0.5, color: AppColors.textPrimary },
  removeBtn: { alignSelf: 'flex-end', marginTop: -8, height: 40, justifyContent: 'center' },
  removeText: { fontSize: 12, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
  totals: { paddingHorizontal: 24, paddingTop: 12 },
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
  orderBtn: { height: '100%', paddingHorizontal: 32, alignItems: 'center', justifyContent: 'center' },
  orderText: { fontSize: 18, fontFamily: AppFonts.extraBold, letterSpacing: 0.4, color: AppColors.primary },
});
