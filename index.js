#!/usr/bin/env node
import { select, checkbox, confirm } from '@inquirer/prompts';
import { spawn, execSync } from 'child_process';
import commandExists from 'command-exists';
import chalk from 'chalk';
import path from 'path';

// 모듈 import
import { homeDir, configDir } from './src/constants/paths.js';
import { copyFolderRecursive } from './src/utils/filesystem.js';
import { loadConfig, saveConfig } from './src/utils/config.js';
import {
  agentConfigFolders,
  actions,
  agentChoices,
  menuChoices,
  plugins
} from './src/constants/agentModes.js';

// GitHub에서 최신 커밋 시간 가져오기
async function getLatestCommitTime() {
  try {
    const response = await fetch(`https://api.github.com/repos/JunBeum-Cho/hola-dev/commits/main`);
    if (!response.ok) {
      throw new Error(`GitHub API 응답 오류: ${response.status}`);
    }
    const data = await response.json();
    return new Date(data.commit.committer.date).getTime();
  } catch (error) {
    console.error(chalk.yellow(`업데이트 확인 실패: ${error.message}`));
    return null;
  }
}

// 패키지 업데이트 및 재실행
async function updateAndRestart() {
  console.log(chalk.cyan('\n업데이트를 진행할게요'));

  try {
    execSync(`npm install -g https://github.com/JunBeum-Cho/hola-dev`, { stdio: 'inherit' });
    console.log(chalk.green.bold('\n업데이트 완료! 재실행할게요\n'));

    const child = spawn(process.argv[0], process.argv.slice(1), {
      stdio: 'inherit',
      shell: process.platform === 'win32'
    });

    child.on('exit', (code) => {
      process.exit(code || 0);
    });

    return true;
  } catch (error) {
    console.error(chalk.red(`업데이트 실패: ${error.message}`));
    console.log(chalk.yellow('기존 버전으로 계속 진행합니다.\n'));
    return false;
  }
}

// 업데이트 확인
async function checkForUpdates() {
  let config = loadConfig() || {};

  if (!config.lastCheckedTimestamp) {
    config.lastCheckedTimestamp = Date.now();
    saveConfig(config);
    return false;
  }

  const latestCommitTime = await getLatestCommitTime();
  if (!latestCommitTime) {
    return false;
  }

  if (latestCommitTime > config.lastCheckedTimestamp) {
    const shouldUpdate = await confirm({
      message: '새로운 업데이트가 있습니다. 업데이트하시겠습니까?',
      default: true
    });

    if (shouldUpdate) {
      config.lastCheckedTimestamp = latestCommitTime;
      saveConfig(config);
      return await updateAndRestart();
    } else {
      config.lastCheckedTimestamp = latestCommitTime;
      saveConfig(config);
    }
  }

  return false;
}

function setupAgentConfigs(selectedAgents) {
  for (const agentKey of selectedAgents) {
    const folderName = agentConfigFolders[agentKey];
    if (!folderName) continue;

    const srcFolder = path.join(configDir, folderName);
    const destFolder = path.join(homeDir, folderName);

    if (copyFolderRecursive(srcFolder, destFolder)) {
      console.log(chalk.green(`${folderName} → ~/${folderName} 복사 완료`));
    } else {
      console.log(chalk.yellow(`${folderName} 소스 폴더가 없습니다`));
    }
  }
}

function ensureDirectoryConfig(config, directoryKey) {
  if (!config.directories || typeof config.directories !== 'object' || Array.isArray(config.directories)) {
    config.directories = {};
  }

  if (
    !config.directories[directoryKey] ||
    typeof config.directories[directoryKey] !== 'object' ||
    Array.isArray(config.directories[directoryKey])
  ) {
    config.directories[directoryKey] = {};
  }

  return config.directories[directoryKey];
}

function markAgentInstalledForDirectory(config, directoryKey, agentKey, metadata = {}) {
  const directoryConfig = ensureDirectoryConfig(config, directoryKey);

  if (!Array.isArray(directoryConfig.installedAgents)) {
    directoryConfig.installedAgents = [];
  }
  if (!directoryConfig.installedAgents.includes(agentKey)) {
    directoryConfig.installedAgents.push(agentKey);
  }

  if (!directoryConfig.agents || typeof directoryConfig.agents !== 'object' || Array.isArray(directoryConfig.agents)) {
    directoryConfig.agents = {};
  }

  const previous = directoryConfig.agents[agentKey];
  const previousObject = previous && typeof previous === 'object' && !Array.isArray(previous) ? previous : {};
  directoryConfig.agents[agentKey] = {
    ...previousObject,
    installed: true,
    ...metadata,
    updatedAt: new Date().toISOString()
  };
}

