---
title: "‘Big aunt’ isn't on the list: what it took to mix a custom option into fixed family roles"
description: The family board's role picker gained maternal grandparents and an ‘Other (type your own)’ option. That meant fixing a picker that remembered choices by index, Korean particles that depend on the last syllable, Enter during Korean input, and escaping text the user typed.
date: 2026-12-25
category: deploy
project: family-board
order: 29
draft: false
---

## Introduction

When you create a family board on “언제 와요?” (“When are you coming?”), you pick **family roles** from buttons: mom, dad, grandma, grandpa, uncle, aunts, the kids. Names can be changed later, but at first the chosen role becomes the name.

Families come in many shapes, though. Maternal grandparents were missing, and some roles can't all be listed, like an eldest aunt or an older cousin. So version 1.4.0 added two things:

- **Maternal grandma, maternal grandpa and an uncle by marriage** on the list
- **✏️ Other**: type a role yourself, choose adult or child, and add it

Adding three roles to the list was one line. Adding “type your own” turned up several things to fix.

> Korean has separate words for these relatives (외할머니, 외할아버지, 고모부, 큰이모 …). The app's text is in Korean; it's translated here.

## 1. Copying the fixed list into this setup's own list

The setup screen remembered the chosen family members **by their index in the list**.

```js
// Before: start with PRESETS #0 (mom), #1 (dad) and #7 (eldest child) selected
S.setup = { step: 'create', picked: [0, 1, 7], me: 0, name: '' };
const presets = S.setup.picked.map((i) => PRESETS[i]);
```

Two problems:

- Inserting the maternal grandparents in the middle of the list meant **#7 was no longer the eldest child**. Hard-coded indexes go quietly wrong when the list changes.
- A role typed under Other isn't in the fixed `PRESETS`, so **it has no index**. Putting it in the shared list would leave it there for the next setup too.

So setup now starts by **copying** the fixed list into `opts`, and the default selection **looks roles up by name** instead of by index.

```js
'setup-start': () => {
  const opts = PRESETS.map((p) => ({ ...p }));
  const at = (r) => opts.findIndex((p) => p.role === r);
  S.setup = { step: 'create', opts, picked: [at('엄마'), at('아빠'), at('큰아이')], me: at('엄마'), name: '', other: null };
  renderWelcome();
},
```

A role typed under Other is appended to that copy. If the same role is already there, it's selected instead of added again.

```js
/** Other: one family member from a typed role */
function customPreset(role, kind, i = 0) {
  return { role, kind, emoji: kind === 'kid' ? '🧒' : '🧑', color: COLORS[i % COLORS.length], custom: true };
}

let i = st.opts.findIndex((p) => p.role === o.role);
if (i < 0) { st.opts.push(customPreset(o.role, o.kind, st.opts.length)); i = st.opts.length - 1; }
if (!st.picked.includes(i)) st.picked = [...st.picked, i].sort((a, b) => a - b);
```

Now the screen draws only from `st.opts`, so fixed and typed roles appear **in the same row of buttons, the same way**. Creating the board reads `S.setup.opts[i]` too.

## 2. Picking “Who uses this device?” adds them to the family

Below the family picker is **Who uses this device?**, which used to list only the members picked above. But when creating a board on grandpa's phone, having to pick grandpa above first before he appears below felt backwards.

So a few common roles **always show there, even if not picked above**, and choosing one adds them to the family too.

```js
// Shown under "Who uses this device?" even if not picked as family
const DEVICE_ROLES = ['할아버지', '할머니', '삼촌', '외할아버지', '외할머니'];

'setup-me': (el) => {
  const i = el.dataset.i === 'board' ? 'board' : +el.dataset.i;
  // Choosing someone not picked as family adds them to the family
  if (i !== 'board' && !S.setup.picked.includes(i)) S.setup.picked = [...S.setup.picked, i].sort((a, b) => a - b);
  S.setup.me = i;
  renderWelcome();
},
```

A device that joins through an invite link has the same screen. There, people **already on the board are left out**, since adding the maternal grandma again would make two of her.

```js
DEVICE_ROLES.filter((r) => !members().some((m) => m.name === r))
```

## 3. The right particle for a typed role

Korean attaches particles to the role all over the board: “엄마는 지금” (Mom is now…), “아빠가 퇴근해요” (Dad is heading home), “할머니를 … 뺄까요?” (Remove Grandma …?). The particle depends on whether the last syllable ends in a consonant (has a *batchim*): “큰이모**가**” but “사촌 형**이**”. With only fixed roles, hard-coded text could get by, but for a typed role **you can't know in advance**.

