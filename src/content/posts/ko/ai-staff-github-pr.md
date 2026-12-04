---
title: AI 직원에게 GitHub를 맡기기 — 쓰기 권한은 주되 main은 못 건드리게
description: 가상 오피스의 AI 개발 직원이 실제 저장소를 읽고 PR을 올리게 하면서, 도구를 3개로 좁히고 서버에서 저장소·경로를 막고 항상 새 브랜치 + PR로만 제안하게 한 기록입니다.
date: 2026-12-04
category: security
project: ai-office
order: 16
draft: false
---

## 문제 상황

‘TeraBlack 스쿨 오피스’는 2D 픽셀 학교 캠퍼스에서 AI 직원 21명에게 일을 맡기는 웹앱입니다. 직원은 Claude API의 도구 호출로 업무 게시판을 바꾸고 결과물을 저장합니다.

그런데 개발 부서 직원에게 “완료 버튼 색 바꿔 줘”라고 하면, 직원은 **코드 예시만 보여 줄 뿐** 실제 앱은 그대로였습니다. 직접 써 보니 “직원이 정말 일을 하는 건가?”라는 의문이 들었습니다. 그래서 개발 직원이 **실제 GitHub 저장소를 읽고 변경을 제안**하도록 연결하기로 했습니다.

문제는 AI에게 **쓰기 권한**을 준다는 점입니다. 잘못하면 main 브랜치, CI 설정, 서명 키 같은 파일이 바뀔 수 있습니다.

## 원칙: 할 수 있는 일을 먼저 좁힌다

1. **도구는 3개만**: 파일 목록, 파일 읽기, PR 만들기. 머지·삭제·설정 변경 도구는 아예 없습니다.
2. **main에는 절대 쓰지 않는다**: 항상 새 브랜치 `ai-office/<직원>-…`에 커밋하고 PR을 엽니다. 합칠지는 사람이 GitHub에서 정합니다.
3. **서버가 막는다**: 프롬프트로 “하지 마”라고 부탁하는 대신, 허용 저장소와 경로를 서버 코드에서 검사합니다.
4. **누가 쓸 수 있는지도 좁힌다**: 대표 계정 + 개발 부서 직원 + 업무 대화일 때만 도구를 AI에 넘깁니다.

## 서버에서 경로 막기

AI가 어떤 경로를 보내든 서버에서 먼저 거릅니다.

```ts
export function blockedPath(path: string): string | null {
  const p = path.trim();
  if (!p || p.startsWith('/') || p.split('/').some((s) => s === '..' || s === '.' || s === '') || p.includes('\\'))
    return '올바르지 않은 경로예요.';
  if (/^\.github\/workflows\//i.test(p)) return 'GitHub Actions 워크플로는 바꿀 수 없어요.';
  if (/(^|\/)\.env(\.|$)/i.test(p) && !/\.env\.example$/i.test(p)) return '비밀값 파일(.env)은 바꿀 수 없어요.';
  if (/\.(jks|keystore|p12|pem|key)$/i.test(p) || /(^|\/)(google-services\.json|GoogleService-Info\.plist|key\.properties)$/i.test(p))
    return '서명 키·비밀 설정 파일은 바꿀 수 없어요.';
  return null;
}
```

- `..`로 저장소 밖을 가리키는 경로를 거부합니다.
- 워크플로 파일을 막는 이유가 있습니다. 워크플로를 바꿀 수 있으면 CI 안에서 비밀값을 꺼내는 코드를 넣을 수 있습니다.
- 거부된 이유는 도구 오류로 AI에게 돌려줍니다. 그러면 직원이 대표에게 “이 파일은 직접 고쳐 주세요”라고 설명합니다.

저장소도 환경변수 `GITHUB_REPOS`에 적힌 것만 허용하고, 한 PR에 파일 30개, 파일당 300KB, 합계 1MB로 크기를 제한했습니다.

## main을 건드리지 않고 PR 만들기

파일 하나씩 올리는 Contents API 대신 **Git Data API**를 썼습니다. 이렇게 하면 여러 파일을 커밋 하나로 묶을 수 있고, 기본 브랜치 ref는 읽기만 합니다.

```text
GET  /repos/{repo}                    기본 브랜치 이름
GET  /git/ref/heads/{main}            main의 최신 커밋 (읽기만)
GET  /git/commits/{sha}               그 커밋의 트리
POST /git/trees      base_tree + 변경 파일 (삭제는 sha: null)
POST /git/commits    부모 = main 최신 커밋
POST /git/refs       refs/heads/ai-office/seoyeon-…   ← 새 브랜치
POST /pulls          head = 새 브랜치, base = main
```

PR 본문 끝에는 “AI 직원이 만든 변경 제안이니 확인 후 합쳐 주세요”라는 안내를 자동으로 붙입니다. PR 링크는 게임 안 산출물 보관함에도 남습니다.

## 토큰도 최소 권한으로

- **Fine-grained personal access token**을 쓰고, 연동할 저장소만 골랐습니다.
- 권한은 Contents 읽기/쓰기, Pull requests 읽기/쓰기, Metadata 읽기만 줍니다. Workflows · Administration 권한은 주지 않았습니다.
- 토큰은 서버 환경변수에만 두고 브라우저로 보내지 않습니다.

설정하다가 실수도 했습니다. 토큰을 만든 화면을 스크린샷으로 공유해 버린 것입니다. 이렇게 노출된 토큰은 **바로 삭제하고 새로 발급**해야 합니다. 만료 기간도 “없음” 대신 90일로 정했습니다.

## 테스트

실제 GitHub을 건드리지 않도록 **가짜 GitHub API 서버**를 만들어 테스트했습니다. 실제 Claude SDK 요청은 가짜 Claude 서버로 보냈습니다.

- 목록 → 읽기 → PR 흐름 뒤에 **main 파일이 그대로인지** 확인합니다. 새 브랜치에만 변경이 들어가야 합니다.
- 프로 계정, 개발 부서가 아닌 직원, 라운지 잡담에서는 GitHub 도구가 아예 넘어가지 않는지 확인합니다.
- 허용 밖 저장소, 워크플로 변경, 권한 부족(403)은 도구 오류로 돌아오고 브랜치가 생기지 않는지 확인합니다.

## 배운 점

- AI에게 권한을 줄 때 프롬프트의 “하지 마”는 안전장치가 아닙니다. **서버 코드의 차단 규칙과 최소 권한 토큰**이 실제 경계입니다.
- “사람이 최종 승인한다”를 구조로 만드는 가장 쉬운 방법이 **PR**이었습니다. AI는 제안만 하고, 합치는 건 사람입니다.
- 연동한 날, 서연(개발 리드 직원)이 실제 저장소를 읽고 커밋된 Firebase 설정 파일을 짚어 냈습니다. 공개 저장소라면 API 키에 앱 제한을 걸라는 조언까지 했습니다. 이 정도면 “일하는 직원”이라고 해도 될 것 같습니다.