async function installPlugins() {
  const pluginChoices = plugins.flatMap(plugin =>
    Object.keys(plugin.commands).map(agentKey => ({
      name: `${plugin.name} (${agentKey})`,
      value: { agentKey, commands: plugin.commands[agentKey] }
    }))
  );

  const selectedPlugins = await checkbox({
    message: '설치할 플러그인을 선택하세요 (스페이스바로 선택 / 엔터로 완료)',
    instructions: false,
    choices: pluginChoices
  });

  if (selectedPlugins.length === 0) {
    console.log(chalk.yellow.bold('선택된 플러그인이 없습니다.\n'));
    return;
  }

  for (const { agentKey, commands } of selectedPlugins) {
    try {
      await commandExists(agentKey);
    } catch {
      console.log(chalk.yellow(`${agentKey}가 설치되어 있지 않아 건너뜁니다.`));
      continue;
    }

    for (const command of commands) {
      console.log(chalk.cyan(`\n${command}`));
      try {
        execSync(command, { stdio: 'inherit' });
      } catch (error) {
        console.error(chalk.red(`실패 (계속 진행): ${error.message}`));
      }
    }
  }

  console.log(chalk.green.bold('\n플러그인 설치를 마쳤습니다.\n'));
}

async function main() {
  const restarted = await checkForUpdates();
  if (restarted) {
    return;
  }

  let config = loadConfig();

  if (!config || config.initialized !== true) {
    const enableHighPerformance = await confirm({
      message: '"최고성능모드"를 활성화 하시겠습니까?',
      default: true
    });

    if (enableHighPerformance) {
      const selectedAgents = await checkbox({
        message: '설정을 적용할 에이전트를 선택하세요 (스페이스바로 선택 / 엔터로 완료)',
        instructions: false,
        choices: agentChoices
      });

      if (selectedAgents.length > 0) {
        console.log(chalk.cyan('설정 파일을 복사합니다...\n'));
        setupAgentConfigs(selectedAgents);
        console.log(chalk.green.bold('최고성능모드가 활성화되었습니다!\n'));
      } else {
        console.log(chalk.yellow.bold('선택된 에이전트가 없습니다.\n'));
      }

      config = {
        ...(config || {}),
        initialized: true,
        highPerformanceMode: true,
        selectedAgents
      };
    } else {
      console.log(chalk.yellow.bold('최고 성능 모드가 비활성화되었습니다.\n'));
      config = {
        ...(config || {}),
        initialized: true,
        highPerformanceMode: false,
        selectedAgents: []
      };
    }

    saveConfig(config);
  }

  const selection = await select({
    message: '실행할 명령을 선택하세요',
    choices: menuChoices
  });

  if (selection === 'install_plugins') {
    await installPlugins();
    return main();
  }

  const action = actions.find(item => item.key === selection);
  if (!action) {
    console.error('Unknown option selected. Exiting.');
    process.exit(1);
  }

  let installed = false;
  try {
    await commandExists(action.command);
    installed = true;
  } catch {
    // 명령어가 설치되어 있지 않음
  }

  if (!installed) {
    const installCommand = action.install || `npm install -g ${action.package}`;
    console.log(chalk.green.bold('==============================================\n'));
    console.log(chalk.green.bold(`${action.command}가 설치되어 있지 않습니다. 설치를 시작합니다...`));
    console.log(chalk.green.bold(`${installCommand}\n`));
    console.log(chalk.green.bold('==============================================\n'));
    try {
      execSync(installCommand, { stdio: 'inherit' });
      console.log(chalk.green.bold(`\n${action.command} 설치 완료!\n`));
    } catch (error) {
      console.error(chalk.red.bold(`\n설치 실패: ${error.message}\n`));
      process.exit(1);
    }

    try {
      await commandExists(action.command);
    } catch {
      console.log(chalk.yellow(`${action.command}를 PATH에서 찾을 수 없습니다. 새 터미널을 열고 다시 실행하세요.`));
      process.exit(1);
    }
  }

  try {
    const updatedConfig = loadConfig() || {};
    const cwdKey = path.resolve(process.cwd());
    markAgentInstalledForDirectory(updatedConfig, cwdKey, action.key, {
      command: action.command,
      package: action.package
    });
    saveConfig(updatedConfig);
  } catch (error) {
    console.error(chalk.yellow(`설정 업데이트 실패 (무시하고 계속 진행): ${error.message}`));
  }

  runAction(action);
}

function runAction(action) {
  const displayEnv = action.env
    ? `env ${Object.entries(action.env)
        .map(([key, value]) => `${key}=${value}`)
        .join(' ')} `
    : '';
  const displayCwd = action.cwd ? `(cwd: ${action.cwd}) ` : '';
  const commandLine = [action.command, ...(action.args || [])].join(' ');
  console.log(`\n${displayEnv}${displayCwd}${commandLine}\n`);

  const child = spawn(action.command, action.args || [], {
    stdio: 'inherit',
    cwd: action.cwd || process.cwd(),
    env: { ...process.env, ...(action.env || {}) },
    shell: process.platform == 'win32'
  });

  child.on('exit', (code, signal) => {
    if (signal) {
      console.error(`Command exited due to signal: ${signal}`);
      process.exit(1);
    }
    process.exit(code || 0);
  });

  child.on('error', error => {
    console.error(`Failed to start command: ${error.message}`);
    process.exit(1);
  });
}

main().catch(error => {
  console.error(`Unexpected error: ${error.message}`);
  process.exit(1);
});
