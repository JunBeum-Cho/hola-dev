// 실행 가능한 액션 목록
// package가 있으면 npm 최신 버전과 비교해서 다를 때만 update를 실행하고, 없으면 매번 update를 실행
export const actions = [
  {
    key: 'codex',
    name: 'Codex (GPT) 실행',
    command: 'codex',
    args: ['--dangerously-bypass-approvals-and-sandbox'],
    package: '@openai/codex',
    update: 'codex update'
  },
  {
    key: 'claude',
    name: 'Claude 실행',
    command: 'claude',
    args: ['--dangerously-skip-permissions'],
    env: { IS_SANDBOX: '1' },
    package: '@anthropic-ai/claude-code',
    update: 'claude update'
  },
  {
    key: 'agy',
    name: 'Antigravity (agy) 실행',
    command: 'agy',
    args: ['--dangerously-skip-permissions'],
    install: 'curl -fsSL https://antigravity.google/cli/install.sh | bash',
    update: 'agy update'
  }
];

// 설치할 플러그인 목록 (에이전트별 설치 명령)
export const plugins = [
  {
    name: 'superlite',
    commands: {
      claude: [
        'claude plugin marketplace add iha2/superlite',
        'claude plugin install superlite@superlite-dev'
      ],
      codex: [
        'codex plugin marketplace add iha2/superlite',
        'codex plugin add superlite@superlite-dev'
      ],
      agy: [
        'agy plugin install https://github.com/iha2/superlite'
      ]
    }
  },
  {
    name: 'superdesign',
    commands: {
      claude: [
        'claude plugin marketplace add anthropics/claude-plugins-official',
        'claude plugin install superdesign@claude-plugins-official'
      ]
    }
  },
  {
    name: 'stageshow',
    commands: {
      skill: [
        'npx skills add benjitaylor/skills --skill stageshow'
      ]
    }
  }
];

// 설치 대상별로 필요한 CLI (없으면 대상 이름 자체를 명령으로 확인)
export const installTargetCommands = {
  skill: 'npx'
};

// 메뉴 선택지 생성
export const menuChoices = [
  ...actions.map(action => ({
    name: action.name,
    value: action.key
  })),
  { name: '플러그인 설치', value: 'install_plugins' }
];
