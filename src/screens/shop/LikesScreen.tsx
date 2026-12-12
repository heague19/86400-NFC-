// 좋아요 목록 — 내가 좋아요한 작가 · 작품. 이 기기에 저장된 목록이다 (서버 연동 전).

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LikeButton } from '@/components/shop/CommunityUI';
import { PageHead, ShopAppBar } from '@/components/shop/ShopUI';
import { SHOP_IMAGES } from '@/shop/catalog';
import { artistById, ARTISTS, artworkById, ARTWORKS } from '@/shop/community';
import { useCommunity } from '@/state/CommunityContext';
import { AppColors, AppFonts, AppOpacity, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Likes'>;

export function LikesScreen({ navigation }: Props) {
  const { likedIds } = useCommunity();
  // 저장된 id 중 지금 카탈로그에 있는 것만 보여 준다
  const artists = likedIds('artist')
    .filter((id) => ARTISTS.some((a) => a.id === id))
    .map(artistById);
  const artworks = likedIds('artwork')
    .filter((id) => ARTWORKS.some((a) => a.id === id))
    .map(artworkById);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ShopAppBar left="back" />
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <PageHead title="LIKES" sub={`작가 ${artists.length} · 작품 ${artworks.length}`} />

        {artists.length === 0 && artworks.length === 0 ? (
          <View style={styles.empty}>
            <Text style={AppText.bodyMedium}>좋아요한 작가나 작품이 없습니다.</Text>
            <Pressable onPress={() => navigation.navigate('ArtistList')} style={styles.emptyBtn}>
              <Text style={styles.emptyLink}>작가 보러 가기</Text>
            </Pressable>
          </View>
        ) : null}

        {artists.length > 0 ? <Text style={styles.section}>ARTIST</Text> : null}
        {artists.map((artist) => (
          <View key={artist.id} style={styles.row}>
            <Pressable
              onPress={() => navigation.navigate('ArtistPage', { id: artist.id })}
              style={({ pressed }) => [styles.rowMain, pressed && { opacity: AppOpacity.pressed }]}
            >
              <Image source={SHOP_IMAGES.artworkBanner} style={styles.thumb} resizeMode="cover" />
              <Text style={styles.rowTitle}>{artist.name}</Text>
            </Pressable>
            <LikeButton kind="artist" id={artist.id} base={artist.baseLikes} name={artist.name} />
          </View>
        ))}

        {artworks.length > 0 ? <Text style={styles.section}>ARTWORK</Text> : null}
        {artworks.map((art) => (
          <View key={art.id} style={styles.row}>
            <Pressable
              onPress={() => navigation.navigate('Artwork', { id: art.id })}
              style={({ pressed }) => [styles.rowMain, pressed && { opacity: AppOpacity.pressed }]}
            >
              <Image source={art.image} style={styles.thumb} resizeMode="cover" />
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{art.title}</Text>
                <Text style={AppText.bodySmall}>{artistById(art.artistId).name}</Text>
              </View>
            </Pressable>
            <LikeButton kind="artwork" id={art.id} base={art.baseLikes} name={art.title} />
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  empty: { alignItems: 'center', paddingVertical: 32, gap: 4 },
  emptyBtn: { height: 48, justifyContent: 'center' },
  emptyLink: { fontSize: 14, fontFamily: AppFonts.bold, color: AppColors.primary },
  section: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 10,
    fontSize: 20,
    fontFamily: AppFonts.extraBold,
    letterSpacing: 0.4,
    color: AppColors.primary,
  },
  row: {
    height: 72,
    paddingLeft: 4,
    paddingRight: 16,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14 },
  thumb: { width: 64, height: 64 },
  rowTitle: { ...AppText.titleMedium },
});
