---
title: "Inviting and recommending are different kinds of sharing: splitting the family-code link from the plain site link"
description: One share button on the family board handled both inviting family and recommending the app. This is how I split the two, since the person receiving each one has to do something different, and made both send from phones and PCs with the Web Share API and a clipboard fallback.
date: 2026-12-20
category: deploy
project: family-board
order: 27
draft: false
---

## Introduction

The family board “언제 와요?” (“When are you coming?”) had a **“Send link to family”** button from day one. Tapping it sends a link like this:

```
https://<app address>/?family=<family code>
```

Whoever opens it and signs in with Google joins the same family board. For inviting family, that was enough.

The trouble came when **I wanted to recommend the app to another household**. With only that one share button, a “check out this app” message to a friend still went out with the family code attached. Anyone with the code can join the board, so a link meant as a recommendation turned into **an invitation to our own board**.

So version 1.5.0 split sharing in two.

| | 👨‍👩‍👧 Family invite | 🌐 Just the website |
|---|---|---|
| What's sent | Website + family code | App address only |
| Sent to | Family who'll share the board | Friends, other households |
| What the receiver does | Opens the link, signs in → joins this board | Creates their own family board |
| Where it appears | Right after creating a board, Settings → Share | Both of those + the first screen before sign-in |

## 1. Two links, two functions

First, the address builder became two functions. An invite link is just the site address plus the code, so the site address is the base.

```js
/** Website address (no family code) */
function appLink() {
  return `${location.origin}${location.pathname}`;
}
/** Family invite link: after sign-in, opens this family board directly */
function shareLink() {
  return `${appLink()}?family=${S.code}`;
}
```

The install guide's “🔗 Copy address” button (for in-app browsers like KakaoTalk's) used to build `location.origin + location.pathname` itself. It now calls `appLink()` too, so the code-free address is built in one place.

## 2. The invite text says what the receiver should do

The old invite was a single line:

```
Join our family board '언제 와요?'!
Family code: <code>
```

On the receiving end that leaves questions: should I tap the link, where does the code go, and what if the link doesn't open properly inside the messenger? So the invite now spells out **the steps**.

```js
function familyShareText() {
  return `Join ${boardTitle(S.data.name)} on ‘언제 와요?’!\n\n`
    + `① Tap the link below and sign in with Google to join right away.\n`
    + `② If the link doesn't open, go to ${appLink()} and enter the code under ‘Join with family code’.\n\n`
    + `Family code: ${S.code}`;
}
```

> The real app's text is in Korean; it's translated here.

- ① is the usual path. When the app opens, it keeps the link's `?family=` value on the device for a moment and uses it to join the board **after sign-in finishes**. So the invite isn't lost by passing through the sign-in screen.
- ② is for when the link is cut off or won't open. With the plain address and the code written out separately, the receiver can open the address and type the code in by hand.

The recommendation text does the opposite: no code, just what the app is.

```js
function appShareText() {
  return `Family status board ‘언제 와요?’\n`
    + `See where everyone is and when they'll be home at a glance on one living-room tablet. No install, free.`;
}
```

## 3. Share sheet on phones, clipboard on PCs

Both kinds of sharing are sent the same way, so one function handles it.

```js
async function shareOrCopy({ title, text, url }) {
  if (navigator.share) {
    try { await navigator.share({ title, text, url }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  copyText(`${text}\n${url}`);
}

const shareFamily = () => shareOrCopy({ title: boardTitle(S.data.name), text: familyShareText(), url: shareLink() });
const shareApp    = () => shareOrCopy({ title: '언제 와요?', text: appShareText(), url: appLink() });
```

- **When `navigator.share` exists** (most phones), the device's share sheet opens and the user picks KakaoTalk, SMS and so on.
- If the user **closes** the share sheet, it throws `AbortError`. That isn't a failure, it's “never mind”, so the function just returns. Falling through to copy here would show a “Copied” toast right after they closed it.
- On any other error, or in **browsers without sharing** (common on PCs), the text and link are copied to the clipboard together.

Copying can fail too. Without clipboard permission or in an old browser, `writeText` is rejected, so the fallback shows the text in a `prompt` box to copy by hand.

```js
async function copyText(t) {
  try {
    await navigator.clipboard.writeText(t);
    toast('Copied. Paste it into KakaoTalk or a text message.');
  } catch {
    prompt('Please copy the text below', t);
  }
}
```

There are two buttons side by side as well: **📤 Send invite** opens the share sheet above, and **Copy invite text** copies the same text without a share sheet, for when the app you want isn't in the sheet.

## 4. Recommending works before sign-in

A family invite needs a board, so it only shows after sign-in. A recommendation has nothing to do with a board, so the **first screen before sign-in** also has “📤 Share the website”.

One thing got in the way: the modal renderer drew nothing when there was no board data. The install guide was the only exception, so the recommendation modal joined it.

```js
// Modals that open without board data: install guide, website recommendation
if (!S.modal || (!S.data && !['install', 'share-app'].includes(S.modal.type))) {
  root.innerHTML = '';
  return;
}
```

## 5. Rewriting the on-screen text

The modal that appears right after creating a board changed too. It used to show the family code and one button; now it shows the same **two share cards**. Each card has one line on who it's for and one on what the receiver will do.

- Family invite: “Send this to family who'll share the board. They tap the link, sign in, and join this board.” Plus: “Anyone with the code can join, so share it only within the family.”
- Just the website: “Use this to recommend the app to friends or other households. They'll create their own family board.”

So the same wording appears under Settings → Share, the card HTML is one function (`shareOptionsHTML`) used in both places.

## 6. Tests

I added four Playwright UI tests (40 in total):

- The address in the pre-sign-in “Share the website” modal is **the code-free address**
- Creating a board shows **two** share cards
- “Copy invite text” copies text containing **both the family code and the `?family=` link**
- “Copy address” copies **only the code-free address**

To check what was copied, the test removes `navigator.share` and intercepts `navigator.clipboard.writeText`, collecting copied text in an array.

```js
await A.evaluate(() => {
  window.__copied = [];
  Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
  navigator.clipboard.writeText = async (t) => { window.__copied.push(t); };
});
await A.click('.modal >> text=초대 글 복사');   // "Copy invite text"
await A.click('.modal >> text=주소 복사');      // "Copy address"
const copied = await A.evaluate(() => window.__copied);
ok(copied[0]?.includes('가족 코드: ' + code) && copied[0]?.includes('?family=' + code), 'invite text has the code and invite link');
ok(copied[1] === BASE, 'copying just the website gives the code-free address');
```

## Takeaways

- Even behind one share button, **if the receiver has to do something different, it's a different feature**. Splitting invite (join) from recommend (create your own) means recommending the app no longer spreads our family code.
- An invite should carry not just the link but **the receiver's steps and a fallback for when the link won't open**.
- Use `navigator.share` when it exists, treat closing it (`AbortError`) as done, fall back to the clipboard when it's missing or fails, and to `prompt` if even that fails.
- Building the code-free address only in `appLink()` keeps things simple: the invite link is that address plus the code.
