---
title: "“Add to Home Screen” is different on every device: one PWA install guide for all of them"
description: To let the family board open straight from an icon, I built an Add to Home Screen guide. Chrome's install prompt opens from a button, and where there's no prompt (iPhone, Samsung Internet, Mac Safari, in-app browsers like KakaoTalk) the app detects the device and shows that device's steps.
date: 2026-12-12
category: deploy
project: family-board
order: 26
draft: false
---

## Introduction

The family board is a web app (PWA) used on the living-room tablet and on family members' phones. Asking everyone to open a browser and type the address each time wasn't realistic, so **adding it to the home screen** and opening it from an icon mattered a lot.

The catch: a single line saying “Add this to your home screen” doesn't work, because the steps differ by device and browser.

| Environment | How to install |
|---|---|
| Android Chrome, desktop Chrome/Edge | The browser can offer an **install prompt** (which a button can trigger) |
| iPhone, iPad | No install prompt. Share button → “Add to Home Screen” |
| Samsung Internet | Install icon in the address bar, or menu → Add page to |
| Mac Safari | File → Add to Dock |
| Desktop Firefox | No app install. Save as a bookmark |
| KakaoTalk / Naver in-app browsers | **Can't add at all.** Must open in another browser |

So version 1.3.0 added a guide that **detects the current device and shows only its steps**.

## 1. Browsers with an install prompt: one button

Chromium-based browsers fire a `beforeinstallprompt` event on installable sites. Keep the event, call `prompt()` when you choose, and the browser's install dialog appears.

```js
let promptEvent = null;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();       // show it from our own button instead of the default UI
  promptEvent = e;
  listeners.forEach((f) => f());   // switch "How to add" to "Install as app"
});

export async function promptInstall() {
  if (!promptEvent) return false;
  const e = promptEvent;
  promptEvent = null;       // the event can only be used once
  e.prompt();
  const choice = await e.userChoice.catch(() => null);
  return choice?.outcome === 'accepted';
}
```

- The event can be used **only once**, so it's cleared right after prompting.
- Depending on whether the event arrived, the banner's button reads **“Install as app”** or **“How to add”**.
- If the user dismisses the install dialog, it doesn't just end there: the **device-specific guide** opens to show how to add it by hand.
- When installation finishes, an `appinstalled` event arrives; the banner is hidden for a year and a “Added to your home screen!” toast appears.

## 2. Where there's no prompt: detecting the device

On browsers like iPhone Safari that never offer an install prompt, the steps have to be explained in words and pictures. For that, the app first needs to know **which browser on which device** it's running in.

```js
export function deviceInfo(ua = navigator.userAgent) {
  const ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const ios = /iPhone|iPod/.test(ua) || ipad;
  const android = /Android/.test(ua);
  const inapp = /KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|Line\/|DaumApps|BAND\/|everytimeApp/i.test(ua);
  let kind;
  if (inapp) kind = 'inapp';
  else if (ios) kind = /CriOS|FxiOS|EdgiOS|Whale|GSA\//.test(ua) ? 'ios-other' : 'ios-safari';
  else if (android) kind = /SamsungBrowser/.test(ua) ? 'samsung' : /Firefox/.test(ua) ? 'android-firefox' : 'android';
  else if (/Firefox/.test(ua)) kind = 'pc-firefox';
  else if (/Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Chromium|Edg\/|Whale/.test(ua)) kind = 'mac-safari';
  else kind = /Edg\//.test(ua) ? 'pc-edge' : /Whale/.test(ua) ? 'pc-whale' : 'pc-chrome';
  return { kind, ios, ipad, android, mac: /Macintosh/.test(ua) && !ipad };
}
```

A few details needed care.

### iPads pretend to be Macs

Recent iPad Safari requests **the desktop site** by default, so its User-Agent says `Macintosh`, not `iPad`. Left alone, an iPad would get the Mac Safari steps (“File → Add to Dock”).

So a `Macintosh` with **two or more touch points** (`navigator.maxTouchPoints > 1`) is treated as an iPad. Macs don't have touchscreens.

### In-app browsers first

