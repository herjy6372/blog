---
title: "My To-Do 1.6.4 – 1.6.6: from weekend colors to a Christmas icon"
description: "Three updates, version by version: per-country weekend colors and large-text fixes (1.6.4), banner ads, ad consent and a build-tool upgrade (1.6.5), and a Christmas icon with a standard banner (1.6.6)."
date: 2026-12-06
category: deploy
project: mytodo
order: 20
draft: false
---

## Introduction

**My To-Do** got three updates between late November and early December. Rather than one big feature, these versions polished screens people see every day and put in place what running the app needs (ads, a current build setup).

| Version | Date | Highlights |
|---|---|---|
| 1.6.4 | 2026-11-27 | Per-country weekend colors, large-text fixes |
| 1.6.5 | 2026-12-02 | Banner ads, ad consent, iOS start-up hang fix, build-tool upgrade |
| 1.6.6 | 2026-12-02 | Christmas icon, 320×50 standard banner |

All three went out to testers on the Google Play **closed testing** track.

## 1.6.4 — Weekend colors and large text

### Weekend colors by country

By default, the calendar library (`table_calendar`) paints Saturday and Sunday alike as the weekend. But people are used to different calendars:

| Country | Saturday | Sunday |
|---|---|---|
| Korea, Japan | Blue | Red |
| Philippines, Vietnam | Default | Red |
| United States | Default | Default |

So I emptied `weekendDays` and set the colors myself in the weekday header (`dowBuilder`) and day cells (`defaultBuilder`), based on **the country code in the user's profile**. Holidays are red everywhere, and the today marker follows the same rules.

### Screens that overflowed in large-text mode

With [large-text mode](/blog/en/posts/large-text-mode/) on, a few screens still clipped or overlapped:

- **Calendar weekday row**: its height (`daysOfWeekHeight`) was fixed, so bigger text got cut off → now scales with `TextScaler`
- **Chart axis labels**: shrunk with `FittedBox` to 85% of the slot width (`TitleMeta.parentAxisSize`) so they don't run into each other
- **World clock**: the GMT offset and date wrap onto a new line with `Wrap` when they don't fit

## 1.6.5 — Banner ads, ad consent and build tools

This version added AdMob banners for the first time. Who sees ads, the consent order and test-ad separation are covered in detail in [the AdMob and ad-consent post](/blog/en/posts/admob-consent/), so here is just a summary:

- **Where**: at the bottom of the home screen and the to-do list. The to-do list needs sign-in, so the home screen, which signed-out users also see, has its own ad unit
- **Who**: no ads for Pro, Beta and Admin; Students (under 14) skip both the ads and the consent form because of child-directed ad policies
- **Consent order**: after the first frame, UMP consent (only where required) → iOS tracking permission (ATT) → ad SDK initialization
- **Protecting real ads**: only release builds use real ad units; debug builds use Google's test ads

### iOS hanging on the launch screen

Separately from ads, I fixed **the app freezing on the launch screen when notification permission was denied** on iPhone. The retry for scheduling notifications also failed, throwing before `runApp`, so the app never drew its first screen. Now a failed retry **just skips that one schedule**.

### Build-tool upgrade

The Android build tools were upgraded to meet Flutter 3.50's requirements:

| Item | Version |
|---|---|
| Gradle | 9.5.0 |
| Android Gradle Plugin | 9.3.1 |
| Kotlin | 2.4.20 |

Kotlin 2.4 drops `kotlinOptions`, so the settings moved to `kotlin.compilerOptions`.

## 1.6.6 — Christmas icon and standard banner

### A seasonal icon

The purple checklist icon stays, with a **Santa hat** on the card's corner and **snowflakes** in the background. Instead of redrawing it, a Pillow script draws on top of the original; then `flutter_launcher_icons` and `flutter_native_splash` regenerate the Android adaptive icon, the iOS app icon and the launch screen. The Play Store icon (512px) got the same picture.

Checking the changed files after running the icon tools, I found they had also changed the **background color setting of the iOS widget extension** and the indentation of `Info.plist`. Neither had anything to do with the icon, so I reverted them.

> After running a generator, always check `git diff` for **files you didn't mean to change**. In an iOS project with a separate target such as a home-screen widget, one setting line can change how the widget looks.

### 320×50 standard banner

1.6.5 used an **adaptive banner** that stretches to the screen width, but on large screens it turned out taller than expected and covered much of the to-do list. It is now a fixed **320×50 standard banner** (`AdSize.banner`).

1.6.6 was uploaded as an obfuscated App Bundle (`1.6.6+46`) to closed testing and reached testers after passing Google's review.

## Takeaways

- Even something as small as calendar colors feels far more natural when it follows **the user's country**.
- Large-text support is never done in one pass. You have to find each fixed height and width, screen by screen.
- With ads, deciding **who sees them and in what order** is a bigger job than adding them.
- When an automated tool generates assets, check **what else it changed** before looking at the result.

The full list of changes by version is in the [changelog](/blog/en/changelog/).
