# hola-dev

Codex, Claude, Antigravity(agy) 명령을 대화형으로 실행하는 Inquirer 기반 CLI입니다. Node 18+가 필요합니다.

## 빠른 시작
1. 의존성 설치: `npm install`
2. 실행: `npm start` 또는 `node index.js`
3. 최초 실행 시 플러그인 설치 여부를 묻습니다. 허용하면 설치할 플러그인을 고를 수 있습니다.

## 메뉴 동작
- Codex / Claude / Antigravity(agy) 실행: 해당 CLI가 없으면 설치한 뒤(Codex·Claude는 `npm install -g`, agy는 공식 설치 스크립트) 사전 정의된 옵션과 함께 실행합니다. 이미 설치되어 있으면 최신 버전인지 확인하고, 새 버전이 있으면 실행 전에 업데이트합니다.
- 플러그인 설치: 선택한 플러그인을 Claude / Codex / Antigravity(agy)에 설치합니다. 스킬(`npx skills add ...`)도 같은 목록에서 고를 수 있습니다(예: `stageshow (skill)`). 목록은 `src/constants/agentModes.js`의 `plugins`에서 추가할 수 있습니다.

## 커스터마이징
- 상태 파일: `configs/hola-config.json`에서 초기화 여부와 디렉터리별 에이전트 설치 상태를 기록합니다.
