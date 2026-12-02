---
title: Flutter 앱에 AdMob 배너와 광고 동의(UMP·ATT) 붙이기
description: 나의 할 일 1.6.5에서 등급별로 배너 광고를 보여주고, 동의 팝업 → iOS 추적 허용 → 광고 SDK 초기화 순서를 정리한 과정입니다. 중간에 만난 iOS 시작 화면 멈춤 버그와 Gradle 업그레이드도 함께 다룹니다.
date: 2026-12-02
category: flutter
project: mytodo
order: 14
draft: false
---

## 들어가며

1.6.5 버전에서 **나의 할 일** 앱에 처음으로 AdMob 배너 광고를 넣었습니다. 무료로 쓰는 일반 등급 사용자에게서 서버·운영 비용을 일부라도 충당하기 위해서입니다.

배너 하나 붙이는 일이라 금방 끝날 줄 알았지만, 실제로는 누구에게 보여줄지, 어떤 순서로 동의를 받을지, 테스트 광고와 실제 광고를 어떻게 나눌지를 정해야 했습니다. 그 과정에서 광고와 상관없는 iOS 시작 화면 멈춤 버그와 Android 빌드 환경 문제도 함께 고쳤습니다.

## 어디에, 누구에게 보여줄까

광고는 **할 일 목록**과 **홈 화면** 하단, 두 곳에만 배너로 넣었습니다. 전면 광고는 할 일을 체크하는 흐름을 끊기 때문에 쓰지 않았습니다.

노출 대상은 사용자 등급으로 정했습니다.

| 등급 | 광고 | 이유 |
|---|---|---|
| 로그인 안 함 | 표시 | 무료 사용자 |
| 일반 | 표시 | 무료 사용자 |
| 학생 (만 14세 미만) | 미표시 | 아동 대상 광고 정책 |
| 프로 · 베타 · 관리자 | 미표시 | 유료·운영 등급 |

```dart
bool get _eligible {
  final role = ProfileRepository.instance.role;
  return !role.canUsePro && role != UserRole.student;
}
```

처음에는 할 일 목록에만 배너를 붙였는데, 로그인하지 않은 사용자에게는 광고가 전혀 보이지 않았습니다. 할 일 목록이 로그인 전에는 잠겨 있어 화면 자체에 들어갈 수 없었기 때문입니다. 그래서 로그인 없이도 보이는 홈 화면에 배너를 하나 더 두었습니다.

배너 위젯(`AdBanner`)은 로그인·등급 변경을 듣고 있다가, 광고 대상이 아니게 되면 광고를 해제하고 `SizedBox.shrink()`로 자리를 비웁니다. 크기는 처음에 `AdSize.getLargeAnchoredAdaptiveBannerAdSize`로 화면 너비에 맞춘 적응형 배너를 썼는데, 화면을 너무 많이 가려 1.6.6에서 320×50 표준 배너(`AdSize.banner`)로 바꿨습니다.

## 광고 동의 흐름: UMP → ATT → SDK 초기화

광고 SDK는 반드시 **동의를 받은 뒤에** 초기화하도록 순서를 고정했습니다. 유럽 등 동의가 필요한 지역에는 Google UMP 동의 팝업을 먼저 띄우고, iOS에서는 그다음 추적 허용(ATT) 팝업을 띄운 뒤에야 `MobileAds.instance.initialize()`를 호출합니다.

1. `requestConsentInfoUpdate`로 이 사용자에게 동의가 필요한지 확인합니다.
2. 필요하면 `ConsentForm.loadAndShowConsentFormIfRequired`로 동의 팝업을 띄웁니다.
3. `canRequestAds()`가 true일 때만 iOS ATT 팝업을 띄웁니다. 상태가 `notDetermined`일 때 한 번만 묻습니다.
4. 마지막으로 광고 SDK를 초기화하고, 배너 위젯들에 알립니다.

```dart
Future<void> _afterConsent() async {
  _privacyOptionsRequired =
      await _consent.getPrivacyOptionsRequirementStatus() ==
          PrivacyOptionsRequirementStatus.required;
  if (await _consent.canRequestAds()) {
    await _requestTracking(); // iOS ATT
    await _startAds();        // MobileAds 초기화
  }
  notifyListeners();
}
```

팝업은 화면이 떠 있어야 표시되므로, `init()`은 `runApp` 뒤 첫 프레임 콜백에서 호출합니다. 광고 대상이 아닌 등급이면 동의·추적 팝업도 아예 띄우지 않고, 나중에 등급이 바뀌면 그때 다시 확인합니다.

동의가 필요한 지역의 사용자는 언제든 선택을 바꿀 수 있어야 합니다. 그래서 설정 › 앱 정보에 **광고 개인정보 설정** 항목을 두고, `privacyOptionsRequired`가 true일 때만 보이게 했습니다. 누르면 `ConsentForm.showPrivacyOptionsForm`이 다시 열립니다.

한국에서는 동의 팝업이 뜨지 않기 때문에, 디버그 빌드에서 유럽 사용자처럼 테스트할 수 있는 스위치를 두었습니다.

```bash
flutter run --dart-define=AD_CONSENT_DEBUG=eea
```

## debug와 release 광고 분리

