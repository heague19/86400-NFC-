// 작품 상세 — 사진 · 제목 · 작가 · 좋아요/공유 · 작품 정보 · 진행 중 펀딩/경매 연결
// 디자인 목업에 없던 화면이라 상품 상세(ProductScreen)의 구성을 따랐다. 내용은 자리 표시용 예시.

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EngageBar, InfoRow } from '@/components/shop/CommunityUI';
import { ShopAppBar } from '@/components/shop/ShopUI';
import { RELEASE_SCOPE } from '@/config/releaseScope';
import { artistById, artworkById, AUCTION_LOTS, FUNDING_PROJECTS, shareMessage } from '@/shop/community';
import { AppColors, AppFonts, AppOpacity, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Artwork'>;

export function ArtworkScreen({ navigation, route }: Props) {
  const art = artworkById(route.params.id);
  const artist = artistById(art.artistId);
  const funding = RELEASE_SCOPE.funding ? FUNDING_PROJECTS.find((p) => p.artworkId === art.id) : undefined;
  const lot = RELEASE_SCOPE.auction ? AUCTION_LOTS.find((l) => l.artworkId === art.id) : undefined;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ShopAppBar left="back" />
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <Image source={art.image} style={styles.photo} resizeMode="cover" />

        <View style={styles.info}>
          <Text style={styles.title}>{art.title}</Text>
          <Pressable
            onPress={() => navigation.navigate('ArtistPage', { id: artist.id })}
            style={({ pressed }) => [styles.artistBtn, pressed && { opacity: AppOpacity.pressed }]}
          >
            <Text style={styles.artist}>{artist.name}</Text>
          </Pressable>
        </View>

        <EngageBar
          kind="artwork"
          id={art.id}
          base={art.baseLikes}
          name={art.title}
          message={shareMessage('artwork', art.title, artist.name)}
        />

        <InfoRow label="제작 연도" value={String(art.year)} />
        <InfoRow label="재료" value={art.medium} />
        <InfoRow label="크기" value={art.size} />

        <Text style={styles.description}>{art.description}</Text>

        {funding ? (
          <Pressable
            onPress={() => navigation.navigate('Funding', { id: funding.id })}
            style={({ pressed }) => [styles.linkRow, styles.linkFirst, pressed && { opacity: AppOpacity.pressed }]}
          >
            <Text style={styles.linkTag}>FUNDING</Text>
            <Text style={styles.linkTitle} numberOfLines={1}>
              {funding.title}
            </Text>
          </Pressable>
        ) : null}
        {lot ? (
          <Pressable
            onPress={() => navigation.navigate('Auction', { id: lot.id })}
            style={({ pressed }) => [styles.linkRow, !funding && styles.linkFirst, pressed && { opacity: AppOpacity.pressed }]}
          >
            <Text style={styles.linkTag}>AUCTION</Text>
            <Text style={styles.linkTitle}>LOT {lot.lotNo} 경매 진행 중</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  photo: { width: '100%', height: 390 },
  info: { alignItems: 'center', paddingHorizontal: 24, paddingTop: 24, paddingBottom: 8 },
  title: {
    fontSize: 30,
    fontFamily: AppFonts.extraBold,
    letterSpacing: 0.3,
    color: AppColors.primary,
    textAlign: 'center',
  },
  artistBtn: { height: 48, justifyContent: 'center' },
  artist: { ...AppText.bodyMedium, letterSpacing: 1, textDecorationLine: 'underline' },
  description: { ...AppText.bodyLarge, fontSize: 14, lineHeight: 24, paddingHorizontal: 24, paddingVertical: 20 },
  linkRow: {
    height: 56,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  linkFirst: { borderTopWidth: 1, borderTopColor: AppColors.border },
  linkTag: { fontSize: 12, fontFamily: AppFonts.extraBold, letterSpacing: 1, color: AppColors.primary, width: 72 },
  linkTitle: { flex: 1, fontSize: 14, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
});
