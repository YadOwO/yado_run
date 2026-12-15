#!/usr/bin/env node
/**
 * 读取线上 sitemap.xml 里的全部 URL，一次性推送给 IndexNow（Bing / ChatGPT Search 底层索引共享），
 * 加快新页面和改名更新进入 Bing 与 AI 搜索结果。
 *
 * 自动执行：Vercel 生产部署成功后由 GitHub Action 运行（.github/workflows/indexnow.yml）。
 * 手动执行：本地 `node scripts/ping-indexnow.mjs`，或在 GitHub 的 Actions 页面手动运行 IndexNow。
 */
const HOST = 'my.yado1225.top';
const KEY = '6c3ed800b72aa5c12a7522f0d13707c3';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_URL = `https://${HOST}/sitemap.xml`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';

async function main() {
  const smRes = await fetch(SITEMAP_URL);
  if (!smRes.ok) {
    throw new Error(`拉取 sitemap 失败: HTTP ${smRes.status}`);
  }
  const xml = await smRes.text();
  const urls = [...new Set([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim()))];
  if (urls.length === 0) {
    throw new Error('sitemap.xml 里未解析到任何 URL');
  }

  const keyRes = await fetch(KEY_LOCATION);
  const keyText = (await keyRes.text()).trim();
  if (!keyRes.ok || keyText !== KEY) {
    throw new Error(`线上 key 文件校验失败 (${KEY_LOCATION}, HTTP ${keyRes.status})，请先确认 main 已部署生效`);
  }

  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList: urls,
  };

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });

  const body = await res.text();
  console.log(`IndexNow 响应: HTTP ${res.status} (${urls.length} 个 URL)`);
  if (body) console.log(body);
  if (res.status !== 200 && res.status !== 202) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
