---
title: PR은 머지했는데 사이트는 그대로 — 배포된 코드가 GitHub와 달랐던 이유
description: 머지한 변경이 사이트에 보이지 않아, 배포된 파일을 GitHub의 버전들과 하나씩 비교해 원인을 찾고, 라이브 파일로 Mac의 작업을 되살려 합친 뒤 GitHub Actions 배포로 재발을 막은 기록입니다.
date: 2026-12-06
category: deploy
project: family-board
order: 19
draft: false
---

## 문제 상황

‘언제 와요?’ 가족 보드에서 예시 보드 기능을 없애는 PR을 머지하고, Mac에서 `firebase deploy --only hosting`으로 배포했습니다. 그런데 사이트를 열어 보니 **없앤 버튼이 그대로** 있었습니다.

처음에는 브라우저 캐시를 의심했습니다. 이 앱은 오프라인용 서비스 워커를 쓰기 때문에, 새로고침 한두 번으로는 예전 파일이 남아 있을 수 있습니다. 하지만 다시 배포해도, 새로고침을 해도 결과는 같았습니다.

## 1. 추측 대신 비교하기

“캐시겠지”, “배포가 덜 됐겠지” 하고 넘어가지 않고, **사이트에 실제로 올라가 있는 파일**을 받아서 GitHub의 각 버전과 비교했습니다. 이 앱은 빌드 과정이 없는 정적 사이트라서, 서버의 파일이 곧 소스 파일입니다.

```bash
for f in js/app.js js/store.js sw.js css/style.css; do
  live=$(curl -s https://<사이트 주소>/$f | sha1sum | cut -c1-10)
  main=$(git show origin/main:$f | sha1sum | cut -c1-10)
  echo "$f live=$live main=$main"
done
```

> 위는 확인에 쓴 명령을 단순하게 정리한 것입니다.

결과는 이상했습니다. `js/app.js`의 해시가 **`main`과도, 그 이전 어떤 커밋과도 맞지 않았습니다.** 마지막 수정 시각을 보니 방금 배포한 것이 맞았습니다. 즉 “배포가 안 된 것”이 아니라 “**GitHub에 없는 코드가 배포된 것**”이었습니다.

## 2. 무엇이 올라갔는지 알아내기

라이브 파일과 커밋들을 `diff`로 비교하니, 공통 조상 커밋에서 가장 적게 달랐습니다. 차이는 이랬습니다.

- 로그인 오류 안내를 보완한 코드 (팝업 차단, 비공개 모드 안내 등)
- 서비스 워커 캐시 이름 `v3` → `v4`
- 탭 막대 CSS 한 줄

모두 **Mac에서 작업했지만 커밋하지 않은** 변경이었습니다. 반대로 GitHub에서 머지한 두 PR은 들어 있지 않았습니다.

원인은 두 가지가 겹친 것이었습니다.

1. Mac 폴더에 커밋하지 않은 수정이 있으면, 같은 파일을 바꾸는 `git pull`은 “Your local changes would be overwritten…” 오류를 내고 멈춥니다. 이번에도 GitHub의 변경이 Mac 폴더에 합쳐지지 않은 상태였습니다.
2. `firebase deploy`는 **커밋이 아니라 지금 폴더에 있는 파일**을 올립니다. 그래서 합쳐지지 않은 폴더가 그대로 배포됐습니다.

> `git push`와 달리 `firebase deploy`는 git을 전혀 보지 않습니다. 작업 폴더가 곧 배포 대상입니다.

## 3. 라이브 파일로 Mac의 작업을 되살려 합치기

Mac의 작업은 GitHub 어디에도 없었지만, **사이트에는 그대로 올라가 있었습니다.** 빌드가 없는 정적 사이트라 라이브 파일이 곧 Mac의 소스입니다. 그래서 세 버전으로 3-way 병합을 할 수 있었습니다.

| 역할 | 버전 |
|---|---|
| 공통 조상 (base) | Mac 작업이 시작된 커밋 |
| 우리 쪽 (ours) | GitHub `main` (머지한 PR 포함) |
| 상대 쪽 (theirs) | 라이브 사이트 파일 (= Mac 작업) |

```bash
git show <base>:js/app.js > app.base
cp js/app.js app.ours
curl -s https://<사이트 주소>/js/app.js > app.theirs
git merge-file -p app.ours app.base app.theirs > js/app.js
```

