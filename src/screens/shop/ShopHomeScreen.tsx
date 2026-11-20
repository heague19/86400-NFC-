// 쇼핑 홈 — 86400-app 디자인 02(히어로) + 03(TRENDING NOW) + 04(세트) 를 한 스크롤로.
// 디자인 목업은 스크롤 위치별로 3화면으로 쪼개 그렸지만 실제 앱에서는 한 페이지다.

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProductGridCard, ShopAppBar, ShopTabBar } from '@/components/shop/ShopUI';
import { productById, SET_IDS, SHOP_IMAGES, TRENDING_IDS } from '@/shop/catalog';
import { AppColors, AppFonts, AppOpacity, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'ShopHome'>;

export function ShopHomeScreen({ navigation }: Props) {
  const scroll = useRef<ScrollView>(null);
  const { height: winH } = useWindowDimensions();
  const [gridTop, setGridTop] = useState(0);
  const heroHeight = Math.max(420, winH - 220);

  const toGrid = () => scroll.current?.scrollTo({ y: gridTop, animated: true });
  const toTop = () => scroll.current?.scrollTo({ y: 0, animated: true });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView ref={scroll} stickyHeaderIndices={[0]}>
        <View>
          <ShopAppBar />
        </View>

        {/* 히어로 — 작품 배너 + ONE SECOND (디자인 02) */}
        <View style={[styles.hero, { height: heroHeight }]}>
          <Image source={SHOP_IMAGES.artworkBanner} style={styles.heroImage} resizeMode="cover" />
          <View style={styles.heroDim} />
          <View style={styles.heroBottom}>
            <Text style={styles.heroTitle}>ONE SECOND</Text>
            <View style={styles.heroLinks}>
              <Pressable onPress={toGrid} hitSlop={8}>
                <Text style={styles.heroLink}>KEYRING</Text>
              </Pressable>
              <Pressable onPress={toGrid} hitSlop={8}>
                <Text style={styles.heroLink}>SET</Text>
              </Pressable>
            </View>
          </View>
          <Pressable onPress={toGrid} accessibilityLabel="아래로 스크롤" style={styles.heroDown}>
            <Text style={styles.heroDownGlyph}>↓</Text>
          </Pressable>
          <Pressable onPress={() => navigation.navigate('Qna')} style={styles.heroQna}>
            <Text style={styles.heroQnaText}>Q&A</Text>
          </Pressable>
        </View>

        {/* TRENDING NOW (디자인 03) */}
        <View onLayout={(e) => setGridTop(e.nativeEvent.layout.y - 92)}>
          <View style={styles.sectionTitleBox}>
            <Text style={AppText.headlineLarge}>TRENDING NOW</Text>
          </View>
          <View style={styles.grid}>
            {TRENDING_IDS.map((id) => (
              <ProductGridCard key={id} product={productById(id)} onPress={() => navigation.navigate('Product', { id })} />
            ))}
          </View>
        </View>

        {/* 세트 상품 (디자인 04) */}
        <View style={{ height: 24 }} />
        <View style={styles.grid}>
          {SET_IDS.map((id) => (
            <ProductGridCard key={id} product={productById(id)} onPress={() => navigation.navigate('Product', { id })} />
          ))}
        </View>

        {/* 맨 위로 + Q&A (디자인 04 하단) */}
        <View style={styles.footerRow}>
          <Pressable onPress={toTop} accessibilityLabel="맨 위로" style={({ pressed }) => [styles.topBtn, pressed && { opacity: AppOpacity.pressed }]}>
            <Text style={styles.topGlyph}>↑</Text>
          </Pressable>
          <Pressable onPress={() => navigation.navigate('Qna')} style={styles.footQna}>
            <Text style={styles.heroQnaText}>Q&A</Text>
          </Pressable>
        </View>
        <View style={{ height: 24 }} />
      </ScrollView>

      <ShopTabBar active="shop" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  hero: { position: 'relative', backgroundColor: AppColors.background },
  heroImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  heroDim: { ...StyleSheet.absoluteFillObject, backgroundColor: '#000000', opacity: 0.6 },
  heroBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 96,
    alignItems: 'center',
    gap: 14,
  },
  heroTitle: {
    fontSize: 44,
    fontFamily: AppFonts.extraBold,
    letterSpacing: 0.5,
    color: AppColors.primary,
  },
  heroLinks: { flexDirection: 'row', gap: 36 },
  heroLink: {
    fontSize: 15,
    fontFamily: AppFonts.semiBold,
    letterSpacing: 1.2,
    color: AppColors.textPrimary,
    paddingVertical: 14,
  },
  heroDown: {
    position: 'absolute',
    left: '50%',
    bottom: 28,
    width: 48,
    height: 48,
    marginLeft: -24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroDownGlyph: { fontSize: 24, color: AppColors.textPrimary, fontFamily: AppFonts.regular },
  heroQna: {
    position: 'absolute',
    right: 16,
    bottom: 28,
    height: 48,
    justifyContent: 'center',
  },
  heroQnaText: { fontSize: 14, fontFamily: AppFonts.semiBold, letterSpacing: 0.8, color: AppColors.textPrimary },
  sectionTitleBox: { height: 88, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 4 },
  footerRow: {
    marginTop: 24,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBtn: {
    width: 48,
    height: 48,
    borderWidth: 1,
    borderColor: AppColors.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.background,
  },
  topGlyph: { fontSize: 22, color: AppColors.textPrimary, fontFamily: AppFonts.regular },
  footQna: { position: 'absolute', right: 16, height: 48, justifyContent: 'center' },
});
