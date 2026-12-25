---
title: "‘큰이모’는 목록에 없다 — 정해진 호칭에 ‘기타’를 섞을 때 챙긴 것들"
description: 가족 보드의 호칭 고르기에 외가 호칭과 ‘기타(직접 쓰기)’를 더했습니다. 고른 목록을 번호로 기억하던 구조, 받침에 따라 바뀌는 조사, 한글 입력 중의 Enter, 사용자가 쓴 글자의 화면 출력까지 손본 과정입니다.
date: 2026-12-25
category: deploy
project: family-board
order: 29
draft: false
---

## 들어가며

가족 보드 ‘언제 와요?’는 보드를 만들 때 **가족 호칭**을 버튼으로 고릅니다. 엄마 · 아빠 · 할머니 · 할아버지 · 삼촌 · 이모 · 고모 · 아이들. 이름은 나중에 바꿀 수 있지만, 처음에는 고른 호칭이 그대로 이름이 됩니다.

그런데 가족의 모양은 집집마다 다릅니다. 외할머니와 외할아버지가 빠져 있었고, 큰이모나 사촌 형처럼 목록에 넣을 수 없는 호칭도 있습니다. 그래서 1.4.0에서 두 가지를 더했습니다.

- 목록에 **외할머니 · 외할아버지 · 고모부** 추가
- **✏️ 기타**: 호칭을 직접 쓰고 어른/아이를 골라 더하기

목록에 세 개를 더하는 일은 한 줄이었지만, ‘직접 쓰기’를 넣으니 손볼 곳이 여럿 나왔습니다.

## 1. 정해진 목록을 ‘이번 만들기’의 목록으로 복사

만들기 화면은 고른 가족을 **목록의 번호**로 기억하고 있었습니다.

```js
// 예전: PRESETS의 0번(엄마) · 1번(아빠) · 7번(큰아이)을 고른 상태로 시작
S.setup = { step: 'create', picked: [0, 1, 7], me: 0, name: '' };
const presets = S.setup.picked.map((i) => PRESETS[i]);
```

두 가지가 문제였습니다.

- 목록 가운데에 외할머니 · 외할아버지를 끼워 넣자 **7번이 더 이상 큰아이가 아니게** 됐습니다. 번호를 직접 쓴 곳은 목록이 바뀌면 조용히 틀립니다.
- ‘기타’로 쓴 호칭은 정해진 목록 `PRESETS`에 없으니 **번호를 붙일 자리**가 없습니다. 그렇다고 공용 목록에 넣으면 다음 만들기에도 남습니다.

그래서 만들기를 시작할 때 정해진 목록을 **복사**해 `opts`로 두고, 기본 선택은 번호 대신 **호칭으로 찾게** 했습니다.

```js
'setup-start': () => {
  const opts = PRESETS.map((p) => ({ ...p }));
  const at = (r) => opts.findIndex((p) => p.role === r);
  S.setup = { step: 'create', opts, picked: [at('엄마'), at('아빠'), at('큰아이')], me: at('엄마'), name: '', other: null };
  renderWelcome();
},
```

‘기타’로 쓴 호칭은 이 복사본 끝에 붙습니다. 이미 같은 호칭이 있으면 새로 만들지 않고 그것을 고릅니다.

```js
/** 기타: 직접 쓴 호칭으로 가족 한 명 */
function customPreset(role, kind, i = 0) {
  return { role, kind, emoji: kind === 'kid' ? '🧒' : '🧑', color: COLORS[i % COLORS.length], custom: true };
}

let i = st.opts.findIndex((p) => p.role === o.role);
if (i < 0) { st.opts.push(customPreset(o.role, o.kind, st.opts.length)); i = st.opts.length - 1; }
if (!st.picked.includes(i)) st.picked = [...st.picked, i].sort((a, b) => a - b);
```

이렇게 하면 화면은 `st.opts`만 보고 그리면 되고, 정해진 호칭과 직접 쓴 호칭이 **같은 버튼 줄에 같은 방식으로** 나옵니다. 보드를 만들 때도 `S.setup.opts[i]`로 꺼내면 됩니다.

## 2. ‘이 기기는 누가 써요?’에서 고르면 가족에도

