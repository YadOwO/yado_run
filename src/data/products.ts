import type { L10n, Lang } from '@/i18n';
import { sinceLabel, untilShipped } from './upcoming';

/**
 * 芽豆系列的全部产品。
 * 加一个产品 = 在 PRODUCTS 里加一条；状态一改，全站的标签、按钮、排序跟着变。
 */

/**
 * 产品阶段：已上架、即将上架、开发中、规划中；数组顺序就是作品章概况里的显示顺序。
 * 键名（now-showing 这些）是早先按电影起的，/api/series.json 的消费方不读它，但改名要全站一起改，所以保留。
 */
export const STATUSES = ['now-showing', 'coming-soon', 'production', 'development'] as const;
export type Status = (typeof STATUSES)[number];

/** 已经对外的阶段（即将上架、已上架）：状态标签的圆点会呼吸，也只有这些会进各 App 的「更多芽豆产品」 */
export const PUBLIC_STATUSES = ['coming-soon', 'now-showing'] as const satisfies readonly Status[];
export type PublicStatus = (typeof PUBLIC_STATUSES)[number];
export function isPublicStatus(status: Status): status is PublicStatus {
  return (PUBLIC_STATUSES as readonly Status[]).includes(status);
}

export interface Highlight {
  title: L10n;
  body: L10n;
  /** 说明下面一行小字：会员、Beta 这类 */
  note?: L10n;
  /** 有教程页的功能：填教程的 slug（见 data/guides.ts），产品页上这个功能的说明下面给出入口 */
  guide?: string;
  /** 产品页上把这个功能演一遍：排在最前面、连着的几条带演示的功能，各占一场钉住的戏，其余的照常列出来 */
  still?: Still;
}

/**
 * 剧照：在产品页的底色和墨色上，把一个核心动作演一遍；有了真实截图后可换成图片。
 * 每个产品演的动作不同，用 kind 区分，产品页按它挑组件（components/product/）。
 */
export type Still = ScreenshotStillData | VoiceStillData | ItemsStillData | VaultStillData;

/**
 * 截图记账（芽豆账本）：停在付款结果页，手机背面敲两下，通知告诉你记了哪一笔。
 * 画法和 App Store 第 2 张截图一样；付款页是画的，不照任何一家支付 App。
 */
export interface ScreenshotStillData {
  kind: 'screenshot';
  caption: L10n;
  pay: { nav: L10n; done: L10n; amount: L10n; merchant: L10n; rows: { label: L10n; value: L10n }[] };
  /** App 发的通知，句式和 App 里的一样（yadoA Localizable.xcstrings 的 shortcut.screenshot.title、voice.summary.created） */
  notice: { title: L10n; body: L10n };
}

/** 语音记账（芽豆账本）：一句话写出来，记成几笔账 */
export interface VoiceStillData {
  kind: 'voice';
  caption: L10n;
  heard: L10n;
  done: L10n;
  rows: { label: L10n; category: L10n; amount: string }[];
}

/** 示例物品（芽豆有物）：几件东西依次落下，每件算出每天花多少，最后合计还持有的购入总值 */
export interface ItemsStillData {
  kind: 'items';
  caption: L10n;
  items: StillItem[];
}

export interface StillItem {
  name: L10n;
  /** 图标，图形画在 ItemsStill 里 */
  icon: 'camera' | 'headphones' | 'gamepad';
  /** 和 App 的 ItemStatus 一致：使用中、已退役仍算持有（计入合计），已售出不算 */
  status: 'in-use' | 'retired' | 'sold';
  price: number;
  /** 卖出价，只有已售出的才有；每天花多少要先扣掉它 */
  salePrice?: number;
  /** 持有天数 */
  days: number;
}

/**
 * 解锁（芽豆空间）：输入密码，六个点依次点亮；门开了先看到的是空间列表，只有名字和张数，看不到一张照片。
 * 和 App 的解锁页、首页一个样子（yadoV docs/ui/lock-dark.png、home-dark.png）。
 */
export interface VaultStillData {
  kind: 'vault';
  caption: L10n;
  /** 解锁页上那一行：「输入密码」 */
  prompt: L10n;
  /** 空间列表的大标题和下面那一行 */
  title: L10n;
  summary: L10n;
  spaces: { name: L10n; count: L10n }[];
}

/** 每天花多少：卖掉的先扣掉售价，再除以持有天数；和 App 的每日成本同一个算法 */
export const dailyCost = (item: StillItem) => (item.price - (item.salePrice ?? 0)) / Math.max(item.days, 1);

/**
 * 产品页上单独讲一个功能的一节（芽豆账本的订阅管理）：排在功能列表后面，
 * 左边标题和一段说明，右边这个功能的演示，下面几条要点和一行小字。
 */
export interface Spotlight {
  /** 这一节的小标题，也是 HUD 左下角的区块名 */
  label: L10n;
  title: L10n;
  body: L10n;
  still: SpotlightStill;
  /** 要点：一个短标题、一两句说明 */
  points: Highlight[];
  /** 要点下面一行小字：会员和非会员的区别这类 */
  note?: L10n;
}

/** 功能专题里的演示，按 kind 挑 components/product/ 里的组件 */
export type SpotlightStill = SubscriptionsStillData;

/**
 * 订阅（芽豆账本）：订阅页「概览」顶上那叠近期扣费的竖版票据摊开，账本红的指针落在一张上，下面是日期刻度尺
 * （yadoA Features/Subscriptions/UserSubscriptionUpcomingFanView.swift）；上面落下一条扣费提醒，最下面是每月、每年的合计。
 * 金额按页面语言的货币写（英文页美元、中文页人民币，货币在 i18n 的 subsStill.currency），日期按页面语言格式化。
 */
export interface SubscriptionsStillData {
  kind: 'subscriptions';
  caption: L10n;
  /** 演示里的「今天」（YYYY-MM-DD），倒数几天从它算 */
  today: string;
  /** 近期扣费，按扣费日从近到远 */
  upcoming: UpcomingCharge[];
  /** 摊在正中、指针落在上面的那张（upcoming 的下标）；扣费提醒说的也是它 */
  focus: number;
}

export interface UpcomingCharge {
  name: L10n;
  /** 和 App 的订阅分类一致，图标画在 SubscriptionsStill 里 */
  category: 'media' | 'ai' | 'cloud' | 'membership';
  /** 扣费日 YYYY-MM-DD */
  date: string;
  /** 每期金额：英文页按美元，中文页按人民币 */
  price: Record<Lang, number>;
  cycle: 'monthly' | 'yearly';
  /** 扣费渠道，和 App 里的说法一致 */
  channel: L10n;
  /** 外币订阅的原价：页面的货币和它不同时，金额下面小字写出来 */
  foreign?: { currency: string; amount: number };
}

/**
 * 产品自己的世界：产品页换成产品 App 深色外观的底色和墨色，线条照 App 的样子画，标题改用系统衬线（与 App 一致）。
 * 用深色外观而不是浅色，是为了和站点的暗场一路衔接：点进来仍然是暗的，但已经是这个 App 的样子。
 * 片框（HUD、文字、线条）仍然只有一种墨色；强调色仍是 Product.accent（它本来就是 App 深色外观里的那一档）。
 */
export interface ProductTheme {
  /** 页面底色（App 深色外观的画布色） */
  paper: string;
  /** 比底色略亮的一层，用于卡片（App 深色外观的卡片色） */
  surface: string;
  /** 墨色：文字、线条、HUD（App 深色外观的正文色） */
  ink: string;
  /**
   * 线条：hand 是账簿上随手画的墨线（components/ink/，芽豆账本），
   * fine 是平整的直细线（芽豆有物的卡片和分隔线就是这样）。照着 App 自己的样子选。
   */
  lines: 'hand' | 'fine';
  /**
   * App 深色图标的底色（渐变左上那一档）。不填就用卡片色往墨色提一点，是石墨色（芽豆账本、芽豆有物的图标就是这样）；
   * 图标的底带颜色时填上（芽豆空间是暖褐色），首屏和首页正片里的图标才是那个图标。
   */
  icon?: string;
  /** 中文标题：默认和西文一样用系统衬线；App 的中文标题用苹方的填 sans（芽豆空间不用宋体） */
  zhTitles?: 'sans';
}

/**
 * 把产品的世界罩到一块元素上：写在它的 style 里，同时给它 data-theme="app"，其余墨色由 tokens.css 推导。
 * 产品页是整页（Base 写在 <html> 上），首页正片和片单海报是其中一块。
 */
