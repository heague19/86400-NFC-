# iOS 플랫폼 문서

86400 앱 iOS 빌드의 현재 설정과 상태입니다. 변경 내역은 [../CHANGELOG.md](../CHANGELOG.md)에 날짜별로 있습니다.

최종 갱신: 2026-12-13 · 브랜치 `feature/like-share-funding-auction` (기준 `ios-native`)

## 현재 상태 요약

| 항목 | 상태 |
|---|---|
| Release 빌드 (Xcode 27.2, 실기기 대상) | 성공 |
| 실기기 설치·실행 (iPhone 15 Pro) | 확인 |
| NFC 읽기·쓰기 | **미확인** — 유료 계정이 없어 NFC 권한이 들어간 빌드를 실기기에 설치하지 못함 |
| 좋아요·공유·펀딩·경매 화면 (2026-12-13 추가) | 빌드·실기기 설치 성공. 화면 동작은 **미확인** |
| 첫 출시 범위 | NFC(MY KEYRING)와 좋아요만. 쇼핑·계정·펀딩·경매·공유는 `src/config/releaseScope.ts`에서 꺼 둠 |
| App Store 제출 | 불가 — 유료 계정 없음. 작가·작품 내용이 아직 자리 표시용 예시 |

## 서명 (각자 설정)

저장소의 프로젝트 파일에는 팀(`DEVELOPMENT_TEAM`)이 들어 있지 않습니다. 빌드하는 사람이 Xcode의 Signing & Capabilities에서 자기 팀을 고릅니다. 이때 생기는 `DEVELOPMENT_TEAM` 변경은 커밋하지 않습니다.

NFC Tag Reading 권한은 **유료 Apple Developer Program 팀에서만** 서명됩니다. 무료 계정(Personal Team)으로는 "Personal development teams do not support the NFC Tag Reading capability" 오류로 빌드가 막힙니다.

무료 계정으로 화면만 확인하려면 앱 타깃 Debug·Release 설정에서 아래 줄을 **로컬에서만** 잠시 지우고 빌드합니다. 이 경우 NFC는 동작하지 않으며, 이 변경을 커밋하면 안 됩니다. 2026-12-12의 실기기 설치 확인은 이 방식으로 했습니다.

```
CODE_SIGN_ENTITLEMENTS = Palyuksa/Palyuksa.entitlements;
```

## 프로젝트 설정

| 항목 | 값 |
|---|---|
| Xcode 프로젝트 | `ios/Palyuksa.xcodeproj` (열 때는 `ios/Palyuksa.xcworkspace`) |
| 타깃 / 스킴 | `Palyuksa` (+ 빈 `PalyuksaTests`) |
| 번들 ID | `com.palyuksa.palyuksa` (Android 패키지명과 동일) |
| 표시 이름 | `86400` |
| 버전 | `MARKETING_VERSION` 1.0.3, `CURRENT_PROJECT_VERSION` 1 |
| 최소 iOS | 15.1 |
| 기기 | 아이폰 전용 (`TARGETED_DEVICE_FAMILY = 1`), 세로 고정, 라이트 모드 고정 |
| JS 엔진 / 아키텍처 | Hermes, New Architecture (React Native 0.76.6 기본값) |
| 빌드 확인 환경 | Xcode 27.2, iOS 27.2 SDK, CocoaPods 1.17.0 (Homebrew) |

### Info.plist에 넣은 항목

- `NFCReaderUsageDescription` — "NFC 태그에 링크를 쓰고 읽기 위해 NFC를 사용합니다."
- `com.apple.developer.nfc.readersession.iso7816.select-identifiers` — `D2760000850101` (NDEF 애플리케이션 AID)
- `CFBundleURLTypes` — URL 스킴 `com.palyuksa.palyuksa` (Android 인텐트 필터와 동일)
- `UIAppFonts` — Pretendard 5종
- `UIUserInterfaceStyle` = Light, 세로 방향만
- 위치 권한 문구(`NSLocationWhenInUseUsageDescription`)는 템플릿에서 제거했습니다. 위치를 쓰지 않습니다.

### Entitlement

`ios/Palyuksa/Palyuksa.entitlements` — `com.apple.developer.nfc.readersession.formats` = `NDEF`, `TAG`

### 리소스

- **폰트**: `android/app/src/main/assets/fonts/Pretendard-*.ttf`를 Xcode 프로젝트가 **직접 참조**합니다(복사본 없음). Android 쪽에서 이 파일을 옮기거나 이름을 바꾸면 iOS 빌드가 깨집니다. 폰트의 PostScript 이름이 파일명과 같아 `src/theme/tokens.ts`의 `fontFamily` 값이 두 플랫폼에서 그대로 통합니다.
- **앱 아이콘**: `Images.xcassets/AppIcon.appiconset` (1024×1024 한 장, `assets/icon.png`에서 생성)
- **런치 화면**: `LaunchScreen.storyboard` — 검은 배경 + 로고 (`SplashScreenLogo`, `SplashScreenBackground`)
- **개인정보 매니페스트**: `PrivacyInfo.xcprivacy` — React Native 템플릿 기본값에 pod들의 사유가 `pod install` 때 합쳐집니다.

### Podfile

