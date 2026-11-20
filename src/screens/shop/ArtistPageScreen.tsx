// 작가 페이지 — 86400-app 디자인 (#artist-page)
// 소개·작품은 자리 표시용 예시.

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ShopAppBar, ShopTabBar, notReady } from '@/components/shop/ShopUI';
import { productById, SHOP_IMAGES } from '@/shop/catalog';
import { AppColors, AppFonts, AppOpacity, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'ArtistPage'>;

export function ArtistPageScreen({ navigation, route }: Props) {
  const name = route.params?.name ?? 'ARTIST 01';
  const products = [productById('christmas'), productById('white-silver')];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ShopAppBar left="back" />
      <ScrollView>
        {/* 헤더 — 대표 작품 + 이름 + 소개 */}
        <View style={styles.header}>
          <Image source={SHOP_IMAGES.artworkBanner} style={styles.headerImage} resizeMode="cover" />
          <View style={styles.dim} />
          <View style={styles.headerText}>
            <Text style={styles.headerName}>{name}</Text>
            <Text style={styles.headerIntro}>작가 소개 한두 줄이 들어갑니다.</Text>
          </View>
        </View>

        <View style={styles.rowHead}>
          <Text style={styles.rowTitle}>ARTWORK</Text>
          <Pressable onPress={() => notReady('작품 전체 보기')} hitSlop={8}>
            <Text style={styles.rowLink}>전체 4</Text>
          </Pressable>
        </View>
        <View style={styles.grid}>
          {['작품 제목 1', '작품 제목 2'].map((title) => (
            <Pressable key={title} onPress={() => notReady('작품 상세')} style={({ pressed }) => [styles.artCell, pressed && { opacity: AppOpacity.pressed }]}>
              <Image source={SHOP_IMAGES.artworkBanner} style={styles.artImage} resizeMode="cover" />
              <View style={styles.artCaption}>
                <Text style={AppText.bodySmall}>{title}</Text>
              </View>
            </Pressable>
          ))}
        </View>

        <View style={styles.rowHead}>
          <Text style={styles.rowTitle}>PRODUCT</Text>
          <Pressable onPress={() => navigation.navigate('ShopHome')} hitSlop={8}>
            <Text style={styles.rowLink}>전체 3</Text>
          </Pressable>
        </View>
        <View style={styles.grid}>
          {products.map((product) => (
            <Pressable
              key={product.id}
              onPress={() => navigation.navigate('Product', { id: product.id })}
              style={({ pressed }) => [styles.prodCell, pressed && { opacity: AppOpacity.pressed }]}
            >
              <Image source={product.image} style={styles.prodImage} resizeMode="contain" />
              <Text style={styles.prodLabel}>{name} | NFC Keyring</Text>
            </Pressable>
          ))}
        </View>
        <View style={{ height: 24 }} />
      </ScrollView>
      <ShopTabBar active="shop" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  header: { height: 230 },
  headerImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  dim: { ...StyleSheet.absoluteFillObject, backgroundColor: '#000000', opacity: 0.55 },
  headerText: { position: 'absolute', left: 20, bottom: 18, gap: 6 },
  headerName: { fontSize: 36, fontFamily: AppFonts.extraBold, letterSpacing: 0.4, color: AppColors.primary },
  headerIntro: { ...AppText.bodyMedium, lineHeight: 21 },
  rowHead: {
    height: 56,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowTitle: { fontSize: 20, fontFamily: AppFonts.extraBold, letterSpacing: 0.4, color: AppColors.primary },
  rowLink: { fontSize: 12, fontFamily: AppFonts.regular, letterSpacing: 1, color: AppColors.textPrimary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 4 },
  artCell: { width: '50%', padding: 2 },
  artImage: { width: '100%', height: 150 },
  artCaption: { height: 40, alignItems: 'center', justifyContent: 'center' },
  prodCell: { width: '50%', padding: 2, height: 174 },
  prodImage: { width: '100%', height: 170 },
  prodLabel: {
    position: 'absolute',
    left: 12,
    top: 12,
    fontSize: 9,
    fontFamily: AppFonts.regular,
    letterSpacing: 0.4,
    color: AppColors.textPrimary,
  },
});
