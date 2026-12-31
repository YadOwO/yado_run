import type { L10n, Lang } from '@/i18n';
import { untilShipped } from './upcoming';
import { YADOA_NAME, productsWithPage, type Highlight, type Product, type ProductFaqItem } from './products';

/**
 * 产品的功能教程页：单独讲一个功能怎么开、怎么用，配一段教学视频（芽豆账本的截图记账）。
 * 地址是 /works/<产品>/<slug>/（见 guidePath()），App 里写死了链接，定下来就不能改。
 * 文案以 App 为准：照着 App 的 Localizable.xcstrings 和设置页写，App 改了这里跟着改。
 */
export interface ProductGuide {
  /** 产品的 slug（PRODUCTS 里的那个），页面挂在它的产品页下面 */
  product: string;
  /** 地址最后一段：/works/yadoa/screenshot/ */
  slug: string;
  /** 功能名：面包屑、HUD、产品页和常见问题里的入口都用它 */
  name: L10n;
  /** 功能还是 Beta 时标上 */
  beta?: boolean;
  /** 页面的 <title>（后面会接上品牌）：产品名 + 功能名 + 别人会搜的词 */
  seoTitle: L10n;
  /** 大标题，和 App 里这个功能页的标题一致 */
  title: L10n;
  /** 一段话说清这个功能：标题下面的正文，也是 meta description 和 JSON-LD 的描述（还没上架时用 untilShipped() 包一层） */
  description: L10n;
  /** 在 App 里从哪进 */
  where: L10n;
  video: GuideVideo;
  /** 几种用法（怎么识别），排在步骤前面 */
  options?: { label: L10n; items: Highlight[]; note?: L10n };
  /** 步骤上面的标题 */
  stepsTitle: L10n;
  steps: GuideStep[];
  faqs: ProductFaqItem[];
  /** 内容最近实质更新的日期（YYYY-MM-DD），sitemap 的 lastmod 用它 */
  updated: string;
}

/** 教学视频：中文页放中文版，英文页放英文版，文件在 public/video/ */
export interface GuideVideo {
  src: L10n;
  poster: L10n;
  width: number;
  height: number;
  /** 时长（秒） */
  seconds: number;
  /** 视频上传日期（YYYY-MM-DD），写进 JSON-LD 的 uploadDate；换视频时才改，和教程文字的 updated 分开 */
  uploaded: string;
  /** 视频里有和现在的 App 对不上的地方时，在视频下面说明；重录后删掉 */
  note?: L10n;
}

export interface GuideStep {
  title: L10n;
  body: L10n;
  /** 系统设置里逐级点进去的路径，画成一串小标签（和 App 里一样） */
  path?: Record<Lang, string[]>;
  /** 步骤下面一行小字 */
  note?: L10n;
}

/** 截图记账在 App 里的入口：我的 › 记账设置 › 截图记账（yadoA Features/Profile/BookkeepingSettingsView.swift） */
const SCREENSHOT_WHERE: L10n = {
  en: 'Profile › Bookkeeping › Screenshot Bookkeeping',
  zh: '我的 › 记账设置 › 截图记账',
};

