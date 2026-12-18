import { getCollection, type CollectionEntry } from 'astro:content';
import { LOCALES, type Lang } from '@/i18n';

/**
 * 官网博客 / 开发笔记：
 * 新增一篇文章 = 在 `src/content/blog/<slug>/` 下放入 `zh.md` 和/或 `en.md`；
 * 路由、列表页、sitemap、Article JSON-LD、llms.txt 与页脚入口都会自动更新，不用改代码。
 */

export type BlogEntry = CollectionEntry<'blog'>;

export interface BlogRef {
  /** 文章 URL slug，例如 `yado-asset-dev-notes` */
  slug: string;
  lang: Lang;
}

export interface BlogPostItem {
  entry: BlogEntry;
  ref: BlogRef;
}

/** 不带语言前缀的文章路径，例如 `/blog/yado-asset-dev-notes/` */
export function blogPath(slug: string): string {
  return `/blog/${slug}/`;
}

/** 从集合 id（`yado-asset-dev-notes/zh`）解析出 slug 与语言 */
export function parseBlogId(id: string): BlogRef {
  const [slug, lang] = id.split('/');
  if (!slug || !LOCALES.includes(lang as Lang)) {
    throw new Error(`博客文章路径应为 <slug>/<en|zh>.md，实际是 ${id}.md`);
  }
  return { slug, lang: lang as Lang };
}

/** 全部已发布（非 draft）的博客文章，按发布日期倒序 */
export async function allBlogPosts(): Promise<BlogPostItem[]> {
  const entries = await getCollection('blog', ({ data }) => !data.draft);
  return entries
    .map((entry) => ({ entry, ref: parseBlogId(entry.id) }))
    .sort((a, b) => b.entry.data.published.getTime() - a.entry.data.published.getTime());
}

/** 指定语言下的全部已发布文章，按发布日期倒序 */
export async function blogEntries(lang: Lang): Promise<BlogPostItem[]> {
  const all = await allBlogPosts();
  return all.filter(({ ref }) => ref.lang === lang);
}

/** 判断某篇文章是否同时存在另一种语言版本（用于控制 HUD 语言切换与 hreflang） */
export async function hasBlogTranslation(slug: string, lang: Lang): Promise<boolean> {
  const all = await allBlogPosts();
  return all.some(({ ref }) => ref.slug === slug && ref.lang === lang);
}

/** 按关联产品 slug 过滤某语言下的文章 */
export async function blogEntriesByProduct(productSlug: string, lang: Lang): Promise<BlogPostItem[]> {
  const list = await blogEntries(lang);
  return list.filter(({ entry }) => entry.data.product === productSlug);
}
