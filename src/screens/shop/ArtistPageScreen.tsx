// 작가 페이지 — 86400-app 디자인 (#artist-page) + 좋아요 · 공유 · 펀딩 · 경매 연결
// 소개·작품은 자리 표시용 예시.

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EngageBar, LikeButton } from '@/components/shop/CommunityUI';
import { ShopAppBar, ShopTabBar } from '@/components/shop/ShopUI';
import { RELEASE_SCOPE } from '@/config/releaseScope';
import { productById, SHOP_IMAGES } from '@/shop/catalog';
import {
  artistById,
  artworkById,
  artworksOf,
  AUCTION_LOTS,
  FUNDING_PROJECTS,
  shareMessage,
} from '@/shop/community';
import { AppColors, AppFonts, AppOpacity, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'ArtistPage'>;

export function ArtistPageScreen({ navigation, route }: Props) {
  const artist = artistById(route.params?.id ?? 'artist-01');
  const artworks = artworksOf(artist.id);
  const products = artist.productIds.map(productById);
  const fundings = RELEASE_SCOPE.funding ? FUNDING_PROJECTS.filter((p) => p.artistId === artist.id) : [];
  const lots = RELEASE_SCOPE.auction ? AUCTION_LOTS.filter((l) => artworkById(l.artworkId).artistId === artist.id) : [];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ShopAppBar left="back" />
      <ScrollView>
        {/* 헤더 — 대표 작품 + 이름 + 소개 */}
        <View style={styles.header}>
          <Image source={SHOP_IMAGES.artworkBanner} style={styles.headerImage} resizeMode="cover" />
          <View style={styles.dim} />
          <View style={styles.headerText}>
            <Text style={styles.headerName}>{artist.name}</Text>
            <Text style={styles.headerIntro}>{artist.intro}</Text>
          </View>
        </View>

        <EngageBar
          kind="artist"
          id={artist.id}
          base={artist.baseLikes}
          name={artist.name}
          message={shareMessage('artist', artist.name)}
        />

        {/* 이 작가의 진행 중 펀딩 · 경매 */}
        {fundings.map((project) => (
          <Pressable
            key={project.id}
            onPress={() => navigation.navigate('Funding', { id: project.id })}
            style={({ pressed }) => [styles.linkRow, pressed && { opacity: AppOpacity.pressed }]}
          >
            <Text style={styles.linkTag}>FUNDING</Text>
            <Text style={styles.linkTitle} numberOfLines={1}>
              {project.title}
            </Text>
          </Pressable>
        ))}
        {lots.map((lot) => (
          <Pressable
            key={lot.id}
            onPress={() => navigation.navigate('Auction', { id: lot.id })}
            style={({ pressed }) => [styles.linkRow, pressed && { opacity: AppOpacity.pressed }]}
          >
            <Text style={styles.linkTag}>AUCTION</Text>
            <Text style={styles.linkTitle} numberOfLines={1}>
              LOT {lot.lotNo} · {artworkById(lot.artworkId).title}
            </Text>
          </Pressable>
        ))}

        <View style={styles.rowHead}>
          <Text style={styles.rowTitle}>ARTWORK</Text>
          <Text style={styles.rowLink}>전체 {artworks.length}</Text>
        </View>
        <View style={styles.grid}>
          {artworks.map((art) => (
            <View key={art.id} style={styles.artCell}>
              <Pressable
                onPress={() => navigation.navigate('Artwork', { id: art.id })}
                accessibilityLabel={`${art.title} 작품 상세`}
                style={({ pressed }) => pressed && { opacity: AppOpacity.pressed }}
              >
                <Image source={art.image} style={styles.artImage} resizeMode="cover" />
              </Pressable>
              <View style={styles.artCaption}>
                <Text style={AppText.bodySmall}>{art.title}</Text>
                <LikeButton kind="artwork" id={art.id} base={art.baseLikes} name={art.title} compact />
              </View>
            </View>
          ))}
        </View>

        {RELEASE_SCOPE.shop ? (
          <>
        <View style={styles.rowHead}>
          <Text style={styles.rowTitle}>PRODUCT</Text>
          <Pressable onPress={() => navigation.navigate('ShopHome')} hitSlop={8} style={styles.rowLinkBtn}>
            <Text style={styles.rowLink}>전체 {products.length}</Text>
          </Pressable>
        </View>
        <View style={styles.grid}>
          {products.slice(0, 2).map((product) => (
            <Pressable
              key={product.id}
              onPress={() => navigation.navigate('Product', { id: product.id })}
              style={({ pressed }) => [styles.prodCell, pressed && { opacity: AppOpacity.pressed }]}
            >
              <Image source={product.image} style={styles.prodImage} resizeMode="contain" />
              <Text style={styles.prodLabel}>{artist.name} | NFC Keyring</Text>
            </Pressable>
          ))}
        </View>
          </>
        ) : null}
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
  linkRow: {
    height: 56,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  linkTag: { fontSize: 12, fontFamily: AppFonts.extraBold, letterSpacing: 1, color: AppColors.primary, width: 72 },
  linkTitle: { flex: 1, fontSize: 14, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
  rowHead: {
    height: 56,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowTitle: { fontSize: 20, fontFamily: AppFonts.extraBold, letterSpacing: 0.4, color: AppColors.primary },
  rowLinkBtn: { height: 48, justifyContent: 'center' },
  rowLink: { fontSize: 12, fontFamily: AppFonts.regular, letterSpacing: 1, color: AppColors.textPrimary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 4 },
  artCell: { width: '50%', padding: 2 },
  artImage: { width: '100%', height: 150 },
  artCaption: {
    height: 48,
    paddingLeft: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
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
