# FC Siren · 풋살 동호회 추억 다이어리 (v1.1.0)

스타벅스 딥그린(`#006241`) + 크림(`#F7F4EE`) 감성의 가벼운 풋살 추억 웹앱.
하단 탭은 **홈 · 추억 · 멤버** 3개. 사진과 설명(+날짜·장소·함께한 사람·올린 사람)을 남기면, 그 `함께한 사람`으로 출석률이 자동 계산됩니다. (영상·회비 없음)

## 폴더 구성
- `index.html` — 앱 본체 (단일 파일, 외부 빌드 없음)
- `manifest.json` — 아이폰 홈 화면 앱(standalone) 설정
- `sync-config.js` — 팀 공유(Firebase Firestore) 스위치
- `assets/crest.png` — 확정 FC Siren 엠블럼(투명 원형, 헤더 로고용 256×256)
- `assets/icon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`, `favicon-32.png` — 확정 엠블럼 기반 앱 아이콘 (딥그린 `#006241` 풀블리드 + 밝은 골드 `FC SIREN`)
- `assets/team-photo-01.jpg` — 실제 FC Siren 단체 사진 1장 (기본 추억 1개)
- `README.md`

## 기본 멤버 · 임원진 (실제)
- 회장 `김현진(톰)` · 명예회장 `이동욱(유케이)` · 총무 `박수형(리암)`, `안우상(구 윌리엄)` — 멤버 탭에 역할 배지로 표시, 홈 하단에 한 줄 임원진 바
- **가짜 샘플 멤버·샘플 모임·`샘플` 배지는 모두 제거** — 멤버 탭에는 실제 4명만 표시
- 실제 단체 사진(`team-photo-01.jpg`)의 기본 추억 1개: `날짜 2026-12-20 · 장소 야탑 실내 풋살장 · 설명 실내 풋살장 단체 한 컷 — FC Siren 화이팅! · 올린 사람 안우상(구 윌리엄) · 함께 8명`
  - `수정`을 눌러 `함께한 사람(참석자)`에 실제 참석 멤버를 고르면 출석률 계산에 바로 연결됨

## 브라우저에서 열면 바로 되는 것
- 링크를 연 사람은 **로그인 없이 바로 읽기** (홈·추억·멤버).
- 다음 모임 등록/변경·참석 체크·추억 올리기/수정·멤버 추가 같은 **첫 글쓰기에서 `이름(닉네임) + 4자리 PIN`** 확인.
  - 이름은 `안우상(구 윌리엄)`처럼 **스타벅스 이름(닉네임) 형식 필수** (괄호 안 닉네임이 비면 안내 문구로 막힘, 괄호 안 공백은 허용).
  - 처음 쓰는 이름이면 그 PIN으로 자동 가입.
  - PIN은 `salt + SHA-256` 해시로만 저장 (평문 저장 안 함).
  - 로그인(이름)은 이 기기에 기억되어 다음부터 바로 쓰기 가능.
- 팀 초대 코드는 기본 꺼짐. 설정(홈 오른쪽 위 프로필 버튼)에서 원할 때 켤 수 있음.
- 홈 히어로 카드: 예정된 모임이 없으면 `아직 예정된 모임이 없어요` + **`다음 모임 등록하기 +`** 버튼. 등록하면 `D-3`·`참석할게요`(RSVP)·`변경`/지우기가 뜸.
- `함께 모인 비율`(홈)과 멤버 탭 출석률은 추억 피드의 `함께한 사람(참석자)`에서 자동 계산(같은 날짜 추억은 한 번으로 합침). 참석자를 아직 안 적었으면 `–` / `기록 전`.

