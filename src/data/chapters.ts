import { strings, type L10n } from '@/i18n';
import { PRODUCTS, STATUSES } from './products';

/**
 * 章节：整站按章节组织，每一章是一个独立的部分（人物、作品……），首页是正片，每章在里面有一个镜头。
 * 加一个新部分 = 在 CHAPTERS 里加一条 + 在 pages/ 和 pages/zh/ 下加 `<slug>.astro`
 *（或 `<slug>/index.astro`），再在首页正片（home/Film.astro）里给它一个镜头；
 * 下一章、sitemap 会自动跟上。没有全站目录，入口都在页面里。
 */
export interface Chapter {
  /** URL：/about/ */
  slug: string;
  title: L10n;
  logline: L10n;
  /** 首页里指向这一章的按钮上的字 */
  cta: L10n;
  /** 这一章页面的 <title>（后面会接上品牌）和 meta description：写清这一页是什么，带上别人会搜的词 */
  seoTitle: L10n;
  description: L10n;
  /** 目录里列出的小节或概况 */
  contents: L10n[];
}

/** 目录末尾是否留一行「下一章 · 筹备中」 */
export const RESERVE_NEXT_CHAPTER = true;

/** 作品章的概况跟着产品数据走，例如「已上架 2 个 · 开发中 2 个」 */
function worksSummary(): L10n[] {
  return STATUSES.map((status) => [status, PRODUCTS.filter((p) => p.status === status).length] as const)
    .filter(([, n]) => n > 0)
    .map(([status, n]) => ({
      en: strings.en.statusCount(n, strings.en.status[status]),
      zh: strings.zh.statusCount(n, strings.zh.status[status]),
    }));
}

export const CHAPTERS: Chapter[] = [
  {
    slug: 'about',
    title: { en: 'About', zh: '关于我' },
    logline: {
      en: 'Who I am, and my hobbies.',
      zh: '我是谁，以及我的爱好。',
    },
    cta: { en: 'About me', zh: '关于我' },
    seoTitle: { en: 'About Yado — Indie iOS Developer', zh: '关于 Yado — 独立 iOS 开发者' },
    description: {
      en: 'Yado is an indie iOS developer who makes the Yado series of iPhone apps: Yado Asset, Yado Vault and Yado Items. Profile, hobbies and contact.',
      zh: 'Yado 是独立 iOS 开发者，做芽豆系列 iPhone App：芽豆账本、芽豆空间、芽豆有物。这里是简介、爱好和联系方式。',
    },
    contents: [
      { en: 'Profile', zh: '简介' },
      { en: 'Hobbies', zh: '爱好' },
    ],
  },
  {
    slug: 'works',
    title: { en: 'Apps', zh: '作品' },
    logline: {
      en: 'The Yado series: iOS apps for bookkeeping, private photos and the things you own.',
      zh: '芽豆系列：记账、私密相册和物品管理的 iOS App。',
    },
    cta: { en: 'All apps', zh: '全部作品' },
    seoTitle: {
      en: 'The Yado Series — iPhone Apps by Yado',
      zh: '芽豆系列全部 App — 记账、私密相册、物品管理',
    },
    description: {
      en: 'All apps in the Yado series by indie developer Yado: Yado Asset (AI voice expense tracker), Yado Vault (private photo and video vault) and Yado Items (belongings and cost-per-day tracker), plus apps in development.',
      zh: '独立开发者 Yado 的芽豆系列全部 App：芽豆账本（AI 语音记账）、芽豆空间（加密私密相册）、芽豆有物（物品管理与日均成本），以及正在开发的新 App。',
    },
    contents: worksSummary(),
  },
];

/** 章节编号：01 */
export function chapterNo(slug: string): string {
  const i = CHAPTERS.findIndex((c) => c.slug === slug);
  return String(i + 1).padStart(2, '0');
}

export function chapterPath(chapter: Chapter): string {
  return `/${chapter.slug}/`;
}

export function getChapter(slug: string): Chapter {
  const chapter = CHAPTERS.find((c) => c.slug === slug);
  if (!chapter) throw new Error(`Unknown chapter: ${slug}`);
  return chapter;
}

export function nextChapter(slug: string): Chapter | undefined {
  return CHAPTERS[CHAPTERS.findIndex((c) => c.slug === slug) + 1];
}
