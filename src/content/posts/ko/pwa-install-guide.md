---
title: 기기마다 다른 ‘홈 화면에 추가’ — PWA 설치 안내를 한 화면에
description: 가족 보드를 아이콘으로 바로 열 수 있게 홈 화면에 추가 안내를 만들었습니다. 크롬은 설치 창을 버튼으로 띄우고, 설치 창이 없는 아이폰·삼성 인터넷·맥 사파리·카카오톡 안 브라우저는 기기를 알아봐서 그 기기의 순서를 보여 줍니다.
date: 2026-12-12
category: deploy
project: family-board
order: 26
draft: false
---

## 들어가며

‘언제 와요?’ 가족 보드는 거실 태블릿과 가족들의 휴대폰에서 쓰는 웹앱(PWA)입니다. 매번 브라우저를 열고 주소를 치게 할 수는 없어서, **홈 화면에 추가**해 아이콘으로 바로 열 수 있게 하는 것이 중요했습니다.

문제는 “홈 화면에 추가하세요” 한 줄로는 안 된다는 점이었습니다. 방법이 기기와 브라우저마다 다릅니다.

| 환경 | 설치 방법 |
|---|---|
| 안드로이드 크롬 · PC 크롬/엣지 | 브라우저가 **설치 창**을 줄 수 있음 (버튼으로 바로 띄우기 가능) |
| 아이폰 · 아이패드 | 설치 창이 없음. 공유 버튼 → ‘홈 화면에 추가’ |
| 삼성 인터넷 | 주소창의 설치 아이콘, 또는 메뉴 → 현재 페이지 추가 |
| 맥 사파리 | 파일 → Dock에 추가 |
| PC 파이어폭스 | 앱 설치가 없음. 즐겨찾기로 저장 |
| 카카오톡 · 네이버 앱 안 브라우저 | **추가가 안 됨**. 다른 브라우저로 열어야 함 |

그래서 1.3.0에서 **지금 쓰는 기기를 알아보고 그 기기의 순서만** 보여 주는 안내를 만들었습니다.

## 1. 설치 창을 줄 수 있는 브라우저: 버튼 하나로

크롬 계열 브라우저는 설치할 수 있는 사이트에서 `beforeinstallprompt` 이벤트를 보냅니다. 이 이벤트를 받아 두었다가, 우리가 원하는 때에 `prompt()`를 부르면 브라우저의 설치 창이 뜹니다.

```js
let promptEvent = null;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();       // 브라우저 기본 안내 대신, 우리 버튼에서 띄움
  promptEvent = e;
  listeners.forEach((f) => f());   // ‘추가하는 방법’ 버튼을 ‘앱으로 설치’로 바꿈
});

export async function promptInstall() {
  if (!promptEvent) return false;
  const e = promptEvent;
  promptEvent = null;       // 이벤트는 한 번만 쓸 수 있음
  e.prompt();
  const choice = await e.userChoice.catch(() => null);
  return choice?.outcome === 'accepted';
}
```

- 이벤트는 **한 번만** 쓸 수 있어서, 띄운 뒤에는 바로 비웁니다.
- 이벤트를 받았는지에 따라 안내 줄의 버튼 글자가 **‘앱으로 설치’** 또는 **‘추가하는 방법’** 중 하나로 바뀝니다.
- 사용자가 설치 창을 닫으면 그대로 끝내지 않고, **기기별 안내 창**을 열어 손으로 추가하는 방법을 보여 줍니다.
- 설치가 끝나면 `appinstalled` 이벤트가 오므로, 안내 줄을 1년 동안 숨기고 “홈 화면에 추가했어요!” 알림을 띄웁니다.

## 2. 설치 창이 없는 곳: 기기를 알아보기

아이폰 사파리처럼 설치 창을 주지 않는 브라우저에서는 순서를 글과 그림으로 알려 줘야 합니다. 그러려면 먼저 **어떤 기기의 어떤 브라우저인지** 알아야 합니다.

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

여기서 신경 쓴 부분이 몇 가지 있습니다.

### 아이패드는 맥인 척한다

요즘 아이패드 사파리는 기본으로 **데스크톱 사이트**를 요청해서, User-Agent에 `iPad`가 아니라 `Macintosh`라고 적습니다. 그대로 두면 아이패드에 맥 사파리 안내(“파일 → Dock에 추가”)가 나옵니다.

그래서 `Macintosh`인데 **터치 지점이 2개 이상**(`navigator.maxTouchPoints > 1`)이면 아이패드로 봅니다. 맥에는 터치스크린이 없기 때문입니다.

### 앱 안 브라우저를 가장 먼저

카카오톡으로 받은 링크를 누르면 카카오톡 안의 브라우저로 열립니다. 이 화면에서는 홈 화면에 추가가 되지 않습니다. 그래서 앱 안 브라우저 검사를 **가장 먼저** 하고, 아이폰이든 안드로이드든 “다른 브라우저로 열기” 안내와 **주소 복사 버튼**을 보여 줍니다. 가족 초대 링크는 메신저로 주고받기 쉬워서, 이 경우를 놓치면 처음부터 막히게 됩니다.

### 아이폰의 다른 브라우저

아이폰의 크롬(`CriOS`), 파이어폭스(`FxiOS`), 엣지(`EdgiOS`)도 공유 메뉴에 ‘홈 화면에 추가’가 있을 수 있지만, 없으면 사파리에서 하라고 함께 안내합니다.

