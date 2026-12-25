---
title: "Answering Play's Data safety form from the code: what an app with AdMob and Firebase declares"
description: After launch I redid my app's Data safety answers in Play Console. Instead of checking boxes from memory, I matched the fields the app actually stores and the ad SDK's disclosure guide, one by one, to decide what is collected, shared, required, and why.
date: 2026-12-25
category: deploy
project: mytodo
order: 30
draft: false
---

## Introduction

Every app on Google Play has to answer the **Data safety** section in Play Console: what data the app collects and shares. Those answers show up as-is in the store listing's “Data safety” panel.

My To-Do's data flows changed a lot around launch: 1.7.0 removed cloud sync, and 1.7.1 and 1.7.2 reworked ads. I wasn't sure the answers I'd checked earlier still matched the app, so I redid them **from scratch** against 1.7.2.

There was one rule: **only write down what has evidence, not what I remember or assume.** The evidence came from four places:

- The app's code: the models and save code that define what goes to the server (Firestore)
- The privacy policy
- AdMob's Play data disclosure guide
- Firebase's Play data disclosure guide

## 1. First, read from the code what goes to the server

The form treats “collected” as **data sent off the device**. Data that stays on the device isn't declared. So step one was reading, in the code, exactly which fields are sent to the server.

The user profile model writes these fields to Firestore:

```dart
Map<String, dynamic> toFirestore() => {
  // name, nickname, email, ...
  'birthDate': birthDate == null ? null : Timestamp.fromDate(birthDate!),
  'photoUrl': photoUrl,
  'phoneCountryCode': phoneCountryCode,
  'phoneNumber': phoneNumber,
  'countryCode': countryCode,
  // ...
};
```

For users under 14, the guardian consent record holds the guardian's name, age and phone number:

```dart
final String parentName;
final int parentAge;
final String parentPhone;
```

I also confirmed **what stays on the device**. To-dos, moods, the budget book and notes are stored only on the device since 1.7.0 removed sync, and backups are files the user makes. A profile photo the user picks also stays on the device; the server only has the Google account photo's **URL**.

## 2. What the app itself collects: collected, not shared

Mapped to the form's categories, the fields from the code look like this:

| Category → type | What it actually is | Purpose |
|---|---|---|
| Personal info → Name | Google name, nickname, guardian's name | App functionality, account management |
| Personal info → Email address | Google account email | App functionality, account management |
| Personal info → User IDs | Firebase UID | App functionality, account management |
| Personal info → Phone number | Own number (optional), guardian's number | App functionality, account management |
| Personal info → Other info | Birth date, country, profile photo URL, guardian's age | App functionality, account management, fraud prevention / security / compliance |

Two things to note here.

### Firebase is not “sharing”

The data is stored on Firebase's servers, but Firebase is **a service provider processing data on the developer's behalf**. By Play's definition, that isn't sharing with a third party. So all of the above are **not shared**.

### Phone number is required, not optional

Users can sign up without entering their own phone number. But Play only counts data as optional if **every user** can choose whether to provide it. Users under 14 must enter a guardian's number, so phone number is answered as **required**. If it's required for some users, it's required.

## 3. What the ad SDK collects: collected and shared

Ads are the more confusing part. AdMob collects data on its own to serve and measure ads, and that data **goes to a third party**, Google. So both collected and **shared** are checked.

Mapping what AdMob's Play data disclosure guide lists onto the form's types:

| Category → type | What AdMob collects |
|---|---|
| Location → Approximate location | Location estimated from the IP address |
| App activity → App interactions | App launches, taps, video views |
| App info and performance → Crash logs | Crash information |
| App info and performance → Diagnostics | Launch time, hang rate, energy usage |
| Device or other IDs | Advertising ID, app set ID |

- All purposes are **advertising or marketing, analytics, and fraud prevention / security / compliance**, and the sharing purposes are set to match the collection purposes.
- The app has no setting that lets users turn this collection off, so all are answered **required**.
- Even an app that never asks for location permission has to declare **approximate location** from IP, which is easy to miss.

To be clear about one thing: AdMob's guide says **what it collects**, but not **which Play type** each item maps to. The table above is my interpretation, and for ambiguous items I chose to **declare more broadly**. Declaring a bit too much seemed safer than a policy violation from declaring too little.

## 4. What wasn't checked, and why

I wrote down the reason for each item left unchecked too, so that when the app changes, this table shows what's different.

| Item | Why it's not checked |
|---|---|
| To-dos, moods, budget book, notes | Stored only on the device since 1.7.0 |
| Photos | A picked profile photo stays on the device; the Google photo URL on the server is under “Other info” |
| Purchase history | No donation products are offered |
| Precise location, contacts, calendar | Not used |

## 5. The basic questions

The questions before the data types were answered from evidence too.

| Question | Answer | Basis |
|---|---|---|
| Does the app collect or share required user data? | Yes | Sections 2 and 3 |
| Is all data encrypted in transit? | Yes | Firebase and AdMob both use HTTPS |
| How are accounts created? | OAuth (Google Sign-In) | Sign-in method |
| Can users request data deletion? | Yes | In-app account deletion, email request |
| Is data processed ephemerally? | No (for every type) | Stored, or kept by the SDK |

For the account deletion URL, the note is to recheck that the existing address **still opens** and explains how to delete an account. In-app account deletion is covered in [an earlier post](/blog/en/posts/account-deletion/).

## 6. Before saving

Finally, there was one trap to check before any answer.

**Is an older version still on a testing track?** The Data safety answers apply to the whole app. If 1.6.8 or earlier, which had sync, is still being served on the closed testing track, that version sends to-dos and moods (“Other user-generated content”) and the budget book (“Other financial info”) to the server. That makes answers based on the current version **wrong**. Either stop serving that version or declare those items too.

## Takeaways

- Data safety answers start with **reading which fields the code sends to the server**. Data that stays on the device isn't declared.
- Firebase, processing on your behalf, isn't “sharing”; an ad SDK that collects on its own is **both collected and shared**.
- “Optional” means **every user** can choose. If it's required for some, answer required.
- When an SDK's guide doesn't map neatly onto Play's types, note that it's an interpretation and declare broadly.
- Record why unchecked items are unchecked, and make sure no track still serves an older version before saving.
