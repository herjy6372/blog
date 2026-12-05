---
title: Anyone with the family code? — Firestore rules for a board only your family can see
description: I built a living-room family board on anonymous sign-in plus a family code, found through rules tests that anyone with the code could read and change it, and rebuilt it on Google sign-in, a member list, self-only joins and account removal.
date: 2026-12-05
category: security
project: family-board
order: 18
draft: false
---

## The problem

“When Are You Home?” is a family status board for a tablet in the living room. It shows where Mom, Dad, Grandma and the kids are and when they will be home; a change on a phone shows up on every device at once.

Each family board is one Firestore document, `familyBoards/{familyCode}`. At first, devices joined with **anonymous sign-in and an 8-character family code**. The code was effectively the password.

Writing rules tests exposed the problem. The rules amounted to “signed in? go ahead”, so **anyone who knew the code** could read and change another family’s board. Codes travel as links and can leak at any time, and a family’s whereabouts and arrival times are sensitive.

## Principle: the code is an invitation, the account is the key

1. **Google sign-in only.** Anonymous accounts disappear with the device, so they cannot say who someone is.
2. The board document keeps **a list of accounts, `uids`**, and only those accounts can read or write.
3. Someone with the family code can add **only their own account** to the list. The code is a way in, never a way to read data.
4. **Removed accounts cannot come back**, even with the code — for the lost-phone case.

## The rules

```
function member()  { return request.auth.uid in resource.data.uids; }
function banned()  { return request.auth.uid in resource.data.get('banned', {}); }

// Someone with the family code adds just their own account
function joiningSelf() {
  let before = legacy() ? [] : resource.data.uids;
  return !banned()
    && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['uids', 'accounts'])
    && request.resource.data.uids.toSet() == before.toSet().union([request.auth.uid].toSet())
    && request.resource.data.get('accounts', {})
         .diff(resource.data.get('accounts', {}))
         .affectedKeys().hasOnly([request.auth.uid]);
}

match /familyBoards/{code} {
  allow get:    if google() && (legacy() || member());
  allow list:   if google() && request.auth.uid in resource.data.uids;
  allow create: if google() && code.size() >= 8
                 && request.resource.data.uids == [request.auth.uid];
  allow update: if google() && (legacy() || member() || joiningSelf()) && keepsUids();
  allow delete: if false;
}
```

`joiningSelf()` is the heart of it: a non-member may send **exactly one shape** of change.

- Only `uids` and `accounts` may change; the board’s contents (people, events) are off limits.
- The new `uids` must equal **the old list plus my uid**, exactly. No slipping in someone else, no removing family members.
- In `accounts` (the name and email shown in Settings) only my own entry may change.

The app adds just its own uid with `arrayUnion`:

```js
await updateDoc(ref(code), { uids: arrayUnion(uid), [`accounts.${uid}`]: account });
```

## Holes that are easy to miss

- **Listing**: locking `get` is not enough; a collection query would show boards without any code. `list` passes only for a `where('uids', 'array-contains', myUid)` query. Firestore allows a query only when the rules hold for every possible result, so any other query is rejected outright — which also made a safe “my family boards” screen possible.
- **Unlocking**: if a member deleted `uids`, the board would fall back to the old open state. `keepsUids()` requires a non-empty list after every change.
- **Older boards**: boards without `uids` keep their data and lock themselves when **the first signed-in family member joins**.
- **Deletion**: blocked, so one mistake cannot wipe a family’s history. “Leave” only disconnects the current device.

## Verifying: 39 cases on the emulator

Rules look right on paper, so I tried them on the Firebase emulator with `@firebase/rules-unit-testing`:

- Reads, writes and collection queries from a non-member → denied
- Adding yourself with the code → allowed; **adding someone else’s uid, or bundling a content change** → denied
- A member emptying `uids` or deleting the document → denied
- A removed account rejoining → denied; after being let back in → allowed
- Anonymous sign-in, and locking an older board

For the UI, Playwright signs two devices in with different accounts and checks that when one removes the other, that device loses the board immediately (25 checks).

A side note: the very first run unknowingly tested **the old rules**, because saving the new file had failed — and the result was “wide open”. The tests are how I found the problem in the first place.

## Takeaways

- “It syncs” and “only my family sees it” are different problems. Use a shareable code as an **invitation** only, and tie permissions to **accounts**.
- Rules are safer the more narrowly they describe the allowed change. `diff().affectedKeys().hasOnly()` and set comparisons were the tools.
- Test rules like code, especially the side doors such as `list`.
