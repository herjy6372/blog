---
title: "Bible & Praise 1.6.0 – 1.6.7: from file backups to a Christmas greeting badge"
description: "Ten days of updates: backup and restore to a file (1.6.0), smaller size and memory use (1.6.3), in-app account deletion (1.6.4), a Christmas icon (1.6.5), fixes after a code review (1.6.6) and a Christmas and New Year greeting badge (1.6.7)."
date: 2026-12-06
category: deploy
project: bible-praise
order: 21
draft: false
---

## Introduction

**Bible & Praise** went through eight versions between November 28 and December 6. That sounds like a lot, but they follow three threads:

1. **Never lose data**: file backups, cloud-backup size warnings, validating cloud restores
2. **Lighter and safer**: smaller size and memory use, security rules, account deletion, a code review
3. **The season**: a Christmas icon and a Christmas / New Year greeting badge

| Version | Date | Highlights | Status |
|---|---|---|---|
| 1.6.0 | 2026-11-28 | Backup and restore to a file | Released |
| 1.6.1 | 2026-11-28 | Recovering paths to your own scores | Released |
| 1.6.2 | 2026-11-28 | Cloud-backup size (1 MB) warning | Released |
| 1.6.3 | 2026-11-29 | Firebase upgrade, size and memory, security, highlighter fixes | Released |
| 1.6.4 | 2026-11-29 | In-app account deletion | Released |
| 1.6.5 | 2026-12-02 | Christmas icon, source credits | Released |
| 1.6.6 | 2026-12-06 | Stability and security fixes after a code review | In review |
| 1.6.7 | 2026-12-06 | Christmas and New Year greeting badge | Built |

“Released” means delivered to testers on the Google Play **closed testing** track.

## 1.6.0 – 1.6.2 — Never lose data

### Backup and restore to a file (1.6.0)

Backups used to go only to the server (Firestore) after Google sign-in. Without signing in you couldn't back up at all, **your own scores (PDFs and images) were never included**, and heavy handwriting could hit Firestore's 1 MB document limit.

So I added a backup that skips the server and **saves one zip file on the device**:

- `backup.json` holds favorites, setlists, tags, handwriting, highlights and reading-plan progress; `scores/` holds your own score files
- Files are streamed into the zip so even large PDFs aren't loaded into memory at once
- On restore, the app checks that the file is its own backup and brings back **only the keys it uses**
- Score files ignore the path names inside the zip and are saved **under names the app picks, inside the score folder only** (no path tricks)
- If the data can't be read, everything is **rolled back** and the restore is cancelled

### Small follow-ups (1.6.1 and 1.6.2)

- **1.6.1**: Your own scores were saved with their **full path**, but on iOS the app folder path changes after a reinstall or a move to a new device. The score showed in the list but wouldn't open. I found this while reviewing storage for the file backup; now, if a file is missing at its saved path on start-up, the app looks for **the same file name in the current score folder** and fixes the path.
- **1.6.2**: The cloud backup puts everything in one document, and going over Firestore's limit (1 MiB) only showed an English error. Now the size is calculated before uploading, the user is told how big the backup is, and **Backup to file** is one tap away.

## 1.6.3 — Lighter and safer

### Size: 328.5 MB → 304.0 MB

Most of the app (277 MB) was 645 hymn-score PDFs. Each PDF was a single color JPEG, but analyzing the high-saturation pixels showed that the “color” was just **JPEG color bleeding**, not real color.

So I re-encoded them in grayscale **reusing each original JPEG's luminance quantization table**. That kept re-compression loss low (the worst page stayed at 44.6 dB PSNR), and the score PDFs went from 289 MB to 255 MB.

### Memory: about 56% less

Scores were rendered at **3×** the page size, while the original images were only about 1.4× the page, so the extra scale only cost memory. Built-in hymns now render at **2×** (4/9 of the pixels); PDFs you add yourself stay at 3× since they may be vector.

### Security and bug checks

