---
title: "Animations that don't jump back on re-render: resuming from ‘now’ with a negative animation-delay"
description: The family board redraws its whole screen every minute and whenever a family member's status changes. Each redraw restarted the CSS animations, and a single negative delay based on the current time fixed it.
date: 2026-12-20
category: deploy
project: family-board
order: 28
draft: false
---

## Introduction

Version 1.3.0 of the family board “언제 와요?” (“When are you coming?”) added **moving pictures**:

- **Status scenes**: each status icon keeps moving a little. While shopping, fruit drops into a cart; on a business trip, a plane flies between clouds.
- **Trip scenes**: when a family member's status changes, a scene like “Dad is heading home” covers their row for 6.5 seconds. A car drives from the office to the house, and the house pops and sparkles on arrival.

The CSS animations themselves weren't hard. The trouble was **how the screen gets redrawn**.

## 1. The problem: redrawing restarts every animation

The app has no framework; it builds the screen as a string and sets `innerHTML`. And it redraws fairly often:

- **Every minute**, so the clock and the “arriving in N minutes” text stay right
- **Whenever** another family member changes status, via the realtime subscription

Setting `innerHTML` creates every element anew, and a new element's CSS animation starts **from 0 seconds**. So:

- A heart floating upward snaps back to the bottom once a minute.
- If someone changes status three seconds into a 6.5-second trip scene, the car **teleports back to the start** and drives again.

Redrawing less was an option, but it would have meant reworking how the screen is drawn. So I went the other way: **let animations continue from where they should be, even after a redraw**.

## 2. A negative animation-delay is time already elapsed

With a negative `animation-delay`, the animation starts **as if that much time had already passed**.

```css
/* A 3-second animation, starting at the 1.2-second mark */
.box { animation: float 3s ease-in-out -1.2s infinite; }
```

So if each new element gets a negative delay equal to “where this animation should be by now”, the new element **picks up seamlessly at the same point**. There are two reference points:

| Kind | Reference time | Delay |
|---|---|---|
| Looping status scenes | Start of the day (midnight) | `-(current seconds % 86400)` |
| One-shot trip scenes | The moment the status changed | `-(now - start time)` |

## 3. Looping scenes: a phase tied to the clock

For a looping animation, when it started doesn't matter. It only needs the same pose at the same time. So every loop uses **the current time** as its reference.

```js
/** Delay tied to the current time, so a redraw continues the same scene */
const phase = (now) => `--t:-${((now / 1000) % 86400).toFixed(2)}s`;

export function sceneHTML(st, now) {
  // ...
  return `<span class="st-icon scene" style="${phase(now)}" aria-hidden="true">
    <span class="sc-main m-${sc.main}">${esc(icon)}</span>
    ${sc.deco.map(([e, a], i) => `<span class="sc-deco d${i} m-${a}">${e}</span>`).join('')}</span>`;
}
```

Rather than writing a delay on each element, only the outer element gets one **CSS variable, `--t`**, and every animation inside reads it.

```css
.m-breathe { animation: sc-breathe 3s   ease-in-out var(--t, 0s) infinite; }
.m-bob     { animation: sc-bob     1.6s ease-in-out var(--t, 0s) infinite; }
.m-fly     { animation: sc-fly     3s   ease-in-out var(--t, 0s) infinite; }
.m-drop    { animation: sc-drop    1.9s ease-in     var(--t, 0s) infinite; }
/* The second fruit drops half a beat later */
.m-drop.late { animation-delay: calc(var(--t, 0s) - 0.95s); }
```

- The period doesn't matter, 3 seconds or 0.45. The browser places the animation by the remainder of delay ÷ period, so at the same time it's in the same pose no matter when it's redrawn.
- In the cart scene, two fruits drop in turn: the second one subtracts another 0.95 seconds with `calc()`. Both use the same `--t`, so the offset survives redraws too.
- To keep the number from growing past a day, it uses the remainder after dividing by 86400 seconds.
- A side effect: family members with the same status move **in sync**. On a living-room screen that looked calmer.

