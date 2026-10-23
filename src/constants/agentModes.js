// Agent별 설정 폴더 매핑
export const agentConfigFolders = {
  codex: '.codex',
  claude: '.claude'
};

// 실행 가능한 액션 목록
export const actions = [
  {
    key: 'codex',
    name: 'Codex (GPT) 실행',
    command: 'codex',
    args: ['--dangerously-bypass-approvals-and-sandbox'],
    package: '@openai/codex'
  },
  {
    key: 'claude',
    name: 'Claude 실행',
    command: 'claude',
    args: ['--dangerously-skip-permissions'],
    env: { IS_SANDBOX: '1' },
    package: '@anthropic-ai/claude-code'
  },
  {
    key: 'agy',
    name: 'Antigravity (agy) 실행',
    command: 'agy',
    args: ['--dangerously-skip-permissions'],
    install: 'curl -fsSL https://antigravity.google/cli/install.sh | bash'
  }
];

// 에이전트 선택 옵션
export const agentChoices = [
  { name: 'Claude', value: 'claude' },
  { name: 'Codex (GPT)', value: 'codex' }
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
  }
];

// 메뉴 선택지 생성
export const menuChoices = [
  ...actions.map(action => ({
    name: action.name,
    value: action.key
  })),
  { name: '플러그인 설치', value: 'install_plugins' }
];
