---
title: 앱 안에서 계정 삭제 만들기 — 재인증 먼저, 지우는 순서가 중요한 이유
description: Firebase는 계정 삭제에 최근 로그인을 요구합니다. Google로 다시 인증한 뒤 서버 백업 → 계정 → Google 연결 순서로 지워, 반만 지워진 상태가 생기지 않게 한 기록입니다.
date: 2026-12-02
category: security
project: bible-praise
order: 15
draft: false
---

## 문제 상황

‘성경&찬양’은 Google로 로그인하면 즐겨찾기·콘티·태그·필기·형광펜·읽기표 진도를 Firestore에 백업합니다. 그런데 **로그아웃해도** 서버의 백업 문서(`users/{uid}`)와 Firebase 로그인 계정은 그대로 남았습니다. 지우려면 개발자에게 이메일로 요청해야 했습니다.

Google Play와 App Store는 계정을 만들 수 있는 앱에 **앱 안에서 계정을 삭제하는 방법**을 요구합니다. 그래서 1.6.4에서 설정 화면에 [계정 삭제] 버튼을 넣었습니다.

## 그냥 `user.delete()`를 부르면 안 되는 이유

Firebase Auth는 보안상 **최근에 로그인한 사용자만** 계정을 지울 수 있게 합니다. 로그인한 지 오래된 상태에서 바로 `delete()`를 부르면 이런 오류가 납니다.

```text
[firebase_auth/requires-recent-login]
```

이 오류를 받고 나서야 재로그인을 시키면 더 큰 문제가 생깁니다. 백업 문서를 먼저 지운 뒤 계정 삭제가 실패하면, **백업은 사라졌는데 계정은 남은** 어중간한 상태가 됩니다.

## 해결: 재인증을 맨 앞에

순서를 이렇게 정했습니다.

1. **Google로 다시 인증** (`reauthenticateWithCredential`)
2. Firestore **백업 문서 삭제**
3. Firebase **계정 삭제**
4. Google **연결 해제** (`disconnect`)

```dart
Future<void> deleteAccount() async {
  final user = _auth.currentUser;
  if (user == null) return;
  syncing.value = true;
  try {
    // 1. 재인증 — 여기서 실패하면 아무것도 지우지 않는다
    final googleUser = await GoogleSignIn.instance.authenticate();
    final credential = GoogleAuthProvider.credential(
      idToken: googleUser.authentication.idToken,
    );
    await user.reauthenticateWithCredential(credential);

    await _userDoc().delete(); // 2. 서버 백업
    await user.delete();       // 3. 로그인 계정
    try {
      await GoogleSignIn.instance.disconnect(); // 4. Google 연결
    } catch (_) {
      // 계정은 이미 지워졌으므로 연결 해제 실패는 무시
    }
  } finally {
    syncing.value = false;
  }
}
```

### 왜 이 순서인가

- **재인증이 첫 번째**: 로그인 창을 닫거나 실패하면 예외가 나서 아래 줄이 하나도 실행되지 않습니다. “아무것도 안 지워짐”이 “반만 지워짐”보다 훨씬 안전합니다.
- **문서가 계정보다 먼저**: Firestore 보안 규칙은 본인만 자기 문서를 지울 수 있게 되어 있습니다(`allow read, delete: if isOwner(userId)`). 계정을 먼저 지우면 더 이상 “본인”임을 증명할 수 없어 문서를 지울 수 없게 됩니다. 규칙은 이미 본인 삭제를 허용하고 있어서 바꿀 필요가 없었습니다.
- **연결 해제는 마지막, 실패해도 무시**: 이 시점엔 지워야 할 데이터가 모두 지워졌습니다. 연결 해제가 실패해도 Google 쪽에 앱 연결 기록이 남을 뿐 사용자 데이터는 없으므로, 오류를 보여 주지 않고 삭제 완료로 안내합니다.

## 사용자 쪽 안내

버튼을 누르면 확인 창에서 세 가지를 먼저 알립니다.

- 서버 백업과 로그인 계정이 지워지고 **되돌릴 수 없다**
- **이 기기에 저장된 데이터는 남는다**
- 확인을 위해 **Google 로그인을 한 번 더** 한다

재인증 중 생길 수 있는 경우는 각각 다르게 처리했습니다.

| 상황 | 예외 | 화면 |
|---|---|---|
| 로그인 창을 닫음 | `GoogleSignInException` (`canceled`) | 아무 안내 없이 취소 |
| Google 로그인 자체가 실패 | `GoogleSignInException` (그 밖의 코드) | “Google 로그인에 실패해 계정을 삭제하지 못했습니다” |
| 다른 Google 계정을 고름 | `FirebaseAuthException` (`user-mismatch`) | “현재 로그인한 계정과 같은 Google 계정을 선택해 주세요” |
| 그 밖의 실패 | 그 외 | “계정 삭제 실패: …” |

`user-mismatch`는 지금 로그인한 계정과 다른 계정으로 재인증하려 할 때 Firebase가 알려 줍니다. 덕분에 실수로 다른 사람 계정을 지우는 일도 생기지 않습니다.

## 함께 바꾼 것

- **개인정보처리방침**: 앱에서 계정을 삭제하면 서버 데이터가 즉시 파기된다는 내용, 국외 이전 데이터의 보유 기간을 “계정을 삭제하거나 삭제를 요청할 때까지”로, 직접 지우는 방법(설정 → 계정 삭제)을 추가했습니다.

## 배운 점

- 되돌릴 수 없는 작업은 **실패할 수 있는 단계를 맨 앞에** 둡니다. 실패하면 아무것도 바뀌지 않게 만드는 것이 가장 단순한 안전장치입니다.
- 지우는 순서는 **권한이 필요한 것부터**입니다. 계정이 사라지면 그 계정으로만 지울 수 있던 데이터는 남게 됩니다.
- 사용자가 창을 닫은 것은 오류가 아닙니다. 취소에 오류 문구를 띄우지 않는 것도 사용성의 일부입니다.
