// 주문 완료 — 86400-app 디자인 (#ordered)

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ShopAppBar } from '@/components/shop/ShopUI';
import { AppColors, AppFonts, AppOpacity, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Ordered'>;

export function OrderedScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ShopAppBar left="back" />
      <View style={styles.body}>
        <Text style={styles.title}>ORDERED</Text>
        <Text style={styles.copy}>
          주문이 완료되었습니다.{'\n'}키링을 받으면 MY KEYRING에서 링크를 넣어 주세요.
        </Text>
        <Text style={styles.orderNo}>주문번호 86400-000000</Text>
        <View style={styles.buttons}>
          <Pressable onPress={() => navigation.navigate('Orders')} style={({ pressed }) => [styles.primary, pressed && { opacity: AppOpacity.pressed }]}>
            <Text style={styles.primaryText}>주문 · 배송 조회</Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.reset({ index: 0, routes: [{ name: 'ShopHome' }] })}
            style={({ pressed }) => [styles.secondary, pressed && { opacity: AppOpacity.pressed }]}
          >
            <Text style={styles.secondaryText}>쇼핑 계속하기</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 80,
    gap: 14,
  },
  title: { fontSize: 48, fontFamily: AppFonts.extraBold, letterSpacing: 1, color: AppColors.primary },
  copy: { ...AppText.bodyLarge, fontSize: 14, lineHeight: 24, textAlign: 'center' },
  orderNo: { marginTop: 10, fontSize: 12, fontFamily: AppFonts.regular, letterSpacing: 0.7, color: AppColors.textPrimary },
  buttons: { marginTop: 18, alignItems: 'center' },
  primary: { height: 48, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  primaryText: { fontSize: 18, fontFamily: AppFonts.extraBold, color: AppColors.primary },
  secondary: { height: 48, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontSize: 14, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
});
