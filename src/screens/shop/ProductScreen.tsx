// 상품 상세 — 86400-app 디자인 05(사진·가격·색상·수량) + 06(DETAIL) + 07(안내·추천) 을 한 스크롤로.
// 하단 고정 action-bar: 장바구니 담기 | 바로 구매

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PriceBlock, ProductGridCard, ShopAppBar, notReady } from '@/components/shop/ShopUI';
import { useShop } from '@/state/ShopContext';
import { productById, won, SHOP_IMAGES } from '@/shop/catalog';
import { AppColors, AppFonts, AppOpacity, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Product'>;

const INFO_SECTIONS: { title: string; body: string }[] = [
  { title: '상품 정보', body: 'NFC 칩(NTAG213) 내장 키링. 링크는 86400 앱의 MY KEYRING에서 언제든 바꿀 수 있습니다.' },
  { title: '배송 안내', body: '주문 후 순서대로 발송됩니다. 기본 배송비 3,000원.' },
  { title: '교환 · 반품', body: '수령 후 7일 이내 미사용 제품에 한해 가능합니다. Q&A로 문의해 주세요.' },
];

export function ProductScreen({ navigation, route }: Props) {
  const product = productById(route.params.id);
  const { addToCart } = useShop();
  const [qty, setQty] = useState(1);
  const [open, setOpen] = useState<number | null>(null);

  const colors = product.colorIds?.map(productById);
  const alsoLike = ['black-dark-silver', 'set-all-colors']
    .filter((id) => id !== product.id)
    .map(productById);

  const onAddToCart = () => addToCart(product.id, qty);
  const onBuyNow = () => navigation.navigate('Order', { buyNow: { productId: product.id, qty } });

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ShopAppBar left="back" />
      <ScrollView contentContainerStyle={{ paddingBottom: 72 }}>
        {/* 대표 사진 (디자인 05) */}
        <View style={styles.photo}>
          <Image source={product.image} style={styles.photoImage} resizeMode={product.fit} />
          {product.label ? <Text style={styles.photoLabel}>{product.label}</Text> : null}
          <Text style={styles.photoIndex}>1 / 4</Text>
        </View>

        <View style={styles.info}>
          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.subtitle}>{product.subtitle}</Text>
          <View style={{ height: 14 }} />
          <PriceBlock list={product.listPrice} sale={product.salePrice} />

          {colors ? (
            <>
              <Text style={styles.colorLabel}>COLOR</Text>
              <View style={styles.colorRow}>
                {colors.map((c) => (
                  <Pressable
                    key={c.id}
                    onPress={() => (c.id === product.id ? undefined : navigation.replace('Product', { id: c.id }))}
                    hitSlop={6}
                    style={styles.colorBtn}
                  >
                    <Text style={[styles.colorText, c.id === product.id && styles.colorActive]}>{c.name}</Text>
                  </Pressable>
                ))}
              </View>
            </>
          ) : null}
        </View>

        {/* 수량 (디자인 05 하단 바) */}
        <View style={styles.qtyRow}>
          <Text style={AppText.bodyMedium}>수량</Text>
          <View style={styles.qtyControls}>
            <Pressable onPress={() => setQty((v) => Math.max(1, v - 1))} accessibilityLabel="수량 줄이기" style={styles.qtyBtn}>
              <Text style={styles.qtyGlyph}>−</Text>
            </Pressable>
            <Text style={styles.qtyValue}>{qty}</Text>
            <Pressable onPress={() => setQty((v) => Math.min(99, v + 1))} accessibilityLabel="수량 늘리기" style={styles.qtyBtn}>
              <Text style={styles.qtyGlyph}>+</Text>
            </Pressable>
          </View>
        </View>

        {/* DETAIL (디자인 06) */}
        <View style={styles.sectionTitleBox}>
          <Text style={AppText.headlineLarge}>DETAIL</Text>
        </View>
        <Image source={SHOP_IMAGES.fourViews} style={styles.detailImage} resizeMode="cover" />
        <View style={styles.detailCopy}>
          <Text style={styles.detailTitle}>ONE SECOND</Text>
          <Text style={styles.detailBody}>
            폰을 대면 1초 만에 내 링크가 열립니다.{'\n'}링크는 앱에서 언제든 바꿀 수 있습니다.
          </Text>
        </View>
        <Image source={SHOP_IMAGES.front} style={styles.detailImage} resizeMode="cover" />

        {/* 안내 항목 (디자인 07) */}
        <View style={styles.accordion}>
          {INFO_SECTIONS.map((section, index) => (
            <View key={section.title}>
              <Pressable
                onPress={() => setOpen((prev) => (prev === index ? null : index))}
                style={({ pressed }) => [styles.accRow, pressed && { opacity: AppOpacity.pressed }]}
              >
                <Text style={styles.accTitle}>{section.title}</Text>
                <Text style={styles.accGlyph}>{open === index ? '−' : '+'}</Text>
              </Pressable>
              {open === index ? <Text style={styles.accBody}>{section.body}</Text> : null}
            </View>
          ))}
          <Pressable onPress={() => navigation.navigate('Qna')} style={({ pressed }) => [styles.accRow, pressed && { opacity: AppOpacity.pressed }]}>
            <Text style={styles.accTitle}>Q&A</Text>
            <Text style={styles.accGlyph}>+</Text>
          </Pressable>
        </View>

        {/* 추천 (디자인 07) */}
        <View style={styles.sectionTitleBox}>
          <Text style={[AppText.headlineLarge, { fontSize: 22, lineHeight: 29 }]}>YOU MAY ALSO LIKE</Text>
        </View>
        <View style={styles.grid}>
          {alsoLike.slice(0, 2).map((p) => (
            <ProductGridCard key={p.id} product={p} onPress={() => navigation.replace('Product', { id: p.id })} />
          ))}
        </View>
        <View style={{ height: 24 }} />
      </ScrollView>

      {/* 하단 고정 action-bar (디자인 action-bar--split) */}
      <View style={styles.actionBar}>
        <Pressable onPress={onAddToCart} style={({ pressed }) => [styles.actionBtn, pressed && { opacity: AppOpacity.pressed }]}>
          <Text style={styles.actionText}>장바구니 담기</Text>
        </Pressable>
        <View style={styles.actionDivider} />
        <Pressable onPress={onBuyNow} style={({ pressed }) => [styles.actionBtn, pressed && { opacity: AppOpacity.pressed }]}>
          <Text style={[styles.actionText, styles.actionStrong]}>바로 구매 · {won(product.salePrice * qty)}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  photo: { height: 390 },
  photoImage: { width: '100%', height: '100%' },
  photoLabel: {
    position: 'absolute',
    left: 14,
    top: 12,
    fontSize: 10,
    fontFamily: AppFonts.regular,
    letterSpacing: 0.4,
    color: AppColors.textPrimary,
  },
  photoIndex: {
    position: 'absolute',
    right: 14,
    bottom: 12,
    fontSize: 12,
    fontFamily: AppFonts.regular,
    letterSpacing: 1,
    color: AppColors.textPrimary,
  },
  info: { alignItems: 'center', paddingHorizontal: 24, paddingTop: 24 },
  name: {
    fontSize: 30,
    fontFamily: AppFonts.extraBold,
    letterSpacing: 0.3,
    color: AppColors.primary,
    textAlign: 'center',
  },
  subtitle: { ...AppText.bodyMedium, marginTop: 8 },
  colorLabel: {
    marginTop: 18,
    fontSize: 11,
    fontFamily: AppFonts.regular,
    letterSpacing: 1.3,
    color: AppColors.textPrimary,
  },
  colorRow: { flexDirection: 'row', gap: 18 },
  colorBtn: { height: 48, justifyContent: 'center' },
  colorText: { fontSize: 12, fontFamily: AppFonts.regular, letterSpacing: 0.5, color: AppColors.textPrimary },
  colorActive: { fontFamily: AppFonts.bold, textDecorationLine: 'underline' },
  qtyRow: {
    marginTop: 16,
    height: 56,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  qtyControls: { flexDirection: 'row', alignItems: 'center' },
  qtyBtn: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  qtyGlyph: { fontSize: 18, color: AppColors.textPrimary, fontFamily: AppFonts.regular },
  qtyValue: { width: 28, textAlign: 'center', fontSize: 15, color: AppColors.textPrimary, fontFamily: AppFonts.regular },
  sectionTitleBox: { height: 72, alignItems: 'center', justifyContent: 'center' },
  detailImage: { width: '100%', height: 300 },
  detailCopy: { paddingVertical: 28, paddingHorizontal: 24, alignItems: 'center', gap: 10 },
  detailTitle: { fontSize: 26, fontFamily: AppFonts.extraBold, color: AppColors.primary },
  detailBody: { ...AppText.bodyLarge, fontSize: 14, lineHeight: 24, textAlign: 'center' },
  accordion: { borderTopWidth: 1, borderTopColor: AppColors.border, marginTop: 8 },
  accRow: {
    minHeight: 56,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  accTitle: { fontSize: 14, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
  accGlyph: { fontSize: 18, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
  accBody: {
    ...AppText.bodyMedium,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 4 },
  actionBar: {
    height: 60,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    backgroundColor: AppColors.background,
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionBtn: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'center' },
  actionDivider: { width: 1, height: 20, backgroundColor: AppColors.border },
  actionText: { fontSize: 15, fontFamily: AppFonts.regular, letterSpacing: 0.5, color: AppColors.textPrimary },
  actionStrong: { fontFamily: AppFonts.bold, textDecorationLine: 'underline' },
});