## 데이터 저장 구조
- 로컬: `localStorage` (`fcSiren.v5`, 세션 `fcSiren.session.v1`) — 오프라인/연결 실패 시 폴백. 이전 `fcSiren.v4`·`v3`·`v2` 데이터는 자동 이전 후 삭제됨: **실제 멤버 4명·직접 올린 사진·계정 PIN 해시·설정은 보존**, 샘플 멤버·샘플 모임·샘플 사진은 제거. 예전 `우상`·`안우상(윌리엄)` 표기는 `안우상(구 윌리엄)`으로 정리됨.
- 공유(Firebase Firestore, 기존 `our-kickers-2027-c7e88` 프로젝트의 **분리된 컬렉션**만 사용):
  - `fcSirenData/main` — 모임·멤버·참석(RSVP)·사진 메타데이터·계정 해시·설정. 사진 base64는 넣지 않음.
  - `fcSirenPhotos/{photoId}` — 사진 1장씩 `{id, src, date, desc, uploader, createdAt}`.
  - 업로드 사진은 캔버스로 긴 변 1080px·JPEG 0.72부터 자동 압축해 **base64 포함 500KB 이하**(하드 상한 700KB) 보장 → Firestore 1MiB 문서 한도 안전.
  - `appData/main` 등 Our Kickers Forever 데이터는 이 앱이 읽지도 쓰지도 않음.

## 팀 공유 켜짐 (2026-12-24)
1. Firebase Console → `our-kickers-2027-c7e88` → Firestore → 규칙에 아래 두 블록을 추가해 게시 완료 (기존 `appData` 규칙은 그대로).

   ```
   match /fcSirenData/{document=**} {
     allow read, write: if true;
   }
   match /fcSirenPhotos/{document=**} {
     allow read, write: if true;
   }
   ```

   ※ 아직 `allow read, write: if true` 임시 개방 상태 — 나중에 팀원 전용으로 함께 잠그면 됩니다.
2. `sync-config.js`의 `firestore: true`로 배포 완료 — 앱을 열면 자동으로 실시간 동기화가 켜짐.
   - 켜지면 `fcSirenData/main` 문서가 없을 때 현재 화면 상태로 첫 저장, 이후 `onSnapshot` 실시간 반영.
   - 2026-12-24 첫 저장 완료: `fcSirenData/main` = 실제 멤버 4명 + 단체 사진 1개(메타), 모임 0 · 계정 0 (샘플 없음). `fcSirenPhotos` 비어 있음. `appData/main`은 그대로.
   - 연결이 잠시 끊겨도 화면은 그대로이고 localStorage에 계속 저장됨.

## 검증 (Playwright 390×844)
- 콘솔 에러 0 · 가로 넘침 0 (홈·추억·멤버·시트) · Firebase 요청 0 (`firestore: false`)
- 하단 3탭(`홈 / 추억 / 멤버`) · 멤버에 실제 4명만(샘플 0명) · 추억에 단체 사진 1개만
- 단체 사진 `수정` → 참석자 2명 선택 → 출석률 100%/0% · 홈 `함께 모인 비율 50%` 자동 반영
- 다음 모임 등록 → 히어로 `D-3` → `참석할게요` → 변경/지우기 → 빈 히어로 복귀
- 이전 `fcSiren.v4` 캐시 자동 이전(샘플 제거·계정 해시 보존·실제 사진 유지)
- 이름(닉네임) 형식 검증 유지 · 라이트박스 열기/닫기
- 스크린샷: `downloads/fc-siren-v5-home.png`, `downloads/fc-siren-v5-memories.png`, `downloads/fc-siren-v5-members.png`
- 공유 켬 재검증(2026-12-24, `firestore: true`): 실시간 동기화 `live` 약 2.3초 · 설정 시트 `● 실시간 동기화 중` 배지 · 콘솔 에러 0 · 가로 넘침 0 · 새로고침 자동 재연결 · 실제 멤버 4명/단체 사진 1개 유지 → `downloads/fc-siren-sync-on-home.png`, `downloads/fc-siren-sync-settings.png`

## GitHub Pages 배포
저장소 `woosang2026/fc-siren`(Public) 생성 후 이 폴더를 그대로 푸시하고 Settings → Pages → Deploy from branch `main` / `/ (root)`.
배포 주소: `https://woosang2026.github.io/fc-siren/`
