---
title: Adding AdMob banners and ad consent (UMP · ATT) to a Flutter app
description: How My To-Do 1.6.5 shows banner ads by user tier and fixes the order consent form → iOS tracking prompt → ad SDK start. Also covers an iOS splash-screen freeze and a Gradle upgrade found along the way.
date: 2026-12-02
category: flutter
project: mytodo
order: 14
draft: false
---

## Why ads

Version 1.6.5 of **My To-Do** adds AdMob banner ads for the first time. The goal is to cover part of the server and running costs from free, normal-tier users.

One banner sounded like a quick job. In practice I had to decide who sees ads, in what order consent is asked, and how test ads stay apart from real ones. Along the way I also fixed an unrelated iOS splash-screen freeze and an Android build setup problem.

## Where, and for whom

Ads appear only as banners at the bottom of two screens: the **to-do list** and **home**. I skipped full-screen ads because they break the flow of ticking off tasks.

Who sees them depends on the user tier.

| Tier | Ads | Why |
|---|---|---|
| Signed out | Shown | Free user |
| Normal | Shown | Free user |
| Student (under 14) | Hidden | Child-directed ad policy |
| Pro · Beta · Admin | Hidden | Paid or staff tiers |

```dart
bool get _eligible {
  final role = ProfileRepository.instance.role;
  return !role.canUsePro && role != UserRole.student;
}
```

At first the banner was only on the to-do list, and signed-out users never saw an ad. The to-do list is locked until you sign in, so they could not reach that screen at all. A second banner on the home screen, which works without signing in, fixed that.

The `AdBanner` widget listens for sign-in and tier changes. When the user stops being eligible, it disposes the ad and collapses to `SizedBox.shrink()`. At first its size came from `AdSize.getLargeAnchoredAdaptiveBannerAdSize`, an adaptive banner that fits the screen width. It covered too much of the screen, so 1.6.6 switched to the standard 320×50 banner (`AdSize.banner`).

## Consent flow: UMP → ATT → SDK start

The ad SDK always starts **after consent**. In regions that need it, such as the EU, Google's UMP consent form comes first; on iOS the App Tracking Transparency prompt follows; only then is `MobileAds.instance.initialize()` called.

1. `requestConsentInfoUpdate` checks whether this user needs consent.
2. If so, `ConsentForm.loadAndShowConsentFormIfRequired` shows the form.
3. Only when `canRequestAds()` is true does the iOS ATT prompt appear, and only once, while the status is `notDetermined`.
4. Finally the ad SDK starts and the banner widgets are notified.

```dart
Future<void> _afterConsent() async {
  _privacyOptionsRequired =
      await _consent.getPrivacyOptionsRequirementStatus() ==
          PrivacyOptionsRequirementStatus.required;
  if (await _consent.canRequestAds()) {
    await _requestTracking(); // iOS ATT
    await _startAds();        // start MobileAds
  }
  notifyListeners();
}
```

Prompts need a visible screen, so `init()` runs in a post-frame callback after `runApp`. Ineligible tiers never see the consent or tracking prompts; if their tier changes later, the check runs again.

Users in consent regions must be able to change their choice at any time. Settings › About has an **Ad privacy settings** row, shown only when `privacyOptionsRequired` is true. Tapping it reopens `ConsentForm.showPrivacyOptionsForm`.

The consent form never appears in Korea, so debug builds have a switch to test as an EU user:

```bash
flutter run --dart-define=AD_CONSENT_DEBUG=eea
```

## Debug ads vs release ads

Ad unit IDs are split by `kDebugMode`: Google's test ads while developing, real ads only in release builds. Repeatedly viewing or tapping your own real ads can get an AdMob account limited for policy violations.

```dart
String get homeBannerId => _bannerId(
      android: 'ca-app-pub-XXXXXXXX/XXXXXXXX',
      ios: 'ca-app-pub-XXXXXXXX/XXXXXXXX',
    );

String _bannerId({required String android, required String ios}) {
  if (kDebugMode) { // debug builds: Google test ads
    return Platform.isAndroid
        ? 'ca-app-pub-3940256099942544/9214589741'
        : 'ca-app-pub-3940256099942544/2435281174';
  }
  return Platform.isAndroid ? android : ios; // release builds only: real ads
}
```

However many times `flutter run` hits the emulator, no real impressions are logged; only the AAB from `flutter build appbundle --release` carries the real IDs. The app ID (`APPLICATION_ID`) holds the real value in the AndroidManifest meta-data; only the ad unit IDs switch by build type.

iOS has its own two banner ad units in AdMob, split the same way. Real iOS ads appear once the app is on the App Store.

## An unrelated bug: iOS stuck on the splash screen

While checking the consent form in the simulator, I found that **denying notification permission left the iOS app stuck on the loading screen**. It was an existing bug, unrelated to ads.

The cause was notification scheduling that runs before `runApp`. When an exact alarm fails, the code retries with an inexact schedule; without notification permission, that retry also threw a `PlatformException` (code 2003). Nothing caught it, so `main()` never reached `runApp`.

```dart
try {
  await _plugin.zonedSchedule(/* exact alarm */);
} catch (e) {
  try {
    await _plugin.zonedSchedule(/* inexact retry */);
  } catch (e2) {
    debugPrint('Skipped scheduling: $e2');
  }
}
```

All three retries are now wrapped in `try/catch`, so the app starts even when scheduling fails. Android does not throw in the same situation, which is why the bug went unnoticed.

## Build setup upgrade

After adding `google_mobile_ads`, the Android build failed: the project's Gradle and AGP versions were below what Flutter 3.50 requires.

| Item | Now |
|---|---|
| Gradle | 9.5.0 |
| Android Gradle Plugin | 9.3.1 |
| Kotlin | 2.4.20 |

Kotlin 2.x no longer uses `kotlinOptions { jvmTarget }`, so it moved to a `compilerOptions` block.

```kotlin
kotlin {
    compilerOptions {
        jvmTarget = JvmTarget.JVM_17
    }
}
```

`android.builtInKotlin=false` and `android.newDsl=false` are still set. AGP 9 warns about moving to Built-in Kotlin; that move comes later, after checking it does not affect the widget Kotlin code.

## Release

1.6.5 (build 45) was submitted to the Play Console closed testing (Alpha) track on 2 December 2026 and passed Google review the same day.

1. Created the app and two ad units in AdMob (home bottom banner, to-do list banner).
2. Declared "Contains ads" under App content in Play Console.
3. Built an AAB obfuscated with `--obfuscate --split-debug-info` and signed it with the upload key.
4. Wrote the release notes inside `<ko-KR>` tags and sent it for review.

Still to do: release on the App Store and move to Built-in Kotlin. The banner was cut down to the standard 320×50 size in 1.6.6.

## What I learned

- Decide who sees ads before deciding where they go. A banner on a screen locked behind sign-in never reaches the free users it is meant for.
- Keeping consent → tracking → SDK start in one class keeps the region and platform branches in one place.
- Splitting test and real ad IDs with `kDebugMode` removes the worry of policy violations during development.
- Code that runs before `runApp` can freeze the whole app with one exception. Retry code on the startup path needs a catch too.
