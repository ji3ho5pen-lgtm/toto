# FL TOTO 친구용 서버

친구들끼리 같은 서버에 접속해서 같이 노는 가상 머니 게임 서버야.
실시간 채팅, 접속자 목록, 로그라이크 레이스, 독촉장 투척, 코인 송금, 랭킹, 방장 메뉴가 다 돼.
**실제 돈은 전혀 안 오가는 게임이야.**

## 폴더 구성
- `server.js` — 게임 서버 (실시간 통신 + 랭킹 저장)
- `public/index.html` — 게임 화면
- `package.json` — 필요한 라이브러리 목록

## 설정값 (환경변수)
| 이름 | 뜻 | 예시 |
|---|---|---|
| `JOIN_CODE` | 친구들한테 알려줄 가입코드 | `FL7777` |
| `ADMIN_CODE` | 너만 아는 방장 코드 (입장할 때 입력하면 👑 방장 메뉴가 생김) | 아무도 못 맞힐 긴 문자열 |

가입코드와 방장 코드는 서버가 검사하니까, 페이지 소스를 봐도 알 수 없어.

---

## 방법 A. Render에 무료로 올리기 (추천)

1. **GitHub 저장소 만들기**
   - github.com 가입 → 오른쪽 위 `+` → New repository → 이름 아무거나 (예: `fl-toto`) → Create
   - 만들어진 저장소 화면에서 "uploading an existing file" 클릭
   - 이 폴더 안의 `server.js`, `package.json`, `README.md`, `.gitignore`, 그리고 `public` 폴더를 통째로 끌어다 놓고 Commit
2. **Render에서 서버 만들기**
   - render.com 가입 (GitHub 계정으로 로그인하면 편함)
   - New → Web Service → 방금 만든 저장소 선택
   - Runtime: `Node` / Build Command: `npm install` / Start Command: `npm start`
   - Instance Type: Free
   - Environment Variables에 `JOIN_CODE`, `ADMIN_CODE` 추가
   - Create Web Service → 몇 분 기다리면 `https://xxxx.onrender.com` 주소가 생김
3. **친구들한테 주소 + 가입코드만 보내면 끝.** 너는 입장할 때 방장 코드 칸에 ADMIN_CODE를 입력해.

**무료 요금제 주의점**
- 15분 동안 아무도 안 들어오면 서버가 잠들어. 다음 사람이 들어올 때 깨어나는 데 30초~1분쯤 걸려.
- 서버가 재시작되거나 새로 배포되면 **랭킹이 초기화**돼. 각자 게임 진행 저장은 각자 브라우저에 남아 있어.

## 방법 B. 내 컴퓨터에서 바로 열기 (같은 와이파이 친구들용)

1. nodejs.org에서 Node.js(LTS) 설치
2. 이 폴더에서 터미널 열고:
   ```
   npm install
   ```
3. 실행 (Windows PowerShell 기준):
   ```
   $env:JOIN_CODE="FL7777"; $env:ADMIN_CODE="나만아는코드"; npm start
   ```
   Mac/Linux:
   ```
   JOIN_CODE=FL7777 ADMIN_CODE=나만아는코드 npm start
   ```
4. 브라우저에서 `http://localhost:3000` 접속
5. 같은 와이파이 친구들은 `http://내컴퓨터IP:3000`으로 들어오면 돼 (Windows: `ipconfig`로 IPv4 주소 확인)

---

## 방장 메뉴로 할 수 있는 것
- 🔥 로그라이크: 돈 추가, 스핀·제거권·리롤 추가, 원하는 심볼/부적 넣기, 스테이지 스킵, 부활, 🏁 레이스 시작
- 💵 메인 게임: 현금·코인 추가, 빚 탕감, 롤링 충족, LV.5, 신뢰도 100%
- 레이스 시작(전원 같은 시드로 새 판)은 서버가 방장만 허용해.
