# 변경 이력

직군과 관계없이 저장소의 구조·빌드·동작이 바뀌는 수정을 최신순으로 기록합니다. iOS 설정의 현재 상태는 [platform/IOS.md](platform/IOS.md)에 있습니다. 2026-11 이전의 Android·NFC 작업 기록은 [STATUS.md](STATUS.md), [HANDOFF.md](HANDOFF.md), [VERIFICATION.md](VERIFICATION.md)에 있습니다.

---

## 2026-12-12 — Expo 제거(React Native CLI 전환) 및 iOS 프로젝트 추가

| 항목 | 내용 |
|---|---|
| 수정 일자 | 2026-12-12 |
| 담당 | iOS 담당 (저장소 소유자 지시로 Claude Code가 작업) |
| 브랜치 | `ios-native` (기준: `feature/design-shop` `9cfa115`, v1.0.3) |
| 적용 환경 | Xcode 27.2, iOS 27.2 SDK, 최소 iOS 15.1, React Native 0.76.6, CocoaPods 1.17.0 |

### 변경 이유

iOS 버전을 만들면서 저장소 소유자가 Expo 없이 React Native CLI만으로 빌드하기로 결정했습니다. 기존에는 `ios/` 폴더가 없었고 iOS 빌드가 한 번도 된 적이 없었습니다.

### 수정 전후 구조

| 영역 | 수정 전 | 수정 후 |
|---|---|---|
| 빌드 방식 | Expo 52 (`expo run:android`) | React Native CLI (`react-native run-android` / `run-ios`) |
| JS 진입점 | `index.ts` (`registerRootComponent`) | `index.js` (`AppRegistry.registerComponent`) |
| 등록 컴포넌트 이름 | `main` | `Palyuksa` (`app.json`의 `name`) |
| 클립보드 | `expo-clipboard` (`setStringAsync`) | `@react-native-clipboard/clipboard` (`setString`) |
| 상태바 | `expo-status-bar` | React Native `StatusBar` (`light-content`, translucent, 투명 배경) |
| Babel / Metro | `babel-preset-expo`, Metro 설정 없음 | `@react-native/babel-preset`, `metro.config.js` 추가 |
| TypeScript | `expo/tsconfig.base` | `@react-native/typescript-config` + `lib: DOM, DOM.Iterable, ESNext` |
| Android 자동 연결 | Expo autolinking, `ReactNativeHostWrapper` | React Native 기본 autolinking, `DefaultReactNativeHost` |
| iOS | 없음 | `ios/Palyuksa.xcodeproj` + CocoaPods |

### 수정 파일

**공통(JS·설정)**
- `index.ts` 삭제, `index.js` 추가
- `App.tsx` — 상태바 교체
- `src/screens/TagReadScreen.tsx` — 클립보드 교체 (`onCopy`)
- `app.json` — Expo 설정 제거, `name`/`displayName`만 남김
- `package.json`, `package-lock.json` — `expo`, `expo-asset`, `expo-clipboard`, `expo-constants`, `expo-status-bar` 제거. `@react-native-clipboard/clipboard`, `@react-native-community/cli` 15.0.1, `@react-native/babel-preset`·`metro-config`·`typescript-config` 0.76.6 추가
- `babel.config.js`, `tsconfig.json` 수정, `metro.config.js`·`Gemfile` 추가
- `.gitignore` — Expo 항목 제거, iOS(Pods·xcuserdata 등)·Android 빌드 산출물 추가
- `README.md` — 실행 방법 갱신

**Android**
- `android/settings.gradle` — Expo autolinking, `useExpoModules()` 제거
- `android/app/build.gradle` — Expo `entryFile`·`cliFile`·`bundleCommand` 제거, GIF·WebP 의존성을 직접 선언
- `android/gradle.properties` — `expo.*`, `EX_DEV_CLIENT_NETWORK_INSPECTOR` 제거
- `android/app/src/main/AndroidManifest.xml` — `expo.modules.updates.*` meta-data 3개 제거
- `android/app/src/main/java/com/palyuksa/palyuksa/MainActivity.kt`, `MainApplication.kt` — Expo 래퍼 제거, 컴포넌트 이름 `Palyuksa`
- `android/app/src/main/res/values/strings.xml` — `expo_splash_screen_*` 제거
- `android/build.gradle` — 주석만 수정

