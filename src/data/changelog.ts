type Entry = { project: string; version: string; date?: string; ko: string[]; en: string[] };

/** 최신이 위. date는 확인된 것만 적습니다. */
export const CHANGELOG: Entry[] = [
  {
    project: 'ai-office', version: '0.9.6', date: '2026-12-28',
    ko: ['📨 손님 요청 결과물 다듬기: 승인한 손님 요청을 처리한 결과물에서 [손님] 표시 · 팀 내부 현황 · 회사가 쓰는 서비스 이름을 빼고 일반 항목으로', '손님 인사 "건우예요 · 지안이에요"처럼 이름 받침에 맞게'],
    en: ['📨 Guest request results no longer include the [Guest] tag, internal team status or the names of services the company uses', 'Guest greetings now use the right Korean ending after each staff name'],
  },
  {
    project: 'ai-office', version: '0.9.5', date: '2026-12-28',
    ko: ['👩‍💼 하나에게 "각 팀 최신 버전 알려줘"처럼 물으면 업무로 올리지 않고 프로젝트별 버전 표로 답해요'],
    en: ['👩‍💼 Asking Hana for every team’s latest version now returns a version table instead of filing a task'],
  },
  {
    project: 'ai-office', version: '0.9.4', date: '2026-12-28',
    ko: ['🗂 부서 현황 최신화: 나의 할 일 v1.7.3, 성경&찬양 Google Play 정식 출시(v1.7.1 · v1.7.2 검토 제출)', '교회 홈페이지 팀: 교회 이름을 빼고 사진 2,036장 · 최근 작업 반영'],
    en: ['🗂 Department status refreshed: My To-Do v1.7.3, Bible & Praise on Google Play (v1.7.1, v1.7.2 in review)', 'Church website team: church name removed, 2,036 photos and recent work added'],
  },
  {
    project: 'mytodo', version: '1.7.3', date: '2026-12-25',
    ko: ['🎆 새해 앱 아이콘 · 시작 화면 ("2027" 배지와 불꽃놀이)', '2026년 12월 26일 ~ 2027년 1월 9일 홈 화면에 "Happy New Year!" 인사 (기간이 지나면 저절로 사라짐)'],
    en: ['🎆 New Year app icon and splash screen (a "2027" badge with fireworks)', 'A "Happy New Year!" greeting on the home screen from Dec 26, 2026 to Jan 9, 2027 (disappears on its own)'],
  },
  {
    project: 'ai-office', version: '0.9.3', date: '2026-12-25',
    ko: ['👥 새 팀 직원 일과 확인 후 다듬기: "보람와 협의 중"처럼 나오던 조사를 받침에 맞게 (보람과 · 지안과 · 은호와)', '카페 · 도서관이 꽉 차 다른 곳으로 옮기면 메모도 맞게 ("라운지에서 샌드위치로 점심", "도서관 자리가 꽉 차서 산책 중")', '직원 22명에 맞춰 도서관 열람석을 12자리로'],
    en: ['👥 Polished the new staff’s daily routines: Korean particles after names now match the final consonant', 'When the café or library is full and someone goes elsewhere, the note now says where they really are', 'The library now has 12 reading seats for 22 staff'],
  },
  {
    project: 'ai-office', version: '0.9.2', date: '2026-12-25',
    ko: ['🗂 새 팀 회의 확인 후 다듬기: 4층(경영지원부 · 디자인&품질부)은 09:45에 대회의실에서 아침 회의를 하고, 전체 회의는 안건에 맞춰 새 팀 직원까지 최대 5명을 추천해요', '예시 안건 「스토어 출시 준비 (약관 · 비용 · 리뷰 답글)」 추가', '"보람이(가)"처럼 나오던 이름 · 안건 뒤 조사를 받침에 맞게 (보람이 · 정우가, 준비는)'],
    en: ['🗂 Polished meetings after checking the new teams: the 4th floor (Management Support, Design & Quality) holds its morning meeting at 09:45 in the main meeting room, and all-hands meetings now recommend up to five attendees, including new team members, based on the agenda', 'Added a sample agenda for store-launch preparation (terms, costs, review replies)', 'Korean particles after names and agendas now match the final consonant'],
  },
  {
    project: 'ai-office', version: '0.9.1', date: '2026-12-25',
    ko: ['🗣 새 직원 7명에게 모두 물어 확인한 뒤 다듬기: 법무 · 재무 · 고객지원 · 디자인 · QA · 기획 · 홍보마다 역할에 맞는 DEMO 예시 결과물 (법무 점검표는 전문가 확인 안내, 비용표 금액은 빈칸)', '기획 · 홍보 · 경영지원 · 디자인&품질 팀에게 "요즘 근황 어때?" · "최신 버전 알려줘"라고 물으면 팀 진행 상황과 회사 프로젝트 최신 버전 표로 답해요', '이름 뒤 조사를 받침에 맞게 (정우가 · 지안이)'],
    en: ['🗣 Polished after asking all seven new staff: Legal, Finance, Support, Design, QA, Planning and PR now give role-specific DEMO samples (legal checklists recommend expert review, cost sheets leave amounts blank)', 'Ask the planning, PR, management support or design & quality teams “how is it going?” or “what’s the latest version?” and they answer with their team’s progress plus a table of the latest version of every project', 'Korean name particles now follow the final consonant'],
  },
  {
    project: 'ai-office', version: '0.9.0', date: '2026-12-25',
    ko: ['👥 팀 확장: 본교가 4층이 되고 경영지원부(법무팀 · 재무팀 · 고객지원팀)와 디자인&품질부(디자인팀 · QA팀)가 새로 생겼어요', '기획&홍보부를 기획팀 · 홍보팀으로 나누고 팀마다 한 명씩 더해, 두 사람이 한 방을 나란히 써요 (직원 15명 → 22명)', '층별 아침 회의는 15분씩 네 번, 신 기숙사 침대는 11개로 늘었어요', 'DEMO에서도 약관 · 비용 · 리뷰 답글 · 아이콘 · 버그 · 카드뉴스 같은 말로 새 팀에 업무가 나눠져요'],
    en: ['👥 Bigger team: the main building now has a 4th floor with a new Management Support division (Legal, Finance, Customer Support) and a Design & Quality division (Design, QA)', 'Planning & PR split into a Planning team and a PR team, each with one new member sharing the room side by side (15 → 22 staff)', 'Morning floor meetings are now four 15-minute sessions, and the dorm has 11 bunk beds', 'In DEMO, words like terms, costs, review replies, icons, bugs or card news route work to the new teams'],
  },
  {
    project: 'ai-office', version: '0.8.3', date: '2026-12-20',
    ko: ['📰 직원 최신 소식 다듬기: 버전마다 바뀐 점을 한 줄씩 보여 주고, 블로그에 변경 기록이 없는 팀(교회 홈페이지 · 루티니)은 출처를 나눠서 정확히 표시', '블로그 · 포트폴리오 팀은 최근에 기록한 업데이트 3개를 알려 주고, 비서실 보고 표는 한눈에 보이게 짧게'],
    en: ['📰 Polished staff news: each version’s changes are listed line by line, and teams without update logs on the blog (church site, Routiny) now name their sources accurately', 'The blog and portfolio teams report the three most recently recorded updates, and the secretary’s report table is shorter and easier to scan'],
  },
  {
    project: 'ai-office', version: '0.8.2', date: '2026-12-12',
    ko: ['📰 DEMO에서도 직원에게 "최신 버전 알려 줘" · "요즘 근황 어때?"라고 물으면 담당 프로젝트의 최신 버전 · 상태 · 최근 변경을 블로그 업데이트 기록 그대로 알려 줘요 (블로그에 새 버전을 적으면 따라옴)', '🏢 부서 현황의 진행 사항과 비서실 보고 표도 최신 기록으로, 각 팀 앱 버전을 GitHub · 포트폴리오 · 블로그와 맞춤', '대표실 대표 이름을 "TeraBlack 대표"로 바꾸고 이력에서 개인 정보를 뺌', 'LIVE를 잠시 멈춰 두면(서버 설정) 모든 계정이 DEMO로 동작한다는 안내를 알기 쉽게'],
    en: ['📰 Even in DEMO, ask a staff member “what’s the latest version?” or “how is it going?” and they answer with their project’s latest version, status and recent changes straight from the blog’s update log (new versions on the blog show up automatically)', '🏢 Department progress and the secretary’s report use the same latest records, and every team’s app version now matches GitHub, the portfolio and the blog', 'The owner in the CEO office is now “TeraBlack 대표”, with personal details removed from the profile', 'Clearer notice when LIVE is paused on the server and every account runs in DEMO'],
  },
  {
    project: 'bible-praise', version: '1.7.1', date: '2026-12-14',
    ko: ['🐞 Google Play에서 받은 앱이 켜자마자 종료되던 문제 수정 (출시 빌드에서 광고 SDK가 쓰는 데이터베이스가 지워지지 않도록 R8 규칙 추가)', '🎉 Google Play 정식 출시 (대한민국, 전체 출시)'],
    en: ['🐞 Fixed the app from Google Play closing right after launch (added an R8 rule so the release build keeps the database used by the ad SDK)', '🎉 Public release on Google Play (Korea, full rollout)'],
  },
  {
    project: 'bible-praise', version: '1.7.0', date: '2026-12-13',
    ko: ['📖 영어 성경 WEB · ASV 추가 (퍼블릭 도메인), 영어 역본에서는 "John 3:16" 같은 영어 장절 검색', '앱을 새로 켤 때만 나오는 광고 (설치 첫날은 없음, 4시간에 한 번까지, 악보 · 성경을 보는 중이나 다른 앱에서 돌아올 때는 나오지 않음)', '홈 화면에 정식 출시 안내 배너 (✕를 누르면 다시 보이지 않음)'],
    en: ['📖 Added the English WEB and ASV Bibles (public domain), with English reference search like “John 3:16”', 'An ad only when the app is freshly opened (none on the first day, at most once every four hours, never while viewing scores or the Bible or when returning from another app)', 'A launch notice banner on the home screen (tap ✕ to hide it for good)'],
  },
  {
    project: 'mytodo', version: '1.7.2', date: '2026-12-12',
    ko: ['일부 기기에서 한 번 실패한 배너 광고가 다시 나오지 않던 문제 개선 (잠시 뒤 최대 3번 다시 시도)', 'Pro 등급 신청을 설문 참여 방식으로 변경: 응답을 확인한 뒤 7일 이내 지급, 2026년 12월 31일까지 이용', '관리자 화면에서 Pro 신청 일괄 승인 · 거절, 회원 여러 명 선택(이메일 붙여넣기 포함) 후 등급 변경 · 탈퇴 처리'],
    en: ['Fixed banner ads that never came back after one failure on some devices (now retries up to three times)', 'Pro requests now go through a short survey: granted within 7 days after review, usable until December 31, 2026', 'Admin screen: bulk approve or reject Pro requests, and select several members (including by pasting emails) to change roles or deactivate'],
  },
  {
    project: 'mytodo', version: '1.7.1', date: '2026-12-11',
    ko: ['🐞 화면 아래 배너 광고가 표시되지 않던 문제 수정 (광고 단위를 일반 유형으로 교체)'],
    en: ['🐞 Fixed banner ads at the bottom of the screen not appearing (switched to standard-type ad units)'],
  },
  {
    project: 'mytodo', version: '1.7.0', date: '2026-12-09',
    ko: ['🎉 Google Play 정식 출시 (한국 · 미국 · 일본 · 필리핀 · 베트남)', '설치 감사 배너와 사용 방법 · 오류 제보 안내', '설정에서 짧은 광고 영상을 끝까지 보면 24시간 동안 배너 숨김 (Android)', '클라우드 동기화(베타 · 관리자용)와 응원 의견 보내기 종료, 기기를 바꿀 때는 기록 백업 파일 사용', '열리지 않던 개인정보처리방침 링크와 작은 화면의 로그인 화면 수정, 쓰지 않는 사진 · 저장소 권한 제거'],
    en: ['🎉 Public release on Google Play (Korea, US, Japan, Philippines, Vietnam)', 'A thank-you banner that opens a how-to and problem-report guide', 'Watch a short video ad to the end from Settings to hide banners for 24 hours (Android)', 'Cloud sync (beta and admin only) and cheer feedback retired; use a backup file when changing devices', 'Fixed a dead privacy-policy link and the sign-in screen on small displays; removed unused photo and storage permissions'],
  },
  {
    project: 'bible-praise', version: '1.6.8', date: '2026-12-09',
    ko: ['🐞 악보를 빠르게 넘길 때 필기가 다음 곡의 필기를 덮어쓰던 문제 수정', '휴대폰에서 필기 도구 버튼이 잘리던 문제, 악보 형광펜이 펜처럼 그려지던 문제 수정', '저장 데이터가 손상돼도 앱이 시작되도록, 서버 백업 · 복원의 오프라인 처리와 안내 보완'],
    en: ['🐞 Fixed annotations overwriting the next song’s annotations when flipping scores quickly', 'Fixed annotation tool buttons being cut off on phones and the score highlighter drawing like a pen', 'The app now starts even if saved data is damaged; better offline handling and messages for cloud backup and restore'],
  },
  {
    project: 'ai-office', version: '0.8.1', date: '2026-12-08',
    ko: ['⚡ 업무 현황판에 올리면 담당 직원이 바로 처리해요: 할 일 · 진행 중에 들어온 업무(대표 · 직원 · 회의 · 손님 요청 · 팀 지시, 카드를 옮긴 것까지)를 처리해 산출물을 저장하고 검토로 넘겨요', '직원 한 명은 한 번에 한 업무, 동시에 최대 2명. 기다리는 카드에는 ⏳ 대기 표시', '현황판 위쪽 "⚡ 올리면 바로 처리"로 켜고 끄기. 검토 · 완료는 대표님이 확인하는 칸이라 자동 처리하지 않아요'],
    en: ['⚡ Post a task on the board and the assigned staff member handles it right away: anything that lands in To do or In progress (from the owner, staff, meetings, guest requests or team orders, or a card you move there) is worked on, saved as a deliverable and moved to Review', 'One task per staff member at a time, at most two at once; waiting cards show ⏳ Waiting', 'Turn it on or off with “⚡ Handle on post” at the top of the board. Review and Done are for the owner to check, so they are not processed automatically'],
  },
  {
    project: 'ai-office', version: '0.8.0', date: '2026-12-08',
    ko: ['🌐 직원이 웹페이지를 직접 열어 확인해요: 대표님 블로그 · 포트폴리오 · 이 서비스 · GitHub 공개 페이지 (Claude API 웹페이지 도구)', '"포트폴리오 업데이트 기록 확인해 줘"처럼 맡기면 대화창에 여는 주소를 보여 주고, 어느 페이지에서 본 내용인지 함께 답해요', '대표 계정 업무 대화에서만, 허용한 주소만, 한 번에 최대 5페이지. 페이지 속 지시는 따르지 않아요'],
    en: ['🌐 Staff can now open web pages themselves: the owner’s blog and portfolio, this service, and public GitHub pages (Claude API web fetch tool)', 'Ask something like “check the portfolio update log” and the chat shows which address is being opened, and the answer says which page it came from', 'Only in the owner’s work chats, only allowed addresses, at most 5 pages per answer; instructions found inside a page are not followed'],
  },
  {
    project: 'ai-office', version: '0.7.11', date: '2026-12-08',
    ko: ['✈️ 여행지 공항끼리 인천을 거치지 않고 바로 날아가요: 인천 · 제주 · 마닐라 · 다낭 · 타이베이 어디서든 서로 (예: 마닐라 → 제주 약 3시간 40분, 타이베이 → 다낭 약 2시간 30분)', '탑승 창에 비행시간과 국내선 · 국제선 표시, 휴대폰에서 출국장 제목이 닫기 버튼에 가리지 않게 짧게'],
    en: ['✈️ Fly straight between destinations without going back through Incheon: Incheon, Jeju, Manila, Da Nang and Taipei all connect to each other (e.g. Manila to Jeju about 3h 40m, Taipei to Da Nang about 2h 30m)', 'The boarding window shows flight time and domestic or international, and the departures title is shorter so it no longer runs under the close button on phones'],
  },
  {
    project: 'ai-office', version: '0.7.10', date: '2026-12-08',
    ko: ['🐞 공항 가게 간판 글자가 검은 간판 띠 아래로 내려와 있던 문제 수정 (인천공항 한식 · 라면 · 면세점 · 기념품, 제주 · 마닐라 · 다낭 · 타이베이 공항 가게, 바기오 하숙집)'],
    en: ['🐞 Fixed shop names sitting below the black sign band at airports (Incheon food court and duty-free, the Jeju, Manila, Da Nang and Taipei airport shops, and the Baguio boarding house)'],
  },
  {
    project: 'ai-office', version: '0.7.9', date: '2026-12-08',
    ko: ['🚏 해외 여행지에 시내버스 정류장: 바기오(지프니 · 시내버스 9곳) · 다낭(7곳) · 타이베이(6곳)', '정류장 표지판 앞에서 A를 누르고 내릴 곳을 고르면 버스를 타고 그 정류장으로 (공항 · 시장 · 해변 · 호이안 · 지우펀 · BSU · 딸기 농장 등, 대략 걸리는 시간 표시)'],
    en: ['🚏 City bus stops abroad: Baguio (jeepney and city bus, 9 stops), Da Nang (7) and Taipei (6)', 'Press A at a stop sign and pick where to get off to ride there (airport, markets, beach, Hoi An, Jiufen, BSU, strawberry farm and more, with a rough travel time)'],
  },
  {
    project: 'ai-office', version: '0.7.8', date: '2026-12-08',
    ko: ['🇵🇭 필리핀 마닐라 공항(니노이 아키노 국제공항) 새로: 바기오엔 국제공항이 없어서 인천 비행기는 마닐라까지', '마닐라 공항 바깥(정문 · 횡단보도 · 지프니 · 야자수 · 마닐라 만)과 실내 터미널(체크인 직원 · 무인 기계 · 인천행 탑승구 · 입국장 · 말린 망고 · 할로할로 가게)', '🚌 공항 옆 빅토리 라이너 정류장에서 버스 타고 바기오까지(약 5시간), 바기오 버스터미널에서는 마닐라 공항행 버스'],
    en: ['🇵🇭 New Manila airport (Ninoy Aquino International): Baguio has no international airport, so flights from Incheon now go to Manila', 'Outside the airport (main door, crosswalks, jeepneys, palms, Manila Bay) and an indoor terminal (check-in agents, kiosks, gate for Incheon, arrivals, dried mango and halo-halo shops)', '🚌 Take the Victory Liner bus from the stop next to the airport to Baguio (about 5 hours); from Baguio’s bus terminal the bus goes back to Manila airport'],
  },
  {
    project: 'ai-office', version: '0.7.7', date: '2026-12-08',
    ko: ['🛬 제주 · 다낭 · 타이베이 공항도 인천처럼 건물 정문으로 걸어 들어가서 비행기를 타요', '공항마다 실내 터미널: 유리창 너머 비행기와 인천행 탑승구 문 하나, 체크인 카운터 직원 · 무인 체크인 기계(손님이 와서 체크인), 입국장, 현지 가게(감귤 · 오메기떡 / 쌀국수 · 커피 / 펑리수 · 버블티)', '인천에서 돌아오는 비행기는 그 공항 입국장에 내리고, 바기오는 마닐라 공항에서 버스로 오가 버스터미널 그대로'],
    en: ['🛬 At Jeju, Da Nang and Taipei you now walk in through the airport’s main door to fly, just like Incheon', 'Each airport has an indoor terminal: planes behind big windows and one gate door for Incheon, check-in agents and self check-in kiosks with travellers checking in, arrivals, and local shops (tangerines and omegi rice cakes / pho and coffee / pineapple cakes and bubble tea)', 'Flights from Incheon land in that airport’s arrivals hall; Baguio is still reached by bus from Manila airport, so it keeps its bus terminal'],
  },
  {
    project: 'ai-office', version: '0.7.6', date: '2026-12-08',
    ko: ['🧳 인천공항 체크인 카운터에 직원이 서서 일해요: 손님이 걸어와 책상 앞에 서면 말풍선을 주고받으며 체크인(여권 → 짐 저울 → 좌석 → 탑승권), 끝나면 돌아가고 다음 손님', '카운터를 닫힌 셔터처럼 보이던 그림 대신 안내판 · 모니터 · 짐 저울이 있는 열린 책상으로 (국내선 3명 · 국제선 A~D 8명)', '🖐 무인 체크인 기계 11대: 손님 혼자 여권 스캔 → 좌석 선택 → 탑승권, 기계 앞에서 A를 누르면 사용법 안내'],
    en: ['🧳 Check-in counters at Incheon now have staff at work: travellers walk up and check in through speech bubbles (passport, bag on the scale, seat, boarding pass), then leave for the next one', 'Counters that looked like closed shutters are now open desks with signs, monitors and bag scales (3 domestic agents, 8 at international islands A–D)', '🖐 Eleven self check-in kiosks where travellers scan a passport, pick a seat and print a boarding pass on their own; press A at a kiosk for how it works'],
  },
  {
    project: 'ai-office', version: '0.7.5', date: '2026-12-08',
    ko: ['🐞 인천공항 터미널 입국장 벽 바로 아래에 서면 캐릭터가 벽 그림 뒤로 숨던 문제 수정 (탑승구 벽 · 전광판 · 화분도 함께)', '걷는 길 위에서 캐릭터를 덮던 글자(입국장 · 국내선 체크인 · 출입구 · 전망대)를 벽 안내판과 난간 위로 옮김'],
    en: ['🐞 Fixed the character hiding behind the arrivals wall in the Incheon terminal when standing right below it (same for the gate wall, departures board and plants)', 'Name labels that covered the character on walkways (arrivals, domestic check-in, exit, observation deck) moved onto wall signs and railings'],
  },
  {
    project: 'ai-office', version: '0.7.4', date: '2026-12-08',
    ko: ['✈️ 인천공항 터미널 안 국내선 · 국제선 탑승구를 문 하나씩으로: 맨 위 큰 유리창 너머로 계류장 비행기가 보이고, 탑승교로 이어진 탑승구 문', '🛬 입국장도 여러 문 대신 가운데 자동문 하나, 비행기에서 내리면 그 문 바로 아래', '📱 휴대폰 세로 화면에서 맵 맨 위 줄이 위쪽 버튼에 가리지 않게 카메라를 조금 더 올려 줌'],
    en: ['✈️ Domestic and international boarding in the Incheon terminal now have one gate door each, with big windows at the top showing planes on the apron and a jet bridge to the gate', '🛬 Arrivals is a single sliding door too, and you step off the plane right below it', '📱 On phones in portrait, the camera scrolls a little higher at the top of a map so the top row is not hidden under the buttons'],
  },
  {
    project: 'ai-office', version: '0.7.3', date: '2026-12-08',
    ko: ['🚪 인천공항 제1여객터미널 출입구 4곳을 가운데 정문 하나로 통일 (국내선 · 국제선 공통, 들어가서 왼쪽 국내선 · 오른쪽 국제선)', '정문을 캐노피 · 유리 자동문 · 화살표 매트로 꾸미고, 그림 속 문 바로 앞에서 들어가지게 맞춤 (공항철도역 → 가운데 횡단보도 → 정문 일직선)', '건물 그림이 문턱에서 끝나 문 앞 캐릭터가 가리지 않게, 건물 벽 위 번호판 · 보도 위 글자 · 철길 위 관제탑처럼 겹치던 곳 정리', '제주 · 다낭 · 타이베이 공항 건물도 탑승 지점 바로 위에 문 하나'],
    en: ['🚪 Incheon Airport Terminal 1’s four entrances merged into one main door for both domestic and international (domestic to the left inside, international to the right)', 'The main door now has a canopy, glass sliding doors and an arrow mat, and you enter right at the door you see (AREX station, centre crosswalk and main door in one straight line)', 'The building drawing ends at the threshold so a character at the door is never hidden, and overlaps were cleaned up: number signs on the wall, text on the sidewalk, the control tower over the tracks', 'The Jeju, Da Nang and Taipei airport buildings also get a single door right above the boarding spot'],
  },
  {
    project: 'ai-office', version: '0.7.2', date: '2026-12-08',
    ko: ['업데이트로 맵 배치가 바뀌어 저장된 자리가 건물 속이 되면, 캐릭터가 건물 그림 뒤에 가려 안 보이던 문제 수정 (모바일에서 인천공항 터미널 앞)', '게임을 시작할 때 저장된 자리에 설 수 없으면 가장 가까운 길로 옮겨 줌'],
    en: ['Fixed the player character hiding behind a building when an update moved things and the saved spot ended up inside it (seen on mobile in front of the Incheon Airport terminal)', 'On start, a saved spot you can no longer stand on is moved to the nearest walkable spot'],
  },
  {
    project: 'ai-office', version: '0.7.1', date: '2026-12-08',
    ko: ['🚄 서울역 공항철도(AREX) 타는 곳을 역 오른쪽 광장에 크게: 지하 계단 · 파란 안내판 · 불빛, 역 앞 방향 표지판', '🚪 인천공항 제1여객터미널을 실내 맵으로: 공항철도역에서 횡단보도를 건너 출입구 4곳(1번 국내선 · 2~4번 국제선, 문 위 번호판)으로 들어가기', '터미널 안 왼쪽 국내선(제주) 체크인 · 탑승구, 오른쪽 국제선 A~D 체크인 · 출국장(필리핀 · 베트남 · 대만), 출발 전광판, 입국장 · 푸드코트 · 면세점', '돌아오는 비행기는 터미널 입국장에 내리고, 지도 버튼으로 비행기 타기는 터미널 안에서만'],
    en: ['🚄 A much more visible airport-rail (AREX) entrance on the plaza right of Seoul Station: stairs down, a big blue sign and lights, plus a direction sign in front of the station', '🚪 Incheon Airport Terminal 1 is now an indoor map: cross from the AREX station and enter through four doors (door 1 domestic, doors 2–4 international, numbered signs above)', 'Inside: domestic (Jeju) check-in and gate on the left, international check-in islands A–D and departures on the right (Philippines, Vietnam, Taiwan), a departures board, and arrivals, food court and duty-free', 'Return flights land in the arrivals hall, and the map’s flight buttons only work inside the terminal'],
  },
  {
    project: 'ai-office', version: '0.7.0', date: '2026-12-08',
    ko: ['🚄 서울역 공항철도 직통열차: 서울역 앞에서 타면 약 43분 만에 인천국제공항 (공항철도역 · 출국장 · 면세점 · 푸드코트 · 공항 호텔 · 활주로)', '✈️ 출국장에서 비행기로 제주 · 필리핀 · 베트남 · 대만, 각 공항에서 인천으로 돌아오기', '🍊 제주: 용두암 · 동문시장 · 숙소 · 한라산(성판악 탐방로 → 눈 덮인 정상 · 백록담) · 성산일출봉 · 협재해수욕장 · 귤 농장', '🇵🇭 필리핀 바기오: 마닐라에서 빅토리 라이너 버스로, 세션 로드 · 대성당 · 번햄 공원 · 마인즈 뷰 · 숙소 · 벵궷 주립대(대표 2016년 1~2월 어학연수) · 딸기 농장 · 색의 계곡', '🇻🇳 다낭(한시장 · 용다리 · 미케 해변 · 리조트 · 오행산 · 골든브리지 · 호이안) · 🇹🇼 타이베이(시먼딩 · 101 · 호텔 · 중정기념당 · 스린 야시장 · 지우펀), 휴식 장소 8곳 추가'],
    en: ['🚄 Airport express from Seoul Station: about 43 minutes non-stop to Incheon International Airport (rail station, departures, duty-free, food court, airport hotel, runway)', '✈️ Fly from departures to Jeju, the Philippines, Vietnam and Taiwan, and back to Incheon from each airport', '🍊 Jeju: Yongduam rock, Dongmun market, places to stay, Hallasan (Seongpanak trail to the snowy summit and Baengnokdam crater), Seongsan Ilchulbong, Hyeopjae beach, tangerine farms', '🇵🇭 Baguio: by Victory Liner bus from Manila — Session Road, the cathedral, Burnham Park, Mines View, places to stay, Benguet State University (where the owner studied English in Jan–Feb 2016), the strawberry farm and the Valley of Colors', '🇻🇳 Da Nang (Han market, Dragon Bridge, My Khe beach, resorts, Marble Mountains, Golden Bridge, Hoi An) and 🇹🇼 Taipei (Ximending, Taipei 101, hotel, CKS Memorial Hall, Shilin night market, Jiufen), plus eight new rest spots'],
  },
  {
    project: 'ai-office', version: '0.6.0', date: '2026-12-06',
    ko: ['부서 개편: 비서실(하나 · 수아) · 기획&홍보부(민준 · 하준) · 웹 개발부(포트폴리오 · 블로그 · 교회 홈페이지 · AI 사무실 · 언제와요? · SNS) · 앱 개발부(나의 할 일 · 성경&찬양 · 루티니 · 나의 레시피 · 랜덤 여행)', '🏢 부서 현황 창: 부서 · 팀마다 설명, 진행 사항, 코드(저장소 · 기술 · 구조), 다음 진행 사항', '팀 지시: LIVE면 담당 직원이 게시판 업무로 받아 바로 처리, LIVE를 쓸 수 없으면(대표가 아닌 계정 · 인터넷 끊김 · 토큰 소진 · 오류) DEMO로 바꾸고 이유 안내', '비서실이 부서별 현황을 정리해 보고'],
    en: ['Reorganized into four departments: secretariat, planning & promotion, web development (portfolio, blog, church site, AI office, family board, social media) and app development (My To-Do, Bible & Praise, Routiny, My Recipe, Random Travel)', 'Department board: each team’s description, progress, code (repo, stack, structure) and next steps', 'Team orders: in LIVE the assigned staff member takes it as a board task and finishes it right away; when LIVE is unavailable (non-owner account, offline, credits used up, errors) the app switches to DEMO and says why', 'The secretariat reports status across departments'],
  },
  {
    project: 'mytodo', version: '1.6.8', date: '2026-12-06',
    ko: ['홈 화면 응원단 (Beta): "나의 할 일" 옆에서 움직이는 2D 응원단, 소리 없음', '설정 → 응원 팀에서 KBO 10개 구단 선택 (로그인 필요): 팀 색과 그 팀 응원 영상의 대표 동작, 고르지 않으면 응원봉 관중', '응원 동작 의견 · 참고 YouTube 링크 보내기, 거주 국가가 한국이 아니면 그 나라 말 한 줄 응원 메시지'],
    en: ['Home-screen cheer squad (Beta): an animated 2D crowd next to “My To-Do”, no sound', 'Settings → Cheer team lets signed-in users pick one of the ten KBO clubs: team colours and a signature move from that team’s cheer videos; otherwise a light-stick crowd', 'Send feedback on the moves with a reference YouTube link; users living outside Korea see a one-line cheer in their own language instead'],
  },
  {
    project: 'mytodo', version: '1.6.7', date: '2026-12-06',
    ko: ['(1.6.8에 포함) 회원 탈퇴 후 프로필이 다시 생기던 문제 수정', '탈퇴할 때 요청 · 알림 · 예전 동기화 기록까지 삭제 (등급이 내려간 사용자 포함)', 'Firestore 보안 규칙 강화: 전화번호 등록 · 알림 필드 검사, 정지 계정 우회 차단, 운영자 이메일 인증 확인'],
    en: ['(Shipped in 1.6.8) Fixed a profile reappearing after account deletion', 'Deleting an account also removes requests, notifications and old sync data (including users whose tier was lowered)', 'Tighter Firestore rules: phone registry and notification field checks, no bypassing a suspension, verified operator email'],
  },
  {
    project: 'ai-office', version: '0.5.0', date: '2026-12-06',
    ko: ['앱으로 설치하기: 홈 화면 · 바탕화면 아이콘으로 주소창 없이 바로 실행 (픽셀 학교 아이콘)', '로그인 화면 · 게임 화면의 📲 버튼: 안드로이드 · PC 크롬/엣지는 바로 설치 창, 아이폰 · 아이패드 · 삼성 인터넷 · 맥 사파리는 기기별 안내, 카카오톡 등 앱 안 브라우저는 기본 브라우저로 열기', '서비스 워커: 새로 배포하면 바로 새 버전, 빌드 파일만 캐시하고 로그인 · AI · 기록 요청은 건드리지 않음'],
    en: ['Install as an app: launch from a home-screen or desktop icon without the address bar (pixel-art school icon)', 'A 📲 button on the sign-in and game screens: Android and desktop Chrome/Edge get the install prompt right away; iPhone, iPad, Samsung Internet and Mac Safari get device-specific steps; in-app browsers such as KakaoTalk get an “open in your browser” button', 'Service worker: new deploys show up right away, only build files are cached, and sign-in, AI and save requests are left alone'],
  },
  {
    project: 'ai-office', version: '0.4.0', date: '2026-12-06',
    ko: ['능동적인 직원: 순간이동 없이 계단 · 문을 지나 걷고, 다른 지역은 정류장 · 역에서 기다렸다 버스 · 기차로 이동', '평일 09~18시만 근무: 층별 아침 회의 → 회의에서 정한 일(동료 자리 협의 · 도서관 조사 · 대표실 보고 등)을 직접 다니며 처리', '점심 12~13시는 각자 알아서, 저녁엔 운동 · 독서 · 산책 · 시내 나들이, 주말엔 부항댐 · 서울 · 부산 · 강릉 여행', '업무 시간 밖에는 가벼운 대화만, 📱 깨톡으로 일을 맡기면 자리로 나와 근무', '대표 이력을 알려 주는 고정 NPC(대표실 · 학교 정문 표지판 · 국방부 근무병), 서울에 남산타워 · 국립중앙박물관 · 국립서울현충원 추가'],
    en: ['Proactive staff: no teleporting — they walk through stairs and doors, and wait at stops and stations to take buses and trains to other regions', 'Work only on weekdays 9 to 6: floor stand-ups, then errands from the meeting (desk huddles, library research, reports to the CEO office) done on foot', 'Lunch from 12 to 1 is up to each person; evenings bring the gym, reading, walks and trips downtown, weekends trips to Buhang Dam, Seoul, Busan and Gangneung', 'Outside work hours chats stay casual; send work by 📱 Kkaetalk and the staff member heads back to their desk', 'Fixed NPCs telling the owner’s story (CEO office, school gate sign, Ministry of Defense guard), and Namsan Tower, the National Museum and the National Cemetery in Seoul'],
  },
  {
    project: 'family-board', version: '1.5.0', date: '2026-12-06',
    ko: ['👨‍👩‍👧 가족 초대: 초대 링크 · 가족 코드와 받은 사람이 할 일(링크 누르고 로그인 / 안 열리면 주소에서 코드 넣기)을 한 번에 보내기 · 복사', '🌐 웹사이트만 알려 주기: 가족 코드 없이 앱 주소만 보내기 · 복사', '보드를 만든 직후 창 · 설정 → 공유하기 · 로그인 전 첫 화면에서 공유, 휴대폰은 공유 창 · PC는 복사'],
    en: ['👨‍👩‍👧 Family invite: send or copy the invite link and family code together with what to do next (tap and sign in, or enter the code on the website)', '🌐 Just the website: send or copy the app address without a family code', 'Sharing from the welcome window after creating a board, Settings → Share and the sign-in screen; the share sheet on phones, the clipboard on desktop'],
  },
  {
    project: 'family-board', version: '1.4.0', date: '2026-12-06',
    ko: ['가족 고르기에 외할머니 · 외할아버지 · 고모부, ‘✏️ 기타’로 큰이모 · 사촌 형처럼 호칭 직접 쓰기 (어른/아이 선택)', '‘이 기기는 누가 써요?’에 할아버지 · 할머니 · 삼촌 · 외할아버지 · 외할머니 · 기타가 늘 보이고, 고르면 가족에도 더해짐', '링크로 들어온 기기와 설정의 가족 더하기에서도 같은 호칭 · 기타', 'main에 합치자 GitHub Actions로 자동 배포된 첫 버전'],
    en: ['Grandparents on the mother’s side and an uncle by marriage join the family list, and “✏️ Other” lets you type any title, such as an older aunt or a cousin (adult or child)', '“Who uses this device?” always offers grandparents, an uncle and Other; picking one adds them to the family too', 'The same roles and Other appear on devices joining by link and under Settings → Add family', 'The first release deployed automatically by GitHub Actions on merge to main'],
  },
  {
    project: 'family-board', version: '1.3.0', date: '2026-12-06',
    ko: ['홈 화면에 추가: 보드 위 안내 줄과 기기별 안내 창(아이폰 · 아이패드 공유 버튼, 갤럭시 크롬 · 삼성 인터넷, PC 크롬 · 엣지, 맥 사파리, 카카오톡 안 브라우저), 안드로이드 · PC는 ‘앱으로 설치’ 버튼', '앱을 열고 로그인하면 내 가족 보드가 하나뿐일 때 바로 열림', '움직이는 그림: 상태 아이콘이 상태에 맞게 움직이고, 상태가 바뀌면 등교 · 하원 · 출근 · 퇴근 · 장 보러 가기 이동 장면 (설정에서 끄기 · 미리 보기)', '설정 화면에 버전 표시, 저장소에 CHANGELOG.md'],
    en: ['Add to Home Screen: a banner on the board and a guide for the device in hand (iPhone/iPad share button, Galaxy Chrome and Samsung Internet, desktop Chrome and Edge, Mac Safari, in-app browsers), plus an install button on Android and desktop', 'Opening the app and signing in goes straight to your family board when you have just one', 'Moving pictures: status icons animate, and a status change plays a short scene — off to school, home from kindergarten, to work, home from work, off to the shops (can be turned off or previewed in Settings)', 'Version shown in Settings, CHANGELOG.md in the repository'],
  },
  {
    project: 'family-board', version: '1.2.1', date: '2026-12-05',
    ko: ['로그인 실패 이유를 화면에 표시, 로그아웃 뒤 탭 막대가 남던 문제 수정', '예시 보드 기능 삭제, 화면에서 실제 가족 이름 빼기', 'main에 올리면 Firebase Hosting에 자동 배포 (GitHub Actions, 2026-12-06 배포 키 등록 후 동작)'],
    en: ['Sign-in failures now explain why; fixed the tab bar lingering after sign-out', 'Removed the demo board and real family names from the screens', 'Pushing to main deploys to Firebase Hosting (GitHub Actions, running since the deploy key was added on 2026-12-06)'],
  },
  {
    project: 'family-board', version: '1.2.0', date: '2026-12-05',
    ko: ['설정에 함께 쓰는 계정 목록 · 내보내기 · 다시 허용 (내보낸 계정은 가족 코드로도 못 들어옴)'],
    en: ['Settings lists the accounts sharing the board, with remove and let-back-in (removed accounts cannot rejoin with the family code)'],
  },
  {
    project: 'family-board', version: '1.1.0', date: '2026-12-05',
    ko: ['구글 로그인: 가족 계정만 보드를 읽고 쓰는 보안 규칙, 코드를 받은 사람은 자기 계정만 추가', '새 기기에서 로그인하면 내 가족 보드 목록'],
    en: ['Google sign-in: security rules let only family accounts read and write; someone with the code can add only themselves', 'Signing in on a new device lists your family boards'],
  },
  {
    project: 'family-board', version: '1.0.0', date: '2026-12-05',
    ko: ['첫 공개: 가족 보드(지금 상태 · 언제 와요? · 오늘 일정), 상태 바꾸기, 달력 · 픽업 담당, 거실 보드 모드, Firestore 실시간 동기화'],
    en: ['First release: family board (status, arrival time, today’s events), status changes, calendar with pick-up duty, living-room mode, real-time Firestore sync'],
  },
  {
    project: 'ai-office', version: '0.3.0', date: '2026-12-05',
    ko: ['손님 계정: 대표가 아닌 계정의 부탁은 대표 요청함에 올라가고, 승인 · 반려 · 완료 알림과 결과물을 “내 요청”에서 확인', '새 지역 부산 · 강릉: 김천역 · 서울역 · 부산역 · 강릉역이 서로 기차로 오감, 해변과 바다, 맛집 거리, 광안대교 밤 조명, 강릉 새벽 일출', '연말 행사장: 12월 25일까지 눈 덮인 크리스마스 광장과 큰 트리, 12월 26일~1월 1일 새해 맞이 무대 · 제야의 종 · 불꽃놀이', '국회 본회의장을 모든 계정에 개방, 청와대 · 국방부 헌병 2시간 교대식, 명동 · 사명대사공원 등을 오가는 시민 NPC'],
    en: ['Guest accounts: requests from anyone but the owner go to the owner’s inbox; approval, rejection, done notices and deliverables show up under “My requests”', 'New regions Busan and Gangneung: trains between Gimcheon, Seoul, Busan and Gangneung stations, beaches and sea, food streets, Gwangan Bridge lights at night and a sunrise in Gangneung', 'Year-end venues: a snowy Christmas plaza with a big tree until Dec 25, then a New Year stage, bell and fireworks from Dec 26 to Jan 1', 'National Assembly plenary hall open to every account, guard changes every two hours at the Blue House and Ministry of Defense, and citizens walking around Myeongdong, Samyeongdaesa Park and more'],
  },
  {
    project: 'ai-office', version: '0.2.0', date: '2026-12-04',
    ko: ['GitHub 연동: 개발 부서 직원이 저장소를 읽고 새 브랜치에 커밋해 PR을 올림 (기본 브랜치 쓰기 금지, 허용 저장소만)', '게시판 업무 카드에 “직원이 처리하기” 버튼', '새 지도 사명대사공원(직지사 · 김밥축제), 정류장별 버스 노선, 서울역 기차는 김천역까지만'],
    en: ['GitHub integration: development staff read repositories and open pull requests from a new branch (no writes to the default branch, allow-listed repos only)', '“Let staff handle it” button on task cards', 'New Samyeongdaesa Park map (Jikjisa temple, gimbap festival), per-stop bus routes, Seoul trains go to Gimcheon station only'],
  },
  {
    project: 'ai-office', version: '0.1.0', date: '2026-12-04',
    ko: ['첫 배포(Render): 캠퍼스 · 본교 3개 층과 부서별 AI 직원, 업무 게시판 · 산출물 보관함, Claude API 스트리밍과 도구 호출', '복지시설(급식실 · 기숙사 · 도서관 · 체육관 미니게임)과 팀 사기, 직원 일과표, 미니맵, 효과음 · 배경음, 대회의실 전체 회의', '김천 시내 · 부항댐 · 서울 지도와 버스 · 기차, 구글 로그인과 계정 등급, PC · 휴대폰 기록 동기화(Neon Postgres), 모바일 방향 패드', '정류장에서 버스를 탈 수 없던 문제, 지도를 옮기면 이전 지도의 벽이 남아 갇히던 문제 수정'],
    en: ['First release on Render: the campus, three floors of the main building and AI staff in each department, a task board and deliverable archive, Claude API streaming with tool calls', 'Welfare facilities (cafeteria, dorms, library, gym mini-games) and team morale, staff daily schedules, a minimap, sound effects and music, all-hands meetings', 'Gimcheon downtown, Buhang Dam and Seoul maps with buses and trains, Google sign-in with account tiers, sync between desktop and phone (Neon Postgres), a mobile direction pad', 'Fixed bus stops you could not board from, and getting stuck because walls from the previous map stayed in place'],
  },
  {
    project: 'bible-praise', version: '1.6.7', date: '2026-12-06',
    ko: ['홈 제목 옆 시즌 인사 배지: 12/1~25 베들레헴 별이 구유를 비추는 성탄 애니메이션(‘Merry Christmas’·‘기쁘다 구주 오셨네’), 12/26~1/15 불꽃놀이와 ‘Happy New Year 2027’', '배지를 누르면 말씀 표시 (누가복음 2:11 · 민수기 6:24), 애니메이션 끄기 설정·화면 읽기 지원'],
    en: ['A seasonal badge next to the home title: Dec 1–25 a Christmas animation with the star of Bethlehem over the manger (“Merry Christmas”), Dec 26 – Jan 15 fireworks and “Happy New Year 2027”', 'Tap the badge for a Bible verse (Luke 2:11, Numbers 6:24); respects the reduce-animations setting and screen readers'],
  },
  {
    project: 'bible-praise', version: '1.6.6', date: '2026-12-06',
    ko: ['서버 복원도 파일 복원과 같은 기준으로 검증: 정해진 항목만 반영, 읽을 수 없으면 원래 값 유지', '큰 파일을 추가·백업·복원할 때 화면이 멈추지 않도록 파일 복사를 백그라운드로', '내 악보 확장자 검사, 네트워크 오류에도 로그아웃이 확실히 되도록 수정'],
    en: ['Cloud restores are validated like file restores: only known fields are applied, and unreadable data leaves existing values untouched', 'File copies for adding scores and saving/loading backups run in the background so large files don’t freeze the screen', 'Score file extensions are checked, and sign-out always completes even on network errors'],
  },
  {
    project: 'mytodo', version: '1.6.6', date: '2026-12-02',
    ko: ['크리스마스 아이콘: 앱 아이콘·시작 화면·Play 스토어 아이콘에 산타 모자와 눈송이를 더함', '화면 아래 광고를 320×50 표준 배너로 바꿔 화면을 덜 가리도록 함'],
    en: ['Christmas icon: a Santa hat and snowflakes on the app icon, splash screen and Play Store icon', 'Bottom ads switched to the standard 320×50 banner so they cover less of the screen'],
  },
  {
    project: 'bible-praise', version: '1.6.5', date: '2026-12-02',
    ko: ['크리스마스 아이콘: 성경책은 그대로 두고 책 윗면의 눈·빨간 책갈피·호랑가시나무 열매·눈송이를 더함 (앱 아이콘·Play 스토어 아이콘)', '설정 → 앱 정보에 찬양 악보·음원·성경 출처 안내 추가'],
    en: ['Christmas icon: the same Bible with snow on top, a red bookmark, holly berries and snowflakes (app icon and Play Store icon)', 'Settings → About now lists the sources of the hymn scores, recordings and Bible text'],
  },
  {
    project: 'mytodo', version: '1.6.5', date: '2026-12-02',
    ko: ['홈 화면·할 일 목록 하단 배너 광고 (프로·베타·관리자·학생 등급은 광고 없음)', '광고 동의 팝업(UMP, 필요한 지역만)과 iPhone 추적 허용(ATT), 설정에서 광고 개인정보 설정 변경', '알림을 허용하지 않으면 iPhone 앱이 시작 화면에서 멈추던 문제 수정', 'Gradle 9.5 · Android Gradle Plugin 9.3 · Kotlin 2.4로 빌드 환경 업그레이드'],
    en: ['Bottom banner ads on home and the to-do list (none for Pro, Beta, Admin and Student tiers)', 'Ad consent form (UMP, only where required) and the iPhone tracking prompt (ATT); ad privacy settings in Settings', 'Fixed the iPhone app freezing on the splash screen when notifications are denied', 'Build setup upgraded to Gradle 9.5 · Android Gradle Plugin 9.3 · Kotlin 2.4'],
  },
  {
    project: 'bible-praise', version: '1.6.4', date: '2026-11-29',
    ko: ['설정에 계정 삭제 추가: Google로 한 번 더 로그인한 뒤 서버 백업과 로그인 계정을 삭제 (기기 데이터는 유지)', 'Gradle 9.5 · Android Gradle Plugin 9.3 · Kotlin 2.4로 빌드 환경 업그레이드'],
    en: ['Account deletion in Settings: sign in with Google once more, then the cloud backup and sign-in account are removed (data on the device stays)', 'Build setup upgraded to Gradle 9.5 · Android Gradle Plugin 9.3 · Kotlin 2.4'],
  },
  {
    project: 'bible-praise', version: '1.6.3', date: '2026-11-29',
    ko: ['Firebase 라이브러리 메이저 업데이트 (firebase_core 5.2 · firebase_auth 7.1 · cloud_firestore 7.2)', '찬송가 악보 흑백 재인코딩으로 출시 파일 328.5MB → 304MB, 악보 보기 메모리 약 56% 절감', '서버 저장 규칙·외부 링크 보안 강화, 악보 넘기기 오류 수정', '성경 형광펜 수정 (불러오기 전에 칠하면 기존 형광펜이 지워질 수 있던 위험 제거, 검색 결과에도 형광펜 표시)', '로그인을 취소했을 때 오류 문구가 보이지 않게'],
    en: ['Major Firebase library update (firebase_core 5.2 · firebase_auth 7.1 · cloud_firestore 7.2)', 'Hymn scores re-encoded in greyscale: release file 328.5 MB → 304 MB, about 56% less memory when viewing scores', 'Tighter server rules and external-link security; fixed a page-turn error', 'Bible highlight fixes (no risk of wiping highlights by painting before they load; highlights shown in search results)', 'No error message when sign-in is cancelled'],
  },
  {
    project: 'bible-praise', version: '1.6.2', date: '2026-11-28',
    ko: ['서버 백업이 1MB 한도를 넘으면 미리 알리고 ‘파일로 백업’으로 안내'],
    en: ['Warns before a cloud backup exceeds the 1 MB limit and points to “Backup to file”'],
  },
  {
    project: 'bible-praise', version: '1.6.1', date: '2026-11-28',
    ko: ['앱 재설치·기기 이동으로 앱 폴더 경로가 바뀌어도 내 악보 파일을 다시 찾도록 수정'],
    en: ['Your own score files are found again even after reinstalling or moving to a new device changes the app folder path'],
  },
  {
    project: 'bible-praise', version: '1.6.0', date: '2026-11-28',
    ko: ['파일로 백업·복원: 로그인 없이 내 악보 파일까지 .zip 하나로 저장'],
    en: ['Backup and restore to file: everything, including your own score files, in one .zip without signing in'],
  },
  {
    project: 'mytodo', version: '1.6.4', date: '2026-11-27',
    ko: ['달력 주말 색을 나라별로 표시 (한국·일본: 토요일 파랑·일요일 빨강, 필리핀·베트남: 일요일만 빨강, 미국: 구분 없음, 공휴일은 빨강)', '세계 시각: 큰 글씨에서 도시 아래 날짜가 잘리지 않게, 한 줄에 안 들어가면 다음 줄에 표시', '그래프형 목록: 큰 글씨에서 날짜 라벨이 겹치던 문제 수정 (월별 라벨은 26.11처럼 짧게)', '날짜형 목록: 큰 글씨에서 달력 요일 줄이 잘리던 문제 수정'],
    en: ['Calendar weekend colours by country (Korea/Japan: blue Sat, red Sun; Philippines/Vietnam: red Sun only; US: none; holidays red)', 'World clock: dates under each city no longer clip in large text, wrapping to the next line when needed', 'Graph list: date labels no longer overlap in large text (monthly labels shortened, e.g. 26.11)', 'Date list: calendar weekday row no longer clips in large text'],
  },
  {
    project: 'mytodo', version: '1.6.3', date: '2026-11-24',
    ko: ['메모 글 서식: 크기·굵게·기울임·밑줄·취소선·글자색·형광·정렬·목록·체크리스트', '메모 그림 그리기: 펜·형광펜·지우개·글상자·이동, 실행 취소·다시 실행', '화면 폭에 따라 2~6칸으로 바뀌는 메모 목록, 가로 화면 배치'],
    en: ['Rich-text memos: size, bold, italic, underline, strikethrough, colour, highlight, alignment, lists, checklists', 'Drawing in memos: pen, highlighter, eraser, text box, move, undo/redo', 'Memo grid that adapts from 2 to 6 columns, landscape layout'],
  },
  {
    project: 'bible-praise', version: '1.5.0', date: '2026-11-22',
    ko: ['성경 비교 보기: 휴대폰은 절마다 위아래, 태블릿 가로는 좌우로', '읽기표 분량 표기를 “창 1장~3장”으로'],
    en: ['Side-by-side translations: stacked per verse on phones, two columns on landscape tablets', 'Reading plan ranges written in full chapters'],
  },
  {
    project: 'mytodo', version: '1.6.2',
    ko: ['R8 코드·리소스 축소와 Dart 난독화, 신규 설치 크기 19.7MB → 12.1MB', 'edge-to-edge 화면, 암호화되지 않은 http 통신 차단', '큰 글씨 모드·삭제 되돌리기·백업 파일·홈 메뉴 편집', '타이머·세계시각·메모와 타이머 위젯도 로그인 필요'],
    en: ['R8 shrinking and Dart obfuscation: fresh install 19.7 MB → 12.1 MB', 'Edge-to-edge display, cleartext http blocked', 'Large-text mode, undo delete, backup files, editable home menu', 'Timer, world clock, memos and the timer widget now require sign-in'],
  },
  {
    project: 'mytodo', version: '1.6.1',
    ko: ['앱 이름과 아이콘에서 Beta 표기 제거', '기분 한 줄·가계부·테마를 모든 등급에 개방', '알람 시각에 전체 화면 알람과 1분간 소리·진동, 다시 울림'],
    en: ['Dropped the Beta label from name and icon', 'Mood log, ledger and themes open to every tier', 'Full-screen alarm with one minute of sound and vibration, snooze'],
  },
  {
    project: 'mytodo', version: '1.6.0',
    ko: ['메모와 알람(아침 깨우기·잘 때·일반) 추가', 'Android·iOS 홈 화면 위젯 9종'],
    en: ['Memos and alarms (wake-up, bedtime, general)', 'Nine Android and iOS home-screen widgets'],
  },
  {
    project: 'my-recipe', version: '1.0.2', date: '2026-11-22',
    ko: ['Play 앱 서명 키의 SHA-1을 Firebase에 등록해, Google Play에서 받은 앱에서도 Google 로그인이 되도록 설정 파일 교체'],
    en: ['Registered the Play app-signing key’s SHA-1 with Firebase and updated the config so Google sign-in works in the app installed from Google Play'],
  },
  {
    project: 'bible-praise', version: '1.4.0', date: '2026-11-15',
    ko: ['색상 권 선택(구약 파랑·신약 빨강)과 절 선택', '여러 절 선택·복사·형광펜 4색', '2027 성경읽기표'],
    en: ['Colour-coded book picker and verse picker', 'Multi-verse select, copy and four highlight colours', '2027 reading plan'],
  },
  {
    project: 'bible-praise', version: '1.3.0', date: '2026-11-15',
    ko: ['앱 이름을 교회찬양집 → 성경&찬양으로 변경, 새 아이콘', '역본 선택: 개역개정 · 개역한글 · KJV', '역본별 장절·본문 검색 분리'],
    en: ['Renamed from Church Hymnal to Bible & Hymns, new icon', 'Translation picker: KRV revised, KRV, KJV', 'Search scoped to the selected translation'],
  },
  {
    project: 'my-recipe', version: '1.0.1',
    ko: ['지역(국가) 필터 28개 추가', 'Firestore 규칙 필드 화이트리스트·크기 제한', 'release 빌드의 debug 서명 폴백 제거', '로그인 취소·캐시 잔존·무한 로딩 등 안정성 버그 수정'],
    en: ['28 region filters', 'Firestore field whitelist and size limits', 'Removed the debug-signing fallback in release builds', 'Fixed cancelled sign-in, stale cache, endless loading and more'],
  },
  {
    project: 'random-travel', version: '1.0.0',
    ko: ['첫 비공개 테스트 배포'],
    en: ['First closed-testing release'],
  },
];