export function themeVars(theme: ProductTheme): string {
  const vars = [`--bg:${theme.paper}`, `--bg-raise:${theme.surface}`, `--ink:${theme.ink}`];
  // 图标底色：左上是它，中段往页面底色过渡，右下接上页面（KeyArt、home/Film 读这两个变量）
  if (theme.icon) vars.push(`--icon-top:${theme.icon}`, `--icon-mid:color-mix(in srgb, ${theme.icon} 55%, ${theme.paper})`);
  if (theme.zhTitles === 'sans') vars.push('--zh-display:var(--font-sans)');
  return vars.join(';');
}

export interface ProductPage {
  /** 有了就用产品 App 的样子来呈现产品页，否则沿用站点的暗场 */
  theme?: ProductTheme;
  /** 规格表里“形态”“账号”两栏，平台和年份取自产品本身 */
  format: L10n;
  account: L10n;
  highlights: Highlight[];
  /** 单独讲的功能，各成一节，排在功能列表后面、截图前面 */
  spotlights?: Spotlight[];
  behind: { title: L10n; body: L10n };
  /**
   * App Store 截图每张的说明（图片的 alt 和下面那行字），按顺序对应
   * `src/assets/screenshots/<slug>/<en|zh>/01.jpg、02.jpg…`。换截图时说明一起改，张数对不上构建会报错。
   */
  screenshots?: L10n[];
}

export interface ProductFaqItem {
  question: L10n;
  answer: L10n;
  /** 回答后面链到教程页：填教程的 slug（见 data/guides.ts） */
  guide?: string;
}

/**
 * 面向搜索引擎与 AI（SEO / GEO）的事实层数据：
 * 驱动 meta description、JSON-LD（SoftwareApplication / FAQPage）、独立 FAQ 页和 /llms-full.txt。
 * 不改动产品主视觉里的精简文案，同时保证所有事实与法律文档、App Store 上架口径一致。
 */
export interface ProductSeo {
  /**
   * 产品页的 <title>（后面会接上品牌）：产品名 + 别人会搜的类别词，和 App Store 名称、副标题用同一批词。
   * 不写「最」「第一」这类绝对化用语，也不写竞品和商标。
   */
  title: L10n;
  /** 80~150 字的产品事实简介（用于 <meta name="description">、JSON-LD 与 llms.txt，也写在产品页规格下面） */
  description: L10n;
  /** Schema.org SoftwareApplication.applicationCategory */
  category: 'FinanceApplication' | 'LifestyleApplication' | 'UtilitiesApplication';
  /** 已知别名（中英文与代号），帮助搜索引擎与 AI 归并同一产品实体 */
  alternateNames: string[];
  /** 核心功能事实列表（JSON-LD featureList、FAQ 页与 llms-full.txt 共用） */
  features: Record<Lang, string[]>;
  /** 账号、存储与同步边界（与隐私政策逐字对齐，供 llms.txt 与 Markdown 镜像明确区分各产品，避免 AI 串台） */
  syncBoundary: L10n;
  /** 产品事实层最近实质更新日期（YYYY-MM-DD，供 sitemap.xml 输出准确 lastmod） */
  updated: string;
  /** 常见问题与直白回答 */
  faqs: ProductFaqItem[];
}

export interface Product {
  /** 代号的小写形式，也是产品页地址的最后一段（见 productPath()：/works/yadoa/） */
  slug: string;
  codename: string;
  name: L10n;
  status: Status;
  /** 产品强调色：只在该产品的场景里出现 */
  accent: string;
  platform: string;
  year: number;
  /**
   * 一行定位：这是个什么 App，用别人会搜的类别词写（例如「AI 语音记账 · 多账户净资产」）。
   * 写在产品名下面（首页、作品章、产品页、常见问题页），也用在 llms.txt 里区分各个 App。
   */
  kind?: L10n;
  logline?: L10n;
  /** 作品章第一个、首页第一个介绍的产品（主推） */
  featured?: boolean;
  /** 有了独立产品页才填 */
  page?: ProductPage;
  /** TestFlight 公开测试的邀请链接；填了产品页就给出「加入测试」的入口，上架后删掉 */
  testFlight?: string;
  /** 填了才会出现在各 App 的「更多芽豆产品」里，见 `seriesProducts` */
  series?: SeriesListing;
  /**
   * 已上架但中国大陆 App Store 还没有：产品页的下载按钮下面注明，JSON-LD 的 Offer 和 llms.txt 也写上。
   * 中国大陆上架后删掉。
   */
  notInChinaStore?: boolean;
  /** SEO / GEO 事实与问答数据 */
  seo?: ProductSeo;
}

/**
 * 产品在各 App「更多芽豆产品」页里的展示信息，随 `/api/series.json` 下发（见 `pages/api/series.json.ts`）。
 * 图标不在这里填：放一张 `public/series/<slug>.png`（正方形，建议 360×360，不带圆角）就会自动带上。
 */
export interface SeriesListing {
  /** App Store 的数字 ID（链接里 `id` 后面那串）；上架后填，App 才显示「获取」 */
  appStoreId?: string;
}

/**
 * 海报墙是否公开。
 * false：作品章只显示“还有 N 个 App 正在开发”，有了产品页的露出海报，其余是空白海报位，不露名字。
 */
export const SLATE_PUBLIC = false;

/**
 * 芽豆账本（yadoA）各语言的名字：产品页、FAQ、SEO 文案里提到它都引用这里，改名时只改这一处。
 * 要和 App 里的 `app.name`（yadoA 仓库 Localizable.xcstrings）一致；旧名字芽豆资产留在 alternateNames 里方便搜到。
 */
export const YADOA_NAME = { en: 'Yado Asset', zh: '芽豆账本', zhHant: '芽豆帳本' } as const;

/** 截图记账还没上架时，功能清单里括号中带上「1.5 版起」；上架后（data/upcoming.ts 删掉那一行）自动为空 */
const screenshotSince: L10n = {
  en: sinceLabel('yadoa', 'screenshot', 'en') ? `, ${sinceLabel('yadoa', 'screenshot', 'en')}` : '',
  zh: sinceLabel('yadoa', 'screenshot', 'zh') ? `，${sinceLabel('yadoa', 'screenshot', 'zh')}` : '',
};

