---
title: "My To-Do 1.6.7 – 1.6.8: a security-rules review and a home-screen cheer squad"
description: "1.6.7 re-checked the Firestore security rules and fixed account deletion; 1.6.8 added an animated KBO cheer squad (Beta) to the home screen."
date: 2026-12-06
category: deploy
project: mytodo
order: 22
draft: false
---

## Introduction

Following [1.6.4 – 1.6.6](/blog/en/posts/mytodo-updates-1-6/), two more versions went out on the same day. 1.6.7 is about things you don't see — **security and account deletion** — and 1.6.8 adds an **animated cheer squad** to the home screen.

| Version | Date | Highlights |
|---|---|---|
| 1.6.7 | 2026-12-06 | Profile no longer reappears after deletion, tighter Firestore rules |
| 1.6.8 | 2026-12-06 | Home-screen KBO cheer squad (Beta), cheer feedback |

1.6.8 was uploaded right after 1.6.7 went into review, so it carries the 1.6.7 changes too.

## 1.6.7 — Security rules and account deletion

### A profile that came back after deletion

Deleting an account removes the user's records, then the `users/{uid}` document, then the sign-in account. But the app was listening to the profile document in real time, and that listener **created a fresh profile when the document was missing**. So the moment the document was deleted, the listener saw "no document" and recreated it.

Now the listener is **cancelled before** the document is deleted, and reattached if deleting the account fails.

> When a real-time listener has "create it if missing" logic, it races with deletion. Whoever deletes should stop the listener first.

### Re-reading the rules

I went through the rules again asking one question: **what could another client do** that the app itself never does?

- **Phone registry**: any signed-in user could list it → single lookups only, listing for admins, and no overwriting someone else's number
- **Notifications**: regular users could create arbitrary ones → only admin notices carrying their own uid, with fixed fields and lengths; updates may only mark as read
- **Suspended accounts**: deleting and recreating your own document could lift a suspension → suspended users can't delete their document
- **Operator check**: granting admin by operator email now also requires `email_verified`
- **Users whose tier was lowered**: sync data was readable only by beta/admin users, so a downgraded user couldn't delete old data on account deletion → reading is allowed for the owner, writing stays tier-limited

Tests came first, with the Firebase emulator and `@firebase/rules-unit-testing`: each case was shown **failing on the old rules** before the rules were changed.

## 1.6.8 — Home-screen cheer squad (Beta)

### A crowd in the empty corner

The space to the right of the date and the "My To-Do" title was empty, so a small cheer squad now lives there. It's drawn with `CustomPainter` — no image or video files — and an `AnimationController` loops a 1.4-second bar. No sound.

- 3 to 7 people depending on width, with a slightly smaller back row
- Without a team, a crowd waves **multicoloured light sticks**
- With **reduce motion** turned on, it's a still picture

### A move for every team

Pick one of the ten KBO clubs in Settings → Cheer team and the uniforms switch to the team colour, along with the move. Each move is a signature scene from that team's cheer videos (shorts), boiled down to **one four-beat bar**: pom-poms pushed twice then an arm thrown up for Samsung, yellow thunder sticks clapped overhead for KIA, a thumbs-up for Kiwoom, sky-blue cheer bats for NC, and so on.

Arms used to be drawn from a single angle. They are now defined by **elbow and hand positions** and blended between poses, which made bent-arm moves — hands on hips, wing flaps, thumbs up — easy to add.

### Team choice for signed-in users

Only **signed-in users** can pick a team. When signed out, the light-stick crowd shows even if a team was saved.

### A one-line cheer elsewhere

A KBO cheer squad is a Korea-specific feature, so users **living outside Korea** see a one-line cheer in their own language instead. The country comes from the profile, or from the app language if there's none, and `FittedBox` shrinks the line to fit.

### Beta and feedback

A tiny drawing can't capture real cheer choreography perfectly, so the feature is marked **Beta** and the Cheer team screen collects feedback with a reference YouTube link.

- Only `https` YouTube addresses are accepted
- Feedback is stored in a `cheer_feedback` collection and the operator is notified
- Security rules check the owner's uid, the field list, lengths and server time, and the feedback is removed when the account is deleted

1.6.8 went to the closed-testing track as an obfuscated App Bundle (`1.6.8+48`) and is in Google review.

## Takeaways

- Review security rules by **what another client could do**, not by what your app happens to do.
- Where real-time listeners meet deletion, decide the **cleanup order** first.
- Breaking even a small animation into **poses** (elbow and hand positions) makes it quick to add a move per team.
- Ship imperfect features as Beta, together with a way to hear from users.

The full version history is on the [changelog](/blog/en/changelog/).
