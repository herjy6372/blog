---
title: "My To-Do 1.7.0: a thank-you banner, a 24-hour banner break and goodbye to sync"
description: "1.7.0 adds a thank-you banner with a guide and a way to hide banners for 24 hours by watching a video ad, and retires cloud sync."
date: 2026-12-08
category: deploy
project: mytodo
order: 23
draft: false
---

## Introduction

Following [1.6.7 – 1.6.8](/blog/en/posts/mytodo-updates-1-6-8/), this is the **first public release on Google Play**. It adds guidance for new users and retires features that only a few people could use.

| Type | Changes |
|---|---|
| Added | Thank-you banner and guide, 24-hour banner break |
| Retired | Cloud sync, cheer feedback |
| Fixed | Privacy-policy link, sign-in screen on small displays |

It went live on 9 December 2026 in Korea, the US, Japan, the Philippines and Vietnam. [Get it on Google Play](https://play.google.com/store/apps/details?id=com.terablack.mytodo)

## A thank-you banner and a guide

On first launch, a thank-you banner appears on the home and sign-in screens. Tapping it opens a guide on using the app and reporting problems. Once tapped or closed, it doesn't come back.

Problem reports arrive by email. The **app version and device details are filled in** beforehand, so I don't have to ask for them.

## Watch a video, hide banners for 24 hours

Watching a short video ad to the end from Settings hides banners for 24 hours. It uses an AdMob rewarded ad and is Android-only for now.

- The menu appears **only when a video is ready**, so a tap always does something
- Banners return after 24 hours, whether the app stayed open or was reopened
- Closing the video early leaves the banners in place

The end time is stored on the device. Setting the clock forward, watching a video and setting it back could hide banners for days, so **any value more than 24 hours away is ignored**.

```dart
static DateTime? activeBannerBreak(DateTime? until, DateTime now) {
  if (until == null || !until.isAfter(now)) return null;
  return until.difference(now) > bannerBreak ? null : until;
}
```

Because the current time is an argument, this can be tested without waiting for a clock.

## Retiring cloud sync and feedback

Cloud sync was limited to the beta and admin tiers. 1.7.0 removes it in favour of **backup files**, which every tier can use. The cheer feedback form from 1.6.8 is gone too.

Removing the screens wasn't enough:

- The deletion code stays, so old cloud records and feedback are **still removed when an account is deleted**
- Firestore rules now **block new feedback**; only the owner and admins can read or delete what exists
- The privacy policy and terms were updated to match

## Also fixed

- A dead privacy-policy link on the sign-in, onboarding and profile screens
- A sign-in screen that was cut off on small displays (it now scrolls)

## A photo permission that blocked the release

When build 49 was submitted to production, Google's pre-review checks flagged the `READ_MEDIA_IMAGES` permission. The same file had passed in closed testing, so I hadn't noticed.

Profile photos are chosen with the **system photo picker** that `image_picker` opens, so the permission was never needed. I removed the photo and storage permissions and the gallery item from the first-launch guide, and build 50 passed.

## What was checked, and what wasn't

All 12 tests pass, and I checked the app signed out on an Android emulator, updating from 1.6.4, with Google's test ads. **Real ads and the signed-in screens haven't been checked yet.**

## Takeaways

- Offer a reward only **when you can deliver it**.
- Assume the clock can change, and **range-check stored times**.
- Before release, check that each manifest permission is **actually used**.
- When you retire a feature, keep **a way to delete its data**.

The full version history is on the [changelog](/blog/en/changelog/).
