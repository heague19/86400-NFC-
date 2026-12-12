// 작가 목록 — 86400-app 디자인 (#artist-list) + 좋아요
// 작가 이름·소개·작품 수·좋아요 수는 자리 표시용 예시. 이미지는 디자인처럼 한 장을 반복 사용한다.

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LikeButton } from '@/components/shop/CommunityUI';
import { ShopAppBar, ShopTabBar } from '@/components/shop/ShopUI';
import { SHOP_IMAGES } from '@/shop/catalog';
import { ARTISTS, artworksOf } from '@/shop/community';
import { AppColors, AppFonts, AppOpacity, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'ArtistList'>;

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
            <View key={artist.id} style={styles.card}>
              <Pressable
                onPress={() => navigation.navigate('ArtistPage', { id: artist.id })}
                accessibilityLabel={`${artist.name} 작가 페이지`}
                style={({ pressed }) => [StyleSheet.absoluteFill, pressed && { opacity: AppOpacity.pressed }]}
              >
                <Image source={SHOP_IMAGES.artworkBanner} style={styles.image} resizeMode="cover" />
                <View style={styles.dim} />
                <View style={styles.cardText}>
                  <Text style={styles.cardName}>{artist.name}</Text>
                  <Text style={styles.cardCounts}>
                    작품 {artworksOf(artist.id).length} · 상품 {artist.productIds.length}
                  </Text>
                </View>
                <Text style={styles.view}>VIEW</Text>
              </Pressable>
              {/* 좋아요는 카드 누르기와 겹치지 않게 카드 위에 따로 올린다 */}
              <View style={styles.like}>
                <LikeButton kind="artist" id={artist.id} base={artist.baseLikes} name={artist.name} />
              </View>
            </View>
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
  like: { position: 'absolute', right: 12, top: 4 },
});
