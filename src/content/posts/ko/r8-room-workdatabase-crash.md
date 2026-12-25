---
title: "디버그에선 멀쩡, Play에서 받으면 바로 종료 — R8이 지운 WorkManager의 Room DB 생성자"
description: 성경&찬양 1.7.0을 Play에서 설치하자 앱이 켜지자마자 꺼졌습니다. 범인은 광고 SDK가 쓰는 WorkManager의 데이터베이스였고, 출시 빌드의 코드 축소가 리플렉션으로만 쓰이는 생성자를 지운 탓이었습니다. keep 규칙 한 줄로 고친 1.7.1의 기록입니다.
date: 2026-12-25
category: deploy
project: bible-praise
order: 31
draft: false
---

## 들어가며

성경&찬양 1.7.0은 정식 출시를 위한 버전이었습니다. 영어 성경(WEB · ASV)을 넣고, 앱을 시작할 때만 나오는 AdMob 광고를 붙였습니다. 개발하면서 디버그 빌드로 여러 번 확인했고, 문제없이 돌았습니다.

그런데 Play에서 받은 1.7.0을 갤럭시 탭에서 실행하자 **켜지자마자 꺼졌습니다.** 화면이 뜨기도 전에 종료라 앱 안에서 할 수 있는 것이 없었습니다.

## 1. 로그: WorkDatabase를 만들 수 없다

종료 직전 로그에 이 줄이 있었습니다.

```
Failed to create an instance of androidx.work.impl.WorkDatabase
```

이 앱은 WorkManager를 직접 쓰지 않습니다. 그런데도 WorkManager가 나온 이유는 이렇습니다.

- **AdMob SDK(`google_mobile_ads`)가 내부에서 WorkManager를 씁니다.** 1.7.0에서 광고를 처음 붙이면서 함께 들어왔습니다.
- WorkManager는 앱이 시작할 때 `androidx.startup`으로 **자동 초기화**됩니다. 앱 코드가 한 줄도 실행되기 전입니다.
- WorkManager는 작업 목록을 **Room 데이터베이스**(`WorkDatabase`)에 저장하고, 초기화할 때 이 DB를 엽니다.

즉, 광고를 띄우기도 전에 앱 시작 단계에서 WorkManager의 DB를 만들다 실패한 것입니다.

## 2. 원인: 리플렉션으로만 쓰이는 생성자를 R8이 지움

Room은 `@Database`가 붙은 추상 클래스(`WorkDatabase`)를 보고, 컴파일할 때 실제 구현 클래스 `WorkDatabase_Impl`을 만들어 둡니다. 그리고 실행할 때는 이 구현 클래스를 **이름으로 찾아 리플렉션으로 생성**합니다.

```java
// Room이 하는 일을 단순화하면
Class<?> impl = Class.forName("androidx.work.impl.WorkDatabase_Impl");
Object db = impl.getDeclaredConstructor().newInstance();
```

여기서 출시 빌드의 **R8**이 끼어듭니다. Flutter는 출시 빌드(`flutter build appbundle --release`)에서 R8 코드 축소를 켭니다. R8은 코드를 따라가며 **아무도 부르지 않는 클래스와 생성자를 지웁니다.** `WorkDatabase_Impl`의 생성자는 코드 어디에서도 직접 `new`로 부르지 않고 문자열 이름으로만 찾으니, R8 눈에는 “안 쓰는 생성자”입니다.

그래서 출시 빌드에서만 생성자가 사라지고, Room이 리플렉션으로 만들려다 실패해 앱이 시작하자마자 종료됐습니다.

| | 디버그 빌드 | 출시 빌드 |
|---|---|---|
| R8 코드 축소 | 꺼짐 | 켜짐 |
| `WorkDatabase_Impl` 생성자 | 남아 있음 | 지워짐 |
| 결과 | 정상 실행 | 시작 즉시 종료 |

보통 이런 라이브러리는 자기 keep 규칙을 함께 실어 보내므로 따로 챙길 일이 없습니다. 하지만 이번에는 규칙이 이 생성자를 지켜 주지 못했습니다. 정확히 어느 쪽 규칙에 틈이 있었는지는 확인하지 못했고, 앱 쪽에서 막는 것으로 해결했습니다.

## 3. 해결: keep 규칙 한 줄

`android/app/proguard-rules.pro`를 새로 만들어 규칙을 넣었습니다.

```
# Google Mobile Ads가 쓰는 WorkManager의 Room DB는 리플렉션으로 생성된다.
# R8이 WorkDatabase_Impl을 지우면 출시 빌드가 시작하자마자 종료된다 (1.7.0 빌드 24).
-keep class * extends androidx.room.RoomDatabase { <init>(); }
```

- `class * extends androidx.room.RoomDatabase`: Room 데이터베이스를 상속한 **모든 클래스**. `WorkDatabase_Impl`만 콕 집지 않은 것은, 다른 라이브러리가 Room DB를 쓰게 되어도 같은 일이 생기지 않게 하려는 것입니다.
- `{ <init>(); }`: 그중 **인자 없는 생성자**만 지킵니다. 클래스 전체를 지키지 않으니 코드 축소 효과는 거의 그대로입니다.
- 파일 이름이 `proguard-rules.pro`이고 `android/app/` 안에 있으면 **Flutter Gradle 플러그인이 자동으로 읽습니다.** `build.gradle.kts`를 따로 고치지 않았습니다.

## 4. 검증: 같은 오류를 먼저 재현

고쳤다고 바로 올리지 않고, 에뮬레이터에서 **출시 빌드**로 두 번 실행했습니다.

1. 규칙 **없이**: Play에서 받은 것과 같은 `WorkDatabase` 오류로 종료되는지 → 재현됨
2. 규칙을 **넣고**: 정상으로 켜지는지 → 정상 실행

먼저 같은 오류를 재현해 두어야 “규칙 덕분에 고쳐졌다”고 말할 수 있습니다. 재현 없이 규칙만 넣고 정상이면, 원래 문제가 그 환경에서 안 나는 것인지 구분이 안 됩니다.

이후 1.7.1(빌드 25)을 프로덕션 트랙에 100% 출시로 제출했고, 승인 뒤 Play에서 받은 1.7.1이 정상 작동하는 것을 확인했습니다.

## 5. 왜 놓쳤나

돌아보면 원인은 단순했습니다. **출시 전에 출시 빌드를 실행해 보지 않았습니다.** 디버그 빌드는 R8을 거치지 않으니, 코드 축소로 생기는 문제는 디버그로는 절대 보이지 않습니다.

광고 SDK처럼 앱이 시작할 때 스스로 초기화되는 라이브러리를 새로 붙였다면 더 그렇습니다. 앱 코드를 바꾸지 않았어도, 앱의 시작 과정이 바뀌기 때문입니다.

## 정리

- 앱 코드가 실행되기도 전에 종료된다면, `androidx.startup`으로 **자동 초기화되는 라이브러리**(WorkManager 등)를 의심합니다.
- Room은 구현 클래스를 **리플렉션으로** 만듭니다. 리플렉션으로만 쓰이는 생성자는 R8이 “안 쓰는 코드”로 보고 지울 수 있습니다.
- 고칠 때는 클래스 전체가 아니라 필요한 생성자만 지키는 keep 규칙으로 좁게 막습니다.
- 고친 뒤에는 **규칙 없이 재현 → 규칙 넣고 정상**을 둘 다 확인합니다.
- 출시 전에는 반드시 **출시 빌드**를 실기기나 에뮬레이터에서 실행해 봅니다. 특히 새 SDK를 붙인 버전이라면.
