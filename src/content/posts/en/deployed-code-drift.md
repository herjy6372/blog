---
title: "PR merged, site unchanged: when the deployed code didn't match GitHub"
description: A merged change never showed up on the site. Comparing the live files against every GitHub version found the cause; the live files then brought back uncommitted work from a Mac, and a GitHub Actions deploy now keeps it from happening again.
date: 2026-12-06
category: deploy
project: family-board
order: 19
draft: false
---

## The problem

For the family board app, I merged a PR that removed the demo board, then deployed from a Mac with `firebase deploy --only hosting`. Opening the site, the **removed button was still there**.

The first suspect was the browser cache. The app uses a service worker for offline use, so one or two refreshes can still serve old files. But redeploying and refreshing changed nothing.

## 1. Compare instead of guessing

Rather than settling on "probably the cache" or "the deploy didn't finish", I downloaded **the files actually on the site** and compared them with each GitHub version. This is a static site with no build step, so the files on the server *are* the source files.

```bash
for f in js/app.js js/store.js sw.js css/style.css; do
  live=$(curl -s https://<site>/$f | sha1sum | cut -c1-10)
  main=$(git show origin/main:$f | sha1sum | cut -c1-10)
  echo "$f live=$live main=$main"
done
```

> A simplified version of the commands used for the check.

The result was odd: the hash of `js/app.js` matched **neither `main` nor any earlier commit**. Its last-modified time showed it was the deploy just made. So the deploy hadn't failed. **Code that wasn't in GitHub had been deployed.**

## 2. Work out what was deployed

Diffing the live files against commits, the closest match was the common ancestor commit. The differences were:

- Improved login error messages (blocked pop-ups, private browsing, and so on)
- Service worker cache name `v3` → `v4`
- One line of tab-bar CSS

All of it was **work done on the Mac but never committed**. And the two PRs merged on GitHub were missing.

Two things combined:

1. With uncommitted edits in the Mac folder, a `git pull` that touches the same files stops with "Your local changes would be overwritten…". Either way, GitHub's changes had not been merged into the Mac folder.
2. `firebase deploy` uploads **the files in the folder, not a commit**, so the un-merged folder went live as-is.

> Unlike `git push`, `firebase deploy` doesn't look at git at all. The working folder is what gets deployed.

## 3. Recover the Mac's work from the live files and merge

The Mac's work existed nowhere on GitHub, but it **was sitting on the live site**. With no build step, the live files are the Mac's source, which allowed a three-way merge:

| Role | Version |
|---|---|
| Common ancestor (base) | The commit the Mac work started from |
| Ours | GitHub `main` (with the merged PRs) |
| Theirs | Live site files (= the Mac's work) |

```bash
git show <base>:js/app.js > app.base
cp js/app.js app.ours
curl -s https://<site>/js/app.js > app.theirs
git merge-file -p app.ours app.base app.theirs > js/app.js
```

All four files merged **without conflicts**. I checked that the result had the Mac's login improvements and cache `v4`, and none of the removed demo code. Then I opened the start screen and the old `?demo=1` link in a browser.

After merging that as a PR, the Mac folder was reset to match GitHub with `git reset --hard origin/main` and redeployed. Nothing was lost, since the Mac-only changes were already in the PR. Comparing hashes again after the deploy, all 12 files on the site matched `main`.

## 4. Data left behind when removing a feature

The demo board stored data in the browser's `localStorage`. Removing only the code would leave devices that had opened the demo **trying to open a board that no longer exists**.

So on start-up, the app now clears any leftover demo board and goes to the start screen:

```js
async function start() {
  S.code = storage.get(LS.code);
  S.me = storage.get(LS.me);
  // The demo board was removed. Clear an old demo board saved on this device and go to the start screen
  if (S.code && isDemoCode(S.code)) {
    leaveFamily(true);
    return;
  }
  // ...
}
```

I verified this by reproducing it. I opened the demo board on the **previous version** to leave data in the browser, copied that saved data into a fresh browser, and opened the **new version**. All three saved entries were cleared and the start screen appeared, and it stayed that way after another refresh.

## 5. Making sure it can't happen again: deploy only from `main`

The root cause was that deploys came from **a person's working folder**. Now GitHub Actions deploys whenever `main` changes, so the site only ever receives **committed code**:

```yaml
jobs:
  deploy:
    runs-on: ubuntu-latest
    env:
      HAS_KEY: ${{ secrets.FIREBASE_SERVICE_ACCOUNT_FAMILY_BOARD_F3DFE != '' }}
    steps:
      - name: Check for the service account key
        if: env.HAS_KEY != 'true'
        run: echo "::notice::No service account key, skipping deploy."

      - uses: actions/checkout@v4
        if: env.HAS_KEY == 'true'

      - name: Deploy to Firebase Hosting
        if: env.HAS_KEY == 'true'
        uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: ${{ secrets.GITHUB_TOKEN }}
          firebaseServiceAccount: ${{ secrets.FIREBASE_SERVICE_ACCOUNT_FAMILY_BOARD_F3DFE }}
          projectId: family-board-f3dfe
          channelId: live
```

The service account key lives only in a GitHub Secret, limited to two roles: **Firebase Hosting Admin** and **API Keys Viewer**. Until the key is added, the workflow doesn't show as failed; it just notes that the deploy was skipped.

## Takeaways

- "I deployed but nothing changed" has two very different causes: **caching** and **different code deployed**. Hashing the live files against commits tells them apart in seconds.
- Tools like `firebase deploy` upload the **working folder**, not git. Miss a failed `git pull` and you deploy without the merged changes.
- On a static site with no build step, **the live files are the source**, which can be the last backup of work you thought was lost.
- When removing a feature, clean up **the data left on users' devices**, not just the code.
- The surest prevention is to take deploys out of human hands. If **only what's on `main` gets deployed**, this can't happen by design.
