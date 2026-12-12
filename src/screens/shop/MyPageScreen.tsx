// 마이 페이지 — 86400-app 디자인 (#my-page)
// 계정·주문 수치는 자리 표시용 예시 (서버 연동 전).

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PageHead, ShopAppBar, ShopTabBar } from '@/components/shop/ShopUI';
import { useCommunity } from '@/state/CommunityContext';
import { AppColors, AppFonts, AppOpacity, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'MyPage'>;

export function MyPageScreen({ navigation }: Props) {
  const { likedIds, pledges, myBidLotIds } = useCommunity();
  const likeTotal = likedIds('artist').length + likedIds('artwork').length;
  const rows: { label: string; value?: string; onPress: () => void }[] = [
    { label: '주문 · 배송 조회', value: '배송 중 1', onPress: () => navigation.navigate('Orders') },
    { label: '내 키링', value: 'WHITE SILVER', onPress: () => navigation.reset({ index: 0, routes: [{ name: 'Home' }] }) },
    { label: '관심 상품', value: '3', onPress: () => navigation.navigate('Wishlist') },
    // 아래 3개는 예시가 아니라 이 기기에서 실제로 누른 수
    { label: '좋아요', value: String(likeTotal), onPress: () => navigation.navigate('Likes') },
    { label: '후원한 펀딩', value: String(pledges.length), onPress: () => navigation.navigate('FundingList') },
    { label: '입찰한 경매', value: String(myBidLotIds.length), onPress: () => navigation.navigate('AuctionList') },
    { label: '배송지 관리', onPress: () => navigation.navigate('Address') },
    { label: '내가 쓴 Q&A', value: '1', onPress: () => navigation.navigate('MyQna') },
    { label: '알림 설정', onPress: () => navigation.navigate('Notification') },
    { label: '로그아웃', onPress: () => navigation.replace('Login') },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ShopAppBar />
      <ScrollView>
        <PageHead title="MY PAGE" sub="my_account 님" />

        {/* 3열 요약 */}
        <View style={styles.stats}>
          <Pressable onPress={() => navigation.navigate('Orders')} style={styles.stat}>
            <Text style={styles.statNum}>2</Text>
            <Text style={styles.statLabel}>주문</Text>
          </Pressable>
          <Pressable onPress={() => {}} style={styles.stat}>
            <Text style={styles.statNum}>1</Text>
            <Text style={styles.statLabel}>쿠폰</Text>
          </Pressable>
          <Pressable onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Home' }] })} style={styles.stat}>
            <Text style={styles.statNum}>1</Text>
            <Text style={styles.statLabel}>내 키링</Text>
          </Pressable>
        </View>

        {rows.map((row) => (
          <Pressable
            key={row.label}
            onPress={row.onPress}
            style={({ pressed }) => [styles.row, pressed && { opacity: AppOpacity.pressed }]}
          >
            <Text style={styles.rowLabel}>{row.label}</Text>
            {row.value ? <Text style={styles.rowValue}>{row.value}</Text> : null}
          </Pressable>
        ))}
        <View style={{ height: 24 }} />
      </ScrollView>
      <ShopTabBar active="shop" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  stats: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: AppColors.border,
  },
  stat: { flex: 1, height: 88, alignItems: 'center', justifyContent: 'center', gap: 6 },
  statNum: { fontSize: 26, fontFamily: AppFonts.extraBold, color: AppColors.primary },
  statLabel: { ...AppText.bodySmall },
  row: {
    height: 56,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLabel: { fontSize: 14, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
  rowValue: { fontSize: 13, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
});