React Native 기본 Podfile에 한 가지를 추가했습니다. `post_install`에서 배포 타깃이 15.1보다 낮은 pod 타깃을 15.1로 올립니다. `RNCAsyncStorage`의 리소스 번들이 13.4를 선언하는데 Xcode 27은 15.0 미만을 오류로 처리하기 때문입니다.

자동 연결되는 네이티브 모듈: `react-native-nfc-manager` 3.17.2, `@react-native-clipboard/clipboard` 1.17.2, `@react-native-async-storage/async-storage` 1.23.1, `react-native-screens` 4.4.0, `react-native-safe-area-context` 4.12.0

## 빌드 방법

준비: Xcode(라이선스 동의 완료), `brew install cocoapods`, `npm ci`

```bash
cd ios && pod install && cd ..
open ios/Palyuksa.xcworkspace
```

Xcode에서 Signing & Capabilities → Team 선택 → 실기기 선택 → Run. Mac 없이 단독 실행하려면 스킴의 Build Configuration을 Release로 둡니다. Debug는 `npm start`로 Metro를 띄우고 같은 Wi-Fi에 있어야 합니다.

명령줄 빌드·설치:

```bash
xcodebuild -workspace ios/Palyuksa.xcworkspace -scheme Palyuksa -configuration Release \
  -destination 'id=<기기 UDID>' -allowProvisioningUpdates build
xcrun devicectl device install app --device <기기 UDID> <빌드된 Palyuksa.app 경로>
```

NFC는 시뮬레이터에서 동작하지 않습니다. 무료 계정으로 설치한 앱은 7일 뒤 만료됩니다.

## Android와의 차이 (공통 코드 안의 iOS 분기)

iOS 전용 네이티브 코드는 없습니다. 차이는 모두 JS의 `Platform.OS` 분기입니다.

| 기능 | Android | iOS |
|---|---|---|
| AAR(앱 바로 열기) 옵션 | 제공 | 숨김 (`LinkEditScreen.tsx`, `LinkWriterContext.tsx`) |
| 기존 비URL·AAR 기록 보존 쓰기 | 지원 | 차단 (`nfcService.ts`, `LinkEditScreen.tsx`) |
| 태그 인식 대기 타임아웃 | 앱이 30초로 제한 | 시스템 세션 타임아웃을 구분해 안내 |
| 앱 밖에서 태그 탭 | 바로 열림 | 시스템 배너를 한 번 탭해야 열림 |

이 분기들은 iOS 실기기에서 **한 번도 검증되지 않았습니다**. 근거와 미결 항목은 [../STATUS.md](../STATUS.md)(`G2`, `M5`, `A8`)와 [../DECISIONS.md](../DECISIONS.md)에 있습니다.

## 보안·개인정보

- Keychain, 인증 토큰, 네트워크 통신, 푸시(APNs)는 **아직 사용하지 않습니다**. 서버가 없습니다.
- 로컬 저장은 AsyncStorage(온보딩 표시 여부, 좋아요한 작가·작품 id 목록)뿐입니다.
- 공유는 시스템 공유 시트(`Share`)를 쓰며 추가 권한과 Info.plist 항목이 없습니다. 글자만 넘깁니다.
- 펀딩 후원과 경매 입찰은 기기 안의 예시 동작이며 결제·개인정보 수집이 없습니다. 근거와 실서비스 조건은 [../decisions/ADR-0001.md](../decisions/ADR-0001.md)에 있습니다.
- 로그인·주문 기능을 실제로 붙일 때 토큰 저장 방식(Keychain), 세션 처리, 개인정보 수집 항목은 Security·Backend 담당과 정해야 합니다.

## App Store 제출 전 할 일

- [ ] 유료 Apple Developer Program 가입, 해당 팀으로 서명
- [ ] iOS 실기기에서 NFC 읽기·URL 쓰기·타임아웃 확인
- [x] 출시 범위 결정(2026-12-13): NFC와 좋아요만. 나머지는 `releaseScope.ts`로 숨김
- [ ] 작가·작품 예시("ARTIST 01", "작품 제목 1", 같은 사진 반복, 예시 좋아요 수)를 실제 내용으로 교체. 자리 표시용 내용은 반려 사유가 됩니다
- [ ] 메뉴의 Instagram 링크를 실제 계정 주소로 교체(현재 instagram.com 첫 화면)
- [ ] 펀딩·경매: 실제 연동 전에는 숨기고 제출. 실물 리워드·작품 결제는 인앱결제가 아닌 PG 사용(지침 3.1.3(e)), 리워드 없는 모금은 불가(3.2.2)
- [ ] 공유 링크를 넣는다면 Associated Domains(Universal Links) 설정 — 유료 계정 필요
- [ ] 계정 기능을 넣는다면 앱 내 탈퇴, 카카오 로그인 사용 시 Apple 로그인급 대안
- [ ] App Store Connect: 스크린샷, 설명, 개인정보 처리방침 URL, 개인정보 수집 항목, 연령 등급 설문
- [ ] 심사 메모에 NFC 태그 사용 영상 첨부
- [ ] 제출 SDK 기준 확인: 현재 Xcode 26 이상 필수, 2027년 4월부터 iOS 27 SDK 이상(현재 Xcode 27.2로 충족). 제출 직전 Apple 공지를 다시 확인