export const GUIDES: ProductGuide[] = [
  {
    // 截图记账：yadoA Features/Shortcuts/ScreenshotShortcutSetupView.swift 和 Localizable.xcstrings 的 shortcut.screenshot.*
    product: 'yadoa',
    slug: 'screenshot',
    name: { en: 'Screenshot Bookkeeping', zh: '截图记账' },
    beta: true,
    seoTitle: {
      en: `Screenshot Bookkeeping in ${YADOA_NAME.en}: Double-Tap iPhone Back Tap & Shortcuts Auto Expense Tracker`,
      zh: `${YADOA_NAME.zh}截屏记账教程：敲两下 iPhone 背面快捷指令自动记账`,
    },
    title: { en: 'Double-tap the back to log a bill', zh: '敲背面两下，截屏自动记账' },
    // 还没上架时末尾自动补一句「更新到 1.5 版后可用」（data/upcoming.ts）
    description: untilShipped({
      en: `Screenshot Bookkeeping (beta, Yado Asset Plus) in ${YADOA_NAME.en}: on a payment screen, double-tap the back of your iPhone (or press the Action button). A 2-action Shortcut captures the screen and logs the payment in the background without saving to Photos or opening the app, then shows a banner notification. Your phone reads it first, and AI helps only when it isn’t sure. Setup takes about a minute.`,
      zh: `${YADOA_NAME.zh}的截屏记账（App 内入口为「截图记账」，Beta，会员功能）：在付款结果页敲两下 iPhone 背面（轻点背面两下，或按操作按钮），通过快捷指令后台自动截屏并记账，不存相册也不用打开 App，结果用通知横幅告诉你。先在手机上识别，拿不准时才交给 AI，只需设置一次，约 1 分钟。`,
    }, 'yadoa', 'screenshot'),
    where: SCREENSHOT_WHERE,
    video: {
      src: { en: '/video/yadoa-screenshot-en.mp4', zh: '/video/yadoa-screenshot-zh.mp4' },
      poster: { en: '/video/yadoa-screenshot-en-poster.jpg', zh: '/video/yadoa-screenshot-zh-poster.jpg' },
      width: 720,
      height: 1280,
      seconds: 66,
      uploaded: '2026-12-20',
      // 视频是 1.5 时录的：入口还是「我的 › 设置」，识别方式还是二选一；1.9 都改了，等重录
      note: {
        en: 'Recorded on an earlier version. For where to find it and how screenshots are read, follow the text on this page. The other steps are the same.',
        zh: '视频录的是旧版：入口和识别方式以本页文字为准，其余步骤一样。',
      },
    },
    options: {
      label: { en: 'How screenshots are read', zh: '怎么识别' },
      items: [
        {
          title: { en: 'Your phone reads it first', zh: '先在手机上识别' },
          body: {
            en: 'Offline, uses no AI points and needs no sign-in. It uses Apple on-device text recognition plus rules. When every detail on a common payment result or bill detail screen is clear, the payment is recorded right away and the screenshot never leaves your phone. It matches accounts by payment method or card last 4 digits, and reuses the category you picked last time for the same merchant.',
            zh: '不联网、不用点数，也不用登录，用系统文字识别在手机上读取。常见的付款结果页和账单详情页，每一项都认准了就直接记，截图不会上传。按付款方式或银行卡尾号自动匹配账户，同一个商家沿用你上次记的分类。',
          },
        },
        {
          title: { en: 'AI helps when unsure', zh: '拿不准时交给 AI' },
          body: {
            en: 'AI fills in only what your phone isn’t sure about, and reads the whole page if it’s unfamiliar, such as receipts or foreign-currency bills. Needs internet and a sign-in. AI points are used only when AI is asked, even if it finds no bill; the app shows how many each time takes, and that round is saved in your local AI chat history. Turn this off and the app asks you instead.',
            zh: '手机认准的不变，AI 只补拿不准的几项；没见过的页面，比如小票、外币账单，由 AI 整张看。要登录、联网。交给 AI 才扣点数，没认出账单也扣；每次扣几点，App 里会写出来，这次的记录也会保存在本机 AI 对话历史里。不想用可以关掉，拿不准时改为弹窗问你。',
          },
        },
      ],
      note: {
        en: 'This is a beta and may misread now and then. You can fix any entry in the app. Turn “Let AI help when unsure” on or off on the Screenshot Bookkeeping page at any time, without adding the shortcut again.',
        zh: '目前是 Beta 版，偶尔会认错，记好的账可以在 App 里改。「拿不准时交给 AI」随时可以在截图记账页开关，不用重新添加快捷指令。',
      },
    },
    stepsTitle: { en: 'Set it up once. It takes about a minute.', zh: '只需设置一次，约 1 分钟' },
    steps: [
      {
        title: { en: 'Add the shortcut', zh: '添加快捷指令' },
        body: {
          en: 'Open the Screenshot Bookkeeping page in the app, tap Add Shortcut, then tap Add Shortcut again in Shortcuts.',
          zh: '在 App 里打开截图记账页，点「立即添加」，再在快捷指令里点「添加快捷指令」。',
        },
        note: { en: `In the app: ${SCREENSHOT_WHERE.en}`, zh: `在 App 里：${SCREENSHOT_WHERE.zh}` },
      },
      {
        title: { en: 'Turn on Back Tap', zh: '设置轻点背面' },
        body: {
          en: 'Open Settings and follow this path, then pick “Yado Asset Screenshot Bookkeeping” under Shortcuts at the bottom of the list. You can also search Settings for “Back Tap”.',
          zh: '打开系统「设置」，按下面的路径进入，在列表最下面的「快捷指令」里选「芽豆账本截图记账」。也可以在「设置」里直接搜「轻点背面」。',
        },
        path: {
          en: ['Settings', 'Accessibility', 'Touch', 'Back Tap', 'Double Tap'],
          zh: ['设置', '无障碍', '触控', '轻点背面', '轻点两下'],
        },
        note: {
          en: 'On an iPhone with the Action button, you can also assign the same shortcut in Settings › Action Button › Shortcut.',
          zh: 'iOS 26 及以前，「无障碍」叫「辅助功能」。有操作按钮的 iPhone，也可以在「设置」›「操作按钮」里选「快捷指令」，绑定同一个快捷指令。',
        },
      },
      {
        title: { en: 'Turn on notifications', zh: '开启通知' },
        body: {
          en: 'Results show up only as a notification that hides after a few seconds; tap it to view the entry. Without notifications you won’t see them, and you’ll have to tap Done in a Shortcuts dialog every time. If they’re off, tap Turn On Notifications on the Screenshot Bookkeeping page.',
          zh: '记了哪一笔，只靠通知告诉你：几秒后自动收起，点一下可以查看。没开通知就收不到，而且每记一笔，都要在快捷指令弹出的框里点「完成」关掉。没开的话，在截图记账页点「开启通知」。',
        },
      },
      {
        title: { en: 'Try it', zh: '试一试' },
        body: {
          en: 'Open a payment screen and double-tap the back. A few seconds later, a banner at the top shows what was recorded.',
          zh: '打开付款结果页，轻点背面两下，几秒后屏幕上方会提示记了哪一笔。',
        },
        note: { en: 'If asked the first time, tap Allow.', zh: '首次运行如询问权限，请点「允许」。' },
      },
    ],
    faqs: [
      {
        question: { en: 'I don’t get a notification. What should I check?', zh: '没收到通知怎么办？' },
        answer: {
          en: 'Open the Screenshot Bookkeeping page. Step 3 shows whether notifications are on. If they are off, tap Turn On Notifications: the app asks for permission, or takes you to Settings if you said no before or if banners are turned off.',
          zh: '打开截图记账页，第 3 步会显示通知开没开。没开就点「开启通知」：没问过的会直接弹出系统询问，以前拒绝过或者横幅关着的，会带你去系统设置里打开。',
        },
      },
      {
        question: { en: 'What if my phone can’t read the screenshot?', zh: '手机认不出来怎么办？' },
        answer: {
          en: 'Your phone reads common payment result and bill detail screens. When it isn’t sure and “Let AI help when unsure” is on, the screenshot goes to AI. When it’s off, a pop-up asks you for the missing detail. If it still can’t be read, you can open the app and record it yourself with the screenshot shown.',
          zh: '手机能认常见的付款结果页和账单详情页。拿不准时，开着「拿不准时交给 AI」就由 AI 接着认；关着就弹窗问你缺的那一项。还是认不出来，可以打开 App 对着截图手动记。',
        },
      },
      {
        question: { en: 'Does it require membership or use AI points?', zh: '需要开通会员吗？扣不扣 AI 点数？' },
        answer: {
          en: 'Screenshot Bookkeeping is part of Yado Asset Plus. Without Plus, each device can try it 10 times for free; only recorded screenshots count. Screenshots your phone can read use no AI points and need no internet or sign-in. Points are used only when a screenshot goes to AI, even if no bill is found (Plus includes 300 AI points every month); the Screenshot Bookkeeping page shows how many points that takes. A screenshot that was already recorded isn’t recorded again and uses no points.',
          zh: '截图记账属于芽豆账本会员功能。不开会员，每台设备也能先免费试 10 次，记成一张才算一次。手机能认准的，不联网、不用登录、不用点数；交给 AI 的才扣点数，没认出账单也扣（会员每月含 300 点），截图记账页会写出每次扣几点。记过的截图不会重复记，也不再扣点。',
        },
      },
      {
        question: { en: 'Do I need to sign in?', zh: '要登录吗？' },
        answer: {
          en: 'Only when a screenshot goes to AI. If you aren’t signed in then, you’ll be asked to open the app and sign in; that screenshot isn’t recorded, so take it again afterwards. The first time, you also need to agree to the AI bookkeeping notice in the app. Screenshots your phone can read need no sign-in.',
          zh: '交给 AI 时才要登录。没登录会请你打开 App 登录，这一张不会记，登录后再截一次。第一次用前，还要先在 App 里同意「AI 记账说明」。手机自己能认准的不用登录。',
        },
      },
      {
        question: { en: 'Where does my screenshot go? Does it save to Photos or trigger when locked?', zh: '截屏会存到相册吗？锁屏误敲或连敲两次会怎样？' },
        answer: {
          en: 'The Shortcut passes the screenshot straight to the app—it is never saved to your Photos library or clipboard. The action requires your iPhone to be unlocked, so a bump in your pocket logs nothing; if the phone is locked, you need to unlock it first. A pixel fingerprint (excluding the status bar) prevents the same screenshot from being logged twice within 24 hours (deleting that entry lets you capture it again). Screenshots your phone can read stay on your phone and are never uploaded. When one goes to AI, the image is sent only to read this payment.',
          zh: '快捷指令把截屏直接传给 App，不会存到系统相册，也不占剪贴板。运行前要求手机已解锁，放在兜里误敲到背面不会记账；手机锁着时要先解锁才会记；跳过顶部状态栏计算的指纹会在 24 小时内防重，同一张付款页连敲两次不会重复记账也不再扣点（删掉那笔流水后可重新记）。隐私方面，手机能认准的截屏只在手机上处理，不会上传；交给 AI 的图片只用来读取这一笔。',
        },
      },
    ],
    updated: '2026-12-31',
  },
];

/** 教程页地址：/works/yadoa/screenshot/（App 写死了链接，不能改） */
export function guidePath(guide: Pick<ProductGuide, 'product' | 'slug'>): string {
  return `/works/${guide.product}/${guide.slug}/`;
}

/** 某个产品的教程页；按 slug 找一个时用 guideOf() */
export function guidesOf(product: Pick<Product, 'slug'>): ProductGuide[] {
  return GUIDES.filter((g) => g.product === product.slug);
}

/** 某个产品的某个教程；写错 slug 直接报错，免得入口悄悄消失 */
export function guideOf(product: Pick<Product, 'slug'>, slug: string): ProductGuide {
  const guide = GUIDES.find((g) => g.product === product.slug && g.slug === slug);
  if (!guide) throw new Error(`没有这个教程页：${product.slug}/${slug}`);
  return guide;
}

/** 要生成页面的教程：产品得有产品页，面包屑和返回才有地方去 */
export const guidesWithProduct = GUIDES.flatMap((guide) => {
  const product = productsWithPage.find((p) => p.slug === guide.product);
  return product ? [{ guide, product }] : [];
});
