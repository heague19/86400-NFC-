// NFC 대기 표식 — 86400-app 디자인 (read-wait__div-1/2/3)
// 동심 "사각형" 3겹: 바깥 #2A2A2A / 중간 #5C5C5C / 안쪽 흰 테두리 + 중앙 라벨.
// 디자인 규칙대로 원·둥근 모서리 없이 전부 직사각형.
//
// pulse 옵션: 안쪽에서 바깥으로 사각 테두리가 퍼져나가는 애니메이션 (태그 대기 표현)

import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, ImageSourcePropType, StyleSheet, Text, View } from 'react-native';

import { AppColors, AppFonts } from '@/theme/tokens';

interface Props {
  /** 중앙에 넣을 아이콘. 없으면 label 텍스트를 표시 */
  icon?: ImageSourcePropType;
  /** 아이콘 대신 표시할 텍스트 (디자인의 "NFC") */
  label?: string;
  /** 바깥 사각형 한 변 */
  size?: number;
  /** 활성 상태 — 중간 사각형을 밝게 */
  active?: boolean;
  /** 퍼져나가는 애니메이션 (기본 off) */
  pulse?: boolean;
  pulseCount?: number;
  pulseDuration?: number;
}

function PulseSquare({ size, delay, duration }: { size: number; delay: number; duration: number }) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(progress, {
          toValue: 1,
          duration,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(progress, { toValue: 0, duration: 0, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [progress, delay, duration]);

  const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.36, 1.04] });
  const opacity = progress.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.5, 0] });

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.pulse, { width: size, height: size, transform: [{ scale }], opacity }]}
    />
  );
}

export function AppRingBadge({
  icon,
  label,
  size = 240,
  active = false,
  pulse = false,
  pulseCount = 3,
  pulseDuration = 2200,
}: Props) {
  // 디자인 비율 — 240 / 160 / 80
  const middle = size * (160 / 240);
  const inner = size * (80 / 240);
  const content = inner * 0.6;

  return (
    <View style={[styles.outer, { width: size, height: size }]}>
      {pulse
        ? Array.from({ length: pulseCount }).map((_, i) => (
            <PulseSquare key={i} size={size} delay={(pulseDuration / pulseCount) * i} duration={pulseDuration} />
          ))
        : null}

      <View
        pointerEvents="none"
        style={[
          styles.middle,
          { width: middle, height: middle, borderColor: active ? AppColors.textPrimary : AppColors.ringInner },
        ]}
      />

      <View style={[styles.inner, { width: inner, height: inner }]}>
        {icon ? (
          <Image source={icon} style={{ width: content, height: content }} resizeMode="contain" />
        ) : (
          <Text style={[styles.label, { fontSize: Math.max(12, size * 0.054) }]}>{label}</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: AppColors.ringOuter,
  },
  middle: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: AppColors.ringInner,
  },
  inner: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.background,
    borderWidth: 1,
    borderColor: AppColors.textPrimary,
  },
  label: {
    fontFamily: AppFonts.semiBold,
    color: AppColors.textPrimary,
    letterSpacing: 1.3,
  },
  pulse: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: AppColors.ringInner,
  },
});
