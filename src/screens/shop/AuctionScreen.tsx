// 경매 상세 — 현재가 · 남은 시간 · 입찰 · 입찰 내역 · 정책 안내.
// ⚠️ 서버가 없는 예시 동작이다. 입찰은 이 기기의 메모리에만 남고, 다른 입찰자는 들어오지 않는다.
//    실제 서비스에서는 입찰 순서와 마감 시각을 서버가 판정해야 한다.
// 정책 문구의 근거는 docs/decisions/ADR-0001.md 참고.

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EngageBar, InfoRow, Notice } from '@/components/shop/CommunityUI';
import { ShopAppBar } from '@/components/shop/ShopUI';
import { won } from '@/shop/catalog';
import {
  artistById,
  artworkById,
  bidIncrement,
  BUYER_PREMIUM_RATE,
  lotById,
  remainingText,
  shareMessage,
} from '@/shop/community';
import { useCommunity, useNow } from '@/state/CommunityContext';
import { AppColors, AppFonts, AppOpacity, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Auction'>;

const PREMIUM_PERCENT = `${(BUYER_PREMIUM_RATE * 100).toFixed(1)}%`;

function timeText(at: number): string {
  const d = new Date(at);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getMonth() + 1}.${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function AuctionScreen({ navigation, route }: Props) {
  const lot = lotById(route.params.id);
  const art = artworkById(lot.artworkId);
  const artist = artistById(art.artistId);
  const { lotView, placeBid } = useCommunity();
  const now = useNow();
  const view = lotView(lot);
  const ended = now >= view.endsAt;

  // 최소 입찰가보다 더 올려 낸 금액. 현재가가 바뀌면 최소 입찰가 아래로 내려가지 않게 맞춘다.
  const [raised, setRaised] = useState(0);
  const amount = Math.max(view.minNextBid, raised);
  const canLower = amount > view.minNextBid;

  const onBid = () => {
    const premium = Math.round(amount * BUYER_PREMIUM_RATE);
    Alert.alert(
      '입찰할까요?',
      `입찰가 ${won(amount)}\n낙찰 수수료 ${PREMIUM_PERCENT} ${won(premium)}\n낙찰 시 결제 금액 ${won(amount + premium)}\n\n입찰은 취소할 수 없고, 낙찰되면 구매해야 합니다.\n\n(예시 화면 — 실제 입찰·결제는 연결되어 있지 않습니다)`,
      [
        { text: '닫기', style: 'cancel' },
        {
          text: '입찰',
          onPress: () => {
            const result = placeBid(lot.id, amount);
            if (!result.ok) {
              Alert.alert('입찰하지 못했습니다', result.reason);
              return;
            }
            setRaised(0);
            if (result.extended) Alert.alert('마감이 연장되었습니다', '마감 직전 입찰이어서 마감 시각이 1분 뒤로 늦춰졌습니다.');
          },
        },
      ],
    );
  };

  const status = ended
    ? view.iAmTop
      ? '낙찰되었습니다'
      : view.bids.length > 0
        ? '경매가 마감되었습니다'
        : '입찰 없이 마감되었습니다'
    : view.iAmTop
      ? '현재 최고가 입찰자입니다'
      : view.myBidCount > 0
        ? '다른 분이 더 높게 입찰했습니다'
        : null;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ShopAppBar left="back" />
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <Pressable
          onPress={() => navigation.navigate('Artwork', { id: art.id })}
          accessibilityLabel={`${art.title} 작품 상세`}
          style={({ pressed }) => pressed && { opacity: AppOpacity.pressed }}
        >
          <Image source={art.image} style={styles.photo} resizeMode="cover" />
        </Pressable>

        <View style={styles.head}>
          <Text style={styles.lot}>
            LOT {lot.lotNo} · {artist.name}
          </Text>
          <Text style={styles.title}>{art.title}</Text>
          <Text style={AppText.bodyMedium}>
            {art.year} · {art.medium} · {art.size}
          </Text>
        </View>

        <View style={styles.priceBox}>
          <Text style={AppText.bodySmall}>{view.bids.length > 0 ? (ended ? '낙찰가' : '현재가') : '시작가'}</Text>
          <Text style={styles.price}>{won(view.currentPrice)}</Text>
          <Text style={[styles.remain, ended && styles.remainEnded]}>
            {ended ? '마감' : `${remainingText(view.endsAt, now)} 남음`}
          </Text>
          {status ? <Text style={styles.status}>{status}</Text> : null}
        </View>

        <View style={styles.rowsTop} />
        <InfoRow label="추정가" value={`${won(lot.estimateLow)} ~ ${won(lot.estimateHigh)}`} />
        <InfoRow label="시작가" value={won(lot.startPrice)} />
        <InfoRow label="입찰" value={`${view.bids.length}회`} />
        <InfoRow label="마감" value={timeText(view.endsAt)} />
        <InfoRow label="낙찰 수수료" value={`낙찰가의 ${PREMIUM_PERCENT} (부가세 포함)`} />

        <EngageBar
          kind="artwork"
          id={art.id}
          base={art.baseLikes}
          name={art.title}
          message={shareMessage('auction', `LOT ${lot.lotNo} ${art.title}`)}
        />

        <View style={styles.sectionTitleBox}>
          <Text style={AppText.headlineLarge}>BIDS</Text>
        </View>
        {view.bids.length === 0 ? (
          <Text style={styles.empty}>아직 입찰이 없습니다.</Text>
        ) : (
          [...view.bids].reverse().map((bid, index) => (
            <View key={`${bid.at}-${bid.amount}`} style={styles.bidRow}>
              <Text style={[styles.bidder, bid.mine && styles.bidMine]}>{bid.bidder}</Text>
              <Text style={styles.bidTime}>{timeText(bid.at)}</Text>
              <Text style={[styles.bidAmount, index === 0 && styles.bidTop]}>{won(bid.amount)}</Text>
            </View>
          ))
        )}

        <Notice
          lines={[
            '입찰은 취소할 수 없으며, 마감 시 최고가 입찰자가 낙찰받습니다.',
            '마감 1분 전부터 입찰이 들어오면 마감이 그 시각부터 1분 뒤로 늦춰집니다.',
            `낙찰되면 낙찰가에 낙찰 수수료 ${PREMIUM_PERCENT}를 더한 금액을 결제합니다.`,
            '낙찰 후 구매를 취소하면 위약금이 부과될 수 있습니다.',
            '화면의 작품·가격·입찰 내역은 예시이며 실제 입찰과 결제는 이루어지지 않습니다.',
          ]}
        />
      </ScrollView>

      {/* 하단 고정 입찰 바 — 금액 조절(호가 단위) | 입찰하기 */}
      {ended ? null : (
        <View style={styles.actionBar}>
          <View style={styles.stepper}>
            <Pressable
              onPress={canLower ? () => setRaised(Math.max(view.minNextBid, amount - bidIncrement(amount - 1))) : undefined}
              accessibilityLabel="입찰가 내리기"
              accessibilityState={{ disabled: !canLower }}
              style={styles.stepBtn}
            >
              <Text style={[styles.stepGlyph, !canLower && styles.dimmed]}>−</Text>
            </Pressable>
            <Text style={styles.amount}>{won(amount)}</Text>
            <Pressable
              onPress={() => setRaised(amount + bidIncrement(amount))}
              accessibilityLabel="입찰가 올리기"
              style={styles.stepBtn}
            >
              <Text style={styles.stepGlyph}>+</Text>
            </Pressable>
          </View>
          <View style={styles.actionDivider} />
          <Pressable
            onPress={view.iAmTop ? undefined : onBid}
            accessibilityState={{ disabled: view.iAmTop }}
            style={({ pressed }) => [styles.bidBtn, pressed && !view.iAmTop && { opacity: AppOpacity.pressed }]}
          >
            <Text style={[styles.bidBtnText, view.iAmTop && styles.dimmed]}>{view.iAmTop ? '최고가 입찰 중' : '입찰하기'}</Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  photo: { width: '100%', height: 340 },
  head: { paddingHorizontal: 24, paddingTop: 20, gap: 6 },
  lot: { ...AppText.labelSmall },
  title: { fontSize: 26, fontFamily: AppFonts.extraBold, lineHeight: 34, color: AppColors.primary },
  priceBox: { paddingHorizontal: 24, paddingTop: 22, paddingBottom: 18, gap: 2 },
  price: { fontSize: 34, fontFamily: AppFonts.extraBold, lineHeight: 42, color: AppColors.primary },
  remain: { fontSize: 15, fontFamily: AppFonts.semiBold, color: AppColors.textPrimary, marginTop: 4 },
  remainEnded: { opacity: AppOpacity.tertiary },
  status: { fontSize: 13, fontFamily: AppFonts.bold, color: AppColors.primary, marginTop: 6 },
  rowsTop: { borderTopWidth: 1, borderTopColor: AppColors.border },
  sectionTitleBox: { height: 72, alignItems: 'center', justifyContent: 'center' },
  empty: { ...AppText.bodyMedium, textAlign: 'center', paddingVertical: 20 },
  bidRow: {
    height: 48,
    paddingHorizontal: 24,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bidder: { width: 64, fontSize: 13, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
  bidMine: { fontFamily: AppFonts.bold, color: AppColors.primary },
  bidTime: { flex: 1, ...AppText.bodySmall, opacity: AppOpacity.secondary },
  bidAmount: { fontSize: 14, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
  bidTop: { fontFamily: AppFonts.bold },
  actionBar: {
    height: 60,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    backgroundColor: AppColors.background,
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepper: { flex: 1.3, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stepBtn: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  stepGlyph: { fontSize: 20, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
  amount: { fontSize: 15, fontFamily: AppFonts.semiBold, color: AppColors.textPrimary },
  actionDivider: { width: 1, height: 20, backgroundColor: AppColors.border },
  bidBtn: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'center' },
  bidBtnText: { fontSize: 15, fontFamily: AppFonts.bold, letterSpacing: 0.5, color: AppColors.primary },
  dimmed: { opacity: AppOpacity.disabled },
});