export const PRODUCTS: Product[] = [
  {
    slug: 'yadoa',
    codename: 'yadoA',
    name: { en: YADOA_NAME.en, zh: YADOA_NAME.zh },
    status: 'now-showing',
    accent: '#F0674C',
    platform: 'iOS 18+',
    year: 2026,
    featured: true,
    series: { appStoreId: '6835818369' },
    kind: { en: 'AI expense tracker · Net worth', zh: 'AI 语音记账 · 多账户净资产' },
    logline: {
      en: "A ledger that listens. Say it once, and it's written down.",
      zh: '会听话的账本。说一句话，账就记好了。',
    },
    page: {
      theme: { paper: '#101112', surface: '#1B1C1E', ink: '#F2EFE7', lines: 'hand' },
      format: { en: 'iPhone · iPad', zh: 'iPhone · iPad' },
      account: {
        en: 'On-device first · one Yado account across the series',
        zh: '先在本机用 · 芽豆系列共用一个账号',
      },
      highlights: [
        // 截图记账（Beta，会员）：放在最前面。这里只说一句、演一遍，怎么设置在教程页 /works/yadoa/screenshot/（data/guides.ts）
        {
          title: { en: 'Two taps. Recorded.', zh: '敲两下，就记好了' },
          body: {
            en: 'Stay on the payment screen and double-tap the back of your iPhone: it’s logged without opening the app. Your phone reads it first; AI helps only when it isn’t sure, and you can turn that off.',
            zh: '付完款停在结果页，敲两下手机背面，截屏自动记账，不用打开 App。先在手机上识别，拿不准时才交给 AI，也可以关掉。',
          },
          note: {
            en: 'Beta, part of Yado Asset Plus. Without Plus, each device can try it 10 times. iPhone only.',
            zh: '截图记账（Beta）是会员功能，不开会员每台设备也能先试 10 次。仅限 iPhone。',
          },
          guide: 'screenshot',
          still: {
            kind: 'screenshot',
            caption: { en: 'Demo — Screenshot Bookkeeping', zh: '演示 — 截图记账' },
            pay: {
              nav: { en: 'Payment', zh: '支付结果' },
              done: { en: 'Payment Successful', zh: '支付成功' },
              amount: { en: '$14.00', zh: '¥28.00' },
              merchant: { en: 'Corner Market', zh: '城市便利店' },
              rows: [
                { label: { en: 'Paid with', zh: '付款方式' }, value: { en: 'Debit ••0417', zh: '储蓄卡（0417）' } },
                { label: { en: 'Item', zh: '商品' }, value: { en: 'Groceries', zh: '便利店消费' } },
                { label: { en: 'Time', zh: '支付时间' }, value: { en: 'Dec 31, 12:31 PM', zh: '12月31日 12:31' } },
              ],
            },
            notice: {
              title: { en: 'Screenshot Bookkeeping', zh: '截图记账' },
              body: {
                en: 'Recorded 1: Corner Market $14.00 (Debit Card)',
                zh: '已记 1 笔：城市便利店 ¥28.00（储蓄卡）',
              },
            },
          },
        },
        {
          title: { en: 'One sentence, several entries', zh: '一句话记好几笔' },
          body: {
            en: 'Hold and say “Lunch 32, taxi 28”: the AI splits it into two entries, picks the categories and files them to the right account. You can also type, or snap a receipt.',
            zh: '按住说「午饭 32，打车 28」，AI 拆成两笔，分好类，记到对应的账户。不方便说话时也可以打字，或者拍一张小票。',
          },
          still: {
            kind: 'voice',
            caption: { en: 'Demo — Voice entry', zh: '演示 — 语音记账' },
            heard: { en: '“Lunch 32, taxi 28”', zh: '「午饭 32，打车 28」' },
            done: { en: '2 entries logged', zh: '已记 2 笔' },
            rows: [
              { label: { en: 'Lunch', zh: '午饭' }, category: { en: 'Dining', zh: '餐饮' }, amount: '−32.00' },
              { label: { en: 'Taxi', zh: '打车' }, category: { en: 'Transport', zh: '交通' }, amount: '−28.00' },
            ],
          },
        },
        {
          title: { en: 'The home screen is the ledger', zh: '首页就是账本' },
          body: {
            en: 'Open it and write. No menus, no hunting for a plus button.',
            zh: '打开就能记，不用找入口，也不用先填表。',
          },
        },
        {
          title: { en: 'Accounts and net worth', zh: '多账户和净资产' },
          body: {
            en: 'Cash, debit and credit cards, investments and debts each get their own account. The Accounts tab adds them up into your net worth, and every balance change can be traced to an entry.',
            zh: '现金、储蓄卡、信用卡、投资、负债分开记，账户页自动汇总净资产。每个账户还剩多少、余额为什么变了，都查得到。',
          },
        },
      ],
      // 订阅管理（yadoA docs/rules/subscription-rules.md）：基础的列表、合计、提醒、自动记账人人都有，
      // 演示里的概览（扇形卡叠、刻度尺）和外币订阅是会员功能，图注和要点里都写明
      spotlights: [
        {
          label: { en: 'Subscriptions', zh: '订阅管理' },
          title: {
            en: 'Track subscriptions, with a reminder before each charge',
            zh: '订阅记在一处，扣费前提醒你',
          },
          body: {
            en: 'Streaming, AI tools, cloud storage and anything else that renews, in one list: what they cost a month and a year, and which one charges next, when and through what. Get a reminder 1, 3 or 7 days before a charge, and before a trial ends so you can cancel in time.',
            zh: '视频会员、AI 工具、云存储这类按期扣费的服务记在一处：每月、每年一共花多少，下一笔哪天扣、从哪扣，都看得清。扣费前 1 天、3 天或 7 天提醒你；试用快结束时也会提醒，不想续费可以及时取消。',
          },
          still: {
            kind: 'subscriptions',
            caption: {
              en: 'Sample — Overview (Yado Asset Plus)',
              zh: '示例 — 订阅概览（会员）',
            },
            today: '2026-12-15',
            focus: 2,
            upcoming: [
              {
                name: { en: 'Cloud storage', zh: '云存储' },
                category: 'cloud',
                date: '2026-12-15',
                price: { en: 29.99, zh: 210 },
                cycle: 'yearly',
                channel: { en: 'App Store', zh: 'App Store' },
              },
              {
                name: { en: 'Music streaming', zh: '音乐会员' },
                category: 'media',
                date: '2026-12-16',
                price: { en: 10.99, zh: 15 },
                cycle: 'monthly',
                channel: { en: 'App Store', zh: '支付宝' },
              },
              {
                name: { en: 'Video streaming', zh: '视频会员' },
                category: 'media',
                date: '2026-12-18',
                price: { en: 15.49, zh: 25 },
                cycle: 'monthly',
                channel: { en: 'App Store', zh: 'App Store' },
              },
              {
                name: { en: 'AI assistant', zh: 'AI 助手' },
                category: 'ai',
                date: '2026-12-20',
                price: { en: 20, zh: 144 },
                cycle: 'monthly',
                channel: { en: 'Card on Website', zh: '官网信用卡' },
                foreign: { currency: 'USD', amount: 20 },
              },
              {
                name: { en: 'Delivery pass', zh: '外卖会员' },
                category: 'membership',
                date: '2026-12-24',
                price: { en: 9.99, zh: 15 },
                cycle: 'monthly',
                channel: { en: 'Card on Website', zh: '微信支付' },
              },
            ],
          },
          points: [
            {
              title: { en: 'Say it, or use a screenshot', zh: '说一句，或者截个图' },
              body: {
                en: 'Tell Yado Assistant “Video streaming, $15.49 a month, on the 18th” and it’s added. Or pick up to 3 screenshots of your subscriptions and add them all at once; ones you already have are skipped.',
                zh: '对芽豆助手说「视频会员每月 25，18 号扣」就记好了。也可以选最多 3 张订阅页的截图，里面的订阅一次加进来，已经记过的会跳过。',
              },
            },
            {
              title: { en: 'Found in your ledger', zh: '从账本里找出像订阅的' },
              body: {
                en: 'It looks through the last two years of expenses for ones with the same note, about the same price and a regular schedule that are still being charged. Tap Add to track one. Worked out on your iPhone, offline.',
                zh: '在最近两年的支出里，按备注找出每期金额差不多、隔得很规律、最近还在扣的，点「加入」就记成订阅。只在手机上算，不联网。',
              },
            },
            {
              title: { en: 'Recorded when it charges', zh: '扣费时自动记一笔' },
              body: {
                en: 'Turn on Record Automatically and each charge is entered as an expense, also listed under Recurring. Leave it off to just keep track, so nothing you enter by hand is recorded twice.',
                zh: '打开自动记账，每次扣费自动记一笔支出，在周期记账里也能看到。不打开就只记录订阅，不生成流水，和你手动记的不会重复。',
              },
            },
            {
              title: { en: 'Overview and calendar (Yado Asset Plus)', zh: '概览和月历（会员）' },
              body: {
                en: 'Upcoming charges fanned out as tickets you can swipe through, and a month calendar of what charges when, with this month split into paid, due today and upcoming.',
                zh: '近期扣费摊成一叠票据，左右滑着翻；月历上看哪天扣、扣多少，本月已扣、今天扣、待扣分开算。',
              },
            },
          ],
          note: {
            en: 'Up to 3 subscriptions without Yado Asset Plus (cancelled ones don’t count). Members can add as many as they like, including ones in other currencies.',
            zh: '未开通会员时至多记 3 个订阅（已取消的不算），会员不限个数，也可以记外币订阅。',
          },
        },
      ],
      behind: {
        title: { en: 'Drawn like a paper ledger', zh: '像一本纸质账簿' },
        body: {
          en: 'The interface is drawn like a ledger book. Ink lines write themselves in, a bean drops onto the page, and every tap carries a haptic beat timed to the motion.',
          zh: '界面画得像一本账簿：墨线自己写出来，一颗豆子落到纸上，每一次点击都配了与动作同拍的触感。',
        },
      },
      // App Store 上的 7 张截图（英文取自美区，中文取自中国区）
      screenshots: [
        { en: 'Hold to speak: several entries in one sentence', zh: '按住说一句话，记下几笔' },
        { en: 'Double-tap the back of your iPhone after paying to log it', zh: '付完款敲两下手机背面，就记好了' },
        { en: 'Accounts and net worth', zh: '多账户和净资产' },
        { en: 'Spending chart and categories', zh: '支出图表和分类统计' },
        { en: 'Log a receipt photo', zh: '拍小票记账' },
        { en: 'No account needed, optional sync, Face ID lock', zh: '不登录也能用，同步可选，面容 ID 上锁' },
        { en: 'Try 5 AI entries before signing in', zh: '不登录先试 5 次 AI 记账' },
      ],
    },
    seo: {
      title: {
        en: 'Yado Asset: Minimal AI Voice & Screenshot Expense Tracker for iPhone',
        zh: `${YADOA_NAME.zh} - 极简 AI 语音与截屏记账 App，多账户净资产与订阅管理`,
      },
      description: {
        en: 'Yado Asset is a ledger and net-worth tracker for iPhone and iPad (iOS 18+). Record multiple entries in one sentence by voice, text, receipt photos, or double-tapping the back of your iPhone for Shortcuts screenshot bookkeeping, manage accounts, subscriptions, recurring entries, and foreign currencies, with on-device storage first and optional cloud sync.',
        zh: `${YADOA_NAME.zh}（${YADOA_NAME.en}）是一款面向 iPhone 和 iPad（iOS 18+）的账户资产管理与 AI 语音记账 App。说一句话就能记多笔，也支持敲背面两下快捷指令截屏自动记账、拍小票、多账户净资产汇总、订阅管理、周期记账与外币记账；基础记账不登录也能用，数据默认存在本机，云同步默认关闭。`,
      },
      category: 'FinanceApplication',
      alternateNames: [YADOA_NAME.en, YADOA_NAME.zh, YADOA_NAME.zhHant, '芽豆资产', '芽豆資產', 'yadoA'],
      features: {
        en: [
          'Voice, text, and receipt-photo bookkeeping via Yado Assistant (split one sentence into multiple entries)',
          'Account-centered ledger covering cash, debit, credit cards, virtual accounts, investments, debts, and receivables with net-worth summary',
          'Subscription tracking: monthly and yearly totals, reminders 1, 3 or 7 days before each charge and before trials end, adding by voice, text or screenshot, spotting repeat charges already in your ledger, and optional automatic entries for each charge',
          'Subscriptions and recurring transactions: up to 3 each without Plus; unlimited with Yado Asset Plus',
          'Weekly, monthly, and yearly income/expense charts and on-device monthly spending reports; category breakdowns, asset analytics, and annual reports (Yado Asset Plus)',
          'Ledger currency selection and foreign-currency entries automatically converted to your main currency (Yado Asset Plus)',
          'On-device first: basic bookkeeping works without signing in; cloud sync is off by default; full data export/restore and Face ID / Passcode Lock',
          `Double-tap Screenshot Bookkeeping (beta, Yado Asset Plus${screenshotSince.en}): double-tap the back of your iPhone (or press the Action button) on a payment screen to log in the background via Shortcuts without saving to Photos; locked on the lock screen with 24-hour duplicate protection; your phone reads it first (offline, no AI points, nothing uploaded); AI helps only when it isn’t sure (uses AI points, can be turned off)`,
        ],
        zh: [
          '语音记账、打字与拍小票记账（芽豆助手）：一句话自动拆成多笔、分好类并匹配账户，也支持语音修改、删除和查询',
          '以账户为中心管理现金、储蓄卡、信用卡、虚拟账户、投资、负债与债权，账户页自动汇总净资产',
          '订阅管理：影音、AI 工具、云存储等订阅记在一处，看每月、每年合计，扣费前 1、3 或 7 天提醒，试用结束前也提醒；可一句话或截图添加，可从账本里找出像订阅的支出，扣费时可自动记一笔',
          '订阅管理与周期记账：未开通会员时各至多 3 条，会员不限数量',
          '按周、月、年查看收支图表与本机生成的月度报告；分类统计、资产分析与年度报告（会员）支持趋势、负债率与全年消费复盘',
          '自定义账本主币种；外币记账（会员）自动按汇率折算成主币种',
          '本机优先：基础记账不登录也能用，云端同步默认关闭；支持面容 ID / 密码锁与完整数据导出备份',
          `敲两下截屏记账 / 截图记账（Beta，会员${screenshotSince.zh}）：在付款结果页轻点 iPhone 背面两下（或按操作按钮），通过快捷指令后台自动截屏记账，不存相册、锁屏防误触、24 小时内不重复记；先在手机上识别（不联网、不用点数，截图不上传），拿不准时才交给 AI（扣 AI 点数，可以关掉）`,
        ],
      },
      syncBoundary: {
        en: "On-device first. Optional cloud sync is off by default and uses Yado's own servers (not iCloud); encrypted in transit, not end-to-end encrypted.",
        zh: '默认仅存本机。可选云端同步默认关闭，使用芽豆自有服务器（不是 iCloud）；传输中加密，服务端不是端到端加密。',
      },
      updated: '2026-12-31',
      faqs: [
        {
          question: {
            en: 'What is Yado Asset and how is it different from a typical expense tracker?',
            zh: `${YADOA_NAME.zh}（${YADOA_NAME.en}）是什么？和普通记账 App 有什么不同？`,
          },
          answer: {
            en: 'Yado Asset is an account-centered personal ledger and net-worth tracker for iPhone and iPad (iOS 18+). Instead of burying balances under forms, the home screen is the ledger itself: you can hold to speak a sentence like "Lunch 32, taxi 28" to log multiple categorized entries at once, and always see what is left in every account and your overall net worth.',
            zh: `${YADOA_NAME.zh}是一款面向 iPhone 和 iPad（iOS 18+）的账户资产管理与 AI 语音记账 App。它以账户和净资产为核心，首页就是账本，打开就能记；按住说一句「午饭 32，打车 28」就能自动拆成两笔、分好类并关联账户，让钱去了哪、每个账户还剩多少都心里有数。`,
          },
        },
        {
          question: {
            en: 'Can I use Yado Asset without creating an account or turning on cloud sync?',
            zh: '不登录账号也能用吗？账本数据默认存在哪里？',
          },
          answer: {
            en: "Yes. Basic bookkeeping—manual entries, accounts, net worth, categories, weekly/monthly/yearly charts, reminders, and export/restore—works without signing in, and your ledger stays on your iPhone by default. Cloud sync is off by default even after you sign in; if you turn it on, it syncs through Yado's own servers (not iCloud), and you can turn it off or delete cloud data at any time.",
            zh: '可以。手动记账、账户与净资产、分类、周/月/年图表、记账提醒、数据导出与恢复都不需要登录，账本默认只存在你的 iPhone 本机。即使登录了账号，云端同步默认也是关闭的；如主动开启，数据会同步到芽豆自有服务器（不是 iCloud），你随时可以关闭或删除云端数据。',
          },
        },
        {
          question: {
            en: 'How does voice entry work, and is my audio uploaded to Yado servers?',
            zh: '语音记账怎么用？我的录音会上传到芽豆的服务器吗？',
          },
          answer: {
            en: 'Hold the microphone button and speak naturally—you can log, edit, delete, or query entries in one sentence, or type and attach receipt photos in Yado Assistant. Speech-to-text is handled by iOS on your device (or by Apple on older devices without on-device dictation); your audio recording is never sent to or stored by Yado servers. Only the recognized text or selected image and necessary ledger context are processed when you use AI entry, without your account ID, and our server does not keep the conversation afterwards unless you turn on “Help Improve AI” or attach a sentence to a thumbs-down (only what the AI got wrong, no account, deleted after 30 days).',
            zh: '按住底部麦克风自然说话即可，支持一句话记多笔、改账、删账和查账；不方便说话时也可以在芽豆助手里打字或拍小票。语音转文字由 iOS 系统完成，录音不会发送到芽豆的服务器，我们也不保存录音。只有当你主动使用 AI 记账时，转好的文字或你选中的图片才会在不附带账号标识的情况下发给 AI 处理，处理完服务端不保留对话内容（只有你打开「帮忙改进 AI」或点踩时答应附上，才会留下 AI 记错的那一句，不带账号，30 天后删除）。',
          },
        },
        {
          question: {
            en: 'How do AI Points and Yado Asset Plus (membership) work?',
            zh: `AI 点数和「${YADOA_NAME.zh}会员」是怎么算的？哪些功能不需要会员？`,
          },
          answer: {
            en: 'Without signing in, each device can try AI bookkeeping 5 times (voice, text, or receipt photo). Continuing requires signing in and uses AI Points—earned via welcome grants, daily check-ins, in-app point packs (purchased points never expire), or monthly grants with Yado Asset Plus (300 points/month, valid for that month). Yado Asset Plus (monthly or yearly auto-renewing subscription) unlocks Screenshot Bookkeeping (beta), category statistics, asset analytics, annual reports, foreign-currency entries, and unlimited subscriptions and recurring rules. Basic bookkeeping, accounts, net worth, weekly/monthly/yearly charts, monthly reports, daily check-ins, and data export/backup do not require membership.',
            zh: `不登录时，每台设备可试用 5 次 AI 记账（语音、打字、拍小票）；用完后登录即可继续，AI 记账会消耗 AI 点数。点数可通过新账号赠送、每日签到免费领取、App 内购买（购买的点数永不过期）或开通会员获得。${YADOA_NAME.zh}会员（月付/年付自动续期订阅）包含每月 300 点当月有效 AI 点数，并解锁截屏记账（Beta）、分类统计、资产分析、年度报告、外币记账，以及不限个数的订阅管理和周期记账（未开通会员时各至多 3 个）。其余基础记账、账户与净资产、周/月/年图表、月度报告、每日签到和数据导出备份都不需要会员。`,
          },
        },
        {
          question: {
            en: 'Does Yado Asset support foreign currencies and subscription tracking?',
            zh: '支持外币记账和订阅管理吗？',
          },
          answer: {
            en: 'Yes. You can set your ledger currency in settings without membership. With Yado Asset Plus, you can log entries, recurring items, and subscriptions in foreign currencies and have them converted to your main currency automatically. Subscription tracking keeps streaming, cloud, and AI tool renewals in one list with advance renewal reminders.',
            zh: '支持。你可以随时在设置中更改账本主币种（不需要会员）；开通会员后，记账、周期记账和订阅都可以直接记外币并自动折算为主币种。订阅管理可以把影音、云存储、AI 工具等周期扣费集中管理，看清每月总支出，并在扣费前提前提醒。',
          },
        },
        {
          question: {
            en: 'How does double-tap Screenshot Bookkeeping work?',
            zh: '敲两下背面截屏记账（截图记账）怎么用？',
          },
          // 还没上架时末尾自动补一句「更新到 1.5 版后可用」（data/upcoming.ts）
          answer: untilShipped({
            en: 'Screenshot Bookkeeping (beta, Yado Asset Plus): on a payment screen, double-tap the back of your iPhone (or press the Action button). A 2-action Shortcut captures the screen without saving it to Photos and records the payment in the background, then shows a banner notification. Your phone reads it first: common payment screens are recorded offline, with no AI points and nothing uploaded, matching accounts by card last 4 digits. Only when it isn’t sure does AI help (needs internet and a sign-in, uses AI points). You can turn AI off and answer a quick question instead. Without Plus, each device can try it 10 times for free. Setup takes about a minute in Profile › Bookkeeping › Screenshot Bookkeeping.',
            zh: '截屏记账（App 内入口叫「截图记账」，Beta，会员功能）：在付款结果页敲 iPhone 背面两下（轻点背面两下，或按操作按钮），2 步快捷指令自动截屏并在后台记一笔，不存相册也不用打开 App，结果用通知横幅告诉你。先在手机上识别：常见付款页认准了就直接记，不联网、不用登录、不用点数，截图不上传，按尾号匹配账户、沿用同商家上次分类；拿不准时才交给 AI（要登录、联网，扣 AI 点数）。不想用 AI 可以关掉，拿不准时改为弹窗问你。不开会员，每台设备也能先免费试 10 次。在「我的 › 记账设置 › 截图记账」约 1 分钟配好。',
          }, 'yadoa', 'screenshot'),
          guide: 'screenshot',
        },
        {
          question: {
            en: 'How is my data protected and backed up?',
            zh: '数据安全怎么保障？换手机怎么备份和恢复？',
          },
          answer: {
            en: 'Network traffic uses HTTPS (TLS), credentials are stored in the iOS Keychain, and Yado Asset includes no third-party analytics or ad tracking SDKs. Note that optional cloud sync is encrypted in transit and stored on Yado servers, not end-to-end encrypted. You can also lock the app with Face ID or a passcode, and export all data locally at any time to back up or restore on a new iPhone.',
            zh: '所有网络传输均采用 HTTPS（TLS）加密，登录凭证保存在系统钥匙串，App 未接入任何第三方统计或广告追踪 SDK；同时支持面容 ID / 密码锁保护打开入口。需要说明的是，可选的云端同步在传输中加密，但在服务端不是端到端加密。你也可以随时在设置中「导出全部数据」做本地备份，换手机时直接「从备份恢复」。',
          },
        },
        {
          question: {
            en: 'Which devices and iOS versions are supported?',
            zh: '支持哪些设备和系统版本？',
          },
          answer: {
            en: 'Yado Asset supports both iPhone and iPad (with a two-column layout on iPad) and requires iOS / iPadOS 18 or later.',
            zh: `${YADOA_NAME.zh}支持 iPhone 和 iPad（iPad 上是宽屏两栏布局），需要 iOS / iPadOS 18 或更高版本。`,
          },
        },
      ],
    },
  },
  {
    slug: 'yadoi',
    codename: 'yadoI',
    name: { en: 'Yado Items', zh: '芽豆有物' },
    status: 'coming-soon',
    accent: '#B9D9F0',
    platform: 'iOS 18+',
    year: 2026,
    series: {},
    testFlight: 'https://testflight.apple.com/join/1AgUyncp',
    kind: { en: 'Belongings tracker · Cost per day', zh: '物品管理 · 日均成本' },
    logline: {
      en: 'Everything you own, in one place.',
      zh: '你拥有的，都记在这里。',
    },
    page: {
      // App 的默认皮肤「冰川」（yadoI Core/Theme/ThemeCatalog.swift）；卡片平整、分隔是直细线
      theme: { paper: '#06090C', surface: '#11171C', ink: '#EAF2F7', lines: 'fine' },
      format: { en: 'iPhone', zh: 'iPhone' },
      account: {
        en: 'On-device first · one Yado account across the series',
        zh: '先在本机用 · 芽豆系列共用一个账号',
      },
      highlights: [
        {
          title: { en: 'Add it now, fill it in later', zh: '先记下，以后再补' },
          body: {
            en: 'Snap a photo or pick an icon to add an item. Price and dates can wait. Photos are cut out on the phone and turned into a sticker.',
            zh: '拍张照或选个图标就能记一件，价格、日期以后再补。照片在手机上抠出主体，做成一张贴纸。',
          },
          // 和 App 首次引导里的三件示例物品一样（yadoI Features/Onboarding/OnboardingDemoSteps.swift）
          still: {
            kind: 'items',
            caption: { en: 'Demo — Sample items', zh: '演示 — 示例物品' },
            items: [
              { name: { en: 'Camera', zh: '相机' }, icon: 'camera', status: 'in-use', price: 6999, days: 428 },
              { name: { en: 'Headphones', zh: '耳机' }, icon: 'headphones', status: 'retired', price: 1899, days: 1096 },
              {
                name: { en: 'Game controller', zh: '游戏手柄' },
                icon: 'gamepad',
                status: 'sold',
                price: 649,
                salePrice: 300,
                days: 512,
              },
            ],
          },
        },
        {
          title: { en: 'Cost per day, worked out', zh: '自动算出每天花多少' },
          body: {
            en: 'The price divided by the days you have had it. Sold items subtract the sale price. Total spent and how many are still in use, all worked out for you.',
            zh: '买价除以用了多少天，就是每天花多少；卖掉的扣掉售价。购入总额、还在用的有几件，都替你算好。',
          },
        },
        {
          title: { en: 'In use, retired or sold', zh: '使用中、已退役、已售出' },
          body: {
            en: 'Every item is in use, retired or sold. The timeline lines them up by purchase date, and a reminder comes before a warranty runs out.',
            zh: '每件东西有三种状态：使用中、已退役、已售出。时间轴按购入日期排开，保修快到期会提前提醒。',
          },
        },
      ],
      behind: {
        title: { en: 'Achievement boxes and skins', zh: '成就盲盒和皮肤' },
        body: {
          en: 'Each achievement brings a mystery box. Tear the seal sideways to open it: inside is a skin or a new display for Home. Glacier is the default skin, near-black with ice-blue accents, and it is the one this page is drawn in.',
          zh: '达成成就会收到一个盲盒，横着撕开封条才能拆开，里面是一套皮肤或首页的新展台。冰川是默认的那一套：近黑的底色，冰蓝的强调色，这一页用的就是它。',
        },
      },
    },
    seo: {
      title: {
        en: 'Yado Items: Belongings & Cost-per-Day Tracker for iPhone',
        zh: '芽豆有物 - 物品管理与日均成本记录 App',
      },
      description: {
        en: 'Yado Items is an iPhone personal inventory and cost-per-day tracker (iOS 18+). Catalog what you own with on-device photo cutout stickers, track cost per day, lifecycle statuses (in use, retired, sold), purchase timelines, and warranty reminders without signing in.',
        zh: '芽豆有物（Yado Items）是一款面向 iPhone（iOS 18+）的个人物品管理与日均成本计算 App。拍张照在本机自动抠图成贴纸，自动计算每件物品每天花多少，记录使用中、已退役、已售出全生命周期，并提供时间轴与保修到期提醒；不用登录账号就能用。',
      },
      category: 'LifestyleApplication',
      alternateNames: ['Yado Items', 'yado Items', '芽豆有物', 'yadoI'],
      features: {
        en: [
          'Quick capture: add an item with a photo, emoji, or built-in icon and fill in price or dates later',
          'On-device subject cutout turns item photos into clean stickers—photos never leave your iPhone',
          'Automatic cost-per-day calculation (purchase price minus sale price if sold, divided by days owned) plus total held value',
          'Full item lifecycle: in use, retired, and sold, organized on a purchase timeline',
          'Local warranty expiration reminders scheduled directly on iOS',
          'Achievement mystery boxes unlocking themes and Home displays; optional Yado account sync for text fields and full local export backup',
        ],
        zh: [
          '先记下再补全：拍照、选表情或内置图标即可记录物品，价格和日期以后随时补充',
          '本机主体抠图：照片直接在 iPhone 上抠出主体做成贴纸，物品照片不会上传到服务器',
          '自动计算每天花多少（买价除以持有天数；已售出先扣掉卖出价），并统计购入总额与在用件数',
          '完整物品生命周期：使用中、已退役、已售出三种状态，按购入日期生成时间轴',
          '保修到期提醒：填写保修截止日期后由 iOS 本地通知提前提醒',
          '成就盲盒与皮肤展台；不用登录账号就能用，可选登录同步文字信息，支持本地完整备份导出',
        ],
      },
      syncBoundary: {
        en: "On-device first. Optional Yado account sync uses Yado's own servers for text fields only (not iCloud); item photos stay strictly on-device and are never uploaded.",
        zh: '默认仅存本机。可选芽豆账号同步仅把文字信息同步至芽豆自有服务器（不是 iCloud），物品照片只留本机不上传。',
      },
      updated: '2026-12-22',
      faqs: [
        {
          question: {
            en: 'What is Yado Items made for?',
            zh: '芽豆有物（Yado Items）是用来做什么的？',
          },
          answer: {
            en: 'Yado Items is a personal belongings tracker for iPhone (iOS 18+). It helps you catalog cameras, headphones, gadgets, furniture, or anything you own, see what each item costs per day, follow items from purchase to retirement or resale, and get reminded before warranties expire.',
            zh: '芽豆有物是一款面向 iPhone（iOS 18+）的个人物品记录 App。它帮你把相机、耳机、数码设备或日常物件整理在一处，算清每件东西每天花多少，记录从买来到退役或卖出的全过程，并在保修快到期前提醒你。',
          },
        },
        {
          question: {
            en: 'How does Yado Items calculate cost per day?',
            zh: '「每天花多少」是怎么算出来的？',
          },
          answer: {
            en: 'For items in use or retired, Yado Items divides the purchase price by the number of days you have owned it. For sold items, it subtracts the sale price first so you see the true net daily cost. Held items (in use and retired) are summed into your total held purchase value; sold items are excluded from the held total.',
            zh: '使用中或已退役的物品，用购入价除以持有天数，就是每天的使用成本；已售出的物品会先扣掉卖出价再除以持有天数，算出真实净日均成本。在用和退役的物品会计入「持有购入总值」，已售出的不计入持有合计。',
          },
        },
        {
          question: {
            en: 'Are my item photos uploaded to a server?',
            zh: '我拍的物品照片会上传到服务器吗？',
          },
          answer: {
            en: 'No. Item photos stay strictly on your iPhone. Subject cutout, framing, and image recognition run locally using iOS on-device capabilities. Even if you sign in for cloud sync, only text fields (names, prices, dates, statuses, categories) sync—photos are never uploaded.',
            zh: '不会。物品照片只保存在你的 iPhone 本机，照片的抠图、取景和识别全部使用 iOS 系统能力在本地完成，不联网也不上传。即使你登录了芽豆账号开启同步，上传的也只有物品名称、价格、日期、状态和分类等文字信息，照片本身不会上传。',
          },
        },
        {
          question: {
            en: 'Do I need an account to use Yado Items?',
            zh: '需要注册登录账号吗？有没有广告或追踪？',
          },
          answer: {
            en: 'No. Every feature—recording items, categories, statistics, timeline, achievements, skins, warranty reminders, and full backup export—works without signing in. Signing in with a Yado account is optional and only needed to sync item records across devices. Yado Items includes no ads, no third-party analytics, and no crash-reporting SDKs.',
            zh: '不需要。记录物品、分类、统计、时间轴、成就皮肤、保修提醒和导出备份全部可以不登录直接使用。登录芽豆账号只是为了在多台设备间同步物品文字记录。芽豆有物没有广告，也没有第三方统计或追踪 SDK。',
          },
        },
        {
          question: {
            en: 'Is Yado Items free?',
            zh: '芽豆有物收费吗？',
          },
          answer: {
            en: 'It is free for up to 10 items; sold items don\'t count. The Full Version is a one-time in-app purchase, not a subscription. It removes the limit and adds two statistics: Holding period and Recovery analysis. Whether or not you buy it, you can always view, edit, delete, and export what you have added, and syncing, warranty reminders, achievements, and skins stay free.',
            zh: '免费版最多记 10 件物品，已售出的不算。完整版是一次性的 App 内购买，不是订阅：物品不限件数，再加「持有周期」和「回收分析」两项统计。不管买没买，已经记下的物品永远能看、改、删和导出，同步、保修提醒、成就和皮肤也不收费。',
          },
        },
        {
          question: {
            en: 'How do warranty reminders and backups work?',
            zh: '保修提醒和换机备份怎么用？',
          },
          answer: {
            en: 'When you add a warranty end date to an item, Yado Items schedules a local iOS notification before it expires—nothing passes through a server. You can export a full backup file (including items, categories, photos, achievements, and skin settings) from the Profile tab at any time.',
            zh: '只要给物品填上保修截止日期，App 就会在设备本地安排 iOS 通知提醒，不经过服务器。换手机或想存档时，可以在「我的」里随时导出包含物品、分类、照片、成就和皮肤设置的完整备份文件。',
          },
        },
        {
          question: {
            en: 'How does Yado Items connect with Yado Asset?',
            zh: `芽豆有物和${YADOA_NAME.zh}有什么联动？`,
          },
          answer: {
            en: 'If you use both apps with the same Yado account (US server), you can optionally authorize data linkage inside Yado Asset so your held item valuation appears on the Yado Asset accounts screen and counts toward net worth. Linkage is off by default and only shares aggregate totals and item counts—never item names, photos, categories, or notes.',
            zh: `如果你用同一个芽豆账号同时使用芽豆有物和${YADOA_NAME.zh}，可以在${YADOA_NAME.zh}的「数据联动」中主动授权，把你的持有物品估值显示在账户页并计入净资产。该功能默认关闭，授权后只读取购入价合计与件数，绝不读取物品名称、照片、分类或备注明细，且随时可取消授权。`,
          },
        },
      ],
    },
  },
  {
    slug: 'yadov',
    codename: 'yadoV',
    // 英文名和 App、法律文档一致（大写 Y）
    name: { en: 'Yado Vault', zh: '芽豆空间' },
    status: 'now-showing',
    // App 深色外观的陶土色（yadoV Assets.xcassets/Clay）：只用在「这是你的」的时刻
    accent: '#D58B6C',
    platform: 'iOS 18+',
    year: 2026,
    series: { appStoreId: '6844404373' },
    kind: { en: 'Private photo & video vault', zh: '加密私密相册 · 隐藏照片视频' },
    logline: {
      en: "A space only you can open. Not even your phone's passcode gets in.",
      zh: '只有你打得开的空间。锁屏密码也不行。',
    },
    page: {
      // App 深色外观的纸色、卡片色、墨色（yadoV Assets.xcassets/Paper、Surface、Ink）；卡片靠一圈细线分开。
      // 图标的底是暖褐色（yadoV AppIcon.icon 深色那一套），中文标题照 App 用苹方
      theme: { paper: '#1A1916', surface: '#24231F', ink: '#ECE7DC', lines: 'fine', icon: '#3B2B24', zhTitles: 'sans' },
      format: { en: 'iPhone · iPad', zh: 'iPhone · iPad' },
      account: {
        en: 'No account · encrypted on this device, optionally in your own iCloud',
        zh: '不用账号 · 加密存在本机，可选你自己的 iCloud',
      },
      highlights: [
        {
          title: { en: "Your phone's passcode won't open it", zh: '锁屏密码打不开' },
          body: {
            en: 'The Hidden album and locked apps open with the passcode. Yado Vault has a password of its own, and Face ID only works on top of it. Once inside, you see your spaces first, not your photos.',
            zh: '系统的「已隐藏」相簿、上了锁的 App，知道锁屏密码就能打开。芽豆空间有自己的密码，面容 ID 只是在它之上的方便。打开后先看到的是空间，不是照片。',
          },
          // 和 App 首页的样子一样：三个空间，只有名字和张数（yadoV docs/ui/home-dark.png）
          still: {
            kind: 'vault',
            caption: { en: 'Demo — Unlock', zh: '演示 — 解锁' },
            prompt: { en: 'Enter Password', zh: '输入密码' },
            title: { en: 'Spaces', zh: '空间' },
            summary: { en: '3 spaces · Only on this iPhone', zh: '3 个空间 · 只在这台手机上' },
            spaces: [
              { name: { en: 'Photos', zh: '照片' }, count: { en: '13 photos, 2 videos', zh: '13 张照片、2 段视频' } },
              { name: { en: 'Travel', zh: '旅行' }, count: { en: '4 photos', zh: '4 张照片' } },
              { name: { en: 'IDs', zh: '证件' }, count: { en: '2 photos', zh: '2 张照片' } },
            ],
          },
        },
        {
          title: { en: 'No account, no servers of ours', zh: '不用账号，不连我们的服务器' },
          body: {
            en: 'Photos and videos are encrypted on the phone, and iCloud, if you turn it on, only ever holds the encrypted copy. No sign-in, no ads, no data collected.',
            zh: '照片和视频在手机上加密存放；开了 iCloud，传上去的也只有密文。不登录、没有广告，也不收集任何数据。',
          },
        },
        {
          title: { en: 'Checked on import, restorable after delete', zh: '存进来先核对，删掉能恢复' },
          body: {
            en: 'Each import is read back and checked before it counts, and anything you delete goes to Recently Deleted first. Whatever is inside, you can always view and save back to Photos, paid or not.',
            zh: '每一张存进来都读回核对过才算数，删掉的先进最近删除。存进来的东西，付不付费都能看、都能存回系统相册。',
          },
        },
        {
          title: { en: 'Disguise as a wallpaper app', zh: '伪装成壁纸 App' },
          body: {
            en: 'With the Full Version, turn on Disguise and opening the app shows a wallpaper app that really works. Draw a shape only you know, or tap through your own sequence, and the door appears, with Face ID or your password still behind it.',
            zh: '完整版可以打开「伪装」，点开 App 先看到一个真能用的壁纸 App。画对只有你知道的形状，或按你定的顺序点几下，门才出现，门后还是面容 ID 或密码。',
          },
        },
      ],
      behind: {
        title: { en: 'Paper, ink and a touch of clay', zh: '纸色、墨色和一点陶土色' },
        body: {
          en: 'The interface is paper and ink: fine lines, no shadows, no colored icons. Clay appears only in moments that are yours: the key in the icon, the dots as you type your password, the hand-drawn tick that says it is you. This page is drawn in its dark appearance.',
          zh: '界面只有纸色和墨色，靠细线分开，没有阴影，也没有彩色图标。陶土色只出现在属于你的时刻：图标里那把钥匙、输密码时亮起的点、认出是你的那一笔对勾。这一页用的就是它的深色外观。',
        },
      },
      // App Store 上的 8 张 iPhone 截图（英文取自美区，中文是 App Store Connect 里简体中文那一套）
      screenshots: [
        { en: 'Unlock with your password', zh: '输入密码解锁' },
        { en: 'Your spaces', zh: '空间列表' },
        { en: 'Photos by month', zh: '照片按月份排列' },
        { en: 'Viewing a photo', zh: '查看照片' },
        { en: 'Disguise: opens to a wallpaper', zh: '伪装：打开先看到壁纸' },
        { en: 'Disguise settings', zh: '伪装设置' },
        { en: 'Storage: this iPhone only or iCloud', zh: '存储方式：仅本机或 iCloud' },
        { en: 'Recently Deleted', zh: '最近删除' },
      ],
    },
    seo: {
      title: {
        en: 'Yado Vault: Private Photo & Video Vault for iPhone and iPad',
        zh: '芽豆空间 - 加密私密相册，隐藏照片和视频',
      },
      description: {
        en: 'Yado Vault is an encrypted private photo and video vault for iPhone and iPad (iOS 18+). Protected by its own password—not your phone passcode—with AES-256-GCM encryption via Apple CryptoKit, zero accounts or Yado servers, optional encrypted iCloud sync, and an optional working wallpaper app disguise.',
        zh: '芽豆空间（Yado Vault）是一款面向 iPhone 和 iPad（iOS 18+）的独立密码加密私密相册。手机锁屏密码打不开它，采用系统原生 AES-256-GCM 加密，无账号、无开发者服务器、无广告无追踪；可选加密同步至你自己的 iCloud，还支持伪装成真能用的壁纸 App。',
      },
      category: 'UtilitiesApplication',
      alternateNames: ['Yado Vault', '芽豆空间', '芽豆空間', 'yadoV'],
      features: {
        en: [
          'Independent vault password—your iPhone or iPad lock-screen passcode cannot open it; optional Face ID on top',
          'Per-item AES-256-GCM encryption using Apple native CryptoKit and CommonCrypto; decrypted only in memory while viewing',
          'Zero account, zero Yado servers, zero ads, zero analytics, and zero third-party SDKs',
          'Multiple encrypted spaces supporting photos, videos, and Live Photos, with read-back verification on import and Recently Deleted protection',
          'Optional iCloud storage in your own private CloudKit database—photos, videos, space names and keys are encrypted on device before upload, so neither Apple nor the developer can see them (a few sync details such as item type and deletion time stay unencrypted)',
          'Optional Disguise mode: opens as a working wallpaper app until you draw your secret shape or tap your chosen sequence',
          'Viewing, exporting, saving back to Photos, and deleting anything already stored is always free',
        ],
        zh: [
          '独立密码保护：手机锁屏密码和 Apple 账号密码都打不开，面容 ID 只是在独立密码之上的便捷解锁',
          '每项独立密钥的 AES-256-GCM 加密，仅使用 Apple 原生 CryptoKit / CommonCrypto，查看时只在内存解密',
          '没有账号、没有我们的服务器、没有广告、没有统计与崩溃上报、没有任何第三方 SDK',
          '支持多个加密空间与照片、视频、实况照片；每次导入均读回核对，删除先进「最近删除」',
          '可选开启你自己的 iCloud 私有数据库存储或同步，照片、视频、空间名和密钥都在本机加密后才上传，开发者与 Apple 都看不到内容（是照片还是视频、删除时间等少量同步信息不加密）',
          '可选「伪装」模式：打开先是一个真能用的壁纸 App，画出设定形状或按顺序点几下才出现解锁入口',
          '无论免费版还是完整版，查看、播放、导出和存回系统相册永远不收费',
        ],
      },
      syncBoundary: {
        en: 'No account and no Yado servers. Encrypted on-device (AES-256-GCM); optional sync uses only your own Apple iCloud private database (CloudKit), encrypted on device before upload.',
        zh: '无账号、无芽豆服务器。本机 AES-256-GCM 加密存放；可选同步仅使用你自己的 Apple iCloud 私有数据库（CloudKit），上传前已在本机加密。',
      },
      updated: '2026-12-17',
      faqs: [
        {
          question: {
            en: 'Why use Yado Vault instead of the iPhone Hidden album or Face ID app lock?',
            zh: 'iPhone 自带「已隐藏」相簿和 App 锁，为什么还需要芽豆空间？',
          },
          answer: {
            en: 'iOS Hidden albums and locked apps fall back to your device passcode—anyone who knows your lock-screen passcode can open them. Yado Vault uses its own independent password that protects the encryption master key, and opening the vault shows a clean list of spaces rather than immediately flashing photos on screen.',
            zh: '系统的「已隐藏」相簿和 App 锁，只要知道手机锁屏密码就能直接打开。芽豆空间使用与锁屏密码无关的独立密码保护加密主密钥，锁屏密码打不开它；而且解锁后先看到的是空间名称和数量，不会一进门就满屏露出照片。',
          },
        },
        {
          question: {
            en: 'How are my photos and videos encrypted, and do you have a server?',
            zh: '照片和视频怎么加密？芽豆有服务器吗？',
          },
          answer: {
            en: 'Every photo, video, Live Photo, and space name is encrypted on import with its own random key using Apple native frameworks (CryptoKit and CommonCrypto: AES-256-GCM, PBKDF2-HMAC-SHA256) and decrypted only in memory when viewed. Yado Vault has no accounts, no developer servers, no ads, and no third-party SDKs—we cannot see or access your content.',
            zh: '每张照片、视频、实况照片和空间名称在导入时就用各自的随机密钥加密，只使用 Apple 系统自带的 CryptoKit 与 CommonCrypto（AES-256-GCM、PBKDF2-HMAC-SHA256），查看时只在内存里解密。芽豆空间没有账号、没有我们的服务器、没有广告、也没有任何第三方 SDK，我们看不到也拿不到你的任何内容。',
          },
        },
        {
          question: {
            en: 'How does optional iCloud sync work?',
            zh: '可选的 iCloud 同步安全吗？Apple 能看到我的照片吗？',
          },
          answer: {
            en: 'iCloud is off by default (on-device only). If you turn it on, encrypted photos, videos, space names, and your password-protected keybag are stored in your own Apple account private CloudKit database. Because encryption happens on your device before upload, neither Apple nor the developer can read your media.',
            zh: 'iCloud 默认关闭（仅存在本机）。你主动打开后，已加密的照片、视频、空间名和受密码保护的钥匙包会存进你自己 Apple 账号的 iCloud 私有数据库（CloudKit）。因为上传前已经在本机加密，Apple 和开发者都看不到里面的内容。',
          },
        },
        {
          question: {
            en: 'What happens if I forget my password?',
            zh: '忘了密码怎么办？开发者能帮我找回吗？',
          },
          answer: {
            en: 'When you set your password, Yado Vault generates a Recovery Key on your device for you to write down and keep safe. You can reset your password using that Recovery Key (or after unlocking with Face ID if still active on the same device). Neither Yado nor Apple stores your password or Recovery Key—if both are lost and Face ID cannot unlock the vault, the contents cannot be recovered.',
            zh: '设置密码时，App 会在本机生成一串恢复密钥供你抄写保管。忘记密码时可以用恢复密钥重设密码（如果这台设备的面容 ID 仍有效，也可面容解锁后重设）。开发者和 Apple 都不保存你的密码和恢复密钥，因此如果密码和恢复密钥同时丢失且面容 ID 无法使用，空间内容将无法找回。',
          },
        },
        {
          question: {
            en: 'How does Disguise mode work?',
            zh: '「伪装」模式是怎么工作的？',
          },
          answer: {
            en: 'When Disguise is enabled, opening Yado Vault displays a genuinely usable wallpaper app. Only when you draw your custom secret shape or tap through your chosen sequence does the unlock screen appear—still protected by Face ID or your independent password. Your secret gesture and sequence are stored only in this device Keychain and never enter backups or iCloud.',
            zh: '开启「伪装」后，点开 App 先呈现一个真能用的壁纸 App。只有画出你设定的秘密形状，或按你设定的顺序操作，才会呼出解锁界面，后面依然需要面容 ID 或独立密码。秘密手势和顺序只存在本机钥匙串里，不进备份也不进 iCloud。',
          },
        },
        {
          question: {
            en: 'What is included in the free tier vs. the full version, and what if I cancel?',
            zh: '免费版和完整版有什么区别？取消订阅后照片会锁住吗？',
          },
          answer: {
            en: 'The free version works forever with 1 space, up to 10 photos and 10 videos (excluding Recently Deleted), password unlock, on-device storage, and 7-day Recently Deleted retention. The full version (monthly/yearly subscription or one-time lifetime purchase) removes those limits and unlocks Live Photos, Face ID, iCloud sync/storage, Disguise mode, and custom retention. If a subscription ends or is canceled, your stored items are never locked: you can always view, play, export, save back to Photos, restore from Recently Deleted, and download from iCloud for free.',
            zh: '免费版可一直免费使用：1 个空间、照片 10 张、视频 10 段（不含最近删除）、密码解锁、仅本机存储、最近删除保留 7 天。完整版（月付/年付订阅或终身买断）解除上述限制，并解锁实况照片、面容 ID、iCloud 同步与存储、伪装模式和自定义最近删除保留期。即使订阅到期或取消，你已经存进去的内容绝不会被锁住——查看、播放、导出、存回系统相册、恢复最近删除和从 iCloud 下载回来永远免费。',
          },
        },
        {
          question: {
            en: 'Does Yado Vault support iPad?',
            zh: '支持 iPad 吗？',
          },
          answer: {
            en: 'Yes. Yado Vault supports both iPhone and iPad (with wide-screen two-column layout on iPad) running iOS / iPadOS 18 or later.',
            zh: '支持。芽豆空间原生适配 iPhone 和 iPad（iPad 支持宽屏两栏布局），需要 iOS / iPadOS 18 或更高版本。',
          },
        },
      ],
    },
  },
  {
    slug: 'yadol',
    codename: 'yadoL',
    name: { en: 'yadoL', zh: '撸了么' },
    status: 'production',
    accent: '#C96442',
    platform: 'iOS',
    year: 2026,
  },
  {
    slug: 'yador',
    codename: 'yadoR',
    name: { en: 'yadoR', zh: '准备度' },
    status: 'production',
    accent: '#88E0CD',
    platform: 'iOS 27+ · watchOS 27+',
    year: 2026,
  },
];

