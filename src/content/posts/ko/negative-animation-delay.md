---
title: "다시 그려도 처음으로 튀지 않는 애니메이션 — 음수 animation-delay로 ‘지금 시각’에서 이어 재생하기"
description: 가족 보드는 1분마다, 그리고 가족의 상태가 바뀔 때마다 화면을 통째로 다시 그립니다. 그때마다 CSS 애니메이션이 처음으로 돌아가는 문제를, 지금 시각에 맞춘 음수 지연값 하나로 풀었습니다.
date: 2026-12-20
category: deploy
project: family-board
order: 28
draft: false
---

## 들어가며

가족 보드 ‘언제 와요?’ 1.3.0에서 **움직이는 그림**을 넣었습니다.

- **상태 그림**: 상태 아이콘이 계속 조금씩 움직입니다. 장 보는 중이면 장바구니에 과일이 떨어지고, 출장 중이면 비행기가 구름 사이를 납니다.
- **이동 장면**: 가족의 상태가 바뀌면 그 줄에 6.5초 동안 “아빠가 퇴근해요” 같은 장면이 덮입니다. 회사에서 집까지 자동차가 달려가고, 도착하면 집이 통 커지며 반짝입니다.

CSS 애니메이션 자체는 어렵지 않았습니다. 걸린 것은 **화면을 다시 그리는 방식**이었습니다.

## 1. 문제: 다시 그리면 애니메이션이 처음부터

이 앱은 프레임워크 없이 화면을 문자열로 만들어 `innerHTML`로 넣습니다. 그리고 꽤 자주 다시 그립니다.

- 시계와 “○분 뒤 도착” 문구가 맞도록 **1분마다** 다시 그림
- 다른 가족이 상태를 바꾸면 실시간 구독으로 **그때마다** 다시 그림

`innerHTML`로 바꾸면 안의 요소가 전부 새로 만들어지고, 새 요소의 CSS 애니메이션은 **0초부터** 다시 시작합니다. 그래서 이런 일이 생깁니다.

- 둥실 떠오르던 하트가 1분마다 갑자기 바닥으로 돌아갑니다.
- 6.5초짜리 이동 장면이 3초쯤 진행됐을 때 다른 가족이 상태를 바꾸면, 자동차가 **출발점으로 순간 이동**해서 처음부터 다시 달립니다.

다시 그리는 범위를 줄이는 방법도 있지만, 그러려면 화면 그리기 구조를 크게 바꿔야 했습니다. 그래서 반대로 접근했습니다. **다시 그려도 애니메이션이 원래 있어야 할 자리에서 이어지게** 하는 것입니다.

## 2. 음수 animation-delay는 ‘이미 지나간 시간’

`animation-delay`에 음수를 주면 애니메이션이 **그만큼 이미 진행된 상태에서** 시작합니다.

```css
/* 3초짜리 애니메이션을 1.2초 지점부터 */
.box { animation: float 3s ease-in-out -1.2s infinite; }
```

그렇다면 요소를 새로 만들 때마다 “이 애니메이션은 지금쯤 몇 초 지점이어야 하는가”를 계산해 음수로 넣으면, 새 요소도 **끊김 없이 같은 자리에서** 이어집니다. 기준은 두 가지입니다.

| 종류 | 기준 시각 | 지연값 |
|---|---|---|
| 계속 반복되는 상태 그림 | 하루의 시작(자정) | `-(지금 시각의 초 % 86400)` |
| 한 번 재생되는 이동 장면 | 상태가 바뀐 순간 | `-(지금 - 시작 시각)` |

## 3. 계속 도는 그림: 시계에 맞춘 위상

반복 애니메이션은 “언제 시작했는지”가 중요하지 않습니다. 같은 시각이면 같은 자세이기만 하면 됩니다. 그래서 모든 반복 애니메이션이 **지금 시각**을 기준으로 삼게 했습니다.

```js
/** 지금 시각에 맞춘 지연값: 다시 그려도 같은 장면이 이어지게 */
const phase = (now) => `--t:-${((now / 1000) % 86400).toFixed(2)}s`;

export function sceneHTML(st, now) {
  // ...
  return `<span class="st-icon scene" style="${phase(now)}" aria-hidden="true">
    <span class="sc-main m-${sc.main}">${esc(icon)}</span>
    ${sc.deco.map(([e, a], i) => `<span class="sc-deco d${i} m-${a}">${e}</span>`).join('')}</span>`;
}
```

지연값을 요소마다 직접 쓰지 않고, 바깥 요소에 **CSS 변수 `--t`** 하나만 넣었습니다. 안쪽의 모든 애니메이션은 그 변수를 읽습니다.

```css
.m-breathe { animation: sc-breathe 3s   ease-in-out var(--t, 0s) infinite; }
.m-bob     { animation: sc-bob     1.6s ease-in-out var(--t, 0s) infinite; }
.m-fly     { animation: sc-fly     3s   ease-in-out var(--t, 0s) infinite; }
.m-drop    { animation: sc-drop    1.9s ease-in     var(--t, 0s) infinite; }
/* 두 번째 과일은 반 박자 늦게 */
.m-drop.late { animation-delay: calc(var(--t, 0s) - 0.95s); }
```

