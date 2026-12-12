// 홈 화면 — 86400-app 디자인 (#keyring · 08 키링 탭)
// 상단 로고 바 / MY KEYRING 섹션 제목 / 안내 두 줄 / 메뉴 3행(위 구분선, 글자만) /
// 하단 "앱 사용 방법 보기". 첫 실행 시 코치마크로 사용법을 안내한다.
// 하단 탭 바의 첫 탭은 출시 범위(src/config/releaseScope.ts)에 따라 SHOP 또는 ARTIST다.

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppActionCard } from '@/components/AppCards';
import { ShopTabBar } from '@/components/shop/ShopUI';
import { HomeCoachMark, type CoachStep } from '@/components/HomeCoachMark';
import { useLinkWriter } from '@/state/LinkWriterContext';
import { hasSeenOnboarding, markOnboardingSeen } from '@/storage/onboarding';
import { APP_LOGO } from '@/theme/icons';
import { AppColors, AppOpacity, AppSpacing, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  const { disableAar } = useLinkWriter();
  useEffect(() => {
    if (navigation.isFocused()) disableAar();
    return navigation.addListener('focus', disableAar);
  }, [navigation, disableAar]);

  // 코치마크 — 첫 실행이면 자동 표시, "앱 사용 방법 보기"로 재표시
  const [showCoach, setShowCoach] = useState(false);
  useEffect(() => {
    hasSeenOnboarding().then((seen) => {
      if (!seen) setShowCoach(true);
    });
  }, []);
  const closeCoach = useCallback(() => {
    markOnboardingSeen();
    setShowCoach(false);
  }, []);

  const rootRef = useRef<View>(null);
  const heroRef = useRef<View>(null);
  const readRef = useRef<View>(null);
  const editRef = useRef<View>(null);
  const infoRef = useRef<View>(null);

  const coachSteps: CoachStep[] = [
    {
      key: 'intro',
      targetRef: heroRef,
      title: '86400 키링, 이렇게 써요',
      description:
        '키링을 상대 폰 뒷면에 가져다 대면, 앱이 없어도 내 링크가 상대 화면에 바로 열립니다.',
    },
    {
      key: 'edit',
      targetRef: editRef,
      title: '① 링크 편집에서 담기',
      description:
        'Instagram, GitHub 등 원하는 링크를 추가하고 저장 버튼을 누른 뒤, 키링을 내 폰 뒷면에 2~3초 붙이면 기록됩니다.',
    },
    {
      key: 'read',
      targetRef: readRef,
      title: '② 링크 보기로 확인',
      description: '내 키링에 어떤 링크가 담겨 있는지 태그해서 확인할 수 있어요.',
    },
    {
      key: 'info',
      targetRef: infoRef,
      title: '③ 태그 상태 확인',
      description:
        '키링이 잘 동작하는지, 용량이 얼마나 남았는지 진단합니다. 인식이 안 되면 폰 케이스를 벗기고 위치를 조금씩 옮겨보세요.',
    },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View ref={rootRef} collapsable={false} style={styles.root}>
        <ScrollView contentContainerStyle={styles.content}>
          {/* 앱 바 — 가로형 로고 중앙 (디자인 app-bar) */}
          <View style={styles.appBar}>
            <Image source={APP_LOGO.wordmarkWhite} style={styles.logo} resizeMode="contain" />
          </View>

          {/* 섹션 제목 (디자인 section-title) */}
          <View style={styles.sectionTitleBox}>
            <Text style={AppText.headlineLarge}>MY KEYRING</Text>
          </View>

          <View ref={heroRef} collapsable={false} style={styles.introBox}>
            <Text style={styles.intro}>
              키링을 상대 폰에 대면 내 링크가 열립니다.{'\n'}받는 사람은 앱이 없어도 됩니다.
            </Text>
          </View>

          <View style={{ height: AppSpacing.lg }} />

          {/* 메뉴 3행 (디자인 keyring__a-1) */}
          <View ref={readRef} collapsable={false}>
            <AppActionCard
              title="링크 보기"
              description="키링에 담긴 링크 확인"
              onPress={() => navigation.navigate('TagRead')}
            />
          </View>
          <View ref={editRef} collapsable={false}>
            <AppActionCard
              title="링크 편집"
              description="추가, 순서 변경, 키링에 저장"
              onPress={() => navigation.navigate('LinkEdit')}
            />
          </View>
          {/* 화면 이동만 한다 — 홈에서는 NFC 세션을 열지 않는다 (§4.1). 읽기는 ③이 스스로 시작한다. */}
          <View ref={infoRef} collapsable={false}>
            <AppActionCard
              title="태그 상태 확인"
              description="인식이 안 될 때 진단"
              onPress={() => navigation.navigate('TagInfo')}
            />
          </View>
          <View style={styles.divider} />

          <View style={{ height: AppSpacing.xl }} />
          <Pressable
            onPress={() => setShowCoach(true)}
            hitSlop={8}
            style={({ pressed }) => [styles.helpLink, pressed && { opacity: AppOpacity.pressed }]}
          >
            <Text style={styles.helpLinkText}>앱 사용 방법 보기</Text>
          </Pressable>
        </ScrollView>

        {/* 디자인 08 하단 tab-bar — SHOP 탭으로 전환 */}
        <ShopTabBar active="keyring" />

        {showCoach ? (
          <HomeCoachMark steps={coachSteps} rootRef={rootRef} onFinish={closeCoach} />
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  root: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingHorizontal: AppSpacing.screenPadding,
    paddingBottom: AppSpacing.bottomSafePadding,
  },
  appBar: {
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: { width: 132, height: 18 },
  sectionTitleBox: {
    height: 88,
    alignItems: 'center',
    justifyContent: 'center',
  },
  introBox: { alignItems: 'center' },
  intro: {
    ...AppText.bodyMedium,
    textAlign: 'center',
    lineHeight: 21,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
  },
  helpLink: { alignSelf: 'center', minHeight: 48, justifyContent: 'center' },
  helpLinkText: {
    ...AppText.bodyMedium,
    textDecorationLine: 'underline',
  },
});
