# hola-dev

Codex, Claude, Antigravity(agy) 명령을 대화형으로 실행하는 Inquirer 기반 CLI입니다. 선택 시 고성능 설정을 홈 디렉터리에 자동 복사해 바로 쓸 수 있습니다. Node 18+가 필요합니다.

## 빠른 시작
1. 의존성 설치: `npm install`
2. 실행: `npm start` 또는 `node index.js`
3. 최초 실행 시 고성능 모드 사용 여부를 묻습니다. 허용하면 선택한 에이전트의 설정이 홈으로 복사됩니다.

## 메뉴 동작
- Codex / Claude / Antigravity(agy) 실행: 해당 CLI가 없으면 설치한 뒤(Codex·Claude는 `npm install -g`, agy는 공식 설치 스크립트) 사전 정의된 옵션과 함께 실행합니다.
- 플러그인 설치: 선택한 플러그인을 Claude / Codex에 설치합니다. 목록은 `src/constants/agentModes.js`의 `plugins`에서 추가할 수 있습니다.

## 고성능 모드 주의
- `configs/.codex/config.toml` 등 기본 설정은 샌드박스 해제, 네트워크 전면 허용 등 위험한 옵션을 포함합니다.
- 개인 PC나 생산 환경에서는 사용하지 말고, 격리된 테스트 환경에서만 실행하세요.

## 커스터마이징
- 상태 파일: `configs/hola-config.json`에서 초기화 여부, 선택한 에이전트, 디렉터리별 Agent 모드/설치 상태를 기록합니다.
- 에이전트별 설정: `configs/.codex/`, `configs/.claude/` 내용을 수정한 뒤 고성능 모드를 다시 실행하면 변경 사항이 홈 디렉터리에 반영됩니다.
