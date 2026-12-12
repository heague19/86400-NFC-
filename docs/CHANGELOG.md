# 변경 이력

직군과 관계없이 저장소의 구조·빌드·동작이 바뀌는 수정을 최신순으로 기록합니다. iOS 설정의 현재 상태는 [platform/IOS.md](platform/IOS.md)에 있습니다. 2026-11 이전의 Android·NFC 작업 기록은 [STATUS.md](STATUS.md), [HANDOFF.md](HANDOFF.md), [VERIFICATION.md](VERIFICATION.md)에 있습니다.

---

## 2026-12-13 — 작가·작품 좋아요와 공유, 펀딩, 경매 화면 추가

| 항목 | 내용 |
|---|---|
| 수정 일자 | 2026-12-13 |
| 담당 | iOS 담당 (저장소 소유자 지시로 Claude Code가 작업) |
| 브랜치 | `feature/like-share-funding-auction` (기준: `ios-native` `6bf3ee5`) |
| 적용 환경 | Xcode 27.2, iOS 27.2 SDK, 최소 iOS 15.1, React Native 0.76.6 |

### 변경 이유

저장소 소유자가 작가·작품에 대한 좋아요와 공유, 펀딩, 경매 기능을 요청했습니다. 서버와 결제가 없어 **예시 데이터로 동작하는 화면**까지만 만들었습니다. 조사 내용과 범위 결정의 근거는 [decisions/ADR-0001.md](decisions/ADR-0001.md)에 있습니다.

### 첫 출시 범위 (같은 날 저장소 소유자 결정)

**첫 출시는 NFC(MY KEYRING)와 좋아요만** 냅니다. `src/config/releaseScope.ts`의 스위치로 쇼핑, 계정(로그인·마이 페이지), 펀딩, 경매, 공유를 껐습니다. 화면과 코드는 남아 있고 들어가는 길만 숨겼으며, 값만 `true`로 바꾸면 다시 열립니다.

꺼 둔 상태에서 달라지는 점:

- 스플래시 다음 첫 화면이 쇼핑 홈이 아니라 MY KEYRING입니다.
- 하단 탭이 `SHOP | MY KEYRING`에서 `ARTIST | MY KEYRING`으로 바뀝니다. ARTIST 탭은 작가 목록입니다.
- 상단 장바구니 버튼, 메뉴의 SHOP 묶음·펀딩·경매·로그인·주문 조회·Q&A·브랜드 이야기("준비 중")가 사라집니다. 메뉴에 "좋아요"가 생깁니다.
- 작가 페이지의 PRODUCT 영역과 펀딩·경매 연결, 공유하기 버튼이 사라집니다.

### 수정 전후 구조

| 영역 | 수정 전 | 수정 후 |
|---|---|---|
| 작가 목록·작가 페이지 | 화면 안에 적어 둔 예시, 이름으로 이동 (`ArtistPage: { name }`) | `src/shop/community.ts` 데이터, id로 이동 (`ArtistPage: { id }`), 좋아요·공유 추가 |
| 작품 상세 | 없음 ("준비 중" 안내) | `Artwork` 화면 |
| 좋아요 | 없음 | 작가·작품 대상. 기기 저장(AsyncStorage `community_likes_v1`), `Likes` 화면 |
| 공유 | 없음 | 시스템 공유 시트(React Native `Share`), 글자만 공유 |
| 펀딩 | 없음 | `FundingList`, `Funding` 화면. 후원 예약·취소(메모리 상태) |
| 경매 | 없음 | `AuctionList`, `Auction` 화면. 입찰, 호가 단위, 마감 임박 자동 연장(메모리 상태) |
| 메뉴 | ARTIST 묶음 2개 항목 | 펀딩·경매 항목 추가 |
| 마이 페이지 | — | 좋아요·후원한 펀딩·입찰한 경매 행 추가 |

### 수정 파일

**신규**
- `src/shop/community.ts` — 작가·작품·펀딩·경매 예시 데이터, 호가 단위, 남은 시간 표시, 공유 문구
- `src/state/CommunityContext.tsx` — 좋아요(저장), 후원 예약, 입찰 상태
- `src/components/shop/CommunityUI.tsx` — 좋아요 버튼, 공유 버튼, 진행 막대, 안내 문단
- `src/screens/shop/ArtworkScreen.tsx`, `LikesScreen.tsx`, `FundingListScreen.tsx`, `FundingScreen.tsx`, `AuctionListScreen.tsx`, `AuctionScreen.tsx`
- `docs/decisions/ADR-0001.md`

