// 온보딩 노출 여부 저장 — 첫 실행에만 온보딩을 보여주기 위한 플래그
//
// AsyncStorage 접근이 실패해도 앱 흐름이 막히면 안 되므로 전부 try/catch로 감싼다.
// 읽기 실패 시 false(= 온보딩 보여줌)로 처리한다.

import AsyncStorage from '@react-native-async-storage/async-storage';

// 온보딩 내용을 크게 바꾸면 버전 suffix를 올려 기존 사용자에게도 다시 보여줄 수 있다.
const KEY = 'onboarding_seen_v1';

export async function hasSeenOnboarding(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(KEY)) === 'true';
  } catch {
    return false;
  }
}

export async function markOnboardingSeen(): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, 'true');
  } catch {
    // 저장 실패 시 다음 실행에 온보딩이 한 번 더 보일 뿐이므로 무시한다.
  }
}
