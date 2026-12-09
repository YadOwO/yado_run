import type { L10n } from '@/i18n';

/**
 * 片单：芽豆系列的全部作品。
 * 加一个产品 = 在 PRODUCTS 里加一条；状态一改，全站的标签、按钮、排序跟着变。
 */

/** 产品阶段，对应影片的制作状态；数组顺序就是作品章概况里的显示顺序 */
export const STATUSES = ['now-showing', 'coming-soon', 'production', 'development'] as const;
export type Status = (typeof STATUSES)[number];

/** 已经对外的阶段（即将上映、已上映）：状态标签的圆点会呼吸，也只有这些会进各 App 的「更多芽豆产品」 */
export const PUBLIC_STATUSES = ['coming-soon', 'now-showing'] as const satisfies readonly Status[];
export type PublicStatus = (typeof PUBLIC_STATUSES)[number];
export function isPublicStatus(status: Status): status is PublicStatus {
  return (PUBLIC_STATUSES as readonly Status[]).includes(status);
}

export interface Highlight {
  title: L10n;
  body: L10n;
}

/**
 * 剧照：在产品页的底色和墨色上，把一个核心动作演一遍；有了真实截图后可换成图片。
 * 每个产品演的动作不同，用 kind 区分，产品页按它挑组件（components/product/）。
 */
export type Still = VoiceStillData | ItemsStillData | VaultStillData;

/** 语音记账（芽豆资产）：一句话写出来，记成几笔账 */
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
   * 线条：hand 是账簿上随手画的墨线（components/ink/，芽豆资产），
   * fine 是平整的直细线（芽豆有物的卡片和分隔线就是这样）。照着 App 自己的样子选。
   */
  lines: 'hand' | 'fine';
  /**
   * App 深色图标的底色（渐变左上那一档）。不填就用卡片色往墨色提一点，是石墨色（芽豆资产、芽豆有物的图标就是这样）；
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
  still?: Still;
  highlights: Highlight[];
  behind: { title: L10n; body: L10n };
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
  logline?: L10n;
  /** 首页“即将上映”位 */
  featured?: boolean;
  /** 有了独立产品页才填 */
  page?: ProductPage;
  /** TestFlight 公开测试的邀请链接；填了产品页就给出「加入测试」的入口，上架后删掉 */
  testFlight?: string;
  /** 填了才会出现在各 App 的「更多芽豆产品」里，见 `seriesProducts` */
  series?: SeriesListing;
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
 * false：作品章片单只显示“另有 N 部作品拍摄中”，有了产品页的作品露出海报，其余是空白海报位，不露片名。
 */
export const SLATE_PUBLIC = false;

