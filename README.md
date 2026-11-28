# EGG FINDER — Steal An Egg 서버 검색 사이트

Roblox `Steal An Egg` 공개 서버 목록에서 현재 접속 인원이 정확히 1명 또는 2명인 서버를 찾아 보여주는 간단한 웹 프로젝트입니다.

## 구성
- `index.html`, `style.css`, `app.js`: 검정색 게이밍 스타일의 웹 화면
- `api/servers.js`: Vercel 서버리스 함수. Roblox 공개 서버 API를 서버 측에서 호출해 브라우저 CORS 문제를 피합니다.
- `vercel.json`: 함수 설정

## 공개 배포 방법 (Vercel)
1. 프로젝트 ZIP을 압축 해제합니다.
2. GitHub에 새 저장소를 만들고 압축 해제한 파일을 업로드합니다.
3. Vercel에 로그인한 뒤 **Add New → Project**에서 해당 GitHub 저장소를 가져옵니다.
4. Framework Preset은 **Other**로 두고 Deploy를 누릅니다. 별도 환경변수는 필요하지 않습니다.
5. 배포가 끝나면 발급된 `*.vercel.app` 주소를 친구들에게 공유하면 됩니다.

GitHub/Vercel 계정 생성이나 배포 단계에서 연령 또는 계정 관련 제한이 표시되면 서비스 약관에 맞게 보호자와 함께 진행하세요.

## 로컬 테스트
Node.js 18 이상과 Vercel CLI가 필요합니다.
```bash
npm install -g vercel
vercel dev
```
터미널에 표시되는 로컬 주소로 접속합니다.

## 작동 방식과 제한
- 대상 Place ID: `107778070777162`
- 서버 목록은 `games.roblox.com/v1/games/{placeId}/servers/Public`에서 가져옵니다.
- 페이지당 최대 100개를 받고, `다음 서버 목록 불러오기`로 다음 페이지를 확인합니다.
- Roblox가 서버 목록을 제한하거나 API 요청을 차단/지연하면 검색이 실패할 수 있습니다.
- 접속 인원은 검색 시점의 값이며 실시간 보장값이 아닙니다. 검색 직후 인원이 바뀌거나 서버가 닫힐 수 있습니다.
- 입장 링크는 Roblox의 게임 시작 URL에 `placeId`와 `gameInstanceId`를 전달합니다. 기기/앱 설정에 따라 Roblox 앱 또는 웹에서 열릴 수 있으며, 특정 서버 입장을 Roblox가 거부하면 입장이 보장되지 않습니다.
- 이 사이트는 Roblox 비공식 팬 도구이며 Roblox와 제휴하지 않습니다.
