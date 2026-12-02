---
title: In-app account deletion — re-authenticate first, and why the order matters
description: Firebase requires a recent sign-in to delete an account. Re-authenticating with Google first, then deleting the cloud backup, the account and the Google connection in that order, so nothing is ever left half-deleted.
date: 2026-12-02
category: security
project: bible-praise
order: 15
draft: false
---

## The problem

When you sign in to Bible & Hymns with Google, favourites, set lists, tags, handwriting, highlights and reading-plan progress are backed up to Firestore. But **signing out** left the backup document (`users/{uid}`) and the Firebase account in place. Removing them meant emailing me.

Google Play and the App Store require apps that let you create an account to offer **a way to delete it inside the app**. So version 1.6.4 added a [Delete account] button to Settings.

## Why you can't just call `user.delete()`

For security, Firebase Auth only lets a **recently signed-in user** delete their account. If the last sign-in was a while ago, `delete()` fails with:

```text
[firebase_auth/requires-recent-login]
```

Asking the user to sign in again only after seeing that error creates a worse problem. If the backup was already deleted and then the account deletion fails, you end up with **the backup gone but the account still there**.

## The fix: re-authenticate first

The order is:

1. **Re-authenticate with Google** (`reauthenticateWithCredential`)
2. Delete the Firestore **backup document**
3. Delete the Firebase **account**
4. **Disconnect** Google (`disconnect`)

```dart
Future<void> deleteAccount() async {
  final user = _auth.currentUser;
  if (user == null) return;
  syncing.value = true;
  try {
    // 1. Re-authenticate — if this fails, nothing is deleted
    final googleUser = await GoogleSignIn.instance.authenticate();
    final credential = GoogleAuthProvider.credential(
      idToken: googleUser.authentication.idToken,
    );
    await user.reauthenticateWithCredential(credential);

    await _userDoc().delete(); // 2. cloud backup
    await user.delete();       // 3. sign-in account
    try {
      await GoogleSignIn.instance.disconnect(); // 4. Google connection
    } catch (_) {
      // The account is already gone, so a failed disconnect is ignored
    }
  } finally {
    syncing.value = false;
  }
}
```

### Why this order

- **Re-authentication first**: if the user closes the sign-in sheet or it fails, an exception is thrown and none of the lines below run. "Nothing deleted" is far safer than "half deleted".
- **Document before account**: the Firestore rules only let you delete your own document (`allow read, delete: if isOwner(userId)`). Delete the account first and you can no longer prove you are the owner, so the document can't be removed. The rules already allowed owners to delete, so they didn't need to change.
- **Disconnect last, failures ignored**: by this point everything that needed deleting is gone. A failed disconnect only leaves a record of the app connection on Google's side, with none of the user's data, so the user isn't shown an error and the deletion is reported as complete.

## What the user sees

The confirmation dialog states three things up front:

- The cloud backup and sign-in account are deleted and **this can't be undone**
- **Data stored on this device stays**
- You'll **sign in with Google once more** to confirm

Each re-authentication outcome is handled differently:

| Situation | Exception | Screen |
|---|---|---|
| Closed the sign-in sheet | `GoogleSignInException` (`canceled`) | Cancels quietly |
| Google sign-in itself failed | `GoogleSignInException` (other codes) | "Google sign-in failed, so the account wasn't deleted" |
| Picked a different Google account | `FirebaseAuthException` (`user-mismatch`) | "Please choose the same Google account you're signed in with" |
| Anything else | other | "Couldn't delete account: …" |

Firebase reports `user-mismatch` when you try to re-authenticate as a different account from the one signed in, which also rules out deleting someone else's account by mistake.

## Also updated

- **Privacy policy**: server data is erased immediately when you delete your account in the app, the retention period for data stored abroad is now "until you delete your account or ask us to", and it explains how to do it yourself (Settings → Delete account).

## Takeaways

- For anything irreversible, **put the step that can fail first**. Making failure change nothing is the simplest safeguard there is.
- Delete **what needs permission first**. Once the account is gone, data only that account could delete is left behind.
- Closing a sign-in sheet isn't an error. Not showing an error message on cancel is part of good UX too.
