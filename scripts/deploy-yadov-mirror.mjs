/**
 * 将 `dist-yadov/` 静态站点部署到广州阿里云 ECS（/opt/yado/nginx/html/yadov/）。
 *
 * 通过本机 `~/M5-mac/aliyun-ram/aliyun.mjs` 云助手分块传输压缩包并原子替换，
 * 避免超过云助手单次命令长度上限。需先运行 `pnpm build && node scripts/build-yadov-mirror.mjs`。
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'dist-yadov');
const ALIYUN_SCRIPT = join(homedir(), 'M5-mac/aliyun-ram/aliyun.mjs');
const REGION = 'cn-guangzhou';
const INSTANCE_ID = 'i-7xviy967e28g5ahkf0e2';
const CHUNK_SIZE = 10_000;

if (!existsSync(join(OUT, 'index.html'))) {
  throw new Error(`找不到 ${OUT}/index.html，请先运行 pnpm build && node scripts/build-yadov-mirror.mjs`);
}

const work = mkdtempSync(join(tmpdir(), 'yadov-deploy-'));

function runRemote(script) {
  const file = join(work, 'cmd.sh');
  writeFileSync(file, `#!/bin/bash\nset -euo pipefail\n${script}\n`, 'utf8');
  execFileSync('node', [ALIYUN_SCRIPT, 'run', REGION, INSTANCE_ID, file], { stdio: 'inherit' });
}

try {
  // 压缩图标，缩小单次部署体积（页面展示为 56x56 @2x）
  const iconPath = join(OUT, 'yadov-icon.png');
  if (existsSync(iconPath)) {
    execFileSync('sips', ['-Z', '112', iconPath, '--out', iconPath], { stdio: 'ignore' });
  }

  const tarPath = join(work, 'site.tar.gz');
  execFileSync('tar', ['-czf', tarPath, '-C', OUT, '.'], {
    env: { ...process.env, COPYFILE_DISABLE: '1' },
  });
  const b64 = readFileSync(tarPath).toString('base64');
  const totalChunks = Math.ceil(b64.length / CHUNK_SIZE);
  console.log(`打包完成：${b64.length} base64 字符，共 ${totalChunks} 块`);

  runRemote('rm -f /tmp/yadov-site.b64 /tmp/yadov-site.tar.gz');

  for (let i = 0; i < totalChunks; i += 1) {
    const chunk = b64.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
    console.log(`上传第 ${i + 1}/${totalChunks} 块…`);
    runRemote(`cat <<'B64EOF' >> /tmp/yadov-site.b64\n${chunk}\nB64EOF`);
  }

  console.log('解压并原子替换 /opt/yado/nginx/html/yadov …');
  runRemote(`
tr -d '\\n' < /tmp/yadov-site.b64 | base64 -d > /tmp/yadov-site.tar.gz
rm -rf /opt/yado/nginx/html/yadov.new /opt/yado/nginx/html/yadov.old
mkdir -p /opt/yado/nginx/html/yadov.new
tar -xzf /tmp/yadov-site.tar.gz -C /opt/yado/nginx/html/yadov.new
chmod -R a+rX /opt/yado/nginx/html/yadov.new
if [ -d /opt/yado/nginx/html/yadov ]; then
  mv /opt/yado/nginx/html/yadov /opt/yado/nginx/html/yadov.old
fi
mv /opt/yado/nginx/html/yadov.new /opt/yado/nginx/html/yadov
rm -rf /opt/yado/nginx/html/yadov.old /tmp/yadov-site.b64 /tmp/yadov-site.tar.gz
ls -la /opt/yado/nginx/html/yadov
`);
  console.log('部署完成！');
} finally {
  rmSync(work, { recursive: true, force: true });
}