- **Firestore rules**: the user document accepts only the 8 fields the app actually writes, in fixed formats
- **External links**: link opening goes through one place that opens only **https on allowed domains**
- **Score-loading race**: flipping to the next hymn while one was loading let the old result overwrite the new one; a load generation number now discards stale results
- **Highlighter**: a test reproduced the risk that highlighting before the Bible screen had loaded highlights **could wipe out all existing ones**; highlights now load at start-up and painting waits for loading to finish

The Firebase packages also moved up a major version (`firebase_core` 5.2, `firebase_auth` 7.1, `cloud_firestore` 7.2), which meant sorting out a GoogleSignIn version clash on iOS and a Kotlin metadata version issue on Android.

## 1.6.4 — In-app account deletion

Signing out left the cloud backup and the account on the server, and removing them meant emailing a request. Now **Delete account** in Settings re-authenticates with Google, then deletes the cloud backup and the account. Data stored on the device is kept.

Why re-authentication comes first, and what happens when it fails, is covered in [the account-deletion post](/blog/en/posts/account-deletion/). This version also moved the Android build to Gradle 9.5.0, AGP 9.3.1 and Kotlin 2.4.20.

## 1.6.5 — Christmas icon and source credits

The **Bible shape people recognize stays**, with decorations added: snow on top of the book, a red bookmark, holly leaves and berries, and pale-blue snowflakes.

- Three drafts (snow, gift ribbon, star of Bethlehem) were compared before picking “snow-covered Bible”.
- The book's edges and bookmark were measured pixel by pixel to place the decorations, then checked under Android's round adaptive-icon mask and at 48 px.
- The original icon is kept in `docs/icons/original/`, so one command restores it after the season.

Settings → About now lists **the sources of the hymn scores, recordings and Bible text**, along with credits.

## 1.6.6 — Fixes after a code review (in review)

I reviewed the whole codebase again. There was no serious security issue, but four things got fixed:

| Problem | Fix |
|---|---|
| Unlike file restores, **cloud restores used whatever came back** (handwriting keys weren't checked either) | Same rules as file restores: only the fixed fields as strings, handwriting only as JSON under `anno_v1_` keys, roll back if unreadable |
| **File copies ran on the UI thread** when adding scores or saving/loading backups, risking “app not responding” on big backups | Copies moved to a background thread; half-written files are deleted on failure |
| A picked file's **extension went into the save path unchecked** | Only 1–5 letters or digits allowed; a file that can't be opened is reported as an error |
| If disconnecting Google failed, **sign-out never happened** | Sign out in `finally`, whatever the disconnect result |

Three cloud-restore tests brought the total to 41 passing, and the build was submitted to Google for review.

> If the same data can be restored two ways (file and cloud), **both paths need the same validation**. A safeguard on only one side leaves a gap on the other.

## 1.6.7 — Christmas and New Year greeting badge (built)

A seasonal badge now sits next to the **Bible & Praise** title at the top of the app.

| Dates | Picture | Text | Tap to see |
|---|---|---|---|
| Dec 1 – 25 | The star of Bethlehem flies in and shines on baby Jesus in the manger | Merry Christmas · Joy to the World | Luke 2:11 |
| Dec 26 – 31 | Small fireworks | Happy New Year 2027 · Thank you for this year | Numbers 6:24 |
| Jan 1 – 15 | Small fireworks | Happy New Year 2027 · Happy New Year wishes | Numbers 6:24 |

- Everything is drawn with `CustomPainter`, so **not a single image file was added**.
- On a typical phone there are only 70–90 dp next to the title, so the badge measures the text and, if it doesn't fit, **alternates between the picture and a two-line message every 3.5 seconds**. The line break goes at the space closest to the middle so Korean text breaks naturally.
- It follows the device's “remove animations” setting, and screen readers read the greeting aloud.
- The dates are computed from the current date, so the code doesn't need changing each year.

Eight new tests brought the total to 49 passing. It was built with the 1.6.6 fixes included and will be submitted in place of 1.6.6, which is still in review.

## Takeaways

- For backups, “it doesn't break on a bad file” matters more than “it can be made”.
- **Measuring the actual data** shows where size and memory can be cut: scores that looked colored were really grayscale, and 3× rendering was bigger than the source.
- Seasonal decorations are painless to change when you keep the original and a way back.

The full list of changes by version is in the [changelog](/blog/en/changelog/).