The app already had a small function that picks the particle from the last syllable:

```js
/** Pick a particle by final consonant: josa('엄마','은','는') → '엄마는' */
export function josa(word, withFinal, withoutFinal) {
  const w = String(word || '');
  const code = w.charCodeAt(w.length - 1);
  if (code < 0xac00 || code > 0xd7a3) return w + withoutFinal;
  return w + ((code - 0xac00) % 28 ? withFinal : withoutFinal);
}
```

- Precomposed Hangul syllables run from `가` (0xAC00) to `힣` (0xD7A3), ordered **initial × medial × final**, and there are 28 finals counting “none”. So `(code - 0xAC00) % 28` is 0 exactly when there's no final consonant.
- If the last character isn't Hangul (an English name, a digit, an emoji), it takes the no-final form.

For 1.4.0 I checked every place that needs it: “○○ is now” in the status cell, “○○ is going to work” in trip scenes, “○○ sends” in the message modal and “Remove ○○?” in the confirm dialog all go through this function, so typed roles get particles by the same rule.

## 4. Enter during Korean input

The Other field sits **inside the setup form**. By default, Enter in that field **submits the form**, so trying to add one role could create the whole board. Enter is intercepted and turned into “Add”:

```js
document.addEventListener('keydown', (ev) => {
  // Enter in the Other field = Add (so the setup form isn't submitted)
  const enter = ev.key === 'Enter' && !ev.isComposing && ev.target.dataset?.enter;
  if (enter) { ev.preventDefault(); actions[enter]?.(ev.target); }
});
```

The `!ev.isComposing` matters. Korean is typed with an IME that **composes** letters into syllables, so pressing Enter while the last syllable is still being composed first **finishes the composition**. Reading the value at that moment can, depending on the browser, drop the last syllable or handle the input twice. Enter during composition is skipped; only Enter after composition counts as Add.

Each field says what Enter does in `data-enter`, because the same input appears on the setup screen (`setup-add-other`), under “Who uses this device?” (`add-me-other`) and in Settings → Add family (`add-member-other`).

```js
function otherFormHTML(act = 'setup-add-other') {
  return `<div class="other-form">
    <input class="inp" name="other" maxlength="10" placeholder="e.g. big aunt, older cousin, nanny" autocomplete="off" data-enter="${act}">
    <div class="chips">
      <label class="chip"><input type="radio" name="otherKind" value="adult" checked> Adult</label>
      <label class="chip"><input type="radio" name="otherKind" value="kid"> Child</label>
    </div>
    <button type="button" class="btn" data-act="${act}">Add</button>
  </div>`;
}
```

One more case: typing a role and pressing “Create family board” **without pressing Add**. Losing what you typed would be disappointing, so if the field still has text on submit, it's added before the board is created.

```js
// If a role was typed under Other but Add wasn't pressed, add it anyway
if (S.setup.other && readOther(form)) actions['setup-add-other']();
```

## 5. Never put typed text into HTML as is

The app builds the screen as strings and sets `innerHTML`. With fixed roles only, button labels were values from the code; now they include **text the user typed**. So the setup screen's buttons now wrap it in `esc()`, like the rest of the app, to escape HTML special characters before inserting it.

```js
${st.opts.map((p, i) => `<button type="button" class="chip big …" data-act="setup-toggle" data-i="${i}">${esc(p.emoji)} ${esc(p.role)}</button>`).join('')}
```

Roles are saved on the family board and drawn on **every device** viewing it, so it mattered that text typed on one device can't break another's screen. Length is capped with `maxlength="10"` too, so a long role can't break the row of buttons.

## 6. Tests

I added six Playwright UI tests (36 in total):

- The family picker shows the maternal grandparents and the uncle by marriage
- Typing “big aunt” under Other and pressing **Enter** adds her, and the family name typed above is kept (the form isn't submitted, and a redraw doesn't wipe it)
- “Who uses this device?” shows the maternal grandpa right away, and choosing the maternal grandma adds her to the family
- On a device that joined by link, the maternal grandpa (not on the board) shows as “add”, and the maternal grandma (already there) only in the list

## Takeaways

- A screen that **remembers choices by index** goes quietly wrong when the list changes. Look defaults up by name, and if users can add items, append them to **a copy** of the shared list.
- If particles follow a word the user typed, gather them in **one function that checks the final consonant** instead of fixed text.
- When handling Enter in a field inside a form, filter out **Enter during IME composition** with `isComposing`.
- If typed text is drawn on other people's screens, always escape it before inserting, and cap its length.