- 주기가 3초든 0.45초든 상관없습니다. 브라우저가 `지연값 ÷ 주기`의 나머지로 위치를 정하므로, 같은 시각이면 언제 다시 그려도 같은 자세입니다.
- 장바구니에 과일 두 개가 번갈아 떨어지는 장면은 두 번째 과일에만 `calc()`로 0.95초를 더 빼서 엇갈리게 했습니다. 기준이 같은 `--t`라 엇갈림도 다시 그린 뒤에 그대로 유지됩니다.
- 하루를 넘는 큰 수가 되지 않도록 86400초(하루)로 나눈 나머지를 씁니다.
- 덤으로, 같은 상태인 가족이 여럿이면 그림이 **똑같이 맞춰** 움직입니다. 거실 화면에서는 이쪽이 더 차분해 보였습니다.

## 4. 한 번 도는 장면: 시작 시각에서 지난 만큼

이동 장면은 반복이 아니라 6.5초 동안 한 번 재생됩니다. 그래서 기준을 **상태가 바뀐 순간**으로 잡고, 장면 정보에 시작 · 끝 시각을 넣었습니다.

```js
const DURATION = 6500;

export function makeTrip(m, from, to, start = Date.now()) {
  // 상태가 from → to로 바뀐 것에 맞는 문구 · 출발지 · 도착지 · 탈것을 고름
  return { id: m.id, start, end: start + DURATION, label, face: m.emoji, left, right, ride };
}

export function tripHTML(trip, now) {
  if (!trip || now >= trip.end || !motionOn()) return '';   // 끝난 장면은 그리지 않음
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

- 장면이 3초 지점일 때 화면을 다시 그리면 `--t:-3.00s`가 들어가, 새 자동차가 **3초 지점의 위치**에 나타나 이어서 달립니다.
- 6.5초가 지나면 `tripHTML`이 빈 문자열을 돌려줘 다음 그리기 때 장면이 사라집니다.
- 그런데 다음 그리기가 1분 뒤일 수도 있습니다. 그래서 애니메이션 마지막 프레임에서 `visibility: hidden`이 되게 하고 `both`로 그 상태를 유지했습니다. 다시 그리지 않아도 **6.5초가 지나면 스스로 사라집니다.**

## 5. 언제 장면을 틀까

실시간 구독으로 새 데이터가 오면, 가족마다 이전 상태와 비교해 바뀌었을 때만 장면을 만듭니다.

```js
for (const m of members()) {
  const at = m.status?.at;
  const prev = S.lastStatus[m.id];
  S.lastStatus[m.id] = m.status ? { ...m.status } : null;
  if (first || !prev || !at || at === prev.at) continue;
  // 방금 바뀐 상태면 그 줄에 등교 · 출근 같은 이동 장면을 잠깐 보여 줌
  if (Date.now() - at < 2 * 60_000) playTrip(m, prev, m.status);
}
```

- **첫 데이터**(`first`)에서는 틀지 않습니다. 앱을 열자마자 모든 가족의 장면이 한꺼번에 나오면 안 되기 때문입니다.
- 상태가 바뀐 지 **2분이 넘었으면** 틀지 않습니다. 태블릿이 잠깐 오프라인이었다가 다시 연결되면 밀린 변경이 한꺼번에 들어오는데, 이미 지난 일을 “지금 퇴근해요”처럼 보여 주지 않기 위해서입니다.
- 설정의 **미리 보기**는 가족마다 시작 시각을 1.5초씩 미뤄 차례로 틀고, 각 장면이 시작할 때에 맞춰 화면을 다시 그립니다.

## 6. 끄는 방법

움직임이 불편한 사람도 있습니다. 그래서 두 가지를 따릅니다.

```js
export function motionOn() {
  if (storage.get(KEY) === '0') return false;                     // 설정에서 끔
  return !matchMedia('(prefers-reduced-motion: reduce)').matches; // 기기의 '동작 줄이기'
}
```

꺼져 있으면 상태 그림 대신 **멈춘 아이콘**만 그리고, 이동 장면도 만들지 않습니다.

## 7. 테스트

Playwright로 두 기기를 띄운 시험에 넣었습니다.

- 아빠 폰에서 상태를 바꾸면, 엄마 태블릿에 실시간으로 반영되면서 **“아빠가 …” 이동 장면**이 나오는지
- 7초 뒤 모든 `.trip`이 `visibility: hidden`이거나 `opacity: 0`인지 (다시 그리지 않아도 사라지는지)
- 설정에서 움직이는 그림을 끄면 `.scene`이 0개가 되는지

## 정리

- `innerHTML`로 다시 그리면 CSS 애니메이션은 처음부터 시작합니다. 다시 그리기를 줄이는 대신, **애니메이션이 지금 있어야 할 자리를 계산해 음수 지연값으로 넣으면** 끊김 없이 이어집니다.
- 반복 애니메이션은 **시계**를, 한 번 재생하는 장면은 **시작 시각**을 기준으로 삼습니다.
- 지연값은 CSS 변수 하나(`--t`)로 넘기면 안쪽의 여러 애니메이션이 함께 따르고, `calc()`로 엇갈림도 유지됩니다.
- 한 번 재생하는 장면은 마지막 프레임에서 스스로 숨게 해 두면, 다음 그리기를 기다리지 않아도 됩니다.
