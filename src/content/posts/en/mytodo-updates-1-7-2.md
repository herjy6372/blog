---
title: "My To-Do 1.7.1–1.7.2: banner ads back, a Pro trial survey and bulk admin actions"
description: "Fixing banner ads that stopped showing right after launch (1.7.1 and 1.7.2), moving Pro requests to a short survey, and letting the admin handle requests and members in bulk."
date: 2026-12-12
category: deploy
project: mytodo
order: 26
draft: false
---

## Introduction

These are the two versions shipped in the two days after the public release in [1.7.0](/blog/en/posts/mytodo-updates-1-7-0/). 1.7.1 was a quick fix for one ad problem. 1.7.2 fixed ads once more and added a new way to hand out the Pro tier.

| Version | Type | What |
|---|---|---|
| 1.7.1 | Fix | Banner ads at the bottom of the screen did not appear |
| 1.7.2 | Fix | On some devices a banner that failed once never came back |
| 1.7.2 | Change | Pro requests now go through a survey |
| 1.7.2 | New | Bulk approve, reject, role change and deactivation for the admin |

1.7.1 shipped on December 11, 2026, and 1.7.2 was approved and shipped on December 12. [Get it on Google Play](https://play.google.com/store/apps/details?id=com.terablack.mytodo)

## Banner ads back (1.7.1 and 1.7.2)

After launch, the AdMob console kept showing zero ad requests. There were two causes.

- **1.7.1** — The banner ad units had been created as the “partner bidding” type, so the ad server rejected the app’s direct requests with HTTP 403. New units of the standard type replaced them.
- **1.7.2** — With a tablet connected over USB, the logs showed requests failing inside the device before reaching the ad server, and the app never asked for that banner again. It now retries up to three times, after 15 seconds, 45 seconds and 2 minutes.

How the causes were found and the rules followed when retrying are in a separate post: [The app shipped, but the banner ads did not show](/blog/en/posts/admob-banner-not-showing/).

## Pro by survey

### Why it changed

The “Request Pro” screen listed the mood log, the ledger and themes as Pro benefits. Those features had been open to every signed-in user since 1.6.1, so the only thing Pro really added was **no ads**. The description no longer matched reality.

So Pro was redefined as a **time-limited trial**.

- Benefits: try new features first, use the app without ads
- Recruiting: December 12–31, 2026 (not first come, first served)
- Lasts until: ~~December 31, 2026, then back to the normal tier~~ → kept with no end date (changed December 28, 2026)
- Condition: take a short user survey

Giving away ad-free use forever would cut ad revenue, so a fixed period made more sense.

> **Changed on December 28, 2026:** recruiting has closed, and people who already have Pro keep it with no end date. They do not go back to the normal tier on December 31.

### Staying within policy

Putting a donation note inside the survey came up at first. But tying an in-app benefit (Pro) to a payment outside the app can conflict with Google Play’s payments policy. The survey has no donation content, and its intro says plainly:

- Taking part is free; no donation or payment is needed
- A Google Play review or rating is not a condition

The first question checks that the respondent is 14 or older, and the only personal data collected is the account email that will receive Pro.

### The flow in the app

Tapping the Pro request button now works like this:

1. A dialog explains: take the survey (about 3 minutes), enter **the email of the account you are signed in with**, and Pro is granted within 7 days after review
2. Tapping “Take the survey” records a request in the admin review list
3. The survey opens in the browser

The request is recorded first so the admin can **match the in-app request list against survey responses**. A survey email alone does not reveal typos or a different account.

While a request is under review, an “Open the survey again” button lets people return if they did not finish. After the recruiting period, a closing notice replaces the button.

```dart
static final _recruitEnd = DateTime(2027, 1, 1);
bool get _recruiting => DateTime.now().isBefore(_recruitEnd);
```

This way requests stop on their own without a new build.

## Bulk admin actions

When survey requests arrive in a batch, approving them one by one does not scale. Neither does moving every trial user back to the normal tier on January 1. So the admin screen gained bulk actions.

**Pro requests tab**
- Only requests under review get a checkbox, and “Select all under review” picks them in one tap
- A bar at the bottom runs **approve or reject** for all of them
- One rejection reason is chosen once and sent to everyone

**Members tab**
- “Select several” adds a checkbox to each member (admin accounts excluded)
- **Select by email**: paste the email column from the survey sheet to pick matching members; emails not found among members are listed separately
- **Promote to Pro, demote to normal, or deactivate** in one go

One mistake in a bulk action affects many people, so a few rules apply.

- Each action touches **only the people it applies to**. Promotion is for normal members only, demotion for Pro and Beta only, and members under 14 are never promoted. The confirmation dialog says how many will be skipped.
- There is **one confirmation dialog** before running, and inputs such as a demotion reason are asked once.
- If one member fails, the rest still run, and the result shows **how many succeeded and failed**.
- Each member still gets the same notification as with a single change: the role update and notifications live in one function that both paths share.

```dart
/// Changes the role and notifies the user and admin (no dialogs or messages).
Future<void> _applyRole(Map<String, dynamic> user, String newRole,
    {String? reason}) async { ... }
```

The single-member buttons wrap this function with a dialog and a message; the bulk action shows one dialog and then calls it for each member.

## What was checked and what is left

- All 12 tests pass and the analyzer reports no new warnings.
- A release build on the Android emulator showed the banner again (a test ad).
- **Not yet checked:** whether retrying brings the banner back on a real device, and the Pro request and admin screens, which need a signed-in account. These will be checked now that 1.7.2 is live.

## Takeaways

- Check now and then that **benefit descriptions match what you actually give**. Opening features to everyone while leaving the old description was where this change started.
- **Do not tie in-app benefits to payments outside the app.**
- For a time-limited event, **put the end time in code** so it ends without a new build.
- Bulk actions should come with **target checks, a single confirmation and a result count**.

The full per-version history is on the [changelog](/blog/en/changelog/).
