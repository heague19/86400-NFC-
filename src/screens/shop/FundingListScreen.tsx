// 펀딩 목록 — 진행 중인 리워드형 펀딩. 금액·후원자 수는 자리 표시용 예시.

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Notice, ProgressBar } from '@/components/shop/CommunityUI';
import { PageHead, ShopAppBar, ShopTabBar } from '@/components/shop/ShopUI';
import { won } from '@/shop/catalog';
import { artistById, artworkById, FUNDING_PROJECTS, remainingText } from '@/shop/community';
import { useCommunity, useNow } from '@/state/CommunityContext';
import { AppColors, AppFonts, AppOpacity, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'FundingList'>;

export function FundingListScreen({ navigation }: Props) {
  const { fundingView } = useCommunity();
  const now = useNow(60 * 1000);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ShopAppBar />
      <ScrollView>
        <PageHead title="FUNDING" sub="목표 금액을 채우면 제작이 시작됩니다" />

        {FUNDING_PROJECTS.map((project) => {
          const view = fundingView(project);
          return (
            <Pressable
              key={project.id}
              onPress={() => navigation.navigate('Funding', { id: project.id })}
              style={({ pressed }) => [styles.card, pressed && { opacity: AppOpacity.pressed }]}
            >
              <Image source={artworkById(project.artworkId).image} style={styles.image} resizeMode="cover" />
              <View style={styles.body}>
                <Text style={styles.artist}>{artistById(project.artistId).name}</Text>
                <Text style={styles.title}>{project.title}</Text>
                <View style={styles.figures}>
                  <Text style={styles.percent}>{view.percent}%</Text>
                  <Text style={AppText.bodyMedium}>{won(view.raised)}</Text>
                  <Text style={[AppText.bodyMedium, styles.remain]}>{remainingText(project.endsAt, now)} 남음</Text>
                </View>
                <ProgressBar percent={view.percent} />
                {view.myRewardIds.length > 0 ? <Text style={styles.mine}>후원 예약함</Text> : null}
              </View>
            </Pressable>
          );
        })}

        <Notice lines={['화면의 프로젝트·금액은 예시이며 실제 결제는 이루어지지 않습니다.']} />
        <View style={{ height: 24 }} />
      </ScrollView>
      <ShopTabBar active="shop" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  card: { borderTopWidth: 1, borderTopColor: AppColors.border },
  image: { width: '100%', height: 204 },
  body: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 20, gap: 6 },
  artist: { ...AppText.labelSmall },
  title: { fontSize: 20, fontFamily: AppFonts.extraBold, lineHeight: 27, color: AppColors.primary },
  figures: { flexDirection: 'row', alignItems: 'baseline', gap: 10, marginTop: 4, marginBottom: 4 },
  percent: { fontSize: 20, fontFamily: AppFonts.extraBold, color: AppColors.textPrimary },
  remain: { marginLeft: 'auto' },
  mine: { marginTop: 6, fontSize: 12, fontFamily: AppFonts.bold, color: AppColors.primary },
});
