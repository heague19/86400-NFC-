// 로그인 — 86400-app 디자인 (#login)
// ⚠️ 계정 서버가 없다 — UI만 구현. "로그인"은 마이 페이지로 이동하는 목업 흐름.

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PageHead, ShopAppBar, notReady } from '@/components/shop/ShopUI';
import { AppColors, AppFonts, AppOpacity, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ShopAppBar left="back" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
          <PageHead title="LOGIN" sub="주문 조회와 내 키링 관리는 로그인 후 이용합니다." />

          <View style={styles.form}>
            <View style={styles.field}>
              <Text style={styles.label}>이메일</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="name@example.com"
                placeholderTextColor={AppColors.textTertiary}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                cursorColor={AppColors.primary}
                style={styles.input}
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>비밀번호</Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="비밀번호"
                placeholderTextColor={AppColors.textTertiary}
                secureTextEntry
                cursorColor={AppColors.primary}
                style={styles.input}
              />
            </View>

            <Pressable
              onPress={() => navigation.replace('MyPage')}
              style={({ pressed }) => [styles.loginBtn, pressed && { opacity: AppOpacity.pressed }]}
            >
              <Text style={styles.loginText}>로그인</Text>
            </Pressable>

            <View style={styles.linkRow}>
              <Pressable onPress={() => notReady('회원가입')} style={styles.textBtn}>
                <Text style={styles.textBtnLabel}>회원가입</Text>
              </Pressable>
              <Pressable onPress={() => notReady('비밀번호 찾기')} style={styles.textBtn}>
                <Text style={styles.textBtnLabel}>비밀번호 찾기</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.socialBox}>
            <Pressable onPress={() => notReady('카카오 로그인')} style={styles.textBtn}>
              <Text style={styles.textBtnLabel}>카카오로 계속하기</Text>
            </Pressable>
            <Pressable onPress={() => notReady('Apple 로그인')} style={styles.textBtn}>
              <Text style={styles.textBtnLabel}>Apple로 계속하기</Text>
            </Pressable>
            <Pressable onPress={() => navigation.navigate('Orders')} style={styles.textBtn}>
              <Text style={styles.textBtnLabel}>비회원 주문 조회</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  form: { paddingHorizontal: 24, gap: 16 },
  field: { gap: 8 },
  label: { ...AppText.bodySmall },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: AppColors.borderStrong,
    backgroundColor: AppColors.background,
    paddingHorizontal: 14,
    fontSize: 15,
    fontFamily: AppFonts.regular,
    color: AppColors.textPrimary,
  },
  loginBtn: { marginTop: 8, height: 48, alignItems: 'center', justifyContent: 'center' },
  loginText: { fontSize: 20, fontFamily: AppFonts.extraBold, letterSpacing: 0.4, color: AppColors.primary },
  linkRow: { flexDirection: 'row', justifyContent: 'center', gap: 28 },
  textBtn: { height: 48, alignItems: 'center', justifyContent: 'center' },
  textBtnLabel: { fontSize: 14, fontFamily: AppFonts.regular, letterSpacing: 0.3, color: AppColors.textPrimary },
  socialBox: {
    marginTop: 20,
    marginHorizontal: 24,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    paddingTop: 12,
    alignItems: 'center',
  },
});