**수정**
- `App.tsx` — `CommunityProvider`, 화면 6개 등록
- `src/navigation.ts` — 라우트 6개 추가, `ArtistPage` 파라미터를 `name`에서 `id`로 변경
- `src/screens/shop/ArtistListScreen.tsx`, `ArtistPageScreen.tsx` — 데이터 교체, 좋아요·공유·펀딩·경매 연결
- `src/screens/shop/MenuScreen.tsx`, `MyPageScreen.tsx` — 진입 항목 추가

네이티브 코드(`ios/`, `android/`)와 의존성(`package.json`)은 바꾸지 않았습니다.

### Android 영향 — 있음(공통 JS), 확인 필요

- 화면은 전부 공통 코드라 Android에도 그대로 들어갑니다. 네이티브 변경과 새 권한은 없습니다.
- 좋아요 하트는 글자(U+2661, U+2665)로 그립니다. Pretendard에 없는 글자라 시스템 글꼴로 대체되므로 Android 기기에서 모양 확인이 필요합니다.
- 공유 시트와 확인 창(`Alert`)은 플랫폼 기본 UI라 모양이 iOS와 다릅니다.
- Android 빌드는 이번에도 실행하지 못했습니다(작업 Mac에 JDK·Android SDK 없음). Android용 JS 번들 생성만 확인했습니다.

### Backend 영향 — 지금은 없음, 실서비스에는 필수

서버 호출이 없습니다. 실제 서비스에는 작가·작품·펀딩·경매 API가 필요하고, 특히 **입찰 순서, 마감 시각, 한정 수량은 서버가 판정**해야 합니다. 현재는 기기 시계와 메모리 상태로 동작합니다. 필요한 항목은 ADR-0001의 "실제 서비스 전에 필요한 것"에 있습니다.

### 보안 영향

- 새 권한, 네트워크 통신, 개인정보 수집이 없습니다.
- 기기 저장은 좋아요한 작가·작품 id 목록뿐입니다(AsyncStorage, 민감정보 아님).
- 실제 입찰·후원을 붙일 때는 로그인, 본인 확인, 결제 수단 보관이 생기므로 Security 담당 검토가 선행돼야 합니다.

### 테스트 결과

| 검사 | 결과 |
|---|---|
| `npm run typecheck` | 통과 |
| JS 번들 (iOS·Android, `react-native bundle`) | 생성 성공 |
| 호가 단위·남은 시간 표시·예시 데이터 정합성 (노드 스크립트로 일회성 확인) | 통과 |
| iOS Release 빌드 (실기기 대상, NFC entitlement를 뺀 로컬 구성) | 성공 |
| 출시 범위 스위치 적용 후 타입 검사, iOS Release 빌드, 실기기 설치 | 통과·성공 |
| iOS 실기기 설치 (iPhone 15 Pro) | 설치 성공. **화면을 눌러 본 확인은 아직 없음**(설치 시 기기가 잠겨 있었음) |
| 좋아요 저장, 공유 시트, 후원 예약, 입찰, 마감 연장의 실제 동작 | **미확인** — 실기기에서 눌러 봐야 함 |
| Android 빌드·실기기 | **미확인** |
| 기존 검사 스크립트 | 실행하지 않음(`check-nfc` 등 3개는 이전부터 실패 상태) |

### 리뷰 시 주의 사항

- 화면의 작가·작품·금액·좋아요 수·입찰 내역은 전부 예시입니다. 각 화면 하단에 "예시이며 실제 결제는 이루어지지 않습니다" 문구가 있습니다.
- 낙찰 수수료 16.5%, 호가 단위, 청약철회 기간 문구는 **확정 약관이 아니라 임시 값**입니다(`src/shop/community.ts`, 각 화면의 안내 문구).
- 경매 예시 중 LOT 3은 자동 연장을 바로 볼 수 있게 앱을 켠 뒤 3분 뒤에 마감됩니다.
- 마감 시각은 앱을 켠 시점 기준으로 다시 계산됩니다.
- 이 상태로 App Store에 제출하면 완성도 사유로 반려될 수 있습니다.

### 향후 개선 사항

- 서버·결제·계정 연동(ADR-0001 참고)
- 공유 링크(웹 주소, 딥링크) 추가
- 약관·수수료율 확정, 미술 서비스업 신고 대상 여부 확인
- 실기기에서 화면별 동작 확인 후 이 표 갱신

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
