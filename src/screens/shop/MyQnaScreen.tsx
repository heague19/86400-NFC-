// 내가 쓴 Q&A — 86400-app 디자인 (#my-qna)
// 문의 내역은 자리 표시용 예시.

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PageHead, ShopAppBar, notReady } from '@/components/shop/ShopUI';
import { AppColors, AppFonts, AppOpacity } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'MyQna'>;

export function MyQnaScreen({ navigation: _navigation }: Props) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ShopAppBar left="back" />
      <ScrollView>
        <PageHead title="MY Q&A" sub="내가 쓴 문의 2개" />
        <View style={styles.list}>
          <View style={styles.item}>
            <View style={styles.itemHead}>
              <Text style={styles.answered}>답변 완료</Text>
              <Text style={styles.date}>2026.11.19</Text>
            </View>
            <Text style={styles.question}>저장에 실패했다고 나오는데 어떻게 하나요?</Text>
            <View style={styles.answerBox}>
              <Text style={styles.answer}>키링을 폰 뒷면에 2~3초 붙인 채로 전체 재쓰기를 눌러 주세요.</Text>
            </View>
          </View>
          <View style={styles.item}>
            <View style={styles.itemHead}>
              <Text style={styles.waiting}>답변 대기</Text>
              <Text style={styles.date}>2026.11.20</Text>
            </View>
            <Text style={styles.question}>세트 상품은 색상을 바꿀 수 있나요?</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.actionBar}>
        <Pressable onPress={() => notReady('문의 쓰기')} style={({ pressed }) => [styles.writeBtn, pressed && { opacity: AppOpacity.pressed }]}>
          <Text style={styles.writeText}>문의 쓰기</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  list: { borderTopWidth: 1, borderTopColor: AppColors.border },
  item: { paddingHorizontal: 24, paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: AppColors.border },
  itemHead: { flexDirection: 'row', justifyContent: 'space-between' },
  answered: { fontSize: 12, fontFamily: AppFonts.bold, color: AppColors.primary },
  waiting: { fontSize: 12, fontFamily: AppFonts.bold, color: AppColors.textPrimary },
  date: { fontSize: 12, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
  question: { marginTop: 8, fontSize: 14, lineHeight: 22, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
  answerBox: { marginTop: 12, paddingLeft: 14, borderLeftWidth: 1, borderLeftColor: AppColors.primary },
  answer: { fontSize: 13, lineHeight: 22, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
  actionBar: {
    height: 60,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  writeBtn: { height: '100%', paddingHorizontal: 32, alignItems: 'center', justifyContent: 'center' },
  writeText: { fontSize: 18, fontFamily: AppFonts.extraBold, letterSpacing: 0.4, color: AppColors.primary },
});