**iOS (신규)** — 상세는 [platform/IOS.md](platform/IOS.md)
- `ios/` 전체 (`Palyuksa.xcodeproj`, `Podfile`, `Podfile.lock`, `Palyuksa/`)

**검사 스크립트**
- `scripts/check-url-opening.cjs`, `check-link-edit.cjs`, `check-tag-diagnosis.cjs` — 클립보드 모의 객체를 새 라이브러리에 맞춤
- `scripts/check-android-permissions.py` — Expo meta-data가 **없어야** 통과하도록 변경, 버전 기대값을 `versionCode 7` / `1.0.3`으로 갱신

### Android 영향 — 있음, 재검증 필요

- 패키지명, 권한(NFC만), SDK 버전, 서명 설정, R8 설정, 뒤로가기 처리, 폰트는 그대로 두었습니다.
- **전환 후 Android 빌드는 한 번도 실행하지 못했습니다**(작업 Mac에 JDK·Android SDK 없음). 컴파일 오류가 난다면 Gradle 설정이나 `MainActivity.kt`·`MainApplication.kt`일 가능성이 높습니다.
- R8이 켜져 있으므로 Release 빌드가 기동 직후 죽지 않는지 확인이 필요합니다. `@react-native-clipboard/clipboard`가 새로 들어왔습니다.
- Expo가 처리하던 앱 시작 화면과 상태바 모양이 달라졌는지 확인이 필요합니다.
- 이전 실기기 확인 기록([VERIFICATION.md](VERIFICATION.md))은 Expo 기반 빌드에 대한 것입니다.
- 개발 서버 명령이 바뀌었습니다: `npm start`는 이제 `react-native start`입니다.

### Backend 영향 — 없음

서버·API가 아직 없습니다. SHOP은 로컬 목업입니다.

### 보안 영향

- 추가된 권한 없음. iOS는 `NFCReaderUsageDescription`과 NFC 태그 읽기 entitlement만 사용합니다.
- 클립보드 **쓰기**만 사용합니다(붙여넣기 읽기 없음).
- 의존성 변경(Expo 계열 제거, 클립보드·CLI 추가)이 있으므로 Security 담당의 의존성 검토 대상입니다.

### 테스트 결과

| 검사 | 결과 |
|---|---|
| `npm run typecheck` | 통과 |
| `check-url-opening`, `check-link-presets` | 통과 |
| `check-nfc`, `check-link-edit`, `check-tag-diagnosis` | **실패** — `feature/design-shop` 원본에서도 동일하게 실패(`devFlags`, `ShopUI` import를 스크립트가 모름). 이번 변경과 무관하며 수정하지 않음 |
| JS 번들 (iOS·Android, `react-native bundle`) | 생성 성공 |
| iOS Release 빌드 (실기기 대상) | 성공 (NFC entitlement 포함 구성은 서명 없이 컴파일 확인, 서명 빌드는 entitlement를 뺀 로컬 구성으로 확인) |
| iOS 실기기 설치 (iPhone 15 Pro) | 설치·실행 확인 (저장소 소유자). 화면별 상세 확인 기록은 없음 |
| iOS NFC 읽기·쓰기 | **미확인** — 무료 계정 서명 제한으로 NFC 권한을 뺀 빌드만 설치됨 |
| Android 빌드·실기기 | **미확인** |

### 앱 심사 관련 주의 사항

- SHOP(결제 목업, 자리 표시 상품·가격), 동작하지 않는 로그인 버튼, "준비 중" 화면은 앱 완성도 사유로 반려될 수 있습니다.
- 계정 기능을 넣으면 앱 내 탈퇴와, 카카오 로그인 사용 시 Apple 로그인급 대안이 필요합니다.
- 심사자는 NFC 태그가 없으므로 심사 메모에 사용 영상을 첨부해야 합니다.

### 향후 개선 사항

- 유료 Apple Developer Program 가입 후 iOS NFC 실기기 검증([platform/IOS.md](platform/IOS.md) "서명" 참고)
- Android 빌드·실기기 재검증
- 실패 중인 검사 스크립트 3개 갱신
- 첫 출시 범위 결정(SHOP 숨김 여부)
