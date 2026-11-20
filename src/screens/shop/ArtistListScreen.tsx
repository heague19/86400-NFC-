// 작가 목록 — 86400-app 디자인 (#artist-list)
// 작가 이름·소개·작품 수는 자리 표시용 예시. 이미지는 디자인처럼 한 장을 반복 사용한다.

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ShopAppBar, ShopTabBar } from '@/components/shop/ShopUI';
import { SHOP_IMAGES } from '@/shop/catalog';
import { AppColors, AppFonts, AppOpacity, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'ArtistList'>;

const ARTISTS = [
  { name: 'ARTIST 01', counts: '작품 4 · 상품 3' },
  { name: 'ARTIST 02', counts: '작품 2 · 상품 2' },
  { name: 'ARTIST 03', counts: '작품 3 · 상품 1' },
];

export function ArtistListScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ShopAppBar />
      <ScrollView>
        <View style={styles.titleBox}>
          <Text style={AppText.headlineLarge}>ARTIST</Text>
        </View>
        <View style={{ gap: 4 }}>
          {ARTISTS.map((artist) => (
            <Pressable
              key={artist.name}
              onPress={() => navigation.navigate('ArtistPage', { name: artist.name })}
              style={({ pressed }) => [styles.card, pressed && { opacity: AppOpacity.pressed }]}
            >
              <Image source={SHOP_IMAGES.artworkBanner} style={styles.image} resizeMode="cover" />
              <View style={styles.dim} />
              <View style={styles.cardText}>
                <Text style={styles.cardName}>{artist.name}</Text>
                <Text style={styles.cardCounts}>{artist.counts}</Text>
              </View>
              <Text style={styles.view}>VIEW</Text>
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
  titleBox: { height: 80, alignItems: 'center', justifyContent: 'center' },
  card: { height: 204 },
  image: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  dim: { ...StyleSheet.absoluteFillObject, backgroundColor: '#000000', opacity: 0.55 },
  cardText: { position: 'absolute', left: 20, bottom: 16, gap: 4 },
  cardName: { fontSize: 28, fontFamily: AppFonts.extraBold, letterSpacing: 0.3, color: AppColors.primary },
  cardCounts: { ...AppText.bodySmall },
  view: {
    position: 'absolute',
    right: 20,
    bottom: 16,
    fontSize: 12,
    fontFamily: AppFonts.regular,
    letterSpacing: 1.3,
    color: AppColors.textPrimary,
  },
});
