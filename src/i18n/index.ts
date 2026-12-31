/**
 * 多语言：英文在根路径，中文在 /zh/。
 * 所有用户可见文字都在这里，zh 的类型由 en 推出，少一个键就编译不过。
 */

export const LOCALES = ['en', 'zh'] as const;
export type Lang = (typeof LOCALES)[number];

/** 双语字段，用在产品数据这类跟内容走的地方 */
export type L10n = Record<Lang, string>;

export const htmlLang: Record<Lang, string> = { en: 'en', zh: 'zh-CN' };

/**
 * 生成带语言前缀的站内路径。
 * @param lang 目标语言
 * @param path 不带语言前缀的路径，以 / 开头和结尾，例如 `/works/yadoa/`
 */
export function href(lang: Lang, path = '/'): string {
  return lang === 'en' ? path : `/zh${path}`;
}

/** The other language: the original title, the language switch */
export function otherLang(lang: Lang): Lang {
  return lang === 'en' ? 'zh' : 'en';
}

const en = {
  site: {
    /** 页面标题末尾的品牌：`关于 Yado — 独立 iOS 开发者 | 芽豆系列` */
    title: 'Yado',
    /** og:site_name */
    name: 'Yado Apps',
    homeTitle: 'Yado — Indie iOS Apps: Yado Asset, Yado Vault & Yado Items',
    /** 首页的 h1（首屏是开场动画，没有可见标题，读屏和搜索引擎读这一句） */
    h1: 'Yado, indie iOS developer, and the Yado series of iPhone apps',
    description:
      'Yado is an indie iOS developer. This is the official site of the Yado series: Yado Asset, Yado Vault and Yado Items, with product pages, FAQs and privacy policies.',
    homeDescription:
      'Official site of the Yado series by indie iOS developer Yado: Yado Asset (AI voice expense tracker and net worth), Yado Vault (private photo and video vault with its own password) and Yado Items (belongings and cost-per-day tracker).',
  },
  hud: {
    home: 'Yado — home',
    back: 'Back',
    language: 'Language',
    scene: 'Section',
    timecode: 'Scroll position',
    /** 首页第一屏的名字；也是最后一页「回到首页」的标题 */
    prologue: 'Home',
  },
  opening: {
    credit: 'A Yado Production',
    skip: 'Click anywhere to skip',
    replay: 'Replay intro',
    soundOn: 'Sound: On',
    soundOff: 'Sound: Off',
    skipBtn: 'Skip',
  },
  /** HUD 左下角的区块名 */
  scenes: {
    manifesto: 'Intro',
    contents: 'Contents',
    hobbies: 'Hobbies',
    next: 'Next',
    slate: 'More apps',
    credits: 'Credits',
    keyArt: 'Overview',
    specs: 'Specs',
    highlights: 'Features',
    screens: 'Screenshots',
    behind: 'Design',
    release: 'Download',
    faq: 'FAQ',
    blog: 'Notes',
  },
  /** 首页的备用首屏（没有一个产品页时才用） */
  hero: {
    lines: ["Hi, I'm Yado.", 'I make <em>iOS apps</em>.'],
    lede: "I'm an indie developer. This site is about me and the Yado series of apps I make.",
    scroll: 'Scroll',
  },
  chapters: {
    heading: 'Contents',
    reservedTitle: 'More to come',
    reserved: 'Planned',
    reservedNote: 'More sections will be added here.',
    next: 'Next',
    back: 'Back to home',
  },
  /** 404 页：只有一页，英文和中文写在一起（各自一栏） */
  notFound: {
    title: 'Page not found',
    lede: 'This address has no page. It may be mistyped, or the page has moved.',
    home: 'Home',
    works: 'All apps',
  },
  about: {
    labels: { identity: 'Identity', making: 'Making', contact: 'Contact' },
    still: 'Hobby',
  },
  works: {
    title: 'The Yado series',
    lede: 'iOS apps I make as an indie developer: an AI expense tracker, a private photo vault and a tracker for the things you own. Each app has its own page, FAQ and privacy policy.',
  },
  statusCount: (n: number, label: string) => `${label} · ${n}`,
  feature: {
    enter: 'Learn more',
  },
  /** 首页作品前后的两屏（home/Film）：开场把要介绍的几个 App 排成一排，最后再排一次，带上还在开发的 */
  reel: {
    lede: "The iOS apps I've made. Scroll to see each one.",
    total: (n: number) => `The Yado series · ${n} ${n === 1 ? 'app' : 'apps'}`,
    /** 没有还在开发的 App 时，收尾那一屏的标题 */
    done: ["That's all for now."],
  },
  slate: {
    count: (n: number) => [`${numberWord(n)} more ${n === 1 ? 'app is' : 'apps are'} in development.`],
    note: 'Names and details at launch',
    slot: 'In development',
    untitled: 'Unannounced',
  },
  status: {
    development: 'Planned',
    production: 'In development',
    'coming-soon': 'Coming soon',
    'now-showing': 'On the App Store',
  },
  product: {
    /** 页面标题：`Yado Asset FAQ & Features | Yado` */
    faqTitle: (name: string) => `${name} FAQ & Features`,
    specs: {
      platform: 'Platform',
      format: 'Devices',
      status: 'Status',
      year: 'Year',
      account: 'Account',
    },
    behind: 'Design',
    releaseHeading: {
      development: 'Planned.',
      production: 'In development.',
      'coming-soon': 'Coming soon to the App Store.',
      'now-showing': 'Available on the App Store.',
    },
    privacy: 'Privacy policy',
    terms: 'Terms of use',
    faq: 'FAQ & specs',
    faqHeading: 'Frequently asked questions',
    faqBack: 'Back to product',
    faqSpecs: 'At a glance',
    faqFeatures: 'Core capabilities',
    faqLinks: 'More information',
    relatedNotes: 'Related notes',
    allNotes: 'All notes',
    appStore: 'Download on the App Store',
    /** 已上架但中国大陆 App Store 还没有（产品的 notInChinaStore） */
    notInChina: 'Not yet available on the China mainland App Store.',
    /** 截图区块的标题 */
    screensTitle: (name: string) => `${name} screenshots`,
    support: 'Support',
    atLaunch: 'Available at launch',
    testFlight: 'Join the TestFlight beta',
    testFlightStatus: 'TestFlight beta',
    testFlightNote: 'Open the link on your iPhone. You will need the TestFlight app from the App Store.',
    next: 'Next app',
    /** 产品图标的读屏名（KeyArt）：`Yado Asset app icon` */
    iconLabel: (name: string) => `${name} app icon`,
    nextTba: 'More apps in development',
  },
  /** 还没上架的功能（data/upcoming.ts）：标注、说明末尾的一句、括号里的短说法 */
  upcoming: {
    label: (version: string) => `Coming in version ${version}`,
    availableAfter: (version: string) => `Available after updating to version ${version}.`,
    since: (version: string) => `from version ${version}`,
  },
  /** 功能教程页（/works/<产品>/<功能>/，见 data/guides.ts）：区块名、入口和视频说明 */
  guide: {
    /** 产品页功能列表、常见问题里通往教程页的入口 */
    open: 'Setup guide & video',
    video: 'Video',
    /** 视频下面一行：`1:06 · with music` */
    videoNote: (length: string) => `${length} · with music`,
    videoLabel: (name: string) => `${name} tutorial video`,
    noVideo: 'Your browser can’t play this video.',
    where: 'In the app',
    steps: 'Set up',
    faq: 'FAQ',
    download: 'Download',
    back: 'Back to product',
    moreFaq: 'More questions',
  },
  /** 产品页演示「示例物品」（芽豆有物）里的字，和 App 里的说法一致 */
  itemsStill: {
    days: (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`,
    perDay: '/day',
    total: 'Held purchase total',
    status: { 'in-use': 'In use', retired: 'Retired', sold: 'Sold' },
  },
  /** 演示里 App 发的系统通知（product/AppNotice） */
  notice: { now: 'now' },
  /** 产品页演示「订阅概览」（芽豆账本）里的字，和 App 里的说法一致（yadoA Localizable.xcstrings 的 subscription.*） */
  subsStill: {
    /** 演示金额用的货币：英文页美元，中文页人民币 */
    currency: 'USD',
    inDays: (n: number) => (n === 1 ? 'In 1 day' : `In ${n} days`),
    dueToday: 'Due Today',
    monthly: 'Monthly',
    yearly: 'Yearly',
    /** 扣费提醒的通知，和 App 发的同一句话 */
    noticeTitle: 'Subscription Renewing Soon',
    noticeBody: (name: string, date: string, amount: string) => `${name} will charge ${amount} on ${date}.`,
  },
  credits: {
    heading: 'Credits',
    roles: [
      { role: 'Design & development', name: 'Yado' },
      { role: 'Code review', name: 'agentd' },
      { role: 'AI services', name: 'yado_ai' },
    ],
    contact: 'Contact',
    blog: 'Notes',
    blogLabel: 'Dev notes & articles',
    tbc: 'Thanks for stopping by.',
    /** 节日期间页脚多的一句问候（见 data/season.ts） */
    season: 'Merry Christmas & Happy New Year',
  },
  blog: {
    title: 'Notes',
    seoTitle: 'Dev Notes & Articles — Yado',
    description:
      'Product design notes, engineering stories, and privacy architecture behind the Yado series of iOS apps: Yado Asset, Yado Vault, and Yado Items.',
    lede: 'Behind-the-scenes notes on designing and building the Yado series of iOS apps.',
    empty: 'Articles are being prepared and will be published here soon.',
    readMore: 'Read note',
    backToList: 'All notes',
    published: 'Published',
    updated: 'Updated',
    relatedProduct: 'Mentioned in this note',
    viewProduct: 'Product page',
    dateLocale: 'en-US',
  },
  legal: {
    updated: 'Last updated: ',
    effective: 'Effective: ',
    language: '中文',
    docs: { privacy: 'Privacy Policy', sharing: 'Third-Party Sharing', terms: 'Terms of Use' },
    /** 日期格式所用的 BCP 47 语言标签 */
    dateLocale: 'en-US',
  },
};

const zh: typeof en = {
  site: {
    title: '芽豆系列',
    name: '芽豆系列 Yado',
    homeTitle: '芽豆系列 Yado — 独立 iOS App：芽豆账本、芽豆空间、芽豆有物',
    h1: 'Yado，独立 iOS 开发者，和芽豆系列 iPhone App',
    description:
      'Yado 是独立 iOS 开发者。这里是芽豆系列的官网：芽豆账本、芽豆空间、芽豆有物的介绍、常见问题和隐私政策。',
    homeDescription:
      '独立 iOS 开发者 Yado 的芽豆系列官网：芽豆账本（AI 语音记账、多账户净资产）、芽豆空间（独立密码的加密私密相册）、芽豆有物（物品管理与日均成本记录）。',
  },
  hud: {
    home: 'Yado — 首页',
    back: '返回',
    language: '语言',
    scene: '区块',
    timecode: '滚动位置',
    prologue: '首页',
  },
  opening: {
    credit: '芽豆出品 · A Yado Production',
    skip: '点击任意处跳过',
    replay: '重播开场',
    soundOn: '声音：开',
    soundOff: '声音：关',
    skipBtn: '跳过',
  },
  scenes: {
    manifesto: '介绍',
    contents: '目录',
    hobbies: '爱好',
    next: '下一页',
    slate: '更多 App',
    credits: '制作',
    keyArt: '概览',
    specs: '规格',
    highlights: '功能',
    screens: '截图',
    behind: '设计',
    release: '下载',
    faq: '常见问题',
    blog: '笔记',
  },
  hero: {
    lines: ['我是 Yado，', '做 <em>iOS App</em>。'],
    lede: '我是独立开发者。这里有我这个人，和我做的芽豆系列 App。',
    scroll: '向下',
  },
  chapters: {
    heading: '目录',
    reservedTitle: '待更新',
    reserved: '规划中',
    reservedNote: '之后会在这里加新的内容。',
    next: '下一页',
    back: '回到首页',
  },
  notFound: {
    title: '找不到这个页面',
    lede: '这个地址没有页面，可能是输错了，或者页面换了位置。',
    home: '首页',
    works: '全部作品',
  },
  about: {
    labels: { identity: '身份', making: '在做', contact: '联系' },
    still: '爱好',
  },
  works: {
    title: '芽豆系列',
    lede: '我独立开发的 iOS App：AI 语音记账、加密私密相册、个人物品管理。每个 App 都有自己的介绍页、常见问题和隐私政策。',
  },
  statusCount: (n: number, label: string) => `${label} ${n} 个`,
  feature: {
    enter: '了解更多',
  },
  reel: {
    lede: '我做的 iOS App，往下滑一个个看。',
    total: (n: number) => `芽豆系列 · 共 ${n} 个 App`,
    done: ['目前就这些。'],
  },
  slate: {
    count: (n: number) => [`还有${numberWordZh(n)}个 App，`, '正在开发。'],
    note: '名字和介绍在上架前公布',
    slot: '开发中',
    untitled: '未公布',
  },
  status: {
    development: '规划中',
    production: '开发中',
    'coming-soon': '即将上架',
    'now-showing': '已上架',
  },
  product: {
    faqTitle: (name: string) => `${name}常见问题与功能说明`,
    specs: {
      platform: '平台',
      format: '设备',
      status: '状态',
      year: '年份',
      account: '账号',
    },
    behind: '设计',
    releaseHeading: {
      development: '规划中。',
      production: '开发中。',
      'coming-soon': '即将上架 App Store。',
      'now-showing': '已在 App Store 上架。',
    },
    privacy: '隐私政策',
    terms: '用户协议',
    faq: '常见问题与规格',
    faqHeading: '常见问题',
    faqBack: '返回产品页',
    faqSpecs: '概览',
    faqFeatures: '主要功能',
    faqLinks: '相关文档',
    relatedNotes: '相关文章与笔记',
    allNotes: '全部笔记',
    appStore: '前往 App Store 下载',
    notInChina: '中国大陆 App Store 暂未上架。',
    screensTitle: (name: string) => `${name}截图`,
    support: '支持',
    atLaunch: '上架时提供',
    testFlight: '加入 TestFlight 测试',
    testFlightStatus: 'TestFlight 测试中',
    testFlightNote: '在 iPhone 上打开链接，需要先从 App Store 装好 TestFlight。',
    next: '下一个 App',
    iconLabel: (name: string) => `${name} App 图标`,
    nextTba: '更多 App 开发中',
  },
  upcoming: {
    label: (version: string) => `${version} 版推出`,
    availableAfter: (version: string) => `更新到 ${version} 版后可用。`,
    since: (version: string) => `${version} 版起`,
  },
  guide: {
    open: '看设置教程和视频',
    video: '教学视频',
    videoNote: (length: string) => `${length} · 有配乐`,
    videoLabel: (name: string) => `${name}教学视频`,
    noVideo: '这个浏览器播放不了视频。',
    where: '在 App 里',
    steps: '设置步骤',
    faq: '常见问题',
    download: '下载',
    back: '返回产品页',
    moreFaq: '更多常见问题',
  },
  itemsStill: {
    days: (n: number) => `持有 ${n} 天`,
    perDay: '/天',
    total: '持有购入总值',
    status: { 'in-use': '使用中', retired: '已退役', sold: '已售出' },
  },
  notice: { now: '现在' },
  subsStill: {
    currency: 'CNY',
    inDays: (n: number) => `${n} 天后`,
    dueToday: '今天扣',
    monthly: '每月约',
    yearly: '每年约',
    noticeTitle: '订阅即将扣费',
    noticeBody: (name: string, date: string, amount: string) => `「${name}」将在 ${date} 扣费 ${amount}。`,
  },
  credits: {
    heading: '制作',
    roles: [
      { role: '设计与开发', name: 'Yado' },
      { role: '代码审查', name: 'agentd' },
      { role: 'AI 服务', name: 'yado_ai' },
    ],
    contact: '联系',
    blog: '笔记',
    blogLabel: '开发笔记与文章',
    tbc: '感谢来访。',
    season: '圣诞快乐 · 新年快乐',
  },
  blog: {
    title: '开发笔记',
    seoTitle: '开发笔记与产品文章 — 芽豆系列',
    description:
      '芽豆系列独立 iOS 应用（芽豆账本、芽豆空间、芽豆有物）背后的产品设计思考、隐私取舍与工程开发笔记。',
    lede: '记录芽豆系列 iOS App 背后的产品思考、隐私取舍与开发细节。',
    empty: '第一篇开发笔记正在整理中，很快会发布在这里。',
    readMore: '阅读全文',
    backToList: '全部笔记',
    published: '发布于',
    updated: '更新于',
    relatedProduct: '文中提到的产品',
    viewProduct: '查看产品页',
    dateLocale: 'zh-CN',
  },
  legal: {
    updated: '更新日期：',
    effective: '生效日期：',
    language: 'English',
    docs: { privacy: '隐私政策', sharing: '第三方共享清单', terms: '用户协议' },
    dateLocale: 'zh-CN',
  },
};

export const strings: Record<Lang, typeof en> = { en, zh };

export const contact = {
  email: 'yado.support@gmail.com',
  github: { label: 'GitHub', handle: 'YadOwO', url: 'https://github.com/YadOwO' },
} as const;

function numberWord(n: number): string {
  const words = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  return words[n] ?? String(n);
}

function numberWordZh(n: number): string {
  const words = ['零', '一', '两', '三', '四', '五', '六', '七', '八', '九'];
  return words[n] ?? String(n);
}
