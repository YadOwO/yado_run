/**
 * 生成部署到中国内地备案域名 https://yadov.yadoapp.top 的芽豆空间独立静态站点。
 *
 * 先运行 `pnpm build` 让 Astro 渲染出最新的 `dist/` 法律文档，再运行本脚本生成 `dist-yadov/`：
 * - 支持页：`/`、`/zh/`、`/zh/works/yadov/`（中文）与 `/en/`、`/works/yadov/`（英文）
 * - 法律页：`/zh/legal/yadov/{privacy,terms,sharing}/` 与 `/legal/yadov/{privacy,terms,sharing}/`
 * - 所有页面底部均标注备案号 `湘ICP备2026061638号-2A` 并链接到工信部政务服务平台，零第三方追踪与外部资源。
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const OUT = join(ROOT, 'dist-yadov');

const SOURCE_ORIGIN = 'https://my.yado1225.top';
const TARGET_ORIGIN = 'https://yadov.yadoapp.top';
const ICP_NUMBER = '湘ICP备2026061638号-2A';
const ICP_URL = 'https://beian.miit.gov.cn/';
const SUPPORT_EMAIL = 'yado.support@gmail.com';

const FOOTER_CSS =
  'footer.site-footer{margin-top:56px;padding-top:20px;border-top:1px solid var(--line);display:flex;flex-wrap:wrap;gap:8px 20px;align-items:center;justify-content:space-between;font-size:.875rem;color:var(--ink-2)}footer.site-footer a{color:var(--ink-2);text-decoration:none;border-bottom:1px solid var(--line)}footer.site-footer a:hover{color:var(--ink)}';

function writeOut(relPath, content) {
  const fullPath = join(OUT, relPath);
  mkdirSync(dirname(fullPath), { recursive: true });
  writeFileSync(fullPath, content, 'utf8');
}

function buildFooter(lang) {
  const credit = lang === 'zh' ? '芽豆空间 · 个人开发者 余俊杰' : 'Yado Vault · Independent Developer YU JUNJIE';
  return `<footer class="site-footer"><span>${credit}</span><a href="${ICP_URL}" target="_blank" rel="noopener noreferrer">${ICP_NUMBER}</a></footer>`;
}

function transformLegalPage(lang, doc) {
  const rel = lang === 'zh' ? `zh/legal/yadov/${doc}/index.html` : `legal/yadov/${doc}/index.html`;
  const srcPath = join(DIST, rel);
  if (!existsSync(srcPath)) {
    throw new Error(`找不到 Astro 构建产物：${srcPath}，请先运行 pnpm build`);
  }

  let html = readFileSync(srcPath, 'utf8');
  html = html.replaceAll(SOURCE_ORIGIN, TARGET_ORIGIN);

  const homeHref = lang === 'zh' ? '/' : '/en/';
  const homeLabel = lang === 'zh' ? '首页与支持' : 'Home & Support';
  html = html.replace(/(<nav\b[^>]*>)/, `$1<a href="${homeHref}">${homeLabel}</a>`);

  if (!html.includes('</style>') || !html.includes('</article>')) {
    throw new Error(`法律页 HTML 结构不符合预期：${srcPath}`);
  }
  html = html.replace('</style>', `${FOOTER_CSS}</style>`);
  html = html.replace('</article>', `</article>${buildFooter(lang)}`);

  writeOut(rel, html);
}

function renderSupportPage(lang) {
  const isZh = lang === 'zh';
  const htmlLang = isZh ? 'zh-CN' : 'en';
  const title = isZh ? '芽豆空间 — 支持与法律文档' : 'Yado Vault — Support & Legal';
  const description = isZh
    ? '芽豆空间（Yado Vault）是面向 iPhone 与 iPad 的独立密码加密私人相册。本页提供产品说明、常见问题、联系支持方式与法律文档。'
    : 'Yado Vault is an encrypted private photo and video vault for iPhone and iPad with its own independent password. Product support, FAQ, contact, and legal documents.';
  const canonical = isZh ? `${TARGET_ORIGIN}/` : `${TARGET_ORIGIN}/en/`;
  const altHref = isZh ? '/en/' : '/';
  const altLang = isZh ? 'en' : 'zh-CN';
  const altLabel = isZh ? 'English' : '中文';
  const legalBase = isZh ? '/zh/legal/yadov' : '/legal/yadov';

  const copy = isZh
    ? {
        navSupport: '首页与支持',
        privacy: '隐私政策',
        sharing: '第三方信息共享清单',
        terms: '使用条款',
        app: '芽豆空间 · Yado Vault',
        h1: '只有你自己打得开的私人空间',
        lead: '芽豆空间是一款面向 iPhone 和 iPad（iOS / iPadOS 18 及以上）的私人照片与视频空间。使用与手机锁屏密码无关的独立密码保护加密主密钥，无账号、无开发者服务器、无广告与第三方追踪，数据默认仅保存在你的设备上，也可按需加密同步至你自己的 iCloud。',
        secFeatures: '主要功能',
        features: [
          ['独立密码与加密存储', '使用 Apple 系统自带的 CryptoKit 与 CommonCrypto（AES-256-GCM、PBKDF2-HMAC-SHA256）在导入时完成加密，查看时仅在内存解密，手机锁屏密码无法打开。'],
          ['多空间与实况照片支持', '支持新建多个空间分类存放照片、视频和实况照片（连同动态部分一起加密保存），随时可无损导出或存回系统相册。'],
          ['可选 iCloud 加密同步', '默认仅存本机；开启后密文同步至你自己 Apple 账号的 iCloud 私有数据库，我们无法查看或访问你的任何内容。'],
          ['可选伪装入口', '支持以壁纸或计算器作为外壳，只有完成你设置的形状、顺序或暗号后才显示解锁界面。'],
        ],
        secFaq: '常见问题',
        faqs: [
          ['忘记密码怎么办？', '可以在解锁页通过首次设置时抄写的 24 位恢复密钥重设密码；如果同一台设备上仍可用面容 ID 解锁，也可以解锁后在设置中修改密码。我们不保存你的密码与恢复密钥，两者都丢失且面容 ID 不可用时，内容无法找回。'],
          ['数据会上传到开发者的服务器吗？', '不会。芽豆空间没有账号体系，也不运行开发者服务器。照片、视频和空间名称只存在你的设备或你自己的 iCloud 中。'],
          ['如何删除全部数据？', '卸载 App 即删除本机上的全部数据；如曾开启 iCloud 同步，可在 App 的「存储位置」或系统 iCloud 储存空间管理中删除云端数据。'],
        ],
        secContact: '联系与技术支持',
        contactBody: `使用过程中遇到任何问题、建议或需要行使隐私相关权利，请直接发送邮件至 <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>。我们会在 15 个工作日内回复。`,
        secLegal: '法律文档',
        legalNote: '以下文档适用于芽豆空间 iOS / iPadOS 客户端：',
      }
    : {
        navSupport: 'Home & Support',
        privacy: 'Privacy Policy',
        sharing: 'Third-Party Sharing List',
        terms: 'Terms of Use',
        app: 'Yado Vault · 芽豆空间',
        h1: 'A private space only you can open',
        lead: 'Yado Vault is an encrypted private photo and video vault for iPhone and iPad (iOS / iPadOS 18+). Protected by an independent password unrelated to your device passcode, with no accounts, no developer servers, no ads, and no tracking. Everything stays on your device by default, with optional encrypted sync to your own iCloud.',
        secFeatures: 'Highlights',
        features: [
          ['Independent password & native encryption', 'Encrypted on import using Apple built-in CryptoKit and CommonCrypto (AES-256-GCM, PBKDF2-HMAC-SHA256) and decrypted in memory only. Your device passcode cannot open the app.'],
          ['Multiple spaces & Live Photos', 'Organize photos, videos, and Live Photos (including motion) across separate spaces. Export originals or save back to Photos anytime.'],
          ['Optional encrypted iCloud sync', 'Local-only by default. When enabled, encrypted data syncs to your own Apple Account private iCloud database—neither Apple nor we can read your content.'],
          ['Optional Disguise mode', 'Open to a working wallpaper or calculator shell until you perform your private gesture, sequence, or code.'],
        ],
        secFaq: 'FAQ',
        faqs: [
          ['What if I forget my password?', 'Use the 24-character Recovery Key generated during setup to set a new password, or change it in Settings if Face ID still unlocks the vault on the same device. We never store your password or Recovery Key—if both are lost and Face ID is unavailable, your vault cannot be recovered.'],
          ['Is my data uploaded to your servers?', 'No. Yado Vault has no accounts and no developer servers. Your photos, videos, and space names remain on your device or in your own iCloud.'],
          ['How do I delete all my data?', 'Deleting the app removes all data on this device. If iCloud sync was enabled, delete iCloud data under Storage in the app or in iOS iCloud storage settings.'],
        ],
        secContact: 'Support & Contact',
        contactBody: `For support, feedback, or privacy inquiries, email <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>. We respond within 15 business days.`,
        secLegal: 'Legal Documents',
        legalNote: 'Documents governing the Yado Vault iOS / iPadOS app:',
      };

  const featuresHtml = copy.features
    .map(([heading, detail]) => `<li><strong>${heading}</strong>：${detail}</li>`)
    .join('\n');
  const featuresEnHtml = copy.features
    .map(([heading, detail]) => `<li><strong>${heading}</strong>: ${detail}</li>`)
    .join('\n');
  const faqsHtml = copy.faqs
    .map(([q, a]) => `<h3>${q}</h3>\n<p>${a}</p>`)
    .join('\n');

  return `<!DOCTYPE html>
<html lang="${htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="zh-CN" href="${TARGET_ORIGIN}/">
<link rel="alternate" hreflang="en" href="${TARGET_ORIGIN}/en/">
<link rel="alternate" hreflang="x-default" href="${TARGET_ORIGIN}/">
<style>
:root{color-scheme:light dark;--bg:#fbfaf7;--ink:#1d1c1a;--ink-2:#5f5b55;--line:#e4e0d8;--raise:#f2efe9;--link:#0a64d6}
@media (prefers-color-scheme:dark){:root{--bg:#141413;--ink:#ece8e1;--ink-2:#a39e96;--line:#2e2d2a;--raise:#1d1c1a;--link:#6aa8ff}}
*,*:before,*:after{box-sizing:border-box}
html{background:var(--bg);color:var(--ink);font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Hiragino Sans GB","Microsoft YaHei","Helvetica Neue",Arial,sans-serif;-webkit-text-size-adjust:100%;-webkit-font-smoothing:antialiased}
body{margin:0 auto;max-width:46rem;padding:max(24px,env(safe-area-inset-top)) max(20px,env(safe-area-inset-right)) 64px max(20px,env(safe-area-inset-left));line-height:1.75;font-size:1rem}
a{color:var(--link)}
nav{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:.875rem;color:var(--ink-2)}
nav a{text-decoration:none}
nav [aria-current]{color:var(--ink);font-weight:600}
nav .lang{margin-inline-start:auto}
header{padding-bottom:24px;border-bottom:1px solid var(--line)}
.brand{display:flex;align-items:center;gap:16px;margin-top:28px}
.brand img{width:56px;height:56px;border-radius:14px;border:1px solid var(--line);flex-shrink:0}
.app{margin:0;color:var(--ink-2);font-size:.9375rem}
h1{margin:4px 0 0;font-size:clamp(1.6rem,5.5vw,2.15rem);line-height:1.25}
.lead{margin:18px 0 0;color:var(--ink-2)}
main h2{margin:2.2em 0 .6em;font-size:1.3rem;line-height:1.4}
main h3{margin:1.5em 0 .35em;font-size:1.06rem}
main p,main ul{margin:.7em 0}
main ul{padding-inline-start:1.4em}
main li+li{margin-top:.45em}
.doc-links{display:flex;flex-wrap:wrap;gap:10px 14px;margin-top:14px}
.doc-links a{display:inline-block;padding:8px 14px;border:1px solid var(--line);border-radius:10px;background:var(--raise);text-decoration:none;font-size:.9375rem}
.doc-links a:hover{border-color:var(--link)}
${FOOTER_CSS}
</style>
</head>
<body>
<header>
  <nav aria-label="${copy.app}">
    <span aria-current="page">${copy.navSupport}</span>
    <a href="${legalBase}/privacy/">${copy.privacy}</a>
    <a href="${legalBase}/sharing/">${copy.sharing}</a>
    <a href="${legalBase}/terms/">${copy.terms}</a>
    <a class="lang" href="${altHref}" hreflang="${altLang}" lang="${altLang}">${altLabel}</a>
  </nav>
  <div class="brand">
    <img src="/yadov-icon.png" alt="${copy.app}" width="56" height="56">
    <div>
      <p class="app">${copy.app}</p>
      <h1>${copy.h1}</h1>
    </div>
  </div>
  <p class="lead">${copy.lead}</p>
</header>
<main>
  <h2>${copy.secFeatures}</h2>
  <ul>
    ${isZh ? featuresHtml : featuresEnHtml}
  </ul>
  <h2>${copy.secFaq}</h2>
  ${faqsHtml}
  <h2>${copy.secContact}</h2>
  <p>${copy.contactBody}</p>
  <h2>${copy.secLegal}</h2>
  <p>${copy.legalNote}</p>
  <div class="doc-links">
    <a href="${legalBase}/privacy/">${copy.privacy}</a>
    <a href="${legalBase}/terms/">${copy.terms}</a>
    <a href="${legalBase}/sharing/">${copy.sharing}</a>
  </div>
</main>
${buildFooter(lang)}
</body>
</html>
`;
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

// 1. 静态资源
copyFileSync(join(ROOT, 'public/favicon.svg'), join(OUT, 'favicon.svg'));
copyFileSync(join(ROOT, 'public/series/yadov.png'), join(OUT, 'yadov-icon.png'));
writeOut('robots.txt', 'User-agent: *\nAllow: /\n');

// 2. 支持页（保留与旧站一致的路径结构，同时根路径直接提供中文支持页）
const zhSupport = renderSupportPage('zh');
const enSupport = renderSupportPage('en');
writeOut('index.html', zhSupport);
writeOut('zh/index.html', zhSupport);
writeOut('zh/works/yadov/index.html', zhSupport);
writeOut('en/index.html', enSupport);
writeOut('works/yadov/index.html', enSupport);

// 3. 法律文档（中英文各 3 篇）
for (const lang of ['zh', 'en']) {
  for (const doc of ['privacy', 'terms', 'sharing']) {
    transformLegalPage(lang, doc);
  }
}

console.log(`已生成 yadov.yadoapp.top 静态站点到：${OUT}`);
