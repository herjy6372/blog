---
title: "Fine in debug, crashes when installed from Play: the WorkManager Room DB constructor R8 removed"
description: Installed from Play, Bible & Praise 1.7.0 closed the moment it opened. The culprit was the WorkManager database used by the ad SDK, whose constructor, used only through reflection, was stripped by release-build code shrinking. This is the record of 1.7.1, fixed with a single keep rule.
date: 2026-12-25
category: deploy
project: bible-praise
order: 31
draft: false
---

## Introduction

Bible & Praise 1.7.0 was the version for the public launch. It added English Bibles (WEB and ASV) and an AdMob ad shown only at app start. I checked it many times on debug builds during development, and it ran fine.

But when the 1.7.0 downloaded from Play was launched on a Galaxy Tab, **it closed as soon as it opened**. It quit before the screen even appeared, so there was nothing to try inside the app.

## 1. The log: can't create WorkDatabase

Just before it quit, the log had this line:

```
Failed to create an instance of androidx.work.impl.WorkDatabase
```

The app doesn't use WorkManager itself. WorkManager showed up anyway because:

- **The AdMob SDK (`google_mobile_ads`) uses WorkManager internally.** It came in with the ads first added in 1.7.0.
- WorkManager **initializes automatically** through `androidx.startup` when the app starts, before a single line of app code runs.
- WorkManager stores its jobs in a **Room database** (`WorkDatabase`) and opens it during initialization.

In other words, before any ad was shown, the app failed at startup while creating WorkManager's database.

## 2. The cause: R8 removed a constructor used only through reflection

From the abstract class annotated with `@Database` (`WorkDatabase`), Room generates the real implementation class `WorkDatabase_Impl` at compile time. At run time it **looks that class up by name and creates it through reflection**.

```java
// Roughly what Room does
Class<?> impl = Class.forName("androidx.work.impl.WorkDatabase_Impl");
Object db = impl.getDeclaredConstructor().newInstance();
```

This is where the release build's **R8** steps in. Flutter turns on R8 code shrinking for release builds (`flutter build appbundle --release`). R8 follows the code and **removes classes and constructors that nothing calls**. Nothing calls `WorkDatabase_Impl`'s constructor with `new`; it's only found by its name as a string, so to R8 it's an “unused constructor”.

So the constructor disappeared only in the release build, Room failed to create the database through reflection, and the app quit at startup.

| | Debug build | Release build |
|---|---|---|
| R8 code shrinking | Off | On |
| `WorkDatabase_Impl` constructor | Kept | Removed |
| Result | Runs normally | Quits at startup |

Libraries like this usually ship their own keep rules, so there's normally nothing to do. This time the rules didn't protect this constructor. I didn't pin down exactly where the gap was; I fixed it by guarding it from the app side.

## 3. The fix: one keep rule

I created `android/app/proguard-rules.pro` with a rule:

```
# The Room DB of WorkManager, used by Google Mobile Ads, is created through reflection.
# If R8 removes WorkDatabase_Impl, the release build quits right at startup (1.7.0 build 24).
-keep class * extends androidx.room.RoomDatabase { <init>(); }
```

- `class * extends androidx.room.RoomDatabase`: **every class** that extends a Room database. It doesn't single out `WorkDatabase_Impl`, so the same thing won't happen if another library starts using a Room DB.
- `{ <init>(); }`: keeps only **the no-argument constructor**. Since the rest of the class isn't kept, shrinking stays almost as effective.
- A file named `proguard-rules.pro` in `android/app/` is **read automatically by the Flutter Gradle plugin**, so `build.gradle.kts` didn't need changes.

## 4. Verification: reproduce the same error first

Instead of shipping right away, I ran a **release build** on an emulator twice:

1. **Without** the rule: does it quit with the same `WorkDatabase` error as the Play install? → Reproduced
2. **With** the rule: does it start normally? → Runs normally

Reproducing the same error first is what lets you say “the rule fixed it”. If you only add the rule and it works, you can't tell whether the original problem just doesn't occur in that environment.

Then 1.7.1 (build 25) was submitted to the production track as a 100% rollout, and after approval the 1.7.1 from Play was confirmed to work.

## 5. Why it slipped through

Looking back, the cause was simple: **I didn't run a release build before release**. Debug builds don't go through R8, so problems caused by code shrinking never show up in debug.

That's even more true after adding a library that initializes itself at startup, like an ad SDK. Even without changing app code, the app's startup changes.

## Takeaways

- If the app quits before your own code runs, suspect **libraries that auto-initialize** through `androidx.startup` (WorkManager and others).
- Room creates its implementation classes **through reflection**. R8 may see a constructor used only through reflection as unused and remove it.
- When fixing it, keep narrowly: just the needed constructor, not the whole class.
- After the fix, confirm both: **reproduce without the rule → runs with the rule**.
- Always run a **release build** on a device or emulator before release, especially for a version that adds a new SDK.