export const PRODUCTS: Product[] = [
  {
    slug: 'yadoa',
    codename: 'yadoA',
    name: { en: 'yado Assets', zh: '芽豆资产' },
    status: 'coming-soon',
    accent: '#F0674C',
    platform: 'iOS 18+',
    year: 2026,
    featured: true,
    series: {},
    testFlight: 'https://testflight.apple.com/join/jNjBZY3c',
    logline: {
      en: "A ledger that listens. Say it once, and it's written down.",
      zh: '会听话的账本。说一句话，账就记好了。',
    },
    page: {
      theme: { paper: '#101112', surface: '#1B1C1E', ink: '#F2EFE7', lines: 'hand' },
      format: { en: 'iPhone', zh: 'iPhone' },
      account: {
        en: 'On-device first · one yado account across the series',
        zh: '先在本机用 · 芽豆系列共用一个账号',
      },
      still: {
        kind: 'voice',
        caption: { en: 'Still 01 — Voice entry', zh: '剧照 01 — 语音记账' },
        heard: { en: '“Lunch 32, taxi 28”', zh: '「午饭 32，打车 28」' },
        done: { en: '2 entries logged', zh: '已记 2 笔' },
        rows: [
          { label: { en: 'Lunch', zh: '午饭' }, category: { en: 'Dining', zh: '餐饮' }, amount: '−32.00' },
          { label: { en: 'Taxi', zh: '打车' }, category: { en: 'Transport', zh: '交通' }, amount: '−28.00' },
        ],
      },
      highlights: [
        {
          title: { en: 'Say it once.', zh: '说一句，就记好。' },
          body: {
            en: '“Lunch 32, taxi 28.” One sentence becomes two entries. The AI writes them down; you only glance.',
            zh: '「午饭 32，打车 28」，一句话记成两笔。AI 负责写，你只需要看一眼。',
          },
        },
        {
          title: { en: 'The home screen is the ledger.', zh: '首页就是账本。' },
          body: {
            en: 'Open it and write. No menus, no hunting for a plus button.',
            zh: '打开就能记，不用找入口，也不用先填表。',
          },
        },
        {
          title: { en: 'Built around accounts.', zh: '以账户为中心。' },
          body: {
            en: "See what's left in every account first — and why each balance changed.",
            zh: '先看每个账户还剩多少，每一笔余额变化都说得清楚。',
          },
        },
      ],
      behind: {
        title: { en: 'Paper and ink.', zh: '纸和墨。' },
        body: {
          en: 'The interface is drawn like a ledger book. Ink lines write themselves in, a bean drops onto the page, and every tap carries a haptic beat timed to the motion.',
          zh: '界面画得像一本账簿：墨线自己写出来，一颗豆子落到纸上，每一次点击都配了与动作同拍的触感。',
        },
      },
    },
  },
  {
    slug: 'yadoi',
    codename: 'yadoI',
    name: { en: 'yado Items', zh: '芽豆有物' },
    status: 'coming-soon',
    accent: '#B9D9F0',
    platform: 'iOS 18+',
    year: 2026,
    series: {},
    testFlight: 'https://testflight.apple.com/join/1AgUyncp',
    logline: {
      en: 'Everything you own, in one place.',
      zh: '你拥有的，都记在这里。',
    },
    page: {
      // App 的默认皮肤「冰川」（yadoI Core/Theme/ThemeCatalog.swift）；卡片平整、分隔是直细线
      theme: { paper: '#06090C', surface: '#11171C', ink: '#EAF2F7', lines: 'fine' },
      format: { en: 'iPhone', zh: 'iPhone' },
      account: {
        en: 'On-device first · one yado account across the series',
        zh: '先在本机用 · 芽豆系列共用一个账号',
      },
      // 和 App 首次引导里的三件示例物品一样（yadoI Features/Onboarding/OnboardingDemoSteps.swift）
      still: {
        kind: 'items',
        caption: { en: 'Still 01 — Sample items', zh: '剧照 01 — 示例物品' },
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
      highlights: [
        {
          title: { en: 'Add it now, fill it in later.', zh: '先记下，以后再补。' },
          body: {
            en: 'Snap a photo or pick an icon to add an item. Price and dates can wait. Photos are cut out on the phone and turned into a sticker.',
            zh: '拍张照或选个图标就能记一件，价格、日期以后再补。照片在手机上抠出主体，做成一张贴纸。',
          },
        },
        {
          title: { en: 'What it costs per day.', zh: '每天花多少，算给你看。' },
          body: {
            en: 'The price divided by the days you have had it. Sold items subtract the sale price. Total spent and how many are still in use, all worked out for you.',
            zh: '买价除以用了多少天，就是每天花多少；卖掉的扣掉售价。购入总额、还在用的有几件，都替你算好。',
          },
        },
        {
          title: { en: 'From bought to gone.', zh: '从买来到离开。' },
          body: {
            en: 'Every item is in use, retired or sold. The timeline lines them up by purchase date, and a reminder comes before a warranty runs out.',
            zh: '每件东西有三种状态：使用中、已退役、已售出。时间轴按购入日期排开，保修快到期会提前提醒。',
          },
        },
      ],
      behind: {
        title: { en: 'Mystery boxes and skins.', zh: '盲盒和皮肤。' },
        body: {
          en: 'Each achievement brings a mystery box. Tear the seal sideways to open it: inside is a skin or a new display for Home. Glacier is the default skin, near-black with ice-blue accents, and it is the one this page is drawn in.',
          zh: '达成成就会收到一个盲盒，横着撕开封条才能拆开，里面是一套皮肤或首页的新展台。冰川是默认的那一套：近黑的底色，冰蓝的强调色，这一页用的就是它。',
        },
      },
    },
  },
  {
    slug: 'yadov',
    codename: 'yadoV',
    // 英文名和 App、法律文档一致（大写 Y）
    name: { en: 'Yado Vault', zh: '芽豆空间' },
    status: 'coming-soon',
    // App 深色外观的陶土色（yadoV Assets.xcassets/Clay）：只用在「这是你的」的时刻
    accent: '#D58B6C',
    platform: 'iOS 18+',
    year: 2026,
    series: {},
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
      // 和 App 首页的样子一样：三个空间，只有名字和张数（yadoV docs/ui/home-dark.png）
      still: {
        kind: 'vault',
        caption: { en: 'Still 01 — Unlock', zh: '剧照 01 — 解锁' },
        prompt: { en: 'Enter Password', zh: '输入密码' },
        title: { en: 'Spaces', zh: '空间' },
        summary: { en: '3 spaces · Only on this iPhone', zh: '3 个空间 · 只在这台手机上' },
        spaces: [
          { name: { en: 'Photos', zh: '照片' }, count: { en: '13 photos, 2 videos', zh: '13 张照片、2 段视频' } },
          { name: { en: 'Travel', zh: '旅行' }, count: { en: '4 photos', zh: '4 张照片' } },
          { name: { en: 'IDs', zh: '证件' }, count: { en: '2 photos', zh: '2 张照片' } },
        ],
      },
      highlights: [
        {
          title: { en: "Your phone's passcode won't open it.", zh: '锁屏密码打不开。' },
          body: {
            en: 'The Hidden album and locked apps open with the passcode. Yado Vault has a password of its own, and Face ID only works on top of it. Once inside, you see your spaces first, not your photos.',
            zh: '系统的「已隐藏」相簿、上了锁的 App，知道锁屏密码就能打开。芽豆空间有自己的密码，面容 ID 只是在它之上的方便。打开后先看到的是空间，不是照片。',
          },
        },
        {
          title: { en: 'No account. No server of ours.', zh: '没有账号，不连我们的服务器。' },
          body: {
            en: 'Photos and videos are encrypted on the phone, and iCloud, if you turn it on, only ever holds the encrypted copy. No sign-in, no ads, no data collected.',
            zh: '照片和视频在手机上加密存放；开了 iCloud，传上去的也只有密文。不登录、没有广告，也不收集任何数据。',
          },
        },
        {
          title: { en: 'It never loses a photo.', zh: '一张照片都不会丢。' },
          body: {
            en: 'Each import is read back and checked before it counts, and anything you delete goes to Recently Deleted first. Whatever is inside, you can always view and save back to Photos, paid or not.',
            zh: '每一张存进来都读回核对过才算数，删掉的先进最近删除。存进来的东西，付不付费都能看、都能存回系统相册。',
          },
        },
        {
          title: { en: 'Or it can look like a wallpaper app.', zh: '门前也可以是一个壁纸 App。' },
          body: {
            en: 'Turn on Disguise and opening the app shows a wallpaper app that really works. Draw a shape only you know, or tap through your own sequence, and the door appears, with Face ID or your password still behind it.',
            zh: '打开「伪装」，点开 App 先看到一个真能用的壁纸 App。画对只有你知道的形状，或按你定的顺序点几下，门才出现，门后还是面容 ID 或密码。',
          },
        },
      ],
      behind: {
        title: { en: 'Clay is only for what is yours.', zh: '陶土色只给属于你的。' },
        body: {
          en: 'The interface is paper and ink: fine lines, no shadows, no colored icons. Clay appears only in moments that are yours: the key in the icon, the dots as you type your password, the hand-drawn tick that says it is you. This page is drawn in its dark appearance.',
          zh: '界面只有纸色和墨色，靠细线分开，没有阴影，也没有彩色图标。陶土色只出现在属于你的时刻：图标里那把钥匙、输密码时亮起的点、认出是你的那一笔对勾。这一页用的就是它的深色外观。',
        },
      },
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

/**
 * 片单上的作品：主推之外、还没上映的。
 * 海报墙不公开时，其中有产品页的露出海报（点进产品页），其余只占一个空白海报位。
 */
export const slateProducts = PRODUCTS.filter((p) => !p.featured && p.status !== 'now-showing');

/**
 * 各 App「更多芽豆产品」里能看到的产品：打了 `series` 且已经对外（即将上映或已上映）。
 * 还在开发的产品即使打了 `series` 也不下发，和 `SLATE_PUBLIC` 不露片名是同一个意思。
 */
export const seriesProducts = PRODUCTS.filter(
  (p): p is Product & { series: SeriesListing; status: PublicStatus } => !!p.series && isPublicStatus(p.status),
);

export const productsWithPage = PRODUCTS.filter((p): p is Product & { page: ProductPage } => !!p.page);

/** 首页正片里的作品：有产品页的一部一个镜头，主推在前，其余按片单顺序跟在后面 */
export const filmProducts = [...productsWithPage].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));

/** 产品页底部的「下一部」：片单顺序里排在后面、也有产品页的那一部；没有就是 undefined（链到片单的空白海报位） */
export function nextWithPage(product: Product): (Product & { page: ProductPage }) | undefined {
  const at = PRODUCTS.indexOf(product);
  return productsWithPage.find((p) => PRODUCTS.indexOf(p) > at);
}
