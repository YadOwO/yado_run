/**
 * 单源同步部署脚本：一次构建并同步中国内地备案站（my.yadoapp.top，唐账号广州轻量服务器），
 * 同时支持联动旧域名（my.yado1225.top，Vercel）发布，避免改一处漏一处。
 *
 * 配置方式（任选其一，环境变量优先；凭证绝不写入 git）：
 * 1. 本机配置文件：~/M5-mac/cn-legal/deploy.env
 *    CN_LEGAL_SSH_HOST=<唐广州轻量服务器公网 IP>
 *    CN_LEGAL_SSH_USER=root
 *    CN_LEGAL_SSH_PORT=22
 *    CN_LEGAL_SSH_KEY=~/.ssh/<密钥文件>   # 可选
 *    CN_LEGAL_REMOTE_DIR=/var/www/my.yadoapp.top
 *    CN_LEGAL_RELOAD_CMD=nginx -t && systemctl reload nginx  # 可选
 *    VERCEL_DEPLOY_HOOK_URL=https://api.vercel.com/v1/integrations/deploy/... # 可选
 * 2. 或直接通过环境变量传入上述字段。
 *
 * 用法：
 *   node scripts/deploy-cn-legal.mjs             # 构建 dist/ + dist-cn/ 并同步到 my.yadoapp.top
 *   node scripts/deploy-cn-legal.mjs --skip-build # 跳过构建，仅同步当前 dist-cn/
 *   node scripts/deploy-cn-legal.mjs --sync-old   # 同步 my.yadoapp.top 后，若配了 VERCEL_DEPLOY_HOOK_URL 一并触发旧域名重建
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST_CN = join(ROOT, 'dist-cn');
const DEFAULT_ENV_FILE = join(homedir(), 'M5-mac', 'cn-legal', 'deploy.env');

const args = new Set(process.argv.slice(2));
const skipBuild = args.has('--skip-build');
const syncOld = args.has('--sync-old');

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return {};
  const result = {};
  for (const rawLine of readFileSync(filePath, 'utf8').split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (val.startsWith('~/')) {
      val = join(homedir(), val.slice(2));
    }
    result[key] = val;
  }
  return result;
}

const fileEnv = loadEnvFile(process.env.CN_LEGAL_ENV_FILE || DEFAULT_ENV_FILE);
const getCfg = (key, fallback = '') => process.env[key] || fileEnv[key] || fallback;

if (!skipBuild) {
  console.log('1/3 构建 Astro 静态站（dist/）...');
  execFileSync('pnpm', ['build'], { cwd: ROOT, stdio: 'inherit' });
  console.log('2/3 生成中国内地备案站（dist-cn/）...');
  execFileSync(process.execPath, [join(ROOT, 'scripts/build-cn-legal.mjs')], { cwd: ROOT, stdio: 'inherit' });
}

if (!existsSync(join(DIST_CN, 'index.html'))) {
  throw new Error(`找不到 ${DIST_CN}/index.html，请先运行 pnpm build:cn`);
}

const host = getCfg('CN_LEGAL_SSH_HOST');
const user = getCfg('CN_LEGAL_SSH_USER', 'root');
const port = getCfg('CN_LEGAL_SSH_PORT', '22');
const key = getCfg('CN_LEGAL_SSH_KEY');
const remoteDir = getCfg('CN_LEGAL_REMOTE_DIR', '/var/www/my.yadoapp.top');
const reloadCmd = getCfg('CN_LEGAL_RELOAD_CMD');
const vercelHook = getCfg('VERCEL_DEPLOY_HOOK_URL');

if (!host) {
  throw new Error(
    `未配置 CN_LEGAL_SSH_HOST。请在 ${DEFAULT_ENV_FILE} 或环境变量中配置唐广州轻量服务器连接信息。`,
  );
}

const sshArgs = ['-p', port, '-o', 'StrictHostKeyChecking=accept-new'];
if (key) sshArgs.push('-i', key);
const sshCmd = ['ssh', ...sshArgs.map((arg) => (/\s/.test(arg) ? `'${arg}'` : arg))].join(' ');

console.log(`3/3 同步 dist-cn/ 到 ${user}@${host}:${remoteDir} ...`);
execFileSync('ssh', [...sshArgs, `${user}@${host}`, `mkdir -p '${remoteDir}'`], { stdio: 'inherit' });
execFileSync(
  'rsync',
  [
    '-az',
    '--delete',
    '--exclude=.DS_Store',
    '--exclude=._*',
    '-e',
    sshCmd,
    `${DIST_CN}/`,
    `${user}@${host}:${remoteDir}/`,
  ],
  { stdio: 'inherit' },
);

if (reloadCmd) {
  console.log('执行远端 Web 服务重载命令...');
  execFileSync('ssh', [...sshArgs, `${user}@${host}`, reloadCmd], { stdio: 'inherit' });
}

console.log(`✅ my.yadoapp.top 已同步到 ${host}:${remoteDir}`);

if (syncOld) {
  if (vercelHook) {
    console.log('触发旧域名 my.yado1225.top（Vercel Deploy Hook）重建...');
    const res = await fetch(vercelHook, { method: 'POST' });
    if (!res.ok) {
      throw new Error(`Vercel Deploy Hook 调用失败：HTTP ${res.status}`);
    }
    console.log('✅ 已触发 my.yado1225.top（Vercel）重建');
  } else {
    console.log('ℹ️ 旧域名 my.yado1225.top 由 GitHub main 分支自动触发 Vercel 部署；把本仓库合入 main 并推送即可同步旧域名。');
  }
}
