// 스플래시 화면 — 86400-app 디자인 (#splash)
// 검은 배경 + 중앙 86400 심볼 로고 (200 x 162). 2초 후 홈으로.

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect } from 'react';
import { Image, StatusBar, StyleSheet, View } from 'react-native';

import { RELEASE_SCOPE } from '@/config/releaseScope';
import { APP_LOGO } from '@/theme/icons';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export function SplashScreen({ navigation }: Props) {
  useEffect(() => {
    // 2초 후 쇼핑 홈으로 (디자인 01: splash → home). 뒤로가기 시 스플래시로 안 돌아오게 replace.
    // 첫 실행 안내(코치마크)는 MY KEYRING 탭(Home)이 스스로 띄운다.
    const timer = setTimeout(() => {
      // 쇼핑을 꺼 둔 출시 범위에서는 MY KEYRING(Home)이 첫 화면이다.
      navigation.replace(RELEASE_SCOPE.shop ? 'ShopHome' : 'Home');
    }, 2000);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      <Image source={APP_LOGO.symbolWhite} style={styles.logo} resizeMode="contain" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 200,
    height: 162,
  },
});