## 3. 안내는 데이터로

기기별 안내는 코드 분기로 흩어 두지 않고, **기기 종류 → 안내 내용**의 표 하나로 모았습니다.

```js
const GUIDES = {
  'ios-safari': (d) => ({
    title: d.ipad ? '아이패드 · 사파리' : '아이폰 · 사파리',
    steps: [
      `${d.ipad ? '주소창 오른쪽 위' : '화면 아래 가운데(또는 주소창 옆)'}의 공유 버튼 ${SHARE}을 눌러요`,
      `목록을 조금 내려서 <b>홈 화면에 추가</b> ${ADD}를 눌러요`,
      `오른쪽 위 <b>추가</b>를 누르면 홈 화면에 <b>언제 와요?</b> 아이콘이 생겨요`,
    ],
    note: '아이콘으로 처음 열 때는 구글 로그인을 한 번 더 해요. ...',
  }),
  inapp: () => ({ title: '카카오톡 · 네이버 앱 안에서 열었어요', steps: [...], copy: true }),
  samsung: () => ({ ... }),
  // android, android-firefox, pc-chrome, pc-edge, pc-whale, mac-safari, pc-firefox
};
```

- 아이폰과 아이패드는 공유 버튼 위치가 달라서(아래 가운데 / 주소창 오른쪽 위) 같은 항목 안에서 문구만 바꿉니다.
- 공유 버튼은 글로 설명하기 어려워서, **네모에 화살표** 모양 아이콘을 SVG로 직접 그려 문장 안에 넣었습니다.
- 안내 창에는 지금 기기의 안내를 먼저 크게 보여 주고, 아래 **‘다른 기기 안내 보기’** 항목을 펼치면 나머지 기기의 순서도 볼 수 있게 했습니다. 휴대폰으로 안내를 보면서 다른 가족의 태블릿에 대신 추가해 줄 때를 위해서입니다.

## 4. 아이폰에서 로그인을 한 번 더 하는 이유

아이폰·아이패드 안내에는 이런 문장이 들어 있습니다.

> 아이콘으로 처음 열 때는 구글 로그인을 한 번 더 해요.

아이폰·아이패드는 **홈 화면 앱과 사파리의 저장 공간이 따로**입니다. 사파리에서 로그인해 둔 상태가 홈 화면 앱으로 넘어가지 않습니다. 미리 알려 주지 않으면 “추가했더니 로그아웃됐다”고 느낄 수 있어서 안내에 넣었습니다.

같은 이유로 로그인 방식도 다르게 했습니다. 홈 화면 앱(standalone)에서는 팝업 로그인이 잘 되지 않아서, 그때만 **페이지 이동(redirect) 방식**으로 로그인합니다.

```js
// iPhone·iPad 홈 화면 앱에서는 팝업 로그인이 잘 안 돼서 페이지 이동 방식으로
const useRedirect = () =>
  matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
```

그리고 로그인했을 때 내 가족 보드가 **하나뿐이면 목록 없이 바로 열리게** 해서, 아이콘을 누르면 곧바로 우리 가족 보드가 나오도록 했습니다.

## 5. 안내 줄이 귀찮지 않게

보드 위에 뜨는 ‘📲 홈 화면에 추가’ 안내 줄은 이렇게 동작합니다.

```js
export function isStandalone() {
  return matchMedia('(display-mode: standalone)').matches
    || matchMedia('(display-mode: fullscreen)').matches
    || matchMedia('(display-mode: minimal-ui)').matches
    || navigator.standalone === true;          // 아이폰 · 아이패드
}

export function showInstallBar() {
  if (isStandalone()) return false;            // 이미 앱으로 열었으면 안 보임
  return Date.now() > Number(storage.get(HIDE_KEY) || 0);
}
```

- 이미 **앱으로 열었으면** 보이지 않습니다. 아이폰은 `display-mode` 대신 `navigator.standalone`으로 알 수 있어서 둘 다 확인합니다.
- **✕** 버튼을 누르면 일주일 동안 숨기고, 설정의 ‘이 기기’에서는 언제든 다시 열 수 있습니다.
- **거실 보드 모드**에서는 안내 줄을 아예 그리지 않습니다. 하루 종일 켜 두는 화면이기 때문입니다.

## 6. 확인한 것

Playwright 테스트에 이 흐름을 넣었습니다. 안내 줄의 버튼을 누르면 ‘지금 쓰는 기기’ 안내 창이 뜨는지, 창을 닫고 **✕** 버튼을 누르면 안내 줄이 사라지는지를 확인합니다.

## 정리

- PWA의 ‘설치’는 브라우저마다 다릅니다. 설치 창을 줄 수 있는 곳에서는 `beforeinstallprompt`로 **버튼 하나**에 담고, 없는 곳에서는 **그 기기의 순서**를 보여 주는 두 갈래가 필요합니다.
- User-Agent로 기기를 알아볼 때는 예외가 중요합니다. 맥인 척하는 아이패드, 홈 화면 추가가 안 되는 앱 안 브라우저를 먼저 걸러야 합니다.
- 기기별 안내를 데이터 **표 하나**로 모아 두면 새 브라우저를 더하거나 문구를 고치기 쉽고, ‘다른 기기 안내’도 같은 표로 그릴 수 있습니다.
- 설치 뒤에 생기는 일(아이폰의 로그인 한 번 더)까지 미리 알려 줘야 사용자가 당황하지 않습니다.