네 파일 모두 **충돌 없이** 합쳐졌습니다. 합친 결과에 Mac의 로그인 개선과 캐시 `v4`가 있고, 없앤 예시 보드 코드는 없는지 확인했습니다. 그다음 브라우저로 첫 화면과 예전 링크(`?demo=1`)를 열어 동작도 확인했습니다.

이 결과를 PR로 머지한 뒤, Mac 폴더는 `git reset --hard origin/main`으로 GitHub과 똑같이 맞추고 다시 배포했습니다. Mac에만 있던 변경은 이미 PR에 들어 있어서 잃는 것이 없었습니다. 배포 후 다시 해시를 비교하니, 사이트의 파일 12개가 모두 `main`과 같았습니다.

## 4. 기능을 없앨 때 남는 데이터

이번에 없앤 예시 보드는 브라우저의 `localStorage`에 데이터를 남기는 기능이었습니다. 코드만 지우면, 예전에 예시 보드를 열어 본 기기는 **더 이상 없는 보드를 계속 열려고** 합니다.

그래서 앱이 시작할 때 예전 예시 보드의 흔적이 있으면 지우고 첫 화면으로 보내도록 했습니다.

```js
async function start() {
  S.code = storage.get(LS.code);
  S.me = storage.get(LS.me);
  // 예시 보드 기능은 없앴습니다. 예전에 이 기기에 저장된 예시 보드는 지우고 처음 화면으로
  if (S.code && isDemoCode(S.code)) {
    leaveFamily(true);
    return;
  }
  // ...
}
```

이 정리 코드는 직접 재현해서 확인했습니다. **이전 버전**으로 예시 보드를 열어 브라우저에 데이터를 남기고, 그 저장 데이터를 그대로 옮긴 브라우저로 **새 버전**을 열었습니다. 저장 항목 세 개가 모두 지워지고 첫 화면이 나왔고, 다시 새로고침해도 같았습니다.

## 5. 다시 일어나지 않게: 배포는 `main`에서만

근본 원인은 “배포가 **사람의 작업 폴더**에서 일어난다”는 점이었습니다. 그래서 `main`에 변경이 들어오면 GitHub Actions가 배포하도록 바꿨습니다. 이렇게 하면 사이트에는 항상 **커밋된 코드만** 올라갑니다.

```yaml
jobs:
  deploy:
    runs-on: ubuntu-latest
    env:
      HAS_KEY: ${{ secrets.FIREBASE_SERVICE_ACCOUNT_FAMILY_BOARD_F3DFE != '' }}
    steps:
      - name: 서비스 계정 키 확인
        if: env.HAS_KEY != 'true'
        run: echo "::notice::서비스 계정 키가 없어 배포를 건너뜁니다."

      - uses: actions/checkout@v4
        if: env.HAS_KEY == 'true'

      - name: Firebase Hosting 배포
        if: env.HAS_KEY == 'true'
        uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: ${{ secrets.GITHUB_TOKEN }}
          firebaseServiceAccount: ${{ secrets.FIREBASE_SERVICE_ACCOUNT_FAMILY_BOARD_F3DFE }}
          projectId: family-board-f3dfe
          channelId: live
```

서비스 계정 키는 GitHub Secret에만 두고, 권한은 **Firebase 호스팅 관리자**와 **API 키 뷰어** 두 개로 좁혔습니다. 키를 등록하기 전에는 워크플로가 실패로 표시되지 않고, 배포를 건너뛴다는 안내만 남기도록 했습니다.

## 배운 점

- “배포했는데 안 바뀐다”에는 **캐시**와 **다른 코드가 배포됨**이라는 전혀 다른 두 원인이 있습니다. 라이브 파일의 해시를 커밋과 비교하면 몇 초 만에 구분할 수 있습니다.
- `firebase deploy` 같은 도구는 git이 아니라 **작업 폴더**를 올립니다. `git pull`이 실패한 것을 못 보고 지나가면, 머지한 변경 없이 배포됩니다.
- 빌드가 없는 정적 사이트라면 **라이브 파일이 곧 소스**입니다. 잃어버린 줄 알았던 작업을 되살릴 수 있는 마지막 백업이 되기도 합니다.
- 기능을 지울 때는 코드뿐 아니라 **사용자 기기에 남은 데이터**까지 정리해야 합니다.
- 가장 확실한 예방은 배포를 사람의 손에서 떼어 내는 것입니다. **`main`에 있는 것만 배포되게** 만들면 이런 일은 구조적으로 생기지 않습니다.