## 4. One-shot scenes: time elapsed since the start

A trip scene plays once for 6.5 seconds, not in a loop. So its reference is **the moment the status changed**, and the scene data carries a start and end time.

```js
const DURATION = 6500;

export function makeTrip(m, from, to, start = Date.now()) {
  // Pick the label, origin, destination and vehicle for the from → to change
  return { id: m.id, start, end: start + DURATION, label, face: m.emoji, left, right, ride };
}

export function tripHTML(trip, now) {
  if (!trip || now >= trip.end || !motionOn()) return '';   // don't draw finished scenes
  const delay = `--t:-${((now - trip.start) / 1000).toFixed(2)}s`;
  return `<div class="trip" style="${delay}">…</div>`;
}
```

```css
.trip     { animation: trip-life 6.5s linear      var(--t, 0s) both; }
.tr-mover { animation: trip-move 6.5s ease-in-out var(--t, 0s) both; }

@keyframes trip-life { 0% { opacity: 0; } 6%, 88% { opacity: 1; } 100% { opacity: 0; visibility: hidden; } }
@keyframes trip-move { 0%, 8% { left: 40px; } 78%, 100% { left: calc(100% - 82px); } }
```

- Redraw three seconds in and the element gets `--t:-3.00s`, so the new car appears **where it should be at three seconds** and keeps driving.
- After 6.5 seconds, `tripHTML` returns an empty string and the scene is gone on the next redraw.
- But the next redraw might be a minute away. So the last keyframe sets `visibility: hidden` and `both` holds it. **The scene hides itself after 6.5 seconds** without waiting for a redraw.

## 5. When to play a scene

When new data arrives over the realtime subscription, each member's status is compared with the previous one, and a scene is made only if it changed.

```js
for (const m of members()) {
  const at = m.status?.at;
  const prev = S.lastStatus[m.id];
  S.lastStatus[m.id] = m.status ? { ...m.status } : null;
  if (first || !prev || !at || at === prev.at) continue;
  // If the status just changed, briefly show a trip scene (school, commute…) on that row
  if (Date.now() - at < 2 * 60_000) playTrip(m, prev, m.status);
}
```

- Nothing plays on **the first snapshot** (`first`), so opening the app doesn't play every member's scene at once.
- Nothing plays if the change is **more than two minutes old**. When a tablet reconnects after a while offline, queued changes arrive together, and an old change shouldn't show up as “heading home now”.
- The **preview** in Settings staggers each member's start time by 1.5 seconds and redraws as each scene begins.

## 6. Turning it off

Some people find motion uncomfortable, so two settings are respected:

```js
export function motionOn() {
  if (storage.get(KEY) === '0') return false;                     // turned off in Settings
  return !matchMedia('(prefers-reduced-motion: reduce)').matches; // the device's "Reduce motion"
}
```

When it's off, only a **still icon** is drawn instead of the status scene, and no trip scenes are made.

## 7. Tests

This is part of the Playwright test that runs two devices:

- When Dad's phone changes status, Mom's tablet updates in real time and shows **a “Dad is …” trip scene**
- After seven seconds, every `.trip` is `visibility: hidden` or `opacity: 0` (it disappears without a redraw)
- Turning moving pictures off in Settings leaves zero `.scene` elements

## Takeaways

- Redrawing with `innerHTML` restarts CSS animations. Instead of redrawing less, **compute where each animation should be now and pass it as a negative delay**, and it continues seamlessly.
- Looping animations use **the clock** as reference; one-shot scenes use **their start time**.
- Passing the delay as one CSS variable (`--t`) lets many inner animations follow it, and `calc()` keeps offsets intact.
- Make one-shot scenes hide themselves on the last keyframe, so they don't depend on the next redraw.