Tapping a link in KakaoTalk opens it in KakaoTalk's own browser, where adding to the home screen doesn't work. So the in-app check runs **first**, and on iPhone or Android alike it shows “open in another browser” steps along with **a copy-link button**. Family invite links are easy to pass around in messengers, so missing this case would block people right at the start.

### Other browsers on iPhone

Chrome (`CriOS`), Firefox (`FxiOS`) and Edge (`EdgiOS`) on iPhone may also have “Add to Home Screen” in the share menu; if not, the guide says to do it in Safari.

## 3. The guide is data

Instead of scattering per-device branches through the code, the guides live in one table: **device kind → guide**.

```js
const GUIDES = {
  'ios-safari': (d) => ({
    title: d.ipad ? 'iPad · Safari' : 'iPhone · Safari',
    steps: [
      `Tap the share button ${SHARE} ${d.ipad ? 'at the top right of the address bar' : 'at the bottom center (or next to the address bar)'}`,
      `Scroll down a little and tap <b>Add to Home Screen</b> ${ADD}`,
      `Tap <b>Add</b> at the top right and the app icon appears on your home screen`,
    ],
    note: 'The first time you open it from the icon, you sign in with Google once more. ...',
  }),
  inapp: () => ({ title: 'Opened inside KakaoTalk / Naver', steps: [...], copy: true }),
  samsung: () => ({ ... }),
  // android, android-firefox, pc-chrome, pc-edge, pc-whale, mac-safari, pc-firefox
};
```

> The real app's text is in Korean; it's translated here.

- iPhone and iPad put the share button in different places (bottom center vs. top right), so the same entry just changes the wording.
- The share button is hard to describe in words, so a **square-with-an-arrow** icon is drawn in SVG and placed inside the sentence.
- The guide shows the current device's steps first, and **“See other devices”** expands the rest, for when someone reads the guide on their phone while adding the app to another family member's tablet.

## 4. Why iPhone asks you to sign in again

The iPhone/iPad guide includes this sentence:

> The first time you open it from the icon, you sign in with Google once more.

On iPhone and iPad, **home-screen apps and Safari have separate storage**. Being signed in in Safari doesn't carry over to the home-screen app. Without a heads-up, it feels like “I added it and got logged out”, so it's in the guide.

For the same reason, sign-in works differently there. Pop-up sign-in doesn't work well in a home-screen app (standalone), so only then does it use **the redirect flow**:

```js
// In iPhone/iPad home-screen apps, pop-up sign-in doesn't work well, so redirect instead
const useRedirect = () =>
  matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
```

And when you sign in with **just one family board**, it opens straight away with no list, so tapping the icon goes right to your board.

## 5. Keeping the banner from being annoying

The “📲 Add to Home Screen” banner on the board works like this:

```js
export function isStandalone() {
  return matchMedia('(display-mode: standalone)').matches
    || matchMedia('(display-mode: fullscreen)').matches
    || matchMedia('(display-mode: minimal-ui)').matches
    || navigator.standalone === true;          // iPhone / iPad
}

export function showInstallBar() {
  if (isStandalone()) return false;            // already opened as an app
  return Date.now() > Number(storage.get(HIDE_KEY) || 0);
}
```

- It doesn't show once the board is **opened as an app**. iPhone reports this through `navigator.standalone` rather than `display-mode`, so both are checked.
- **✕** hides it for a week, and the “This device” section in Settings can open the guide any time.
- In **living-room board mode** the banner isn't drawn at all, since that screen stays on all day.

## 6. Checks

The flow is part of the Playwright tests: tapping the banner button opens the guide with the “current device” card, and closing it and tapping **✕** makes the banner disappear.

## Takeaways

- “Installing” a PWA differs by browser. You need two paths: put `beforeinstallprompt` behind **one button** where it exists, and show **that device's steps** where it doesn't.
- When detecting devices from the User-Agent, the exceptions matter most: filter out iPads posing as Macs and in-app browsers that can't add to the home screen first.
- Keeping per-device guides in **one table (data)** makes it easy to add browsers or fix wording, and “other devices” can be drawn from the same table.
- Tell users what happens after installing too (like signing in once more on iPhone), so they aren't caught off guard.
