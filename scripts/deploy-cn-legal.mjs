/**
 * 单源同步部署脚本：一次构建并同步中国内地备案站（https://my.yadoapp.top，唐账号广州轻量服务器 8.134.128.170），
 * 同时支持联动旧域名（https://my.yado1225.top，Vercel）发布，避免改一处漏一处。
 *
 * 默认通过阿里云 SWAS 云助手部署，读取本机 RAM 凭证（绝不打印或提交）：
 *   ~/M5-mac/aliyun-ram/credentials.8.134.128.170.env
 *
 * 可选环境变量覆盖：
 *   CN_LEGAL_CRED_FILE      RAM 凭证路径（默认 ~/M5-mac/aliyun-ram/credentials.8.134.128.170.env）
 *   CN_LEGAL_REGION         地域（默认 cn-guangzhou）
 *   CN_LEGAL_INSTANCE_ID    轻量服务器实例 ID（默认 14930135c7684fb4bb738b6f5edad727）
 *   CN_LEGAL_REMOTE_DIR     远端站点目录（默认 /var/www/my.yadoapp.top）
 *   VERCEL_DEPLOY_HOOK_URL  旧域名 Vercel Deploy Hook（可选，配合 --sync-old 使用）
 *
 * 用法：
 *   node scripts/deploy-cn-legal.mjs              # 构建 dist/ + dist-cn/ 并原子同步到 my.yadoapp.top
 *   node scripts/deploy-cn-legal.mjs --skip-build # 跳过构建，仅同步当前 dist-cn/
 *   node scripts/deploy-cn-legal.mjs --sync-old   # 同步新域名后，同时触发/提示旧域名同步
 */
import { execFileSync } from 'node:child_process';
import { createHmac, randomUUID } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST_CN = join(ROOT, 'dist-cn');

const CRED_FILE = process.env.CN_LEGAL_CRED_FILE || join(homedir(), 'M5-mac', 'aliyun-ram', 'credentials.8.134.128.170.env');
const REGION = process.env.CN_LEGAL_REGION || 'cn-guangzhou';
const INSTANCE_ID = process.env.CN_LEGAL_INSTANCE_ID || '14930135c7684fb4bb738b6f5edad727';
const REMOTE_DIR = process.env.CN_LEGAL_REMOTE_DIR || '/var/www/my.yadoapp.top';
const CHUNK_SIZE = 12000;
const CONCURRENCY = 5;

const args = new Set(process.argv.slice(2));
const skipBuild = args.has('--skip-build');
const syncOld = args.has('--sync-old');

function loadCredentials(filePath) {
  if (!existsSync(filePath)) {
    throw new Error(`找不到阿里云 RAM 凭证文件：${filePath}`);
  }
  const map = Object.fromEntries(
    readFileSync(filePath, 'utf8')
      .split('\n')
      .filter((line) => /^[A-Z_]+=/.test(line))
      .map((line) => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1).trim()]),
  );
  if (!map.ALIBABA_CLOUD_ACCESS_KEY_ID || !map.ALIBABA_CLOUD_ACCESS_KEY_SECRET) {
    throw new Error(`凭证文件缺少 ALIBABA_CLOUD_ACCESS_KEY_ID 或 ALIBABA_CLOUD_ACCESS_KEY_SECRET：${filePath}`);
  }
  return { keyId: map.ALIBABA_CLOUD_ACCESS_KEY_ID, secret: map.ALIBABA_CLOUD_ACCESS_KEY_SECRET };
}

