/**
 * 生成部署到中国内地备案域名 https://my.yadoapp.top 的统一法律文档与支持静态站点（dist-cn/）。
 *
 * 唯一源文件来自本仓库：
 * - 法律正文：`src/content/legal/<yadoa|yadov|yadoi>/{zh,en}/{privacy,terms,sharing}.md`（经 `astro build` 输出到 `dist/`）
 * - 系列目录与图标：`dist/api/series.json` 与 `public/series/*.png`
 *
 * 输出结构（零第三方追踪、零外部字体/脚本，国内秒开）：
 * - 导航首页：`/`、`/zh/`（中文）与 `/en/`（英文），汇总三款产品入口与各自备案号
 * - 芽豆账本（湘ICP备2026061638号-1A）：
 *   - 支持页：`/yadoa/`、`/zh/yadoa/`、`/zh/works/yadoa/`、`/zh/works/yadoa/faq/` 与 `/en/yadoa/`、`/works/yadoa/`、`/works/yadoa/faq/`
 *   - 法律页：`/zh/legal/yadoa/{privacy,terms,sharing}/` 与 `/legal/yadoa/{privacy,terms,sharing}/`
 * - 芽豆空间（湘ICP备2026061638号-2A）：
 *   - 支持页：`/yadov/`、`/zh/yadov/`、`/zh/works/yadov/`、`/zh/works/yadov/faq/` 与 `/en/yadov/`、`/works/yadov/`、`/works/yadov/faq/`
 *   - 法律页：`/zh/legal/yadov/{privacy,terms,sharing}/` 与 `/legal/yadov/{privacy,terms,sharing}/`
 * - 芽豆有物（湘ICP备2026061638号-3A）：
 *   - 支持页：`/yadoi/`、`/zh/yadoi/`、`/zh/works/yadoi/`、`/zh/works/yadoi/faq/` 与 `/en/yadoi/`、`/works/yadoi/`、`/works/yadoi/faq/`
 *   - 法律页：`/zh/legal/yadoi/{privacy,terms,sharing}/` 与 `/legal/yadoi/{privacy,terms,sharing}/`
 * - 系列目录：`/api/series.json` 与 `/series/*.png`
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const OUT = join(ROOT, 'dist-cn');

const SOURCE_ORIGIN = 'https://my.yado1225.top';
const TARGET_ORIGIN = 'https://my.yadoapp.top';
const ICP_URL = 'https://beian.miit.gov.cn/';
const SUPPORT_EMAIL = 'yado.support@gmail.com';
const DOCS = ['privacy', 'terms', 'sharing'];

const FOOTER_CSS =
  'footer.site-footer{margin-top:56px;padding-top:20px;border-top:1px solid var(--line);display:flex;flex-wrap:wrap;gap:8px 20px;align-items:center;justify-content:space-between;font-size:.875rem;color:var(--ink-2)}footer.site-footer a{color:var(--ink-2);text-decoration:none;border-bottom:1px solid var(--line)}footer.site-footer a:hover{color:var(--ink)}footer.site-footer .beian-list{display:flex;flex-wrap:wrap;gap:8px 16px}';

const BASE_CSS = `:root{color-scheme:light dark;--bg:#fbfaf7;--ink:#1d1c1a;--ink-2:#5f5b55;--line:#e4e0d8;--raise:#f2efe9;--link:#0a64d6}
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
.cards{display:grid;gap:16px;margin-top:24px}
.card{padding:20px;border:1px solid var(--line);border-radius:14px;background:var(--raise)}
.card-head{display:flex;align-items:center;gap:14px}
.card-head img{width:48px;height:48px;border-radius:12px;border:1px solid var(--line);flex-shrink:0}
.card-head h2{margin:0;font-size:1.15rem}
.card-meta{margin:2px 0 0;font-size:.875rem;color:var(--ink-2)}
.card-desc{margin:12px 0 0;color:var(--ink-2);font-size:.95rem}
.card-links{display:flex;flex-wrap:wrap;gap:8px 14px;margin-top:14px;font-size:.9rem}
.card-links a{text-decoration:none}
${FOOTER_CSS}`;

const APPS = [
  {
    slug: 'yadoa',
    icp: '湘ICP备2026061638号-1A',
    icon: '/series/yadoa.png',
    credit: {
      zh: '芽豆账本 · 个人开发者 余俊杰',
      en: 'Yado Asset · Independent Developer YU JUNJIE',
    },
    name: { zh: '芽豆账本', en: 'Yado Asset' },
    subtitle: { zh: '芽豆账本 · Yado Asset', en: 'Yado Asset · 芽豆账本' },
    tagline: {
      zh: 'AI 语音记账与多账户净资产管理（iPhone，iOS 18+）',
      en: 'AI voice expense tracker & multi-account net worth (iPhone, iOS 18+)',
    },
    title: { zh: '芽豆账本 — 支持与法律文档', en: 'Yado Asset — Support & Legal' },
    description: {
      zh: '芽豆账本（Yado Asset）是一款面向 iPhone 的 AI 语音记账与多账户净资产管理工具。本页提供产品说明、常见问题、联系支持方式与法律文档。',
      en: 'Yado Asset is an AI voice expense tracker and multi-account net worth app for iPhone. Product support, FAQ, contact, and legal documents.',
    },
    termsLabel: { zh: '用户协议', en: 'Terms of Use' },
    h1: {
      zh: '会听话的账本，说一句话账就记好了',
      en: 'A ledger that listens. Say it once, and it is written down.',
    },
    lead: {
      zh: '芽豆账本是一款面向 iPhone（iOS 18 及以上）的 AI 语音记账与多账户净资产管理应用。打开即可记账，支持语音、打字与拍小票记账；数据先保存在本机，按需开启登录与加密云同步。',
      en: 'Yado Asset is an AI voice expense tracker and multi-account net worth app for iPhone (iOS 18+). Open and log by voice, text, or receipt scan. Local-first by default, with optional sign-in and encrypted cloud sync.',
    },
    features: {
      zh: [
        ['一句话记好几笔', '按住说「午饭 32，打车 28」，AI 自动拆成两笔、分好类并记到对应账户；也支持打字或拍照识别小票。'],
        ['多账户与净资产', '现金、储蓄卡、信用卡、投资与负债分开记录，自动汇总净资产，每笔余额变动都可追溯到流水。'],
        ['订阅管理与扣费提醒', '集中管理按期扣费的会员与服务，查看月度与年度合计，并在扣费或试用结束前按需提醒。'],
        ['本机优先与可选云同步', '不登录也能在本机离线记账；登录后可开启多设备云同步，随时导出账本数据。'],
      ],
      en: [
        ['One sentence, several entries', 'Hold and say "Lunch 32, taxi 28": AI splits it into separate entries, assigns categories, and files them to the right account. Typing and receipt photos are also supported.'],
        ['Multi-account & net worth', 'Track cash, debit and credit cards, investments, and debts separately with automatic net worth totals and full transaction history.'],
        ['Subscription tracking & reminders', 'Keep recurring services in one place with monthly and yearly totals, plus reminders before renewals or trial endings.'],
        ['Local-first with optional cloud sync', 'Use offline without an account, or sign in to sync across devices and export your ledger anytime.'],
      ],
    },
    faqs: {
      zh: [
        ['不登录可以用吗？', '可以。日常手动记账、多账户与净资产统计均在本机离线运行，不需要注册账号。登录主要用于云同步、AI 记账额度管理与意见反馈。'],
        ['中国大陆账号的数据存放在哪里？', '登录或注册时 App Store 地区为中国大陆的账号，其云同步、登录与 AI 服务均使用中国境内的服务（服务器在阿里云广州地域；AI 使用通义千问大模型，会员选择 DeepSeek 模型时使用 DeepSeek），详见隐私政策与第三方信息共享清单。'],
        ['如何注销账号或删除数据？', '可在 App 的「设置」中直接注销账号并删除云端数据；本机账本可由你自行选择保留或清除。如有需要也可发邮件联系我们处理。'],
      ],
      en: [
        ['Can I use Yado Asset without an account?', 'Yes. Manual bookkeeping, multiple accounts, and net worth tracking work offline on your device without signing in. An account is only needed for cloud sync, AI point balance, and in-app feedback.'],
        ['Where is my synced data stored?', 'Server region follows your App Store account region at sign-in or sign-up: mainland China accounts use Alibaba Cloud servers in Guangzhou, while accounts in all other regions use servers in the United States. See the Privacy Policy and Third-Party Sharing List for details.'],
        ['How do I delete my account or data?', 'You can permanently delete your account and cloud data directly in App Settings, or contact us by email for assistance. Local data on your device remains under your control.'],
      ],
    },
    contact: {
      zh: `使用过程中遇到任何问题、建议或需要行使隐私相关权利，可在 App 内「我的 → 意见反馈」提交，或直接发送邮件至 <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>。我们会在 15 个工作日内回复。`,
      en: `For support, feedback, or privacy inquiries, use Profile → Feedback inside the app or email <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>. We respond within 15 business days.`,
    },
    legalNote: {
      zh: '以下文档适用于芽豆账本 iOS 客户端：',
      en: 'Documents governing the Yado Asset iOS app:',
    },
  },
  {
    slug: 'yadov',
    icp: '湘ICP备2026061638号-2A',
    icon: '/series/yadov.png',
    credit: {
      zh: '芽豆空间 · 个人开发者 余俊杰',
      en: 'Yado Vault · Independent Developer YU JUNJIE',
    },
    name: { zh: '芽豆空间', en: 'Yado Vault' },
    subtitle: { zh: '芽豆空间 · Yado Vault', en: 'Yado Vault · 芽豆空间' },
    tagline: {
      zh: '独立密码加密私人相册，锁屏密码打不开（iPhone · iPad，iOS 18+）',
      en: 'Private photo & video vault with its own password (iPhone · iPad, iOS 18+)',
    },
    title: { zh: '芽豆空间 — 支持与法律文档', en: 'Yado Vault — Support & Legal' },
    description: {
      zh: '芽豆空间（Yado Vault）是面向 iPhone 与 iPad 的独立密码加密私人相册。本页提供产品说明、常见问题、联系支持方式与法律文档。',
      en: 'Yado Vault is an encrypted private photo and video vault for iPhone and iPad with its own independent password. Product support, FAQ, contact, and legal documents.',
    },
    termsLabel: { zh: '使用条款', en: 'Terms of Use' },
    h1: {
      zh: '只有你自己打得开的私人空间',
      en: 'A private space only you can open',
    },
    lead: {
      zh: '芽豆空间是一款面向 iPhone 和 iPad（iOS / iPadOS 18 及以上）的私人照片与视频空间。使用与手机锁屏密码无关的独立密码保护加密主密钥，无账号、无开发者服务器、无广告与第三方追踪，数据默认仅保存在你的设备上，也可按需加密同步至你自己的 iCloud。',
      en: 'Yado Vault is an encrypted private photo and video vault for iPhone and iPad (iOS / iPadOS 18+). Protected by an independent password unrelated to your device passcode, with no accounts, no developer servers, no ads, and no tracking. Everything stays on your device by default, with optional encrypted sync to your own iCloud.',
    },
    features: {
      zh: [
        ['独立密码与加密存储', '使用 Apple 系统自带的 CryptoKit 与 CommonCrypto（AES-256-GCM、PBKDF2-HMAC-SHA256）在导入时完成加密，查看时仅在内存解密，手机锁屏密码无法打开。'],
        ['多空间与实况照片支持', '支持新建多个空间分类存放照片、视频和实况照片（连同动态部分一起加密保存），随时可无损导出或存回系统相册。'],
        ['可选 iCloud 加密同步', '默认仅存本机；开启后密文同步至你自己 Apple 账号的 iCloud 私有数据库，我们无法查看或访问你的任何内容。'],
        ['可选伪装入口', '支持以壁纸或计算器作为外壳，只有完成你设置的形状、顺序或暗号后才显示解锁界面。'],
      ],
      en: [
        ['Independent password & native encryption', 'Encrypted on import using Apple built-in CryptoKit and CommonCrypto (AES-256-GCM, PBKDF2-HMAC-SHA256) and decrypted in memory only. Your device passcode cannot open the app.'],
        ['Multiple spaces & Live Photos', 'Organize photos, videos, and Live Photos (including motion) across separate spaces. Export originals or save back to Photos anytime.'],
        ['Optional encrypted iCloud sync', 'Local-only by default. When enabled, encrypted data syncs to your own Apple Account private iCloud database—neither Apple nor we can read your content.'],
        ['Optional Disguise mode', 'Open to a working wallpaper or calculator shell until you perform your private gesture, sequence, or code.'],
      ],
    },
    faqs: {
      zh: [
        ['忘记密码怎么办？', '可以在解锁页通过首次设置时抄写的 24 位恢复密钥重设密码；如果同一台设备上仍可用面容 ID 解锁，也可以解锁后在设置中修改密码。我们不保存你的密码与恢复密钥，两者都丢失且面容 ID 不可用时，内容无法找回。'],
        ['数据会上传到开发者的服务器吗？', '不会。芽豆空间没有账号体系，也不运行开发者服务器。照片、视频和空间名称只存在你的设备或你自己的 iCloud 中。'],
        ['如何删除全部数据？', '卸载 App 即删除本机上的全部数据；如曾开启 iCloud 同步，可在 App 的「存储位置」或系统 iCloud 储存空间管理中删除云端数据。'],
      ],
      en: [
        ['What if I forget my password?', 'Use the 24-character Recovery Key generated during setup to set a new password, or change it in Settings if Face ID still unlocks the vault on the same device. We never store your password or Recovery Key—if both are lost and Face ID is unavailable, your vault cannot be recovered.'],
        ['Is my data uploaded to your servers?', 'No. Yado Vault has no accounts and no developer servers. Your photos, videos, and space names remain on your device or in your own iCloud.'],
        ['How do I delete all my data?', 'Deleting the app removes all data on this device. If iCloud sync was enabled, delete iCloud data under Storage in the app or in iOS iCloud storage settings.'],
      ],
    },
    contact: {
      zh: `使用过程中遇到任何问题、建议或需要行使隐私相关权利，请直接发送邮件至 <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>。我们会在 15 个工作日内回复。`,
      en: `For questions, feedback, or privacy inquiries, email <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>. We respond within 15 business days.`,
    },
    legalNote: {
      zh: '以下文档适用于芽豆空间 iOS / iPadOS 客户端：',
      en: 'Documents governing the Yado Vault iOS / iPadOS app:',
    },
  },
  {
    slug: 'yadoi',
    icp: '湘ICP备2026061638号-3A',
    icon: '/series/yadoi.png',
    credit: {
      zh: '芽豆有物 · 个人开发者 余俊杰',
      en: 'Yado Items · Independent Developer YU JUNJIE',
    },
    name: { zh: '芽豆有物', en: 'Yado Items' },
    subtitle: { zh: '芽豆有物 · Yado Items', en: 'Yado Items · 芽豆有物' },
    tagline: {
      zh: '个人物品管理与日均成本记录（iPhone，iOS 18+）',
      en: 'Personal belongings & cost-per-day tracker (iPhone, iOS 18+)',
    },
    title: { zh: '芽豆有物 — 支持与法律文档', en: 'Yado Items — Support & Legal' },
    description: {
      zh: '芽豆有物（Yado Items）是一款面向 iPhone 的个人物品管理与日均成本计算应用。本页提供产品说明、常见问题、联系支持方式与法律文档。',
      en: 'Yado Items is a personal belongings and cost-per-day tracker for iPhone. Product support, FAQ, contact, and legal documents.',
    },
    termsLabel: { zh: '用户协议', en: 'Terms of Use' },
    h1: {
      zh: '你拥有的，都记在这里',
      en: 'Everything you own, in one place.',
    },
    lead: {
      zh: '芽豆有物是一款面向 iPhone（iOS 18 及以上）的个人物品记录与日均成本管理工具。拍照在本机自动抠图成贴纸，自动计算每件物品每天花多少，记录使用中、已退役与已售出全过程，不用登录账号就能用。',
      en: 'Yado Items is a personal belongings and cost-per-day tracker for iPhone (iOS 18+). Turn item photos into clean stickers on device, track daily cost, follow items from purchase to retirement or resale, and do it all without signing in.',
    },
    features: {
      zh: [
        ['先记下，以后再补', '拍照、选表情或内置图标就能快速记录物品，价格和日期可以之后补齐；照片只在手机上抠图，不上传服务器。'],
        ['自动算出每天花多少', '购入价除以持有天数，就是每天的使用成本；已售出物品先扣掉售价再算，自动汇总持有购入总值。'],
        ['完整生命周期与时间轴', '每件物品可标记使用中、已退役或已售出，按购入日期排成时间轴，保修到期前本地通知提醒。'],
        ['本机优先与可选同步', '不登录也能记录物品、导出全部备份；登录芽豆账号后仅同步文字记录，物品照片始终留在手机上。'],
      ],
      en: [
        ['Add now, fill in later', 'Capture an item with a photo, emoji, or built-in icon and add prices or dates anytime. Subject cutout runs on device—photos never leave your iPhone.'],
        ['Automatic cost per day', 'Divides purchase price by days owned (subtracting sale price for sold items) and totals the value of everything you still hold.'],
        ['Lifecycle, timeline & warranty alerts', 'Track in-use, retired, and sold items along a purchase timeline with local iOS warranty expiration reminders.'],
        ['Local-first with optional sync', 'Record items offline without an account and export full backups anytime. Optional Yado account sync transfers text records only—photos stay on your device.'],
      ],
    },
    faqs: {
      zh: [
        ['物品照片会上传到服务器吗？', '不会。照片的抠图、取景和识别都在你的 iPhone 本地完成；即使登录账号开启云同步，也只同步物品名称、价格、日期、状态和分类等文字信息，照片不上传。'],
        ['不登录可以用吗？', '可以。记录物品、统计、时间轴、成就皮肤、保修提醒与导出备份都不需要登录，没有广告或第三方追踪 SDK。'],
        ['芽豆有物收费吗？', '免费版最多记 10 件物品，已售出的不算。完整版是一次性的 App 内购买，不是订阅：物品不限件数，再加「持有周期」和「回收分析」两项统计。不管买没买，已经记下的物品永远能看、改、删和导出，同步、保修提醒、成就和皮肤也不收费。'],
        ['如何备份或删除数据？', '可在「我的」随时导出完整备份文件。注销账号可在 App 的「设置」中直接操作，云端数据会一并删除；芽豆系列共用一个账号，注销后芽豆账本里的云端数据和 AI 点数也会删除。如有需要也可发邮件联系我们处理。'],
      ],
      en: [
        ['Are my item photos uploaded to a server?', 'No. Photo cutout, framing, and recognition run strictly on your iPhone. Even if you sign in for sync, only text fields (names, prices, dates, statuses, categories) sync—photos are never uploaded.'],
        ['Do I need an account to use Yado Items?', 'No. Every feature works without signing in, with no ads and no third-party analytics or tracking SDKs.'],
        ['Is Yado Items free?', 'It is free for up to 10 items; sold items do not count. The Full Version is a one-time in-app purchase, not a subscription. It removes the limit and adds two statistics: Holding period and Recovery analysis. Whether or not you buy it, you can always view, edit, delete, and export what you have added, and syncing, warranty reminders, achievements, and skins stay free.'],
        ['How do backups and data deletion work?', 'You can export a full backup file anytime from Profile. You can delete your account and its cloud data directly in App Settings. All Yado apps share one account, so your cloud data and AI points in Yado Asset are deleted too. You can also contact us by email for assistance.'],
      ],
    },
    contact: {
      zh: `使用过程中遇到任何问题、建议或需要行使隐私相关权利，请直接发送邮件至 <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>。我们会在 15 个工作日内回复。`,
      en: `For support, feedback, or privacy inquiries, email <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>. We respond within 15 business days.`,
    },
    legalNote: {
      zh: '以下文档适用于芽豆有物 iOS 客户端：',
      en: 'Documents governing the Yado Items iOS app:',
    },
  },
];

function writeOut(relPath, content) {
  const fullPath = join(OUT, relPath);
  mkdirSync(dirname(fullPath), { recursive: true });
  writeFileSync(fullPath, content, 'utf8');
}

function buildAppFooter(app, lang) {
  return `<footer class="site-footer"><span>${app.credit[lang]}</span><a href="${ICP_URL}" target="_blank" rel="noopener noreferrer">${app.icp}</a></footer>`;
}

function buildHubFooter(lang) {
  const credit = lang === 'zh' ? '芽豆系列 · 个人开发者 余俊杰' : 'Yado Apps · Independent Developer YU JUNJIE';
  const links = APPS.map(
    (app) => `<a href="${ICP_URL}" target="_blank" rel="noopener noreferrer">${app.name[lang]} ${app.icp}</a>`,
  ).join('');
  return `<footer class="site-footer"><span>${credit}</span><span class="beian-list">${links}</span></footer>`;
}

function transformLegalPage(app, lang, doc) {
  const rel = lang === 'zh' ? `zh/legal/${app.slug}/${doc}/index.html` : `legal/${app.slug}/${doc}/index.html`;
  const srcPath = join(DIST, rel);
  if (!existsSync(srcPath)) {
    throw new Error(`找不到 Astro 构建产物：${srcPath}，请先运行 pnpm build`);
  }

  let html = readFileSync(srcPath, 'utf8');
  html = html.replaceAll(SOURCE_ORIGIN, TARGET_ORIGIN);
  // dist-cn 不复制 _astro/ 目录，去掉 Astro 注入的模块脚本，避免 404
  html = html.replace(/<script\b[^>]*\bsrc="\/_astro\/[^"]*"[^>]*><\/script>/g, '');

  const supportHref = lang === 'zh' ? `/zh/works/${app.slug}/` : `/works/${app.slug}/`;
  const supportLabel = lang === 'zh' ? `${app.name.zh}支持页` : `${app.name.en} Support`;
  const hubHref = lang === 'zh' ? '/' : '/en/';
  const hubLabel = lang === 'zh' ? '全部产品' : 'All Apps';
  html = html.replace(
    /(<nav\b[^>]*>)/,
    `$1<a href="${hubHref}">${hubLabel}</a><a href="${supportHref}">${supportLabel}</a>`,
  );

  if (!html.includes('</style>') || !html.includes('</article>')) {
    throw new Error(`法律页 HTML 结构不符合预期：${srcPath}`);
  }
  html = html.replace('</style>', `${FOOTER_CSS}</style>`);
  html = html.replace('</article>', `</article>${buildAppFooter(app, lang)}`);

  writeOut(rel, html);
}

function renderSupportPage(app, lang) {
  const isZh = lang === 'zh';
  const htmlLang = isZh ? 'zh-CN' : 'en';
  const canonical = isZh
    ? `${TARGET_ORIGIN}/zh/works/${app.slug}/`
    : `${TARGET_ORIGIN}/works/${app.slug}/`;
  const altHref = isZh ? `/works/${app.slug}/` : `/zh/works/${app.slug}/`;
  const altLang = isZh ? 'en' : 'zh-CN';
  const altLabel = isZh ? 'English' : '中文';
  const legalBase = isZh ? `/zh/legal/${app.slug}` : `/legal/${app.slug}`;
  const hubHref = isZh ? '/' : '/en/';

  const labels = isZh
    ? {
        hub: '全部产品',
        support: '支持页',
        privacy: '隐私政策',
        sharing: '第三方信息共享清单',
        terms: app.termsLabel.zh,
        secFeatures: '主要功能',
        secFaq: '常见问题',
        secContact: '联系与技术支持',
        secLegal: '法律文档',
      }
    : {
        hub: 'All Apps',
        support: 'Support',
        privacy: 'Privacy Policy',
        sharing: 'Third-Party Sharing List',
        terms: app.termsLabel.en,
        secFeatures: 'Highlights',
        secFaq: 'FAQ',
        secContact: 'Support & Contact',
        secLegal: 'Legal Documents',
      };

  const featuresHtml = app.features[lang]
    .map(([heading, detail]) => (isZh ? `<li><strong>${heading}</strong>：${detail}</li>` : `<li><strong>${heading}</strong>: ${detail}</li>`))
    .join('\n');
  const faqsHtml = app.faqs[lang].map(([q, a]) => `<h3>${q}</h3>\n<p>${a}</p>`).join('\n');

  return `<!DOCTYPE html>
<html lang="${htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<title>${app.title[lang]}</title>
<meta name="description" content="${app.description[lang]}">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="zh-CN" href="${TARGET_ORIGIN}/zh/works/${app.slug}/">
<link rel="alternate" hreflang="en" href="${TARGET_ORIGIN}/works/${app.slug}/">
<link rel="alternate" hreflang="x-default" href="${TARGET_ORIGIN}/works/${app.slug}/">
<style>${BASE_CSS}</style>
</head>
<body>
<header>
  <nav aria-label="${app.subtitle[lang]}">
    <a href="${hubHref}">${labels.hub}</a>
    <span aria-current="page">${labels.support}</span>
    <a href="${legalBase}/privacy/">${labels.privacy}</a>
    <a href="${legalBase}/sharing/">${labels.sharing}</a>
    <a href="${legalBase}/terms/">${labels.terms}</a>
    <a class="lang" href="${altHref}" hreflang="${altLang}" lang="${altLang}">${altLabel}</a>
  </nav>
  <div class="brand">
    <img src="${app.icon}" alt="${app.subtitle[lang]}" width="56" height="56">
    <div>
      <p class="app">${app.subtitle[lang]}</p>
      <h1>${app.h1[lang]}</h1>
    </div>
  </div>
  <p class="lead">${app.lead[lang]}</p>
</header>
<main>
  <h2>${labels.secFeatures}</h2>
  <ul>
    ${featuresHtml}
  </ul>
  <h2>${labels.secFaq}</h2>
  ${faqsHtml}
  <h2>${labels.secContact}</h2>
  <p>${app.contact[lang]}</p>
  <h2>${labels.secLegal}</h2>
  <p>${app.legalNote[lang]}</p>
  <div class="doc-links">
    <a href="${legalBase}/privacy/">${labels.privacy}</a>
    <a href="${legalBase}/terms/">${labels.terms}</a>
    <a href="${legalBase}/sharing/">${labels.sharing}</a>
  </div>
</main>
${buildAppFooter(app, lang)}
</body>
</html>
`;
}

function renderHubPage(lang) {
  const isZh = lang === 'zh';
  const htmlLang = isZh ? 'zh-CN' : 'en';
  const title = isZh ? '芽豆系列 — 产品支持与法律文档' : 'Yado Apps — Support & Legal';
  const description = isZh
    ? '独立开发者余俊杰的芽豆系列 iOS App（芽豆账本、芽豆空间、芽豆有物）支持页、隐私政策、用户协议与第三方信息共享清单。'
    : 'Support pages, Privacy Policies, Terms of Use, and Third-Party Sharing Lists for Yado Apps (Yado Asset, Yado Vault, Yado Items).';
  const canonical = isZh ? `${TARGET_ORIGIN}/` : `${TARGET_ORIGIN}/en/`;
  const altHref = isZh ? '/en/' : '/';
  const altLang = isZh ? 'en' : 'zh-CN';
  const altLabel = isZh ? 'English' : '中文';
  const navAppsHtml = APPS.map((app) => `<a href="${isZh ? `/zh/works/${app.slug}/` : `/works/${app.slug}/`}">${app.name[lang]}</a>`).join('\n    ');

  const cardsHtml = APPS.map((app) => {
    const supportHref = isZh ? `/zh/works/${app.slug}/` : `/works/${app.slug}/`;
    const legalBase = isZh ? `/zh/legal/${app.slug}` : `/legal/${app.slug}`;
    return `<section class="card">
    <div class="card-head">
      <img src="${app.icon}" alt="${app.subtitle[lang]}" width="48" height="48">
      <div>
        <h2><a href="${supportHref}" style="text-decoration:none;color:var(--ink)">${app.name[lang]}</a></h2>
        <p class="card-meta">${app.icp}</p>
      </div>
    </div>
    <p class="card-desc">${app.tagline[lang]}</p>
    <div class="card-links">
      <a href="${supportHref}">${isZh ? '支持与说明' : 'Support & FAQ'}</a>
      <a href="${legalBase}/privacy/">${isZh ? '隐私政策' : 'Privacy Policy'}</a>
      <a href="${legalBase}/terms/">${app.termsLabel[lang]}</a>
      <a href="${legalBase}/sharing/">${isZh ? '第三方信息共享清单' : 'Third-Party Sharing'}</a>
    </div>
  </section>`;
  }).join('\n  ');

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
<style>${BASE_CSS}</style>
</head>
<body>
<header>
  <nav aria-label="${isZh ? '芽豆系列' : 'Yado Apps'}">
    <span aria-current="page">${isZh ? '全部产品' : 'All Apps'}</span>
    ${navAppsHtml}
    <a class="lang" href="${altHref}" hreflang="${altLang}" lang="${altLang}">${altLabel}</a>
  </nav>
  <p class="app" style="margin-top:28px">${isZh ? '芽豆系列 · Yado Apps' : 'Yado Apps · 芽豆系列'}</p>
  <h1>${isZh ? '产品支持与法律文档' : 'Support & Legal Documents'}</h1>
  <p class="lead">${isZh ? `选择下方应用查看产品说明、常见问题、隐私政策、用户协议与第三方信息共享清单。如有任何问题，请发邮件至 <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>。` : `Select an app below to view its support page, FAQ, Privacy Policy, Terms of Use, and Third-Party Sharing List. Contact us at <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>.`}</p>
</header>
<main>
  <div class="cards">
  ${cardsHtml}
  </div>
</main>
${buildHubFooter(lang)}
</body>
</html>
`;
}

function buildSeriesCatalog() {
  const srcPath = join(DIST, 'api/series.json');
  if (!existsSync(srcPath)) {
    throw new Error(`找不到 Astro 构建产物：${srcPath}，请先运行 pnpm build`);
  }
  const catalog = JSON.parse(readFileSync(srcPath, 'utf8'));
  for (const product of catalog.products ?? []) {
    if (typeof product.iconURL === 'string') {
      product.iconURL = product.iconURL.replace(SOURCE_ORIGIN, TARGET_ORIGIN);
    }
    if (product.pageURL && typeof product.pageURL === 'object') {
      for (const lang of Object.keys(product.pageURL)) {
        if (typeof product.pageURL[lang] === 'string') {
          product.pageURL[lang] = product.pageURL[lang].replace(SOURCE_ORIGIN, TARGET_ORIGIN);
        }
      }
    }
  }
  writeOut('api/series.json', JSON.stringify(catalog));

  const seriesDir = join(ROOT, 'public/series');
  mkdirSync(join(OUT, 'series'), { recursive: true });
  for (const file of readdirSync(seriesDir)) {
    if (file.endsWith('.png')) {
      copyFileSync(join(seriesDir, file), join(OUT, 'series', file));
    }
  }
}

function verifyOutput() {
  const checks = [
    ['index.html', '湘ICP备2026061638号-1A'],
    ['index.html', '湘ICP备2026061638号-2A'],
    ['index.html', '湘ICP备2026061638号-3A'],
    ['en/index.html', '湘ICP备2026061638号-1A'],
    ['api/series.json', TARGET_ORIGIN],
  ];
  for (const app of APPS) {
    const pages = [
      `${app.slug}/index.html`,
      `zh/${app.slug}/index.html`,
      `en/${app.slug}/index.html`,
      `zh/works/${app.slug}/index.html`,
      `zh/works/${app.slug}/faq/index.html`,
      `works/${app.slug}/index.html`,
      `works/${app.slug}/faq/index.html`,
      ...DOCS.flatMap((doc) => [
        `zh/legal/${app.slug}/${doc}/index.html`,
        `legal/${app.slug}/${doc}/index.html`,
      ]),
    ];
    for (const rel of pages) {
      checks.push([rel, app.icp], [rel, ICP_URL]);
    }
  }

  for (const [rel, expected] of checks) {
    const fullPath = join(OUT, rel);
    if (!existsSync(fullPath)) {
      throw new Error(`自检失败：缺少文件 ${rel}`);
    }
    const content = readFileSync(fullPath, 'utf8');
    if (!content.includes(expected)) {
      throw new Error(`自检失败：${rel} 缺少预期内容 ${expected}`);
    }
    if (rel !== 'api/series.json' && content.includes(SOURCE_ORIGIN)) {
      throw new Error(`自检失败：${rel} 残留旧域名 ${SOURCE_ORIGIN}`);
    }
  }
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

// 1. 静态资源与系列产品目录
copyFileSync(join(ROOT, 'public/favicon.svg'), join(OUT, 'favicon.svg'));
writeOut('robots.txt', 'User-agent: *\nAllow: /\n');
buildSeriesCatalog();

// 2. 导航首页
const zhHub = renderHubPage('zh');
const enHub = renderHubPage('en');
writeOut('index.html', zhHub);
writeOut('zh/index.html', zhHub);
writeOut('en/index.html', enHub);

// 3. 三款产品的支持页与全部法律文档
for (const app of APPS) {
  const zhSupport = renderSupportPage(app, 'zh');
  const enSupport = renderSupportPage(app, 'en');
  writeOut(`${app.slug}/index.html`, zhSupport);
  writeOut(`zh/${app.slug}/index.html`, zhSupport);
  writeOut(`zh/works/${app.slug}/index.html`, zhSupport);
  writeOut(`zh/works/${app.slug}/faq/index.html`, zhSupport);
  writeOut(`en/${app.slug}/index.html`, enSupport);
  writeOut(`works/${app.slug}/index.html`, enSupport);
  writeOut(`works/${app.slug}/faq/index.html`, enSupport);

  for (const lang of ['zh', 'en']) {
    for (const doc of DOCS) {
      transformLegalPage(app, lang, doc);
    }
  }
}

verifyOutput();
console.log(`已生成 my.yadoapp.top 统一静态站点并自检通过：${OUT}`);