만들기 화면 아래에는 **이 기기는 누가 써요?** 칸이 있습니다. 여기에는 원래 위에서 고른 가족만 나왔습니다. 그런데 할아버지 휴대폰으로 보드를 처음 만들 때, 위에서 할아버지를 먼저 골라야 아래에 나오는 순서는 어색했습니다.

그래서 자주 쓰는 몇 사람은 **위에서 고르지 않았어도 늘 보이게** 하고, 고르면 가족에도 함께 더했습니다.

```js
// '이 기기는 누가 써요?'에 가족으로 고르지 않았어도 바로 고를 수 있게 늘 보여 주는 사람
const DEVICE_ROLES = ['할아버지', '할머니', '삼촌', '외할아버지', '외할머니'];

'setup-me': (el) => {
  const i = el.dataset.i === 'board' ? 'board' : +el.dataset.i;
  // 가족으로 고르지 않은 사람을 고르면 가족에도 더함
  if (i !== 'board' && !S.setup.picked.includes(i)) S.setup.picked = [...S.setup.picked, i].sort((a, b) => a - b);
  S.setup.me = i;
  renderWelcome();
},
```

초대 링크로 들어온 기기에도 같은 화면이 있습니다. 여기서는 보드에 **이미 있는 사람은 빼고** 보여 줍니다. 이미 있는 외할머니를 또 더하면 같은 사람이 둘이 되기 때문입니다.

```js
DEVICE_ROLES.filter((r) => !members().some((m) => m.name === r))
```

## 3. 직접 쓴 호칭에도 맞는 조사

보드 곳곳에는 호칭 뒤에 조사가 붙습니다. “엄마는 지금”, “아빠가 퇴근해요”, “할머니를 가족 보드에서 뺄까요?” 정해진 호칭만 있을 때는 고정 문구로도 버틸 수 있었지만, 직접 쓴 호칭은 **받침이 있는지 미리 알 수 없습니다.** “큰이모가”와 “사촌 형이”는 조사가 다릅니다.

앱에는 처음부터 받침을 보고 조사를 고르는 작은 함수가 있었습니다.

```js
/** 받침에 따라 조사 고르기: josa('엄마','은','는') → '엄마는' */
export function josa(word, withFinal, withoutFinal) {
  const w = String(word || '');
  const code = w.charCodeAt(w.length - 1);
  if (code < 0xac00 || code > 0xd7a3) return w + withoutFinal;
  return w + ((code - 0xac00) % 28 ? withFinal : withoutFinal);
}
```

- 한글 완성형 글자는 `가`(0xAC00)부터 `힣`(0xD7A3)까지 **초성 × 중성 × 종성** 순서로 놓여 있고, 종성(받침)은 ‘없음’을 포함해 28가지입니다. 그래서 `(코드 - 0xAC00) % 28`이 0이면 받침이 없습니다.
- 마지막 글자가 한글이 아니면(영어 이름, 숫자, 이모지) 받침 없는 쪽을 고릅니다.

1.4.0에서는 이 함수를 쓰는 곳을 점검했습니다. 상태 칸의 “○○는 지금”, 이동 장면의 “○○가 출근해요”, 메시지 창의 “○○가 보내요”, 가족 빼기 확인 창의 “○○를 뺄까요?”가 모두 이 함수를 거치므로, 직접 쓴 호칭도 같은 규칙으로 조사가 붙습니다.

## 4. 한글 입력 중의 Enter

‘기타’ 칸은 만들기 **양식(form) 안**에 있습니다. 그래서 칸에서 Enter를 누르면 기본 동작으로 **양식이 제출돼** 호칭 하나를 더하려다 보드가 만들어질 수 있었습니다. Enter를 가로채 ‘더하기’로 바꿨습니다.

```js
document.addEventListener('keydown', (ev) => {
  // 기타 칸에서 Enter = 더하기 (만들기 양식이 제출되지 않게)
  const enter = ev.key === 'Enter' && !ev.isComposing && ev.target.dataset?.enter;
  if (enter) { ev.preventDefault(); actions[enter]?.(ev.target); }
});
```

