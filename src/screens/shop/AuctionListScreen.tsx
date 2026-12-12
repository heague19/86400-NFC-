// 경매 목록 — 진행 중인 온라인 경매. 가격·입찰 내역은 자리 표시용 예시.

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Notice } from '@/components/shop/CommunityUI';
import { PageHead, ShopAppBar, ShopTabBar } from '@/components/shop/ShopUI';
import { won } from '@/shop/catalog';
import { artistById, artworkById, AUCTION_LOTS, remainingText } from '@/shop/community';
import { useCommunity, useNow } from '@/state/CommunityContext';
import { AppColors, AppFonts, AppOpacity, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'AuctionList'>;

export function AuctionListScreen({ navigation }: Props) {
  const { lotView } = useCommunity();
  const now = useNow();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ShopAppBar />
      <ScrollView>
        <PageHead title="AUCTION" sub="가장 높은 가격을 낸 분이 낙찰받습니다" />

        {AUCTION_LOTS.map((lot) => {
          const art = artworkById(lot.artworkId);
          const view = lotView(lot);
          const ended = now >= view.endsAt;
          return (
            <Pressable
              key={lot.id}
              onPress={() => navigation.navigate('Auction', { id: lot.id })}
              style={({ pressed }) => [styles.row, pressed && { opacity: AppOpacity.pressed }]}
            >
              <Image source={art.image} style={styles.image} resizeMode="cover" />
              <View style={styles.body}>
                <Text style={styles.lot}>
                  LOT {lot.lotNo} · {artistById(art.artistId).name}
                </Text>
                <Text style={styles.title} numberOfLines={1}>
                  {art.title}
                </Text>
                <Text style={styles.price}>{won(view.currentPrice)}</Text>
                <Text style={AppText.bodySmall}>
                  입찰 {view.bids.length}회 · {ended ? '마감' : `${remainingText(view.endsAt, now)} 남음`}
                </Text>
                {view.myBidCount > 0 ? (
                  <Text style={styles.mine}>
                    {view.iAmTop ? (ended ? '낙찰' : '내가 최고가') : '다른 분이 더 높게 입찰함'}
                  </Text>
                ) : null}
              </View>
            </Pressable>
          );
        })}

        <Notice lines={['화면의 작품·가격·입찰 내역은 예시이며 실제 입찰과 결제는 이루어지지 않습니다.']} />
        <View style={{ height: 24 }} />
      </ScrollView>
      <ShopTabBar active="shop" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  row: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    paddingVertical: 4,
    paddingLeft: 4,
  },
  image: { width: 132, height: 132 },
  body: { flex: 1, paddingHorizontal: 16, justifyContent: 'center', gap: 3 },
  lot: { ...AppText.labelSmall },
  title: { ...AppText.titleMedium },
  price: { fontSize: 20, fontFamily: AppFonts.extraBold, color: AppColors.primary, marginTop: 4 },
  mine: { fontSize: 12, fontFamily: AppFonts.bold, color: AppColors.primary, marginTop: 2 },
});
