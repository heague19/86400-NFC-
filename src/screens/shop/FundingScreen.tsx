// 펀딩 상세 — 모금 현황 · 리워드 선택 · 후원 예약/취소 · 정책 안내.
// ⚠️ 결제가 연결되지 않은 예시 동작이다. "후원 예약"은 이 기기의 메모리에만 남는다.
// 정책 문구의 근거는 docs/decisions/ADR-0001.md 참고.

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { InfoRow, Notice, ProgressBar, ShareButton } from '@/components/shop/CommunityUI';
import { ShopAppBar } from '@/components/shop/ShopUI';
import { won } from '@/shop/catalog';
import {
  artistById,
  artworkById,
  fundingById,
  remainingText,
  shareMessage,
  type FundingReward,
} from '@/shop/community';
import { useCommunity, useNow } from '@/state/CommunityContext';
import { AppColors, AppFonts, AppOpacity, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Funding'>;

export function FundingScreen({ navigation, route }: Props) {
  const project = fundingById(route.params.id);
  const artist = artistById(project.artistId);
  const { fundingView, pledge, cancelPledge } = useCommunity();
  const now = useNow(60 * 1000);
  const view = fundingView(project);
  const ended = now >= project.endsAt;

  const onReward = (reward: FundingReward) => {
    if (view.myRewardIds.includes(reward.id)) {
      Alert.alert('후원 예약을 취소할까요?', reward.title, [
        { text: '닫기', style: 'cancel' },
        { text: '예약 취소', style: 'destructive', onPress: () => cancelPledge(project.id, reward.id) },
      ]);
      return;
    }
    Alert.alert(
      '후원을 예약할까요?',
      `${reward.title}\n${won(reward.price)}\n\n지금은 결제되지 않습니다. 목표 금액을 채운 경우에만 마감 후 결제되고, 마감 전에는 언제든 취소할 수 있습니다.\n\n(예시 화면 — 실제 결제는 연결되어 있지 않습니다)`,
      [
        { text: '닫기', style: 'cancel' },
        { text: '후원 예약', onPress: () => pledge(project.id, reward.id) },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ShopAppBar left="back" />
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <Image source={artworkById(project.artworkId).image} style={styles.photo} resizeMode="cover" />

        <View style={styles.head}>
          <Pressable
            onPress={() => navigation.navigate('ArtistPage', { id: artist.id })}
            style={({ pressed }) => [styles.artistBtn, pressed && { opacity: AppOpacity.pressed }]}
          >
            <Text style={styles.artist}>{artist.name}</Text>
          </Pressable>
          <Text style={styles.title}>{project.title}</Text>
          <Text style={styles.summary}>{project.summary}</Text>
        </View>

        <View style={styles.figures}>
          <Text style={styles.percent}>{view.percent}%</Text>
          <Text style={styles.raised}>{won(view.raised)}</Text>
        </View>
        <View style={{ paddingHorizontal: 24, paddingBottom: 16 }}>
          <ProgressBar percent={view.percent} />
        </View>

        <View style={styles.rowsTop} />
        <InfoRow label="목표 금액" value={won(project.goal)} />
        <InfoRow label="후원자" value={`${view.backers}명`} />
        <InfoRow label="남은 기간" value={ended ? '마감' : remainingText(project.endsAt, now)} />
        <View style={styles.shareRow}>
          <ShareButton message={shareMessage('funding', project.title)} name={project.title} />
        </View>

        <View style={styles.sectionTitleBox}>
          <Text style={AppText.headlineLarge}>REWARD</Text>
        </View>

        {project.rewards.map((reward) => {
          const mine = view.myRewardIds.includes(reward.id);
          const left = reward.limit === undefined ? undefined : Math.max(0, reward.limit - view.claimed[reward.id]);
          const soldOut = left === 0 && !mine;
          const disabled = ended || soldOut;
          return (
            <Pressable
              key={reward.id}
              onPress={disabled ? undefined : () => onReward(reward)}
              accessibilityRole="button"
              accessibilityState={{ disabled, selected: mine }}
              style={({ pressed }) => [styles.reward, pressed && !disabled && { opacity: AppOpacity.pressed }]}
            >
              <View style={styles.rewardTop}>
                <Text style={[styles.rewardPrice, disabled && styles.dimmed]}>{won(reward.price)}</Text>
                <Text style={[styles.rewardAction, mine && styles.rewardMine, disabled && styles.dimmed]}>
                  {mine ? '예약함 · 취소' : soldOut ? '마감' : ended ? '종료' : '후원 예약'}
                </Text>
              </View>
              <Text style={[styles.rewardTitle, disabled && styles.dimmed]}>{reward.title}</Text>
              <Text style={[AppText.bodyMedium, disabled && styles.dimmed]}>{reward.detail}</Text>
              <Text style={[styles.rewardMeta, disabled && styles.dimmed]}>
                {view.claimed[reward.id]}명 후원
                {left !== undefined ? ` · ${left}개 남음` : ''} · 예상 발송 {reward.delivery}
              </Text>
            </Pressable>
          );
        })}

        <Notice
          lines={[
            '목표 금액을 채운 경우에만 마감 후 결제되고, 채우지 못하면 결제 없이 종료됩니다.',
            '마감 전에는 후원 예약을 언제든 취소할 수 있습니다.',
            '리워드를 받은 뒤 7일 안에 반품(청약철회)할 수 있고, 하자가 있으면 14일 안에 신청할 수 있습니다.',
            '예상 발송 시기는 제작 일정에 따라 늦어질 수 있으며, 늦어지면 알려 드립니다.',
            '화면의 프로젝트·금액은 예시이며 실제 결제는 이루어지지 않습니다.',
          ]}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  photo: { width: '100%', height: 300 },
  head: { paddingHorizontal: 24, paddingTop: 8 },
  artistBtn: { height: 48, justifyContent: 'center', alignSelf: 'flex-start' },
  artist: { ...AppText.labelSmall, textDecorationLine: 'underline' },
  title: { fontSize: 26, fontFamily: AppFonts.extraBold, lineHeight: 34, color: AppColors.primary },
  summary: { ...AppText.bodyLarge, fontSize: 14, marginTop: 8 },
  figures: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 12,
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 10,
  },
  percent: { fontSize: 34, fontFamily: AppFonts.extraBold, color: AppColors.primary },
  raised: { fontSize: 16, fontFamily: AppFonts.semiBold, color: AppColors.textPrimary },
  rowsTop: { borderTopWidth: 1, borderTopColor: AppColors.border },
  shareRow: { alignItems: 'center', borderBottomWidth: 1, borderBottomColor: AppColors.border },
  sectionTitleBox: { height: 72, alignItems: 'center', justifyContent: 'center' },
  reward: {
    paddingHorizontal: 24,
    paddingVertical: 18,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    gap: 4,
  },
  rewardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rewardPrice: { fontSize: 20, fontFamily: AppFonts.extraBold, color: AppColors.textPrimary },
  rewardAction: { fontSize: 14, fontFamily: AppFonts.bold, color: AppColors.primary },
  rewardMine: { textDecorationLine: 'underline' },
  rewardTitle: { ...AppText.titleMedium, marginTop: 4 },
  rewardMeta: { ...AppText.bodySmall, marginTop: 4, opacity: AppOpacity.secondary },
  dimmed: { opacity: AppOpacity.disabled },
});