export const featuredProduct = PRODUCTS.find((p) => p.featured);

/** 产品页挂在作品章下面：/works/yadoa/ */
export function productPath(product: Product): string {
  return `/works/${product.slug}/`;
}

/** 产品常见问题与规格页：/works/yadoa/faq/ */
export function productFaqPath(product: Product): string {
  return `/works/${product.slug}/faq/`;
}

/** 产品专属社交分享卡片图路径 */
export function productOgImage(product: Product): string {
  return `/og/${product.slug}.png`;
}

/** App Store 下载页链接（仅在上架并填写 series.appStoreId 后存在） */
export function appStoreUrl(appStoreId: string): string {
  return `https://apps.apple.com/app/id${appStoreId}`;
}

/** 某个产品的 App Store 下载页链接；还没填 series.appStoreId 时为 undefined */
export function productStoreUrl(product: Pick<Product, 'series'>): string | undefined {
  return product.series?.appStoreId ? appStoreUrl(product.series.appStoreId) : undefined;
}

/**
 * 片单上的作品：主推之外的其余作品。
 * 海报墙不公开时，其中有产品页的露出海报（点进产品页），其余只占一个空白海报位。
 */
export const slateProducts = PRODUCTS.filter((p) => !p.featured);

/**
 * 各 App「更多芽豆产品」里能看到的产品：打了 `series` 且已经对外（即将上架或已上架）。
 * 还在开发的产品即使打了 `series` 也不下发，和 `SLATE_PUBLIC` 不露片名是同一个意思。
 */
export const seriesProducts = PRODUCTS.filter(
  (p): p is Product & { series: SeriesListing; status: PublicStatus } => !!p.series && isPublicStatus(p.status),
);

export const productsWithPage = PRODUCTS.filter((p): p is Product & { page: ProductPage } => !!p.page);

export const productsWithFaq = PRODUCTS.filter(
  (p): p is Product & { page: ProductPage; seo: ProductSeo } => !!p.page && !!p.seo && p.seo.faqs.length > 0,
);

/** 首页正片里的产品：有产品页的一个一个镜头，主推在前，其余按 PRODUCTS 的顺序跟在后面 */
export const filmProducts = [...productsWithPage].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));

/** 产品页底部的「下一个 App」：PRODUCTS 里排在后面、也有产品页的那一个；没有就是 undefined（链到作品章的空白海报位） */
export function nextWithPage(product: Product): (Product & { page: ProductPage }) | undefined {
  const at = PRODUCTS.indexOf(product);
  return productsWithPage.find((p) => PRODUCTS.indexOf(p) > at);
}