const creds = loadCredentials(CRED_FILE);
const encode = (value) =>
  encodeURIComponent(value).replace(/[!'()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);

async function callSwas(action, params = {}) {
  const all = {
    Format: 'JSON',
    Version: '2020-06-01',
    AccessKeyId: creds.keyId,
    SignatureMethod: 'HMAC-SHA1',
    SignatureVersion: '1.0',
    SignatureNonce: randomUUID(),
    Timestamp: new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'),
    Action: action,
    RegionId: REGION,
    ...params,
  };
  const query = Object.keys(all)
    .sort()
    .map((key) => `${encode(key)}=${encode(String(all[key]))}`)
    .join('&');
  const signature = createHmac('sha1', `${creds.secret}&`)
    .update(`POST&${encode('/')}&${encode(query)}`)
    .digest('base64');
  const res = await fetch(`https://swas.${REGION}.aliyuncs.com/`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: `${query}&Signature=${encode(signature)}`,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(`SWAS ${action} 失败：HTTP ${res.status} ${JSON.stringify(data)}`);
  }
  return data;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function runRemote(name, script, timeout = 120) {
  const { InvokeId } = await callSwas('RunCommand', {
    InstanceId: INSTANCE_ID,
    Name: name,
    Type: 'RunShellScript',
    CommandContent: script,
    Timeout: timeout,
  });
  for (let i = 0; i < 60; i += 1) {
    await sleep(1200);
    const { InvocationResult: inv } = await callSwas('DescribeInvocationResult', {
      InstanceId: INSTANCE_ID,
      InvokeId,
    });
    if (inv && !['Running', 'Pending', 'Scheduled'].includes(inv.InvocationStatus)) {
      const output = Buffer.from(inv.Output || '', 'base64').toString('utf8');
      if (inv.ExitCode !== 0) {
        throw new Error(`远端命令 ${name} 失败（ExitCode=${inv.ExitCode}）：\n${output}`);
      }
      return output;
    }
  }
  throw new Error(`远端命令 ${name} 超时`);
}

if (!skipBuild) {
  console.log('1/4 构建 Astro 静态站（dist/）...');
  execFileSync('pnpm', ['build'], { cwd: ROOT, stdio: 'inherit' });
  console.log('2/4 生成中国内地备案站（dist-cn/）...');
  execFileSync(process.execPath, [join(ROOT, 'scripts/build-cn-legal.mjs')], { cwd: ROOT, stdio: 'inherit' });
}

if (!existsSync(join(DIST_CN, 'index.html'))) {
  throw new Error(`找不到 ${DIST_CN}/index.html，请先运行 pnpm build:cn`);
}

const workDir = mkdtempSync(join(tmpdir(), 'yado-cn-legal-'));
const archivePath = join(workDir, 'dist-cn.tar.gz');
try {
  console.log('3/4 打包并分片上传到广州轻量服务器...');
  execFileSync('tar', ['-czf', archivePath, '-C', DIST_CN, '.'], {
    env: { ...process.env, COPYFILE_DISABLE: '1' },
    stdio: 'inherit',
  });
  const b64 = readFileSync(archivePath).toString('base64');
  const chunks = [];
  for (let i = 0; i < b64.length; i += CHUNK_SIZE) {
    chunks.push(b64.slice(i, i + CHUNK_SIZE));
  }

  const remoteStage = `/tmp/yado-cn-legal-${Date.now()}`;
  await runRemote('prep-stage', `#!/bin/bash\nset -euo pipefail\nmkdir -p '${remoteStage}/parts'\n`);

  let uploaded = 0;
  for (let i = 0; i < chunks.length; i += CONCURRENCY) {
    const batch = chunks.slice(i, i + CONCURRENCY);
    await Promise.all(
      batch.map((chunk, offset) => {
        const idx = String(i + offset).padStart(4, '0');
        const script = `#!/bin/bash\nset -euo pipefail\ncat >'${remoteStage}/parts/${idx}' <<'EOF'\n${chunk}\nEOF\n`;
        return runRemote(`upload-${idx}`, script, 60);
      }),
    );
    uploaded += batch.length;
    process.stdout.write(`\r上传进度：${uploaded}/${chunks.length} 片`);
  }
  console.log('');

  console.log('4/4 远端原子切换站点并清理临时文件...');
  const deployScript = `#!/bin/bash
set -euo pipefail
cat '${remoteStage}'/parts/* | tr -d '\\n' | base64 -d >'${remoteStage}/site.tar.gz'
mkdir -p '${remoteStage}/next'
tar -xzf '${remoteStage}/site.tar.gz' -C '${remoteStage}/next'
find '${remoteStage}/next' -name '._*' -delete
find '${remoteStage}/next' -name '.DS_Store' -delete
mkdir -p '${REMOTE_DIR}'
rm -rf '${REMOTE_DIR}.old'
if [ -d '${REMOTE_DIR}' ]; then
  mv '${REMOTE_DIR}' '${REMOTE_DIR}.old'
fi
mv '${remoteStage}/next' '${REMOTE_DIR}'
rm -rf '${REMOTE_DIR}.old' '${remoteStage}'
nginx -t >/dev/null
systemctl reload nginx
echo "DEPLOYED_OK $(find '${REMOTE_DIR}' -type f | wc -l) files"
`;
  const out = await runRemote('atomic-deploy', deployScript, 120);
  console.log(out.trim());
  console.log(`✅ https://my.yadoapp.top 已同步到 ${INSTANCE_ID}:${REMOTE_DIR}`);
} finally {
  rmSync(workDir, { recursive: true, force: true });
}

if (syncOld) {
  const vercelHook = process.env.VERCEL_DEPLOY_HOOK_URL;
  if (vercelHook) {
    console.log('触发旧域名 https://my.yado1225.top（Vercel Deploy Hook）重建...');
    const res = await fetch(vercelHook, { method: 'POST' });
    if (!res.ok) {
      throw new Error(`Vercel Deploy Hook 调用失败：HTTP ${res.status}`);
    }
    console.log('✅ 已触发 https://my.yado1225.top（Vercel）重建');
  } else {
    console.log('ℹ️ 旧域名 https://my.yado1225.top 由 GitHub main 分支自动触发 Vercel 部署；将本仓库合入 main 并推送即可同步旧域名。');
  }
}