여기서 `!ev.isComposing`이 중요합니다. 한글은 자모를 모아 글자를 만드는 **조합 입력**이라, 마지막 글자가 아직 조합 중일 때 Enter를 누르면 그 Enter는 먼저 **조합을 끝내는 데** 쓰입니다. 이때 바로 값을 읽으면 브라우저에 따라 마지막 글자가 빠지거나 처리가 두 번 일어날 수 있습니다. 조합 중의 Enter는 건너뛰고, 조합이 끝난 뒤의 Enter만 ‘더하기’로 처리합니다.

칸마다 어떤 동작을 할지는 `data-enter`에 적어 두었습니다. 같은 입력 칸이 만들기 화면(`setup-add-other`), ‘이 기기는 누가 써요?’(`add-me-other`), 설정 → 가족 더하기(`add-member-other`)에서 함께 쓰이기 때문입니다.

```js
function otherFormHTML(act = 'setup-add-other') {
  return `<div class="other-form">
    <input class="inp" name="other" maxlength="10" placeholder="예: 큰이모, 사촌 형, 도우미 이모" autocomplete="off" data-enter="${act}">
    <div class="chips">
      <label class="chip"><input type="radio" name="otherKind" value="adult" checked> 어른</label>
      <label class="chip"><input type="radio" name="otherKind" value="kid"> 아이</label>
    </div>
    <button type="button" class="btn" data-act="${act}">더하기</button>
  </div>`;
}
```

또 하나, 호칭을 쓰고 **‘더하기’를 누르지 않은 채** ‘가족 보드 만들기’를 누르는 경우도 있습니다. 쓴 글자가 사라지면 서운하니, 제출할 때 칸에 글자가 남아 있으면 그대로 더하고 만듭니다.

```js
// 기타 칸에 쓰고 '더하기'를 안 눌렀으면 그대로 더함
if (S.setup.other && readOther(form)) actions['setup-add-other']();
```

## 5. 사용자가 쓴 글자는 그대로 HTML에 넣지 않는다

이 앱은 화면을 문자열로 만들어 `innerHTML`로 넣습니다. 정해진 호칭만 있을 때는 버튼 글자가 코드에 적힌 값이었지만, 이제는 **사용자가 쓴 글자**가 버튼에 들어갑니다. 그래서 만들기 화면의 버튼도 다른 곳처럼 `esc()`로 감싸 HTML 특수 문자를 바꾼 뒤 넣도록 고쳤습니다.

```js
${st.opts.map((p, i) => `<button type="button" class="chip big …" data-act="setup-toggle" data-i="${i}">${esc(p.emoji)} ${esc(p.role)}</button>`).join('')}
```

호칭은 가족 보드에 저장되어 같은 보드를 보는 **모든 기기**에 그려지므로, 한 기기에서 쓴 글자가 다른 기기의 화면을 망가뜨리지 않게 하는 것이 중요했습니다. 길이도 `maxlength="10"`으로 제한해 버튼 줄이 무너지지 않게 했습니다.

## 6. 테스트

Playwright 화면 테스트에 6개를 더했습니다(모두 36개).

- 가족 고르기에 외할머니 · 외할아버지 · 고모부가 나오는지
- ‘기타’에 큰이모를 쓰고 **Enter**를 누르면 가족에 더해지는지, 그때 위에 쓴 가족 이름은 그대로인지(양식이 제출되거나 다시 그려지며 지워지지 않는지)
- ‘이 기기는 누가 써요?’에 외할아버지가 바로 보이는지, 외할머니를 고르면 가족에도 더해지는지
- 링크로 들어온 기기에서, 보드에 없는 외할아버지는 ‘더하기’로, 이미 있는 외할머니는 목록에만 나오는지

## 정리

- 고른 항목을 **번호로 기억**하는 화면은 목록이 바뀌면 조용히 틀립니다. 기본 선택은 이름으로 찾고, 사용자가 더하는 항목이 있다면 공용 목록을 **복사한 목록**에 붙입니다.
- 사용자가 쓴 단어 뒤에 조사를 붙인다면, 고정 문구 대신 **받침을 보고 고르는 함수** 하나로 모읍니다.
- 양식 안의 입력 칸에서 Enter를 다룰 때는 `isComposing`으로 **한글 조합 중의 Enter**를 걸러 냅니다.
- 사용자가 쓴 글자가 다른 사람의 화면에 그려진다면, 넣기 전에 반드시 이스케이프하고 길이도 제한합니다.
