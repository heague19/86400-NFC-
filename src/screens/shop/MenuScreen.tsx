// 메뉴 — 86400-app 디자인 (#menu)
// SHOP / ARTIST(작가·펀딩·경매) / MY KEYRING / 86400 네 묶음 + 하단 로그인·주문조회·Q&A·Instagram

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RELEASE_SCOPE } from '@/config/releaseScope';
import { notReady, ShopAppBar } from '@/components/shop/ShopUI';
import { AppColors, AppFonts, AppOpacity, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Menu'>;

function MenuItem({ label, en, onPress }: { label: string; en?: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.item, pressed && { opacity: AppOpacity.pressed }]}>
      <Text style={styles.itemLabel}>{label}</Text>
      {en ? <Text style={styles.itemEn}>{en}</Text> : null}
    </Pressable>
  );
}

export function MenuScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ShopAppBar left="close" />
      <ScrollView contentContainerStyle={styles.content}>
        {RELEASE_SCOPE.shop ? (
          <>
            <Text style={styles.group}>SHOP</Text>
            <MenuItem label="전체 상품" en="ALL" onPress={() => navigation.navigate('ShopHome')} />
            <MenuItem label="키링" en="KEYRING" onPress={() => navigation.navigate('ShopHome')} />
            <MenuItem label="세트" en="SET" onPress={() => navigation.navigate('ShopHome')} />
          </>
        ) : null}

        <Text style={styles.group}>ARTIST</Text>
        <MenuItem label="작가별 보기" en="ARTISTS" onPress={() => navigation.navigate('ArtistList')} />
        <MenuItem label="작품 전체" en="ARTWORK" onPress={() => navigation.navigate('ArtistList')} />
        <MenuItem label="좋아요" en="LIKES" onPress={() => navigation.navigate('Likes')} />
        {RELEASE_SCOPE.funding ? (
          <MenuItem label="펀딩" en="FUNDING" onPress={() => navigation.navigate('FundingList')} />
        ) : null}
        {RELEASE_SCOPE.auction ? (
          <MenuItem label="경매" en="AUCTION" onPress={() => navigation.navigate('AuctionList')} />
        ) : null}

        <Text style={styles.group}>MY KEYRING</Text>
        <MenuItem label="링크 보기" onPress={() => navigation.navigate('TagRead')} />
        <MenuItem label="링크 편집" onPress={() => navigation.navigate('LinkEdit')} />
        <MenuItem label="태그 상태 확인" onPress={() => navigation.navigate('TagInfo')} />

        <Text style={styles.group}>86400</Text>
        {/* "준비 중" 안내만 뜨는 항목이라 쇼핑과 함께 숨긴다 */}
        {RELEASE_SCOPE.shop ? (
          <MenuItem label="브랜드 이야기" en="ABOUT" onPress={() => notReady('브랜드 이야기')} />
        ) : null}
        <MenuItem label="앱 사용 방법" en="GUIDE" onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Home' }] })} />
      </ScrollView>

      <View style={styles.footer}>
        {RELEASE_SCOPE.account ? (
          <Pressable onPress={() => navigation.navigate('Login')} style={styles.footLink}>
            <Text style={styles.footText}>로그인 · 마이</Text>
          </Pressable>
        ) : null}
        {RELEASE_SCOPE.shop ? (
          <>
            <Pressable onPress={() => navigation.navigate('Orders')} style={styles.footLink}>
              <Text style={styles.footText}>주문 · 배송 조회</Text>
            </Pressable>
            <Pressable onPress={() => navigation.navigate('Qna')} style={styles.footLink}>
              <Text style={styles.footText}>Q&A</Text>
            </Pressable>
          </>
        ) : null}
        <Pressable
          onPress={() => Linking.openURL('https://www.instagram.com/').catch(() => notReady('Instagram 열기'))}
          style={styles.footLink}
        >
          <Text style={styles.footText}>Instagram</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  content: { paddingHorizontal: 24, paddingBottom: 12 },
  group: {
    marginTop: 14,
    fontSize: 24,
    fontFamily: AppFonts.extraBold,
    letterSpacing: 0.5,
    color: AppColors.primary,
  },
  item: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemLabel: { fontSize: 15, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
  itemEn: { ...AppText.bodySmall },
  footer: {
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    paddingHorizontal: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footLink: { height: 52, justifyContent: 'center' },
  footText: { fontSize: 13, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
});
