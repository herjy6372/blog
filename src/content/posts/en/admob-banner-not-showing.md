---
title: "Released, but no banner ads: an ad unit that returned 403 and a banner that never retried"
description: After My To-Do went live on Google Play, its banner ads didn't show. There were two causes. Ad units created as the “partner bidding” type rejected the app's requests with HTTP 403 (1.7.1), and on some devices a banner that failed once never asked again (1.7.2).
date: 2026-12-12
category: flutter
project: mytodo
order: 25
draft: false
---

## The problem

**My To-Do** launched on Google Play with version 1.7.0. The [bottom banner ads](/blog/en/posts/admob-consent/) added back in 1.6.5 were finally going to reach real users.

But opening the released app, **the banner area was empty.** No crash, no error screen. The banner widget is built to take up no space when it can't load an ad, so from the outside it just looked like an app without ads.

> This couldn't be seen during development. Debug builds use **Google's test ads** to avoid policy violations; only release builds use the real ad units. The test ads loaded fine, so the banner code itself looked fine.

There turned out to be two causes, fixed in two steps:

| Version | Cause | Fix |
|---|---|---|
| 1.7.1 | The ad units were the “partner bidding” type, so the app's direct requests got **HTTP 403** | New ad units created as the “standard” type |
| 1.7.2 | On some devices the banner **failed briefly** and never asked again | Retry up to 3 times, after 15 s, 45 s and 2 min |

## 1. Why the ad units returned 403 (1.7.1)

Checking showed the banner requests being rejected with **HTTP 403**. The code, the app ID and the ad unit IDs were all correct.

The problem was **the type chosen when the ad units were created**. When you create a banner ad unit in AdMob and tick “partner bidding”, the unit is set up for bidding through other ad platforms. **A direct request from the app through the Google Mobile Ads SDK** to that kind of unit is refused. Both 1.7.0 banners, on the home screen and the to-do list, were this type.

And **an ad unit's type can't be changed after it's created.** So I created two new ad units as the “standard” type and switched the app's IDs to them in 1.7.1.

```dart
// lib/services/ad_service.dart
/// Home screen bottom banner ad unit ID.
String get homeBannerId => _bannerId(
      android: '<new standard ad unit ID>',
      ios: '<iOS ad unit ID>',
    );

/// Debug builds use Google's test banner ID so that seeing or tapping
/// your own ads during development doesn't break the policy.
String _bannerId({required String android, required String ios}) {
  if (kDebugMode) {
    return Platform.isAndroid ? '<Android test ID>' : '<iOS test ID>';
  }
  return Platform.isAndroid ? android : ios;
}
```

> The real ad unit IDs are replaced with `<...>` here. Only the two Android IDs changed.

To avoid repeating the mistake, it's now in the release notes for operators too:

> **Always create banner ad units as the “standard” type.** With “partner bidding” ticked, the app's direct requests are rejected with HTTP 403. A unit's type can't be changed once it's created.

## 2. A banner that gave up after one failure (1.7.2)

1.7.1 fixed the ad-unit problem, but on some devices, such as a **Galaxy Tab (SM-X730)**, the banner was still empty. This time the log showed a different error:

```text
onAdFailedToLoad: code 0, Unable to obtain a JavascriptEngine
```

It means the ad SDK couldn't get the internal engine it uses to render ads at that moment. It wasn't permanent on that device; it was **a temporary failure**. The real problem was that our banner widget, on failure, cleaned up the ad and **simply stopped**. It wouldn't ask again until the screen was opened again.

So now, on failure, it tries a few more times **with growing gaps**:

```dart
/// How long to wait before retrying. Once used up, this screen stops trying.
static const _retryDelays = [
  Duration(seconds: 15),
  Duration(seconds: 45),
  Duration(minutes: 2),
];
int _failures = 0;
Timer? _retryTimer;

void _scheduleRetry() {
  if (!mounted || _failures >= _retryDelays.length) {
    _failures = _retryDelays.length + 1; // no more retries
    return;
  }
  final delay = _retryDelays[_failures++];
  _retryTimer = Timer(delay, () {
    _retryTimer = null;
    if (mounted) _loadIfNeeded();
  });
}
```

`onAdFailedToLoad` disposes of the failed ad and calls `_scheduleRetry()`; a success (`onAdLoaded`) resets the failure count to 0.

### Rules for retrying

Retrying looks simple, but done carelessly it becomes code that floods the ad server with requests. So a few rules:

- **A cap**: at most 3 retries. After that, this screen stops asking, so a device that keeps failing doesn't keep sending requests.
- **Growing gaps**: 15 s → 45 s → 2 min. A brief problem clears on the first retry; a lasting one doesn't get hammered.
- **No duplicate requests**: while waiting (`_retryTimer != null`) or once retries are used up, a load triggered for some other reason doesn't send a new request.

```dart
void _loadIfNeeded() {
  if (!AdService.instance.shouldShowAds || _ad != null) return;
  // Don't request while waiting for a retry or after retries are used up
  if (_retryTimer != null || _failures > _retryDelays.length) return;
  ...
}
```

- **Cleanup**: closing the screen (`dispose`) cancels the timer, and removing the ad after a tier change (`_disposeAd`) resets both the timer and the failure count. That way a user who just upgraded to Pro doesn't get an ad request two minutes later.

The same version also bumped `google_mobile_ads` from 9.2.0 to 9.3.0. The Android ads SDK (25.5.0) and the consent SDK (UMP 4.0.0) stayed the same.

## 3. Not hitting this again

The painful part was that **nobody knew until release**. The test ads worked, and because a failed banner doesn't break the screen, the problem stayed hidden.

So for the next release, these checks are worth adding:

1. When creating an ad unit in AdMob, check **its type (“standard”)**.
2. **Register your own device as an AdMob test device**, then install a release-signed build and check in the log that requests to the real ad units succeed. (Viewing or tapping your own live ads can break the policy, so register the test device first.)
3. Check on **a different device, such as a tablet**, not just one phone.

## Takeaways

- When ads don't show, the first place to look may be **the ad unit's settings in the AdMob console**, not the app code. “Partner bidding” units reject the app's direct requests with 403, and the type can't be changed later.
- Any widget that loads something over the network needs a plan for **what happens after a failure**. Don't stop at one failure; retry with a limited count and growing gaps.
- A screen that quietly hides failures is kind to users but hides problems from developers. The surest fix is a release step that **checks the real path with a release build** at least once.
