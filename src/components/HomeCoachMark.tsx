// 홈 코치마크 — 첫 실행 시 실제 홈 화면 위에 반투명 검은 막을 덮고
// 실제 메뉴를 하나씩 밝게 비추며 사용법을 안내한다.
//
// 동작: 화면 아무 곳이나 탭하면 다음 단계로, 우상단 "건너뛰기"로 즉시 종료.
// Modal을 쓰면 상태바 포함 여부에 따라 좌표 기준이 어긋나므로,
// 화면 루트(View) 안에 absolute 오버레이로 깔고 measureLayout(루트 기준)으로 좌표를 잰다.

import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';

import { AppFonts, AppText } from '@/theme/tokens';

export interface CoachStep {
  key: string;
  /** 비출 대상. null이면 대상 없이 전체 어두운 화면 중앙에 텍스트만 보여준다. */
  targetRef: React.RefObject<View | null> | null;
  title: string;
  description: string;
}

interface Frame {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Props {
  steps: CoachStep[];
  /** 오버레이가 깔리는 화면 루트 — 좌표 기준점 */
  rootRef: React.RefObject<View | null>;
  onFinish: () => void;
}

const DIM = 'rgba(0, 0, 0, 0.82)';
const PAD = 6; // 대상 주변 여백 (구멍을 살짝 크게)

function measureInRoot(
  ref: React.RefObject<View | null> | null,
  rootRef: React.RefObject<View | null>,
): Promise<Frame | null> {
  return new Promise((resolve) => {
    const node = ref?.current;
    const root = rootRef.current;
    if (!node || !root) {
      resolve(null);
      return;
    }
    node.measureLayout(
      root,
      (x, y, width, height) => resolve({ x, y, width, height }),
      () => resolve(null),
    );
  });
}

export function HomeCoachMark({ steps, rootRef, onFinish }: Props) {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [index, setIndex] = useState(0);
  const [frame, setFrame] = useState<Frame | null>(null);
  const step = steps[index];
  const isLast = index === steps.length - 1;

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize({ w: width, h: height });
  };

  useEffect(() => {
    let alive = true;
    // 레이아웃이 안정된 뒤 측정
    const t = setTimeout(() => {
      measureInRoot(step.targetRef, rootRef).then((f) => {
        if (alive) setFrame(f);
      });
    }, 50);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [step, rootRef]);

  const next = useCallback(() => {
    if (isLast) onFinish();
    else {
      setFrame(null);
      setIndex((i) => i + 1);
    }
  }, [isLast, onFinish]);

  const winW = size?.w ?? 0;
  const winH = size?.h ?? 0;

  // 구멍(대상) 좌표
  const hole =
    frame && size
      ? {
          left: Math.max(0, frame.x - PAD),
          top: Math.max(0, frame.y - PAD),
          width: frame.width + PAD * 2,
          height: frame.height + PAD * 2,
        }
      : null;

  // 설명 텍스트를 대상 아래/위 중 넉넉한 쪽에 배치
  const textBelow = hole ? hole.top + hole.height + 220 < winH : true;
  const textTop = hole ? (textBelow ? hole.top + hole.height + 24 : undefined) : winH * 0.35;
  const textBottom = hole && !textBelow ? winH - hole.top + 24 : undefined;

  return (
    <Pressable style={StyleSheet.absoluteFill} onPress={next} onLayout={onLayout}>
      {size ? (
        hole ? (
          <>
            {/* 대상 주변 4면을 어둡게 — 대상 자리만 밝게 남는다 */}
            <View style={[styles.dim, { left: 0, top: 0, width: winW, height: hole.top }]} />
            <View
              style={[styles.dim, { left: 0, top: hole.top, width: hole.left, height: hole.height }]}
            />
            <View
              style={[
                styles.dim,
                {
                  left: hole.left + hole.width,
                  top: hole.top,
                  width: Math.max(0, winW - hole.left - hole.width),
                  height: hole.height,
                },
              ]}
            />
            <View
              style={[
                styles.dim,
                {
                  left: 0,
                  top: hole.top + hole.height,
                  width: winW,
                  height: Math.max(0, winH - hole.top - hole.height),
                },
              ]}
            />
            {/* 대상 테두리 하이라이트 */}
            <View
              style={[
                styles.highlight,
                { left: hole.left, top: hole.top, width: hole.width, height: hole.height },
              ]}
            />
          </>
        ) : (
          <View style={[StyleSheet.absoluteFillObject, styles.dim]} />
        )
      ) : null}

      {/* 단계 설명 */}
      {size ? (
        <View
          style={[
            styles.textBlock,
            textTop !== undefined && { top: textTop },
            textBottom !== undefined && { bottom: textBottom },
          ]}
        >
          <Text style={styles.stepLabel}>
            {index + 1} / {steps.length}
          </Text>
          <Text style={styles.title}>{step.title}</Text>
          <Text style={styles.description}>{step.description}</Text>
          <Text style={styles.hint}>
            {isLast ? '탭하면 시작합니다' : '탭하면 다음으로 넘어가요'}
          </Text>
        </View>
      ) : null}

      {/* 건너뛰기 */}
      {!isLast ? (
        <Pressable style={styles.skip} onPress={onFinish} hitSlop={12}>
          <Text style={styles.skipText}>건너뛰기</Text>
        </Pressable>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  dim: { position: 'absolute', backgroundColor: DIM },
  highlight: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  textBlock: {
    position: 'absolute',
    left: 20,
    right: 20,
    // 뒤에 비치는 흐린 글자와 겹쳐도 읽히도록 어두운 패널을 깐다
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    borderWidth: 1,
    borderColor: '#2A2A2A',
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  stepLabel: {
    ...AppText.labelSmall,
    color: '#FFFFFF',
    opacity: 0.6,
    letterSpacing: 1,
    marginBottom: 6,
  },
  // 큰 글자는 코발트 w800 — 디자인 규칙
  title: {
    ...AppText.headlineLarge,
    fontSize: 22,
    lineHeight: 29,
    marginBottom: 8,
  },
  description: {
    ...AppText.bodyLarge,
    color: '#FFFFFF',
    opacity: 0.85,
  },
  hint: {
    ...AppText.bodyMedium,
    color: '#FFFFFF',
    opacity: 0.5,
    marginTop: 14,
  },
  skip: {
    position: 'absolute',
    top: 20,
    right: 24,
  },
  skipText: {
    ...AppText.bodyLarge,
    fontFamily: AppFonts.semiBold,
    color: '#FFFFFF',
    opacity: 0.75,
    textDecorationLine: 'underline',
  },
});
