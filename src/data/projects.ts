import type { Lang } from '../i18n';

type Shot = { src: string; ko: string; en: string; wide?: boolean };
type Trouble = { problem: string; solution: string };
type Text = {
  name: string;
  kind: string;
  summary: string;
  desc: string;
  period: string;
  platform: string;
  status: string;
  features: string[];
  troubles: Trouble[];
};

export type Project = {
  slug: string;
  type: 'app' | 'web';
  version?: string;
  code?: string;
  /** true면 코드 링크도 '코드 비공개' 표시도 보이지 않음 */
  hideCode?: boolean;
  live?: { url: string; ko: string; en: string };
  cover: { src: string; wide?: boolean };
  shots: Shot[];
  tags: string[];
  arch?: string;
  ko: Text;
  en: Text;
};

export const PROJECTS: Project[] = [
  {
    slug: 'family-board',
    type: 'web',
    version: '1.5.0',
    live: { url: 'https://family-board-f3dfe.web.app', ko: '가족 보드 만들기', en: 'Create a family board' },
    cover: { src: 'images/familyboard/cover-2.jpg', wide: true },
    shots: [
      { src: 'images/familyboard/phone-2.jpg', ko: '휴대폰 가족 보드', en: 'Family board on a phone' },
      { src: 'images/familyboard/me.jpg', ko: '상태 바꾸기', en: 'Changing my status' },
      { src: 'images/familyboard/roles.jpg', ko: '가족 호칭 고르기 · 기타', en: 'Choosing family roles, or typing your own' },
      { src: 'images/familyboard/trip.jpg', ko: '등교 · 출퇴근 · 장보기 이동 장면', en: 'Going-to-school, commute and shopping scenes', wide: true },
      { src: 'images/familyboard/calendar.jpg', ko: '달력 · 픽업 담당', en: 'Calendar and pick-up duty', wide: true },
      { src: 'images/familyboard/login.jpg', ko: '구글 로그인', en: 'Google sign-in', wide: true },
      { src: 'images/familyboard/accounts.jpg', ko: '함께 쓰는 계정 · 내보내기', en: 'Shared accounts and removal', wide: true },
    ],
    tags: ['Vanilla JS', 'PWA', 'Firestore', 'Firebase Auth', 'Security Rules', 'Firebase Hosting', 'GitHub Actions', 'Playwright'],
    arch: `거실 태블릿 · 휴대폰 · PC (PWA)
   │  변경은 "경로 → 값" 묶음  { 'members.mom.status': … }
   │  구글 로그인 (Firebase Auth)
Cloud Firestore
   └ familyBoards/{가족코드}   가족 보드 하나 = 문서 하나
       members · events · messages …
       uids[]  이 보드를 쓰는 구글 계정
       banned{} 내보낸 계정
보안 규칙  가족 계정만 · 자기 계정만 추가 · banned 차단 · 삭제 금지`,
    ko: {
      name: '언제 와요? 가족 보드',
      kind: '웹앱 · PWA',
      summary: '거실 태블릿 하나로 보는 가족 상태 · 일정 보드',
      desc: '“엄마 언제 와요?”에 거실 태블릿 하나로 답하는 가족 상태 보드입니다. 가족마다 지금 어디 있는지, 언제 오는지, 오늘 일정을 한 화면에 보여 주고, 휴대폰에서 버튼 한 번으로 상태를 바꾸면 모든 기기에 바로 반영됩니다. 구글 로그인한 가족 계정만 보드를 볼 수 있도록 Firestore 보안 규칙을 설계하고 에뮬레이터로 검증했습니다.',
      period: '2026.12',
      platform: '태블릿 · 휴대폰 · PC 웹 (PWA)',
      status: '배포 중 · 코드 비공개',
      features: [
        '가족마다 지금 상태 · “오후 6시 21분에 와요” 도착 진행 막대 · 오늘 일정을 한 줄로',
        '휴대폰에서 상태 버튼과 “10분 뒤 · 1시간 뒤” 버튼으로 바로 바꾸기',
        '달력: 가족 일정, 날마다 픽업 담당, D-day, 아이 루틴, 가족 메시지',
        '거실 보드 모드: 전체 화면, 화면 꺼짐 방지, 밤에는 자동으로 어둡게',
        'Firestore 실시간 동기화: 바뀐 항목만 경로로 보내 동시에 바꿔도 덮어쓰지 않음',
        '구글 로그인 + 보안 규칙: 가족 계정만 읽기 · 쓰기, 가족 코드로는 자기 계정만 추가, 내보낸 계정 차단',
        '홈 화면에 추가: 기기별(아이폰 · 갤럭시 · PC) 안내 창과 앱 설치 버튼, 로그인하면 내 가족 보드 바로 열기',
        '움직이는 그림: 상태가 바뀌면 등교 · 하원 · 출근 · 퇴근 · 장 보러 가기 이동 장면',
        '가족 호칭: (외)할머니 · (외)할아버지 · 삼촌 · 이모 · 고모 · 고모부 · 아이들, 그 밖의 호칭은 ‘기타’로 직접 쓰기',
        '공유하기 두 가지: 가족 초대(웹사이트 + 가족 코드 + 받은 사람이 할 일) · 웹사이트만 알려 주기',
        '규칙 테스트 39개 + Playwright 화면 테스트 40개 (Firebase 에뮬레이터)',
        'main에 올리면 GitHub Actions가 Firebase Hosting에 자동 배포 (배포 전용 서비스 계정, Hosting 권한만)',
      ],
      troubles: [
        {
          problem: '익명 로그인 + 가족 코드 방식이라 코드만 알면 누구나 다른 가족의 보드를 읽고 바꿀 수 있었습니다. 규칙 테스트를 쓰다 발견했습니다.',
          solution: '구글 로그인으로 바꾸고, 문서의 uids에 있는 계정만 읽고 쓰며 코드를 아는 사람은 자기 계정 하나만 더할 수 있게 규칙을 만들었습니다. 39가지 경우를 에뮬레이터에서 검사합니다.',
        },
        {
          problem: '휴대폰에서 구글 로그인을 하면 redirect_uri_mismatch가 났습니다.',
          solution: '로그인 도메인을 배포 주소로 맞춘 뒤 그 주소의 /__/auth/handler를 OAuth 리디렉션 URI에 등록했습니다(원본 칸에는 도메인만).',
        },
        {
          problem: '가족이 많으면 거실 보드 전체 화면에서 아래가 잘렸습니다.',
          solution: 'flex 항목에 min-height: 0을 주고 보드 모드의 크기 규칙을 고쳐 한 화면에 들어오게 했습니다.',
        },
        {
          problem: '자동 배포를 켜자 Firebase 로그인 실패로 배포가 멈췄습니다. 기록에는 Secret 값이 JSON이 아니라는 오류가 남아 있었습니다.',
          solution: '키 파일 내용 대신 복사 명령 글자가 들어가 있었습니다. 파일을 직접 열어 내용을 다시 넣어 해결했고, 배포 계정은 관리자 계정 대신 Hosting 권한만 가진 전용 계정으로 만들었습니다.',
        },
      ],
    },
    en: {
      name: 'When Are You Home? Family Board',
      kind: 'Web app · PWA',
      summary: 'A living-room tablet board for where the family is and when they get home',
      desc: 'A family status board that answers “When is Mom coming home?” from one tablet in the living room. It shows where each family member is, when they will be home and today’s schedule on one screen; a tap on a phone updates every device at once. Firestore security rules, verified on the emulator, make sure only the family’s Google accounts can see the board.',
      period: '2026.12',
      platform: 'Tablet, phone and desktop web (PWA)',
      status: 'Live · source private',
      features: [
        'One row per person: current status, an arrival progress bar (“Home at 6:21 PM”) and today’s events',
        'Change your status from a phone with one tap, plus “in 10 minutes · in an hour” buttons',
        'Calendar with family events, daily pick-up duty, countdowns, kids’ routines and family messages',
        'Living-room mode: full screen, screen kept awake, dimmed automatically at night',
        'Real-time Firestore sync that sends only changed fields by path, so simultaneous edits never overwrite each other',
        'Google sign-in and security rules: only family accounts can read or write, a family code lets you add only yourself, removed accounts stay out',
        'Add to Home Screen: a guide for each device (iPhone, Galaxy, desktop) and an install button; signing in opens your family board straight away',
        'Moving pictures: when a status changes, a short scene plays — off to school, home from kindergarten, to work, home from work, off to the shops',
        'Family roles: grandparents on both sides, uncles, aunts and kids, plus “Other” to type any title you use',
        'Two ways to share: a family invite (website, family code and what to do next) or just the website',
        '39 rules tests and 40 Playwright end-to-end checks on the Firebase emulator',
        'Pushing to main deploys to Firebase Hosting through GitHub Actions (a deploy-only service account with Hosting rights alone)',
      ],
      troubles: [
        {
          problem: 'With anonymous sign-in and a family code, anyone who knew the code could read or change another family’s board. Writing rules tests revealed it.',
          solution: 'Switched to Google sign-in; only accounts in the document’s uids can read or write, and someone with the code can add only their own account. 39 cases run on the emulator.',
        },
        {
          problem: 'Google sign-in on phones failed with redirect_uri_mismatch.',
          solution: 'After pointing the auth domain at the hosting address, registered its /__/auth/handler as an OAuth redirect URI (with only the domain under JavaScript origins).',
        },
        {
          problem: 'With a large family, the bottom of the full-screen living-room board was cut off.',
          solution: 'Gave the flex items min-height: 0 and fixed the sizing rules in board mode so everything fits on one screen.',
        },
        {
          problem: 'Once automatic deploys were switched on, they stopped at a Firebase sign-in error; the log said the secret was not valid JSON.',
          solution: 'The secret held the text of the copy command instead of the key file. Pasting the file contents fixed it, and the deploy runs as a dedicated account with Hosting rights only, not the admin account.',
        },
      ],
    },
  },
  {
    slug: 'ai-office',
    type: 'web',
    version: '0.9.3',
    live: { url: 'https://terablack-school-office.onrender.com', ko: '체험하기 (구글 로그인)', en: 'Try it (Google sign-in)' },
    cover: { src: 'images/aioffice/cover.jpg', wide: true },
    shots: [
      { src: 'images/aioffice/jeju-terminal.jpg', ko: '제주국제공항 터미널 안 (체크인 · 무인 기계 · 도착)', en: 'Inside Jeju International Airport (check-in, kiosks, arrivals)', wide: true },
      { src: 'images/aioffice/manila.jpg', ko: '마닐라 공항 앞 빅토리 라이너 정류장 (바기오행 버스)', en: 'Victory Liner stop outside Manila airport (bus to Baguio)', wide: true },
      { src: 'images/aioffice/citybus.jpg', ko: '다낭 시내버스 정류장 (내릴 정류장 고르기)', en: 'Da Nang city bus stop (pick where to get off)', wide: true },
      { src: 'images/aioffice/auto-work.jpg', ko: '업무 현황판: 올리면 바로 처리 · 하준은 한 업무씩, 다음 업무는 ⏳ 대기', en: 'Work board: handled on post, one task per staff member, the next one waits', wide: true },
      { src: 'images/aioffice/flight-hop.jpg', ko: '마닐라 공항 출국장: 인천 · 제주 · 다낭 · 타이베이로 바로', en: 'Manila departures: straight to Incheon, Jeju, Da Nang or Taipei', wide: true },
      { src: 'images/aioffice/checkin.jpg', ko: '인천공항 체크인 카운터 직원 · 무인 체크인 기계', en: 'Check-in agents and self check-in kiosks at Incheon Airport', wide: true },
      { src: 'images/aioffice/airport.jpg', ko: '인천공항 제1여객터미널 정문 (국내선 · 국제선)', en: 'Main entrance of Incheon Airport Terminal 1 (domestic and international)', wide: true },
      { src: 'images/aioffice/hallasan.jpg', ko: '제주 한라산 정상 · 백록담 (12월 눈꽃)', en: 'Hallasan summit and Baengnokdam crater, Jeju (December snow)', wide: true },
      { src: 'images/aioffice/bsu.jpg', ko: '필리핀 벵궷 주립대학교 (대표 어학연수 2016)', en: 'Benguet State University, the Philippines (owner’s 2016 language course)', wide: true },
      { src: 'images/aioffice/dept.jpg', ko: '🏢 부서 현황 · 팀 지시', en: 'Department board · team orders', wide: true },
      { src: 'images/aioffice/board.jpg', ko: '업무 현황판 · 직원이 처리하기', en: 'Task board · hand off to staff', wide: true },
      { src: 'images/aioffice/staff-walk.jpg', ko: '퇴근 후 교정을 산책하는 직원들', en: 'Staff taking an after-work walk on campus', wide: true },
      { src: 'images/aioffice/kakao.jpg', ko: '업무 시간 밖엔 📱 깨톡으로 일 맡기기', en: 'Sending work by 📱 Kkaetalk after hours', wide: true },
      { src: 'images/aioffice/namsan.jpg', ko: '서울 남산 N서울타워 (밤)', en: 'Namsan Tower, Seoul, at night', wide: true },
      { src: 'images/aioffice/gangneung.jpg', ko: '강릉 일출 전망대 (새벽 5~8시)', en: 'Sunrise deck in Gangneung (5–8 a.m.)', wide: true },
      { src: 'images/aioffice/busan.jpg', ko: '밤의 해운대 해변과 광안대교', en: 'Haeundae beach and Gwangan Bridge at night', wide: true },
      { src: 'images/aioffice/xmas.jpg', ko: '12월 크리스마스 광장', en: 'Christmas plaza in December', wide: true },
      { src: 'images/aioffice/guards.jpg', ko: '청와대 앞 헌병 교대식', en: 'Guard change at the Blue House', wide: true },
      { src: 'images/aioffice/meeting.jpg', ko: '대회의실 전체 회의', en: 'All-hands meeting', wide: true },
      { src: 'images/aioffice/jikji.jpg', ko: '사명대사공원 지도', en: 'Samyeongdaesa Park map', wide: true },
      { src: 'images/aioffice/seoul.jpg', ko: '서울 명동 거리', en: 'Myeongdong, Seoul', wide: true },
      { src: 'images/aioffice/dam.jpg', ko: '밤의 부항댐 출렁다리', en: 'Buhang Dam bridge at night', wide: true },
      { src: 'images/aioffice/mobile.jpg', ko: '휴대폰 화면', en: 'On a phone', wide: true },
    ],
    tags: ['TypeScript', 'React 19', 'Canvas', 'Zustand', 'Hono', 'Claude API', 'GitHub API', 'Neon Postgres', 'Vitest', 'Playwright', 'Render'],
    arch: `브라우저  React 19 UI + Canvas 엔진 (지도 30곳 · 길찾기 · 충돌 · 시민 NPC)
   │  로그인 쿠키 · SSE 스트리밍
Hono 서버
   ├ /api/chat     직원 프롬프트 → Claude 도구 루프
   │   ├ 게시판 도구   업무 등록 · 상태 변경 · 산출물 저장
   │   └ GitHub 도구   목록 · 읽기 · PR   (대표 + 개발 직원만)
   │   └ 손님 대화     request_to_owner 하나만 → 대표 요청함
   ├ /api/requests 손님 요청 (승인 · 반려 · 완료 알림)
   ├ /api/meeting  전체 회의
   └ /api/save     기기 간 기록 합치기 (Neon Postgres)`,
    ko: {
      name: 'TeraBlack 스쿨 오피스',
      kind: '웹앱 · AI 에이전트',
      summary: 'AI 직원 15명이 4개 부서에서 일하는 2D 픽셀 학교 캠퍼스',
      desc: '2D 픽셀 학교 캠퍼스를 걸어 다니며 AI 직원 15명(비서실 · 기획&홍보부 · 웹 개발부 · 앱 개발부, 13개 팀)에게 말을 걸어 일을 맡기는 가상 오피스입니다. 직원은 Claude API의 도구 호출로 업무 게시판을 정리하고 결과물을 저장하며, 웹 · 앱 개발부 직원은 GitHub 저장소를 읽고 PR(변경 제안)까지 올립니다. Claude Code와 함께 기획부터 Render 배포까지 진행했습니다.',
      period: '2026.12',
      platform: 'PC · 모바일 웹 (앱 설치 가능)',
      status: '배포 중 · 코드 비공개',
      features: [
        'Claude API 스트리밍과 도구 루프: 직원이 업무를 등록하고 진행 중 → 검토로 옮기며 결과물을 업무에 묶어 저장',
        '“직원이 처리하기” 버튼 하나로 담당 직원이 업무를 끝까지 처리',
        'GitHub 연동: 새 브랜치 커밋 → PR만 생성, 기본 브랜치 쓰기 금지 · 허용 저장소 · 워크플로/비밀 파일 차단',
        '손님 계정: 대표가 아닌 계정의 부탁은 대표 요청함에 올라가고, 승인해야 업무가 됨 (손님 직원 도구는 요청 올리기 하나뿐)',
        '직접 만든 Canvas 엔진으로 지도 27곳(캠퍼스 · 김천 시내 · 부항댐 · 사명대사공원 · 서울 · 부산 · 강릉 · 인천공항 · 공항 터미널 · 제주 · 필리핀 바기오 · 베트남 다낭 · 대만 타이베이)과 버스 · 기차 · 공항철도 · 비행기 이동',
        '✈️ 서울역 공항철도 직통열차 → 인천국제공항(터미널 안 국내선 · 국제선 출국장) → 제주(한라산 정상 · 백록담) · 필리핀 바기오(벵궷 주립대 · 대표 2016년 어학연수) · 베트남 다낭 · 대만 타이베이, 지역마다 숙소와 대표 여행지',
        '날짜와 시각에 따라 바뀌는 세계: 12월 크리스마스 광장 · 연말 새해 행사장(불꽃놀이), 강릉 새벽 일출, 2시간마다 헌병 교대식, 돌아다니는 시민 NPC',
        '대회의실 전체 회의: 결정 사항과 담당 업무가 게시판에 바로 등록',
        '능동적인 직원: 평일 09~18시 아침 회의 → 회의에서 정한 일을 직접 걸어 다니며 처리, 점심 자율, 저녁 · 주말엔 버스 · 기차로 여행 (순간이동 없음)',
        '웹에서 바로 쓰거나 앱으로 설치(PWA): 기기 · 브라우저별 설치 안내, 카카오톡 등 앱 안 브라우저는 기본 브라우저로 열기',
        '업무 시간 밖에는 📱 깨톡으로 일을 맡기고, 대표 이력을 알려 주는 고정 NPC와 서울 남산타워 · 국립중앙박물관 · 현충원',
        '구글 로그인 · 계정 등급(대표 · 프로 · 일반), PC · 휴대폰 기록 동기화, API 키 없이 도는 DEMO 모드',
        '🏢 부서 현황: 팀마다 설명 · 진행 사항 · 코드 · 다음 진행 사항, 팀에 지시하면 LIVE로 바로 처리 (못 쓰면 DEMO로 바꾸고 이유 안내)',
        '단위 테스트 497개 + Playwright 화면 테스트 92개 (PC · 모바일)',
      ],
      troubles: [
        {
          problem: '정류장 앞에 가도 버스 안내가 뜨지 않았습니다. 상호작용 지점이 걸을 수 없는 지붕 칸 안쪽에 있어 발이 닿지 않았습니다.',
          solution: '지점을 인도 쪽으로 옮기고, 모든 지도의 모든 상호작용 지점에 실제로 설 수 있는 칸이 있는지 검사하는 테스트를 추가했습니다.',
        },
        {
          problem: '부항댐에 도착하자 캐릭터가 꼼짝 못 했습니다. 지도를 옮겨도 이전 지도의 벽(충돌) 정보가 남아 있었습니다.',
          solution: '벽 정보가 어느 지도의 것인지 기억해 지도가 바뀌면 다시 계산하도록 엔진을 고치고, 도착 직후 이동하는 화면 테스트를 추가했습니다.',
        },
        {
          problem: 'AI 직원에게 GitHub 쓰기 권한을 주면 기본 브랜치나 CI 설정, 비밀 파일까지 바뀔 위험이 있었습니다.',
          solution: '도구를 목록 · 읽기 · PR 3개로 좁히고, 서버에서 허용 저장소 · 경로를 검사하며, 항상 새 브랜치와 PR로만 제안하게 했습니다. 합치기는 사람이 결정합니다.',
        },
        {
          problem: '프로 · 일반 계정으로 들어와도 직원이 “대표님”이라 부르며 부탁을 바로 업무로 만들었습니다.',
          solution: '대표가 아닌 계정은 손님으로 대하고, 손님 대화에는 요청 올리기 도구 하나만 넘깁니다. 계정 등급은 서버가 요청마다 확인하고, 대표가 승인해야 업무가 됩니다.',
        },
        {
          problem: '직원이 시간이 되면 다음 장소로 순간이동했고, 회의 시간에도 각자 방에 가만히 있었습니다. 실제 사람처럼 걸어 다니게 하려면 하루 일정과 이동 경로가 맞물려야 했습니다.',
          solution: '하루 계획을 날짜마다 결정적으로 만들고, 장소가 바뀌는 구간마다 출입구 · 버스 · 기차를 잇는 최단 경로를 계산해 그 시간만큼 걷게 했습니다. 엔진은 남은 시간에 맞춰 걷는 속도를 조절하고, 테스트로 하루 내내 한 걸음이 2.5칸을 넘지 않는지(순간이동 없음) 확인합니다.',
        },
        {
          problem: '시민 NPC가 자기 구역을 벗어나는지 보는 테스트가 가끔만 실패했습니다. 길찾기가 목적지는 구역 안이어도 구역 밖으로 돌아가는 길을 고를 때가 있었습니다.',
          solution: '구역 밖을 지나는 길은 고르지 않고 잠깐 쉬었다 다시 찾게 했습니다. 고친 뒤 테스트를 여러 번 반복 실행해 다시 실패하지 않는 것을 확인했습니다.',
        },
      ],
    },
    en: {
      name: 'TeraBlack School Office',
      kind: 'Web app · AI agents',
      summary: 'A 2D pixel school campus where 15 AI staff in 4 departments do the work',
      desc: 'A virtual office on a 2D pixel-art school campus: walk around, talk to 15 AI staff in four departments (secretariat, planning & promotion, web development, app development; 13 teams) and hand them work. Staff use Claude API tool calls to manage the task board and save deliverables, and the web and app developers read GitHub repositories and open pull requests. Planned and shipped to Render together with Claude Code.',
      period: '2026.12',
      platform: 'Desktop and mobile web (installable)',
      status: 'Live · source private',
      features: [
        'Claude API streaming with a tool loop: staff create tasks, move them from in progress to review and attach deliverables',
        'One “Let staff handle it” button sends a task to its owner to finish end to end',
        'GitHub integration: commits go to a new branch and a pull request, never the default branch; allow-listed repos, workflows and secret files blocked',
        'Guest accounts: requests from anyone but the owner go to the owner’s inbox and become tasks only after approval (guest-facing staff have a single tool: file a request)',
        'A hand-built Canvas engine with 27 maps (campus, Gimcheon downtown, Buhang Dam, Samyeongdaesa Park, Seoul, Busan, Gangneung, Incheon Airport and its terminal, Jeju, Baguio, Da Nang, Taipei) and bus, train, airport-rail and flight travel',
        '✈️ Airport express from Seoul Station to Incheon Airport, then flights to Jeju (Hallasan summit), Baguio in the Philippines (Benguet State University, where the owner studied English in 2016), Da Nang and Taipei, each with places to stay and top sights',
        'A world that follows the date and time: a Christmas plaza in December, a New Year venue with fireworks, sunrise over the sea in Gangneung, a guard change every two hours and citizens walking around',
        'All-hands meetings whose decisions and assignments land on the board',
        'Proactive staff: weekday stand-ups at 9, then errands from the meeting done on foot, lunch on their own terms, and bus and train trips in the evenings and at weekends (no teleporting)',
        'Use it on the web or install it as an app (PWA), with install steps for each device and browser and an “open in your browser” button inside in-app browsers',
        'After hours, work goes out by 📱 Kkaetalk; fixed NPCs tell the owner’s story, and Seoul gains Namsan Tower, the National Museum and the National Cemetery',
        'Google sign-in with owner, pro and general tiers, sync between desktop and phone, and a DEMO mode that runs without an API key',
        'Department board: each team’s description, progress, code and next steps; orders to a team run right away in LIVE, and fall back to DEMO with the reason when LIVE is unavailable',
        '497 unit tests and 92 Playwright end-to-end tests (desktop and mobile)',
      ],
      troubles: [
        {
          problem: 'Standing at a bus stop showed no prompt: the interaction point sat inside the shelter roof, on tiles you cannot walk on.',
          solution: 'Moved the point onto the sidewalk and added a test that every interaction point on every map has a standable tile within reach.',
        },
        {
          problem: 'Arriving at Buhang Dam left the character stuck: walls from the previous map were still in place.',
          solution: 'The engine now remembers which map its walls belong to and rebuilds them on a map change; an end-to-end test walks around right after arriving.',
        },
        {
          problem: 'Giving AI staff write access to GitHub risked changes to the default branch, CI settings or secret files.',
          solution: 'Only three tools (list, read, open a PR), server-side checks on repos and paths, and every change goes to a new branch as a pull request. A person decides whether to merge.',
        },
        {
          problem: 'Signed in as pro or general, visitors were still called “boss” and their requests became tasks right away.',
          solution: 'Anyone but the owner is treated as a guest, and guest conversations get only the file-a-request tool. The server checks the account tier on every request, and the owner must approve before anything becomes a task.',
        },
        {
          problem: 'Staff teleported to the next place when the clock said so, and sat still in their rooms during meetings. Walking like real people needed the daily plan and the routes to fit together.',
          solution: 'Each day’s plan is now deterministic, and every change of place gets the fastest route through doors, buses and trains, walked over exactly that time. The engine adjusts walking speed to the time left, and a test checks across the whole day that no single step jumps more than 2.5 tiles.',
        },
        {
          problem: 'A test checking that citizen NPCs stay in their area failed only now and then: pathfinding sometimes chose a detour outside the area even when the goal was inside.',
          solution: 'Paths that leave the area are rejected and the citizen waits briefly before trying again. After the fix the test was run repeatedly to confirm it no longer fails.',
        },
      ],
    },
  },
  {
    slug: 'mytodo',
    type: 'app',
    version: '1.7.2',
    live: { url: 'https://play.google.com/store/apps/details?id=com.terablack.mytodo', ko: 'Google Play에서 받기', en: 'Get it on Google Play' },
    code: 'https://github.com/herjy6372/mytodo',
    cover: { src: 'images/mytodo/feature.png', wide: true },
    shots: [
      { src: 'images/mytodo/home.jpg', ko: '홈 화면', en: 'Home' },
      { src: 'images/mytodo/home-menu.jpg', ko: '홈 메뉴', en: 'Home menu' },
      { src: 'images/mytodo/todo-list.jpg', ko: '할 일 목록', en: 'To-do list' },
      { src: 'images/mytodo/calendar.jpg', ko: '캘린더', en: 'Calendar' },
      { src: 'images/mytodo/graph.jpg', ko: '통계 그래프', en: 'Stats' },
      { src: 'images/mytodo/mood.jpg', ko: '기분 한 줄', en: 'Mood log' },
      { src: 'images/mytodo/ledger.jpg', ko: '가계부', en: 'Ledger' },
      { src: 'images/mytodo/alarm.jpg', ko: '알람 화면', en: 'Alarm' },
      { src: 'images/mytodo/theme-cat.jpg', ko: '고양이 테마', en: 'Cat theme' },
    ],
    tags: ['Flutter', 'Dart', 'Firebase Auth', 'Firestore', 'fl_chart', 'home_widget', 'WidgetKit', 'flutter_quill', 'R8'],
    arch: `lib/
├── models/      user_profile.dart — UserRole enum (등급별 기능 getter)
├── data/        도메인별 Repository (Todo · Ledger · Mood · Profile · …)
├── services/    ad · backup · notification · holiday · permission
├── screens/     23개 화면
└── widgets/`,
    ko: {
      name: '나의 할 일',
      kind: 'Flutter 앱',
      summary: '할 일·캘린더·가계부·기분 기록을 한 앱에서',
      desc: '할 일 관리를 중심으로 캘린더·통계·가계부·기분 기록·알람·메모·타이머·세계시각까지 하나로 관리하는 올인원 라이프 관리 앱입니다. 기능이 늘어날수록 “누가 어떤 기능까지 쓸 수 있는가”를 명확히 하기 위해 5단계 등급별 권한 구조를 처음부터 설계에 넣었고, 10대부터 80대까지 쓰기 쉽도록 큰 글씨 모드와 삭제 되돌리기를 갖췄습니다.',
      period: '2026.04 ~ 진행 중',
      platform: 'Android · iOS',
      status: 'Google Play 정식 출시 (Android)',
      features: [
        '5단계 등급별 권한(RBAC)을 UserRole enum 하나로 관리',
        'R8·Dart 난독화로 신규 설치 크기 19.7MB → 12.1MB (v1.6.2)',
        'Android(RemoteViews)·iOS(WidgetKit) 홈 화면 위젯 9종',
        '1분간 울리는 알람 화면과 1·5·10·30분 다시 울림',
        '메모 글 서식(flutter_quill)과 펜·형광펜·지우개 그림 그리기',
        '큰 글씨 모드·삭제 되돌리기·JSON 백업 파일로 전 연령 사용성 개선',
        '나라별 달력 주말 색 (한국·일본: 토 파랑·일 빨강, 필리핀·베트남: 일요일만, 미국: 구분 없음)',
        'CustomPainter로 그린 홈 화면 KBO 응원단 애니메이션 (10개 구단별 동작, Beta)',
        '광고 영상을 끝까지 보면 24시간 동안 배너 숨김 (v1.7.0)',
      ],
      troubles: [
        {
          problem: 'Play Console에 “DEX 코드 최적화 기준점 미만” 경고가 뜨고 설치 크기가 컸습니다.',
          solution: 'R8 코드·리소스 축소와 Dart --obfuscate --split-debug-info를 적용하고, 리플렉션을 쓰는 플러그인만 keep 규칙으로 보존했습니다. 신규 설치 크기가 약 38% 줄었습니다.',
        },
        {
          problem: '일반 사용자가 자기 users 문서의 role(등급) 필드를 직접 고칠 수 있는 권한 상승 위험이 있었습니다.',
          solution: 'Firestore 보안 규칙에서 role·disabled 필드 수정을 막고, 탈퇴 시 본인 데이터 삭제는 허용되도록 규칙을 다시 정리했습니다.',
        },
        {
          problem: '로컬에서 지운 항목이 클라우드 백업과 병합되며 다시 살아났습니다.',
          solution: '로컬에 없는 원격 문서도 배치 삭제하도록 동기화 로직을 고치고, 변경 2초 뒤 자동 백업되도록 디바운스를 적용했습니다. (동기화는 1.7.0에서 종료)',
        },
      ],
    },
    en: {
      name: 'My To-Do',
      kind: 'Flutter app',
      summary: 'To-dos, calendar, ledger and mood log in one app',
      desc: 'An all-in-one life manager built around to-dos, with a calendar, stats, ledger, mood log, alarms, memos, timers and world clocks. To keep “who can use what” clear as features grew, a five-tier access model was part of the design from day one, and large-text mode and undo-delete make it easy to use from teens to eighties.',
      period: 'Apr 2026 – present',
      platform: 'Android · iOS',
      status: 'Released on Google Play (Android)',
      features: [
        'Five access tiers (RBAC) handled by a single UserRole enum',
        'Fresh install size 19.7 MB → 12.1 MB with R8 and Dart obfuscation (v1.6.2)',
        'Nine home-screen widgets on Android (RemoteViews) and iOS (WidgetKit)',
        'Full-screen alarm that rings for one minute, snooze 1/5/10/30 min',
        'Rich-text memos (flutter_quill) and drawing with pen, highlighter and eraser',
        'Large-text mode, undo delete and JSON backup files for users of all ages',
        'Weekend colours on the calendar follow each country (Korea/Japan: blue Sat, red Sun; Philippines/Vietnam: Sunday only; US: none)',
        'A home-screen KBO cheer squad drawn with CustomPainter, with a move for each of the ten clubs (Beta)',
        'Watch one video ad to the end to hide banners for 24 hours (v1.7.0)',
      ],
      troubles: [
        {
          problem: 'Play Console warned the DEX code was below the optimization threshold, and the app was large.',
          solution: 'Enabled R8 code and resource shrinking plus Dart --obfuscate --split-debug-info, keeping only reflection-based plugins via keep rules. Fresh install size dropped by about 38%.',
        },
        {
          problem: 'A regular user could edit the role field on their own users document: a privilege-escalation risk.',
          solution: 'Firestore rules now block changes to role and disabled, while still letting users delete their own data when they leave.',
        },
        {
          problem: 'Items deleted locally came back after merging with the cloud backup.',
          solution: 'Sync now batch-deletes remote documents that no longer exist locally, and backs up automatically two seconds after a change. (Sync was retired in 1.7.0.)',
        },
      ],
    },
  },
  {
    slug: 'bible-praise',
    type: 'app',
    version: '1.7.1',
    live: { url: 'https://play.google.com/store/apps/details?id=com.terablack.churchpraise', ko: 'Google Play에서 받기', en: 'Get it on Google Play' },
    code: 'https://github.com/herjy6372/churchpraise-app',
    cover: { src: 'images/praise/compare-tablet.jpg', wide: true },
    shots: [
      { src: 'images/praise/compare.jpg', ko: '성경 비교 보기', en: 'Side-by-side translations' },
      { src: 'images/praise/bible-highlight.jpg', ko: '형광펜', en: 'Highlights' },
      { src: 'images/praise/books-ot.jpg', ko: '구약 권 선택', en: 'Old Testament books' },
      { src: 'images/praise/books-nt.jpg', ko: '신약 권 선택', en: 'New Testament books' },
      { src: 'images/praise/select.jpg', ko: '여러 절 선택', en: 'Selecting verses' },
      { src: 'images/praise/reading-plan.jpg', ko: '2027 성경읽기표', en: '2027 reading plan' },
      { src: 'images/praise/hymns.jpg', ko: '새찬송가', en: 'Hymnal' },
      { src: 'images/praise/liturgy.jpg', ko: '예배문', en: 'Liturgy' },
      { src: 'images/praise/file-backup.jpg', ko: '파일로 백업', en: 'Backup to file' },
      { src: 'images/praise/compare-tablet.jpg', ko: '태블릿 가로 비교 보기', en: 'Tablet landscape comparison', wide: true },
    ],
    tags: ['Flutter', 'Dart', 'pdfx', 'CustomPainter', 'MethodChannel', 'Isolate', 'Firebase Auth', 'Firestore'],
    arch: `lib/
├── services/   bible_service (역본 전환 · 장절 검색) · score_service (네이티브 파일 선택기)
│               highlight · reading_plan · tag (마이그레이션) · sync
├── screens/    6탭 홈 · bible_tab · viewer (PDF + 필기) · conti_editor · reading_plan
└── data/       새찬송가 645곡 · 교독문 1~137번`,
    ko: {
      name: '성경&찬양',
      kind: 'Flutter 앱 (구 교회찬양집)',
      summary: '성경 66권과 새찬송가 645곡 악보를 한 앱에',
      desc: '종이 악보집과 여러 앱을 번갈아 쓰던 불편을 덜기 위해 만든 예배 앱입니다. 새찬송가 645곡 악보 뷰어와 필기, 콘티(세트리스트) 관리로 시작해, 성경 66권 오프라인 열람·역본 비교·형광펜·2027 성경읽기표·교독문까지 담은 통합 예배 앱으로 넓혔습니다.',
      period: '2026.06 ~ 진행 중',
      platform: 'Android · iOS',
      status: 'Google Play 정식 출시 (Android)',
      features: [
        '펜·형광펜·지우개·실행 취소 필기를 외부 패키지 없이 CustomPainter로 구현',
        'MethodChannel로 Android(Kotlin)·iOS(Swift) 파일 선택기를 직접 연동해 내 악보 업로드',
        '성경 66권 오프라인 탑재, 개역개정·개역한글·KJV와 퍼블릭 도메인 영어 성경 WEB·ASV 전환, 두 역본 비교 보기',
        'compute()(Isolate)로 큰 성경 JSON을 파싱해 화면 끊김 방지',
        '1,189장을 365일에 나눈 2027 성경읽기표와 진도 체크',
        '즐겨찾기·콘티·태그·형광펜을 Firestore로 백업·복원',
        '로그인 없이 내 악보 파일까지 .zip 하나로 저장하는 파일 백업·복원',
        '찬송가 악보 흑백 재인코딩으로 출시 파일 328.5MB → 304MB, 악보 보기 메모리 약 56% 절감',
        'Google 재인증 후 서버 백업과 로그인 계정을 지우는 앱 내 계정 삭제',
      ],
      troubles: [
        {
          problem: '디버그 빌드에서는 되던 Google 로그인이 Play 스토어에서 받은 앱에서만 실패했습니다.',
          solution: 'Play 앱 서명으로 배포 빌드의 SHA-1이 바뀐 것이 원인이었습니다. Play Console의 앱 서명 SHA-1을 Firebase에 등록하고 google-services.json을 다시 받아 해결했습니다.',
        },
        {
          problem: 'iOS에서만 긴 악보가 아래로 스크롤되지 않았습니다.',
          solution: 'InteractiveViewer의 boundaryMargin이 고정값이었습니다. 실제 PDF 렌더링 높이를 계산해 여백을 동적으로 정했습니다.',
        },
        {
          problem: '“요 3:16”을 검색하면 요엘·요나·요한1서까지 함께 나왔습니다.',
          solution: '약어가 정확히 일치하는 책을 먼저 고르도록 검색 규칙을 고치고, 역본별 검색 테스트를 추가했습니다.',
        },
        {
          problem: '광고를 붙인 1.7.0을 Play에서 받으면 앱이 켜지자마자 종료됐습니다. 디버그 빌드에서는 정상이었습니다.',
          solution: '광고 SDK가 쓰는 WorkManager의 Room DB 생성자를 출시 빌드의 R8이 지운 것이 원인이었습니다. proguard-rules.pro에 생성자 keep 규칙을 넣고, 규칙 없이 재현·넣고 정상을 출시 빌드로 확인했습니다.',
        },
      ],
    },
    en: {
      name: 'Bible & Hymns',
      kind: 'Flutter app (formerly Church Hymnal)',
      summary: 'The whole Bible and 645 hymn scores in one app',
      desc: 'A worship app built to replace juggling paper hymnals and several apps. It began as a viewer for 645 hymn scores with handwriting and set-list management, and grew to include the full Bible offline, translation comparison, highlights, a 2027 reading plan and responsive readings.',
      period: 'Jun 2026 – present',
      platform: 'Android · iOS',
      status: 'Released on Google Play (Android)',
      features: [
        'Pen, highlighter, eraser and undo built with CustomPainter, no packages',
        'Native file pickers on Android (Kotlin) and iOS (Swift) via MethodChannel for your own scores',
        'All 66 books offline, with Korean translations, the KJV and the public-domain WEB and ASV, plus side-by-side comparison',
        'Large Bible JSON parsed with compute() (an Isolate) to avoid dropped frames',
        'A 2027 reading plan spreading 1,189 chapters across 365 days',
        'Favourites, set lists, tags and highlights backed up to Firestore',
        'Backup to a single .zip file without signing in, including your own score files',
        'Hymn scores re-encoded in greyscale: release file 328.5 MB → 304 MB, about 56% less memory when viewing scores',
        'In-app account deletion: re-authenticates with Google, then removes the cloud backup and the sign-in account',
      ],
      troubles: [
        {
          problem: 'Google sign-in worked in debug builds but failed in the app installed from Play.',
          solution: 'Play App Signing re-signs releases, so the SHA-1 differed. Adding Play’s app-signing SHA-1 to Firebase and downloading a fresh google-services.json fixed it.',
        },
        {
          problem: 'Long scores would not scroll down on iOS only.',
          solution: 'InteractiveViewer had a fixed boundaryMargin. The margin is now computed from the rendered PDF height.',
        },
        {
          problem: 'Searching “요 3:16” also matched Joel, Jonah and 1 John.',
          solution: 'Exact abbreviation matches now win first, with per-translation search tests to lock it in.',
        },
        {
          problem: 'Version 1.7.0, which added ads, closed right after launch when installed from Play, though debug builds were fine.',
          solution: 'R8 in the release build had removed the constructor of the WorkManager Room database used by the ad SDK. A keep rule for that constructor in proguard-rules.pro fixed it, verified on release builds: crashes without the rule, runs with it.',
        },
      ],
    },
  },
  {
    slug: 'church-website',
    type: 'web',
    hideCode: true,
    // 접속 정보를 싣지 않는 프로젝트라 실제 화면 대신 그림을 씁니다 (docs/SECURITY.md)
    cover: { src: 'images/church/cover.jpg', wide: true },
    shots: [],
    tags: ['HTML5', 'CSS3', 'JavaScript', 'Firebase Auth', 'Firestore', 'GitHub Pages'],
    arch: `index · intro · history · album        정적 HTML
login · signup · member · admin       Firebase Auth + Firestore
auth-nav.js                           로그인 상태에 따라 메뉴만 전환
images/<연도>/<행사>/NN.jpg           사진 약 1,225장`,
    ko: {
      name: '교회 홈페이지',
      kind: '웹사이트',
      summary: '정적 사이트에 교인 전용 회원제를 더한 교회 홈페이지',
      desc: '예배 안내·교회 소개·연혁·사진 앨범을 담은 정적 웹사이트에 Firebase 기반 교인 전용 회원 시스템(가입·승인·등급·관리자)을 더했습니다. 별도 서버 없이 GitHub Pages만으로 운영하며, 실제 성도 사진이 많은 만큼 개인정보 보호를 우선해 공개 범위를 계속 다시 검토하고 있습니다.',
      period: '2026.08',
      platform: 'Web (GitHub Pages)',
      status: '운영 중',
      features: [
        '서버 없이 정적 HTML 위에 Firebase 회원제(가입·관리자 승인·등급) 결합',
        '사진 약 1,225장을 ~1600px로 줄이고 연도·행사별 폴더로 정리',
        '성경&찬양 앱 비공개 테스트 신청서 (로그인 없이, 같은 계정은 한 번만)',
        '관리자 페이지: 회원 승인, 등급, 공지, 테스트 신청 목록',
        '무료 요금제 안에서 기능 범위 결정 (이미지 첨부 게시판 제외)',
      ],
      troubles: [
        {
          problem: '로그인 없이 받는 테스트 신청서를 아무나 마음대로 채우거나 여러 번 보낼 수 있었습니다.',
          solution: '문서 ID를 소문자 이메일로 쓰고, 규칙으로 허용 필드·형식·서버 시각을 검사해 생성만 허용했습니다. 이미 있는 문서에 쓰면 update로 거절되고, 열람과 삭제는 관리자만 할 수 있습니다.',
        },
        {
          problem: '앨범 사진이 많아 저장소 용량이 커질 위험이 있었습니다.',
          solution: '업로드 전에 sips로 웹용 크기로 줄이고 연도·행사별 폴더 구조로 정리했습니다.',
        },
      ],
    },
    en: {
      name: 'Church Website',
      kind: 'Website',
      summary: 'A static church site with a members-only area',
      desc: 'A static site with service times, history and a photo album, plus a Firebase members-only system (sign-up, admin approval, tiers, admin page). It runs on GitHub Pages with no server. Because it holds many photos of real members, privacy comes first and its visibility is reviewed regularly.',
      period: 'Aug 2026',
      platform: 'Web (GitHub Pages)',
      status: 'Live',
      features: [
        'Firebase membership (sign-up, admin approval, tiers) on top of static HTML',
        'About 1,225 photos resized to ~1600 px and sorted by year and event',
        'A no-login sign-up form for app testers, one entry per account',
        'Admin page: member approval, tiers, notices and tester requests',
        'Scope chosen to fit the free plan (no image-upload board)',
      ],
      troubles: [
        {
          problem: 'A no-login tester form could be filled with anything, or submitted many times.',
          solution: 'The document ID is the lower-cased email, and rules allow create only with whitelisted fields, valid formats and the server timestamp. Writing to an existing document is rejected as an update; only admins can read or delete.',
        },
        {
          problem: 'Thousands of album photos risked bloating the repository.',
          solution: 'Photos are resized with sips before upload and organised into year/event folders.',
        },
      ],
    },
  },
  {
    slug: 'routiny',
    type: 'app',
    version: '1.0.3',
    code: 'https://github.com/herjy6372/routiny',
    cover: { src: 'images/routiny/home.jpg' },
    shots: [{ src: 'images/routiny/home.jpg', ko: '홈 화면', en: 'Home' }],
    tags: ['Flutter', 'Dart', 'Kotlin', 'Swift', 'Health Connect', 'HealthKit', 'Hive', 'Firestore', 'WidgetKit'],
    arch: `UI (Home · History · Onboarding · Auth)
 └ Services
    ├ HealthService        플랫폼별 데이터 타입·권한 분기, 동기화
    ├ LocalStorageService  Hive
    ├ AuthService          Firebase Auth · Firestore
    ├ PaceCoachingService  기기 안에서 컨디션 점수 계산
    └ HomeWidgetBridge     네이티브 위젯 데이터 전달`,
    ko: {
      name: '루티니',
      kind: 'Flutter 앱',
      summary: '건강 앱 데이터로 운동 루틴과 컨디션 기록',
      desc: '삼성 헬스·애플 건강에 쌓인 걸음 수·운동 거리·체중을 자동으로 불러와, 오늘의 운동 루틴 달성과 수면·컨디션을 한 화면에서 기록하는 트래커입니다. Android Health Connect와 iOS HealthKit을 하나의 서비스로 묶는 것을 핵심 목표로 잡았습니다.',
      period: '2026.11 ~ 진행 중',
      platform: 'Android · iOS',
      status: '비공개 베타 (Android · iOS · iPadOS)',
      features: [
        'Health Connect·HealthKit을 하나의 서비스로 통합하고 플랫폼별 데이터 타입 분리',
        '앱 실행·복귀·15분마다 권한 팝업 없는 silent 자동 동기화',
        '수면·컨디션·운동량으로 0~100점 컨디션 점수와 추천 페이스 계산 (기기 안에서)',
        'Android·iOS 홈 화면 위젯으로 걸음 수와 루틴 달성률 표시',
        '회원 탈퇴 시 계정·Firestore·로컬 데이터 즉시 삭제',
      ],
      troubles: [
        {
          problem: '권한을 허용해도 Android에서 “접근 권한이 거부되었습니다”가 표시됐습니다.',
          solution: 'health 플러그인 소스를 읽어 보니 WORKOUT 요청 때 READ_TOTAL_CALORIES_BURNED를 함께 요청하고 있었습니다. 매니페스트에 권한을 추가하고 iOS 전용 데이터 타입을 분리했습니다.',
        },
        {
          problem: 'iOS 실기기에서만 HealthKit이 동작하지 않았습니다.',
          solution: 'Runner.entitlements가 Xcode 타겟의 CODE_SIGN_ENTITLEMENTS에 연결되지 않았습니다. Debug·Release·Profile 설정에 연결하고 서명된 앱에 권한이 들어간 것을 확인했습니다.',
        },
        {
          problem: '“아이디 찾기”용 컬렉션이 누구나 읽을 수 있게 열려 있어 회원 정보가 노출될 수 있었습니다.',
          solution: '규칙을 본인만 읽고 쓰게 잠그고 아이디 찾기 기능을 없애 비밀번호 재설정 메일만 남겼습니다. 로그인하지 않은 요청이 403으로 거부되는 것을 확인했습니다.',
        },
      ],
    },
    en: {
      name: 'Routiny',
      kind: 'Flutter app',
      summary: 'Workout routines and condition from your health data',
      desc: 'A tracker that pulls steps, distance and weight from Samsung Health and Apple Health, and logs your daily routine, sleep and condition on one screen. The core goal was to put Android Health Connect and iOS HealthKit behind one service.',
      period: 'Nov 2026 – present',
      platform: 'Android · iOS',
      status: 'Private beta (Android · iOS · iPadOS)',
      features: [
        'Health Connect and HealthKit behind one service, with per-platform data types',
        'Silent auto-sync on launch, on resume and every 15 minutes',
        'On-device condition score (0–100) and suggested pace',
        'Home-screen widgets for steps and routine progress',
        'Deleting an account removes the account, Firestore and local data at once',
      ],
      troubles: [
        {
          problem: 'Android reported access as denied even after the user allowed it.',
          solution: 'Reading the health plugin source showed WORKOUT also requests READ_TOTAL_CALORIES_BURNED. Declaring it in the manifest, and splitting out iOS-only data types, fixed it.',
        },
        {
          problem: 'HealthKit did not work on a real iPhone.',
          solution: 'Runner.entitlements was not linked to CODE_SIGN_ENTITLEMENTS. Linking it for Debug, Release and Profile put the entitlement into the signed app.',
        },
        {
          problem: 'A “find my ID” collection was world-readable and could expose member details.',
          solution: 'Rules now allow only the owner, and the feature was replaced by password-reset email. Unauthenticated reads are confirmed to fail with 403.',
        },
      ],
    },
  },
  {
    slug: 'random-travel',
    type: 'app',
    version: '1.0.0',
    code: 'https://github.com/herjy6372/randomtravel',
    cover: { src: 'images/travel/home.jpg' },
    shots: [{ src: 'images/travel/home.jpg', ko: '지도와 다트 발사대', en: 'Map and dart launcher' }],
    tags: ['Flutter', 'Dart', 'CustomPainter', 'GeoJSON', 'Provider', 'Hive', 'Firebase Auth', 'Firestore'],
    arch: `UI (MapGame · Result · Records · Settings · Login)
 └ AppState (ChangeNotifier)
    ├ GeoData              GeoJSON 파싱 · 투영 · 착지 판정
    ├ SpecialtyRepository  지역별 특산물·명소
    ├ AuthService          Firebase ↔ 로컬(폴백)
    └ RecordStore          Firestore ↔ Hive(폴백)
 └ DartGameController      idle → charging → flying → landed`,
    ko: {
      name: '한국 랜덤여행',
      kind: 'Flutter 앱',
      summary: '다트를 던져 정하는 다음 국내 여행지',
      desc: '발사대를 꾹 눌렀다 떼면 다트가 대한민국 지도 위 무작위 시·군·구로 날아가 다음 여행지를 정해주는 앱입니다. 방향과 세기를 사용자가 정하지 않게 해 “랜덤”이라는 취지를 살렸고, 착지한 지역의 특산물·명소와 우리집에서의 거리를 보여줍니다.',
      period: '2026.07',
      platform: 'Android · iOS',
      status: '비공개 베타 (Android · iOS · iPadOS)',
      features: [
        '통계청 행정경계 GeoJSON(시군구 250개)을 지도 SDK 없이 CustomPainter로 그리기',
        'Ray casting 점-폴리곤 판정으로 육지·북한·바다 구분',
        '정적인 지도와 움직이는 다트를 다른 Painter로 나눠 다시 그리기 최소화',
        '하버사인 공식으로 우리집까지 거리 계산 (“당일치기 딱 좋아요”)',
        'Firebase 초기화에 실패하면 Hive 로컬 모드로 자동 전환',
      ],
      troubles: [
        {
          problem: '화면의 아무 좌표로 다트를 날리면 바다나 북한에 자주 떨어졌습니다.',
          solution: '결과를 먼저 뽑도록 순서를 바꿨습니다. 시군구 하나를 고르고 그 안의 점을 뽑은 뒤 그 좌표로 다트를 날립니다. 시드를 고정한 200회 테스트로 모두 육지인지 확인했습니다.',
        },
        {
          problem: '강원 고성군과 경남 고성군처럼 이름이 같은 지역의 명소가 섞여 나왔습니다.',
          solution: '데이터를 광역시 / 도-시군 / 도 대표 특산물 3단계로 나누고 시도 코드로 구분했습니다.',
        },
      ],
    },
    en: {
      name: 'Korea Random Trip',
      kind: 'Flutter app',
      summary: 'Throw a dart to pick your next trip',
      desc: 'Hold and release the launcher and a dart flies to a random city or county on a map of Korea: that is your next destination. You don’t choose the direction or power, which keeps it truly random. It then shows local specialties, sights and the distance from home.',
      period: 'Jul 2026',
      platform: 'Android · iOS',
      status: 'Private beta (Android · iOS · iPadOS)',
      features: [
        '250 districts drawn from census GeoJSON with CustomPainter, no map SDK',
        'Ray-casting point-in-polygon test to tell land, North Korea and sea apart',
        'Static map and moving dart in separate painters to avoid repaints',
        'Haversine distance from home (“perfect for a day trip”)',
        'Falls back to local Hive storage if Firebase fails to start',
      ],
      troubles: [
        {
          problem: 'Throwing at a random screen point often landed in the sea or North Korea.',
          solution: 'Pick the result first: choose a district, pick a point inside it, then aim the dart there. A seeded 200-run test confirms every result is on land.',
        },
        {
          problem: 'Sights from same-name districts (Goseong in Gangwon and Gyeongnam) got mixed up.',
          solution: 'Data is split into metro city / province-district / province levels and keyed by province code.',
        },
      ],
    },
  },
  {
    slug: 'my-recipe',
    type: 'app',
    version: '1.0.2',
    code: 'https://github.com/herjy6372/myrecipe',
    cover: { src: 'images/recipe/home.jpg' },
    shots: [{ src: 'images/recipe/home.jpg', ko: '레시피 검색', en: 'Recipe search' }],
    tags: ['Flutter', 'Dart', 'Riverpod', 'Dio', 'Hive', 'Firebase Auth', 'Firestore', 'TheMealDB'],
    arch: `MealDbApi (HTTP)
 → RecipeRepository (Hive TTL 캐시)
 → Riverpod Provider (watch 체인)
 → UI`,
    ko: {
      name: '나의 레시피',
      kind: 'Flutter 앱',
      summary: '재료로 찾고 한국어로 읽는 세계 레시피',
      desc: 'TheMealDB 공개 API로 전 세계 요리를 요리명·재료·카테고리·지역별로 찾고, 한글 검색어와 조리법을 자동 번역해 보여주는 레시피 앱입니다. 기능을 만든 뒤 스스로 보안·버그 전수 점검을 하며 배포 전에 위험한 설정을 찾아 고쳤습니다.',
      period: '2026.08 ~ 진행 중',
      platform: 'Android',
      status: '비공개 베타 (Android · iOS · iPadOS)',
      features: [
        'API → Repository(Hive TTL 캐시) → Riverpod → UI 계층 분리로 오프라인 우선 설계',
        '카테고리·지역·검색어 중 하나만 켜지는 배타적 필터',
        '한↔영 자동 번역을 500자 단위로 나누고 4개씩 묶어 무료 API 제한 회피',
        'Firestore 규칙에 필드 화이트리스트와 크기 제한 추가',
        'Google 로그인과 즐겨찾기 동기화',
      ],
      troubles: [
        {
          problem: 'key.properties가 없으면 release 빌드가 경고 없이 debug 키로 서명됐습니다.',
          solution: '명시적인 -PallowDebugSigning 옵션이 없으면 빌드를 실패시키도록 바꿔 “조용한 실패”를 “시끄러운 실패”로 바꿨습니다.',
        },
        {
          problem: 'users 문서 규칙이 소유자 확인만 하고 필드나 크기를 검사하지 않았습니다.',
          solution: 'hasOnly()로 허용 필드를 제한하고 필드별 타입·크기를 검사하도록 규칙을 다시 써서 배포했습니다.',
        },
        {
          problem: '번역 캐시 키를 String.hashCode로 만들어 런타임 버전이 바뀌면 캐시가 조용히 무효화될 수 있었습니다.',
          solution: '안정적인 FNV-1a 해시를 직접 구현해 캐시 키로 썼습니다.',
        },
      ],
    },
    en: {
      name: 'My Recipe',
      kind: 'Flutter app',
      summary: 'Search world recipes by ingredient, read them in Korean',
      desc: 'A recipe app on the public TheMealDB API: search by dish, ingredient, category or region, with Korean search terms and instructions translated automatically. After building it, I audited it for security and bugs and fixed risky settings before release.',
      period: 'Aug 2026 – present',
      platform: 'Android',
      status: 'Private beta (Android · iOS · iPadOS)',
      features: [
        'Offline-first layers: API → repository (Hive TTL cache) → Riverpod → UI',
        'Mutually exclusive filters: category, region or search text',
        'Translation split into 500-character chunks, four per batch, to fit free API limits',
        'Firestore rules with a field whitelist and size limits',
        'Google sign-in and synced favourites',
      ],
      troubles: [
        {
          problem: 'Without key.properties, release builds were silently signed with the debug key.',
          solution: 'The build now fails unless -PallowDebugSigning is passed explicitly: a silent failure became a loud one.',
        },
        {
          problem: 'The users rule checked ownership but not fields or sizes.',
          solution: 'Rewrote the rule with hasOnly() and per-field type and size checks, then deployed it.',
        },
        {
          problem: 'Translation cache keys used String.hashCode, which is not stable across Dart versions.',
          solution: 'Implemented a stable FNV-1a hash for cache keys.',
        },
      ],
    },
  },
  {
    slug: 'card-flip',
    type: 'web',
    code: 'https://github.com/herjy6372/cardflipmatch',
    live: { url: 'https://herjy6372.github.io/cardflipmatch/', ko: '게임 플레이', en: 'Play the game' },
    cover: { src: 'images/cardflip/play.jpg' },
    shots: [
      { src: 'images/cardflip/start.jpg', ko: '시작 화면', en: 'Start screen' },
      { src: 'images/cardflip/play.jpg', ko: '플레이', en: 'Playing' },
      { src: 'images/cardflip/result.jpg', ko: '결과', en: 'Results' },
    ],
    tags: ['HTML', 'CSS', 'JavaScript', 'Firebase Auth', 'Firestore', 'GitHub Actions', 'GitHub Pages'],
    ko: {
      name: '두근두근 카드 뒤집기',
      kind: '웹 미니게임 · AI 바이브코딩',
      summary: '난이도별 50라운드 카드 짝 맞추기',
      desc: '2026 경북게임개발사관학교 기초역량함양과정 ‘AI 바이브코딩 기반 웹 미니게임 개발’에서 ChatGPT Codex를 활용해 만든 카드 짝 맞추기 게임입니다. 캐릭터의 응원과 함께 50라운드에 도전하고, 난이도별 실시간 순위를 겨룹니다.',
      period: '2026 (교육 과정)',
      platform: 'PC · 모바일 웹',
      status: '공개 · 바로 플레이 가능',
      features: [
        '쉬움·보통·어려움과 5라운드마다 늘어나는 카드 수',
        '짝 맞추기 점수와 남은 시간 보너스를 합산한 최종 기록',
        'Firebase 익명 인증 + Firestore로 난이도별 실시간 순위',
        '로컬 기록 보관, 연결이 돌아오면 동기화하고 중복 제출 방지',
        '캐릭터 반응, 배경음·효과음, 터치와 키보드 입력',
      ],
      troubles: [
        {
          problem: '로그인 없는 게임이라 누구나 순위표에 터무니없는 점수를 올리거나 연달아 제출할 수 있었습니다.',
          solution: '익명 인증을 거치게 하고, 서버 규칙으로 기록의 일관성(점수·시간 범위)과 제출 간격을 검사했습니다. 정상 범위 안에서 꾸민 기록까지 판별하는 서버 플레이 검증은 범위 밖으로 두었습니다.',
        },
      ],
    },
    en: {
      name: 'Heart-Pounding Card Flip',
      kind: 'Web mini-game · AI vibe coding',
      summary: 'A 50-round card matching game with difficulty levels',
      desc: 'A card matching game built with ChatGPT Codex in the 2026 Gyeongbuk Game Development Academy course “Web Mini-Game Development with AI Vibe Coding”. Take on 50 rounds with a cheering character and compete on live rankings per difficulty.',
      period: '2026 (course project)',
      platform: 'Desktop and mobile web',
      status: 'Public · playable now',
      features: [
        'Easy, normal and hard, with more cards every five rounds',
        'Final score combines matches and a time bonus',
        'Live rankings per difficulty with Firebase anonymous auth and Firestore',
        'Local records kept, synced when back online, duplicate submissions blocked',
        'Character reactions, music and sound effects, touch and keyboard input',
      ],
      troubles: [
        {
          problem: 'With no login, anyone could post absurd scores to the leaderboard or submit repeatedly.',
          solution: 'Anonymous auth is required, and server rules check that score and time are consistent and limit how often you can submit. Server-side replay to catch plausible-but-faked scores was left out of scope.',
        },
      ],
    },
  },
];

export const getProject = (slug: string) => PROJECTS.find((p) => p.slug === slug);
export const projectName = (slug: string, lang: Lang) => getProject(slug)?.[lang].name ?? slug;