개발 중에는 Google 테스트 광고, 출시 빌드에서만 실제 광고가 나오도록 광고 단위 ID를 `kDebugMode`로 나눴습니다. 개발자가 자기 앱의 실제 광고를 반복해서 보거나 누르면 AdMob 정책 위반으로 계정이 제한될 수 있기 때문입니다.

```dart
String get homeBannerId => _bannerId(
      android: 'ca-app-pub-XXXXXXXX/XXXXXXXX',
      ios: 'ca-app-pub-XXXXXXXX/XXXXXXXX',
    );

String _bannerId({required String android, required String ios}) {
  if (kDebugMode) { // debug 빌드는 Google 테스트 광고
    return Platform.isAndroid
        ? 'ca-app-pub-3940256099942544/9214589741'
        : 'ca-app-pub-3940256099942544/2435281174';
  }
  return Platform.isAndroid ? android : ios; // release 빌드만 실제 광고
}
```

이렇게 두면 에뮬레이터에서 `flutter run`을 몇 번 하든 실제 광고 노출이 잡히지 않고, `flutter build appbundle --release`로 만든 AAB에만 실제 ID가 들어갑니다. 앱 ID(`APPLICATION_ID`)는 AndroidManifest의 meta-data에 실제 값을 넣었고, 광고 단위 ID만 빌드 종류로 바꿉니다.

iOS도 AdMob에 같은 이름의 배너 광고 단위 두 개를 만들어 같은 방식으로 나눴습니다. iOS 실제 광고는 App Store 출시 후에 노출됩니다.

## 광고와 상관없던 버그: iOS 시작 화면 멈춤

광고 동의 팝업을 시뮬레이터에서 확인하던 중, **알림 권한을 거부하면 iOS 앱이 로딩 화면에서 멈추는** 문제를 발견했습니다. 광고 코드와는 관계없는 기존 버그였습니다.

원인은 `runApp` 이전에 실행되는 알림 예약 코드였습니다. 정확한 알람 예약이 실패하면 부정확한(inexact) 방식으로 한 번 더 예약하는데, 알림 권한이 없으면 이 재시도마저 `PlatformException`(코드 2003)을 던졌습니다. 이 예외를 아무도 잡지 않아 `main()`이 `runApp`까지 가지 못했습니다.

```dart
try {
  await _plugin.zonedSchedule(/* 정확한 알람 */);
} catch (e) {
  try {
    await _plugin.zonedSchedule(/* inexact 재시도 */);
  } catch (e2) {
    debugPrint('알림 예약 건너뜀: $e2');
  }
}
```

재시도 세 곳을 모두 `try/catch`로 감싸, 알림 예약이 실패해도 앱은 정상적으로 뜨도록 했습니다. Android는 같은 상황에서 예외가 나지 않아 그동안 드러나지 않았습니다.

## 빌드 환경 업그레이드

`google_mobile_ads`를 추가한 뒤 Android 빌드가 실패했습니다. Flutter 3.50이 요구하는 Gradle·AGP 버전보다 프로젝트 설정이 낮았기 때문입니다.

| 항목 | 변경 후 |
|---|---|
| Gradle | 9.5.0 |
| Android Gradle Plugin | 9.3.1 |
| Kotlin | 2.4.20 |

Kotlin 2.x에서는 `kotlinOptions { jvmTarget }`가 더 이상 쓰이지 않아 `compilerOptions` 블록으로 옮겼습니다.

```kotlin
kotlin {
    compilerOptions {
        jvmTarget = JvmTarget.JVM_17
    }
}
```

`android.builtInKotlin=false`, `android.newDsl=false`는 아직 남겨 두었습니다. AGP 9의 내장 Kotlin(Built-in Kotlin)으로 옮기라는 경고가 나오지만, 위젯용 Kotlin 코드에 영향이 없는지 확인한 뒤 따로 옮길 예정입니다.

## 출시

1.6.5(빌드 45)는 2026년 12월 2일 Play Console 비공개 테스트(Alpha) 트랙에 제출했고, 같은 날 Google 검토를 통과해 배포되었습니다.

1. AdMob에서 앱과 광고 단위 두 개(홈 하단 배너, 할 일 목록 배너)를 만들었습니다.
2. Play Console 앱 콘텐츠에서 "광고 포함"을 신고했습니다.
3. `--obfuscate --split-debug-info`로 난독화한 AAB를 빌드해 업로드 키로 서명했습니다.
4. 출시 노트를 `<ko-KR>` 태그 안에 쓰고 검토를 요청했습니다.

남은 작업은 iOS App Store 출시와 Built-in Kotlin 이전입니다. 배너 높이는 1.6.6에서 320×50 표준 배너로 낮췄습니다.

## 배운 점

- 광고는 "어디에 붙일까"보다 "누구에게 보일까"를 먼저 정해야 합니다. 로그인 전에 잠긴 화면에 배너를 붙이면 정작 무료 사용자는 광고를 보지 못합니다.
- 동의 → 추적 허용 → SDK 초기화 순서를 한 클래스에 모아 두면 지역·플랫폼별 분기를 한곳에서 관리할 수 있습니다.
- 테스트 광고 ID와 실제 ID를 `kDebugMode`로 나누면 개발 중 정책 위반을 걱정하지 않아도 됩니다.
- `runApp` 이전에 실행되는 코드는 예외 하나로 앱 전체를 멈출 수 있습니다. 시작 경로의 재시도 코드도 반드시 감싸야 합니다.
