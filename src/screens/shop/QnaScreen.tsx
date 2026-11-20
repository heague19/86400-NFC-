// Q&A — 86400-app 디자인 (#qna)
// 자주 묻는 질문 아코디언 + 분류 필터. 문의 쓰기 입력 화면은 디자인에도 아직 없다 → 준비 중 안내.

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PageHead, ShopAppBar, notReady } from '@/components/shop/ShopUI';
import { AppColors, AppFonts, AppOpacity } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Qna'>;

type Category = '전체' | '상품' | '배송' | '앱 · NFC';
const CATEGORIES: Category[] = ['전체', '상품', '배송', '앱 · NFC'];

const FAQS: { q: string; a: string; category: Exclude<Category, '전체'> }[] = [
  {
    q: '받는 사람도 앱이 있어야 하나요?',
    a: '아니요. 받는 사람은 앱이 없어도 됩니다. 폰을 키링에 대면 링크가 바로 열립니다.',
    category: '앱 · NFC',
  },
  {
    q: '링크는 나중에 바꿀 수 있나요?',
    a: '네. 앱의 MY KEYRING > 링크 편집에서 언제든 추가·삭제·순서 변경 후 다시 저장하면 됩니다.',
    category: '앱 · NFC',
  },
  {
    q: '링크는 몇 개까지 넣을 수 있나요?',
    a: '태그 용량(144B) 안에서 여러 개를 넣을 수 있습니다. 편집 화면의 용량 게이지로 남은 공간을 확인하세요.',
    category: '앱 · NFC',
  },
  {
    q: '저장에 실패했다고 나옵니다.',
    a: '키링을 폰 뒷면에 2~3초 붙인 채로 전체 재쓰기를 눌러 주세요. 계속 실패하면 태그 상태 확인으로 진단해 보세요.',
    category: '앱 · NFC',
  },
  {
    q: '배송은 언제 시작하나요?',
    a: '주문 후 순서대로 발송됩니다. 발송이 시작되면 알림으로 알려드립니다.',
    category: '배송',
  },
  {
    q: '교환 · 반품은 어떻게 하나요?',
    a: '수령 후 7일 이내 미사용 제품에 한해 가능합니다. 문의 쓰기로 주문번호와 함께 남겨 주세요.',
    category: '상품',
  },
];

export function QnaScreen({ navigation: _navigation }: Props) {
  const [category, setCategory] = useState<Category>('전체');
  const [open, setOpen] = useState<number | null>(0);

  const visible = FAQS.filter((faq) => category === '전체' || faq.category === category);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ShopAppBar left="back" />
      <ScrollView contentContainerStyle={{ paddingBottom: 16 }}>
        <PageHead title="Q&A" />

        <View style={styles.filterBar}>
          {CATEGORIES.map((c) => (
            <Pressable key={c} onPress={() => { setCategory(c); setOpen(null); }} style={styles.chip}>
              <Text style={[styles.chipText, category === c && styles.chipActive]}>{c}</Text>
            </Pressable>
          ))}
        </View>

        {visible.map((faq, index) => (
          <View key={faq.q} style={styles.item}>
            <Pressable
              onPress={() => setOpen((prev) => (prev === index ? null : index))}
              style={({ pressed }) => [styles.question, pressed && { opacity: AppOpacity.pressed }]}
            >
              <Text style={styles.questionText}>{faq.q}</Text>
              <Text style={styles.glyph}>{open === index ? '−' : '+'}</Text>
            </Pressable>
            {open === index ? <Text style={styles.answer}>{faq.a}</Text> : null}
          </View>
        ))}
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
  filterBar: {
    paddingHorizontal: 24,
    flexDirection: 'row',
    gap: 24,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
  },
  chip: { height: 48, justifyContent: 'center' },
  chipText: { fontSize: 13, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
  chipActive: { fontFamily: AppFonts.bold, textDecorationLine: 'underline' },
  item: { borderBottomWidth: 1, borderBottomColor: AppColors.border },
  question: {
    minHeight: 56,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  questionText: { flex: 1, fontSize: 14, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
  glyph: { fontSize: 18, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
  answer: {
    paddingHorizontal: 24,
    paddingBottom: 18,
    fontSize: 13,
    lineHeight: 22,
    fontFamily: AppFonts.regular,
    color: AppColors.textPrimary,
  },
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
