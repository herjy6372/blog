---
title: 가족 코드만 알면 누구나? — Firestore 규칙으로 ‘우리 가족만’ 보는 보드 만들기
description: 거실 태블릿용 가족 보드를 익명 로그인 + 가족 코드로 만들었다가, 규칙 테스트로 ‘코드만 알면 누구나 읽고 바꿀 수 있다’는 걸 발견하고 구글 로그인 · 가족 계정 목록 · 자기 계정만 추가 · 내보내기 규칙으로 바꾼 기록입니다.
date: 2026-12-05
category: security
project: family-board
order: 17
draft: false
---

## 문제 상황

‘언제 와요?’는 거실 태블릿에 띄워 두는 가족 상태 보드입니다. 엄마 · 아빠 · 할머니 · 아이들이 지금 어디 있는지, 언제 오는지를 보여 주고, 휴대폰에서 상태를 바꾸면 모든 기기에 바로 반영됩니다.

가족 보드 하나는 Firestore 문서 하나(`familyBoards/{가족코드}`)입니다. 처음에는 **익명 로그인 + 8자리 가족 코드**로 기기를 연결했습니다. 가족 코드가 곧 비밀번호인 셈이었죠.

규칙 테스트를 쓰다가 문제를 발견했습니다. 규칙이 사실상 “로그인만 했으면 통과”라서, **가족 코드를 아는 사람은 누구나** 다른 가족의 보드를 읽고 바꿀 수 있었습니다. 코드는 링크로 주고받으니 언제든 새어 나갈 수 있습니다. 가족의 위치와 귀가 시간은 꽤 민감한 정보입니다.

## 원칙: 코드는 ‘초대장’, 열쇠는 ‘계정’

1. **구글 로그인만** 받습니다. 익명 로그인은 기기를 바꾸면 사라져 ‘누구인지’를 묶어 둘 수 없습니다.
2. 보드 문서에 이 보드를 쓰는 **계정 목록**(`uids`)을 두고, 목록에 있는 계정만 읽고 씁니다.
3. 가족 코드를 아는 사람은 **자기 계정 하나만** 목록에 더할 수 있습니다. 코드는 들어오는 방법일 뿐 그 자체로 데이터를 보여 주지 않습니다.
4. 가족이 **내보낸 계정은 코드로도 다시 못 들어오게** 합니다. 잃어버린 휴대폰을 대비한 기능입니다.

## 규칙

```
function member()  { return request.auth.uid in resource.data.uids; }
function banned()  { return request.auth.uid in resource.data.get('banned', {}); }

// 가족 코드를 아는 사람이 자기 계정 하나만 더하는 변경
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

핵심은 `joiningSelf()`입니다. 가족이 아닌 사람이 보낼 수 있는 변경을 **딱 한 모양**으로 묶었습니다.

- 바뀐 필드는 `uids`와 `accounts`뿐이어야 합니다. 보드 내용(가족 · 일정)은 건드릴 수 없습니다.
- 변경 뒤의 `uids`는 **이전 목록 + 내 uid**와 정확히 같아야 합니다. 다른 사람을 끼워 넣거나 기존 가족을 빼는 것은 안 됩니다.
- `accounts`(설정 화면에 보여 줄 이름 · 이메일)도 내 항목만 바뀌어야 합니다.

앱 쪽에서는 `arrayUnion`으로 내 uid 하나만 더합니다.

```js
await updateDoc(ref(code), { uids: arrayUnion(uid), [`accounts.${uid}`]: account });
```

## 잘 놓치는 구멍들

- **목록 조회(list)**: `get`만 막으면 안 됩니다. 컬렉션 전체를 조회하면 코드 없이도 보드가 보입니다. 그래서 `list`는 `where('uids', 'array-contains', 내 uid)` 쿼리일 때만 통과하도록 했습니다. Firestore는 규칙을 쿼리 결과 전체에 대해 증명할 수 있을 때만 허용하므로, 다른 쿼리는 통째로 거부됩니다. 덕분에 ‘내 가족 보드’ 목록 화면도 안전하게 만들었습니다.
- **잠금 풀기**: 가족이 `uids`를 지워 버리면 예전 보드처럼 열린 상태가 됩니다. `keepsUids()`로 변경 뒤에도 `uids`가 비어 있지 않은 목록이게 했습니다.
- **예전 보드**: `uids`가 없는 기존 보드는 데이터를 버리지 않고, **처음 로그인한 가족이 들어올 때** `uids`가 생기며 잠기도록 했습니다.
- **삭제**: 실수 한 번으로 가족의 기록이 사라지지 않게 문서 삭제는 막았습니다. ‘나가기’는 이 기기에서만 연결을 끊습니다.

## 검증: 에뮬레이터에서 39가지 경우

규칙은 눈으로 보면 맞아 보여서, `@firebase/rules-unit-testing`으로 Firebase 에뮬레이터에서 직접 시도해 봤습니다.

- 가족이 아닌 계정의 읽기 · 쓰기 · 컬렉션 조회 → 거부
- 코드를 아는 사람이 자기 계정 추가 → 허용, **다른 사람 uid 추가 · 보드 내용 변경을 함께 보내기** → 거부
- 가족이 `uids`를 비우기 · 문서 삭제 → 거부
- 내보낸 계정의 재입장 → 거부, 다시 허용한 뒤 → 허용
- 익명 로그인 · 예전 보드 잠금

화면 쪽은 Playwright로 두 기기에 서로 다른 계정으로 로그인해, 한쪽이 다른 쪽을 내보내면 그 기기가 바로 보드를 잃는지까지 확인했습니다(25개 검사).

여담으로, 처음 테스트를 돌렸을 때 규칙 파일 저장이 실패한 줄 모르고 **옛 규칙을 검사**했는데, 그 결과가 바로 “열려 있다”였습니다. 테스트가 있었기에 발견한 문제였습니다.

## 배운 점

- “동기화된다”와 “우리 가족만 본다”는 다른 문제입니다. 공유용 코드는 **초대장**으로만 쓰고, 권한은 **계정**에 묶어야 합니다.
- 규칙은 “허용할 변경의 모양”을 좁게 적을수록 안전합니다. `diff().affectedKeys().hasOnly()`와 집합 비교가 그 도구였습니다.
- 규칙도 코드처럼 테스트해야 합니다. 특히 `list` 같은 ‘다른 길’을 꼭 시험해 보세요.
