/**
 * sitemap 在构建时生成：首页、每一章、每个有产品页的产品（含常见问题页和功能教程页）、每篇法律文档、以及已发布的博客文章。
 * 每类页面使用真实内容更新日期作为 `<lastmod>`（法律文档取 frontmatter `updated`、博客取 `updated ?? published`、
 * 产品页取 `products.ts` 的 `seo.updated`，教程页取 `guides.ts` 的 `updated`），避免每次构建全站统一刷成当天日期。
 */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { allBlogPosts, blogPath } from '@/data/blog';
import { CHAPTERS, chapterPath } from '@/data/chapters';
import { guidePath, guidesWithProduct } from '@/data/guides';
import { legalPath, legalPaths, parseLegalId } from '@/data/legal';
import { productFaqPath, productPath, productsWithFaq, productsWithPage } from '@/data/products';
import { CANONICAL_SITE, DEFAULT_SITE } from '@/data/seo';
import { LOCALES, href, htmlLang, type Lang } from '@/i18n';

/** 关于页内容的最近实质更新日期（改动 src/data/about.ts 时顺手更新） */
const ABOUT_UPDATED = '2026-12-14';

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function maxDate(dates: (string | undefined)[], fallback: string): string {
  const valid = dates.filter((d): d is string => Boolean(d)).sort();
  return valid.at(-1) ?? fallback;
}

export const GET: APIRoute = async ({ site }) => {
  const base = site ?? DEFAULT_SITE;
  const abs = (path: string) => new URL(path, base).href;
  // hreflang 统一锚定国际主站，与页面 head 一致；<loc> 仍用当前构建的域名
  const canonicalAbs = (path: string) => new URL(path, CANONICAL_SITE).href;

  const buildUrl = (loc: string, mod: string, alternates: string[]) =>
    `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${mod}</lastmod>\n${alternates.join('\n')}\n  </url>`;

  const bilingualAlternates = (path: string) => [
    ...LOCALES.map(
      (alt) => `    <xhtml:link rel="alternate" hreflang="${htmlLang[alt]}" href="${canonicalAbs(href(alt, path))}" />`,
    ),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${canonicalAbs(href('en', path))}" />`,
  ];

  /** 两种语言都有时输出双语 hreflang（含 x-default），只有一种语言时只指向自己，不输出指向 404 的链接 */
  const alternatesFor = (path: string, langs: readonly Lang[], lang: Lang) =>
    langs.length === LOCALES.length
      ? bilingualAlternates(path)
      : [`    <xhtml:link rel="alternate" hreflang="${htmlLang[lang]}" href="${canonicalAbs(href(lang, path))}" />`];

  // 各法律文档按 (lang, path) 记录真实 frontmatter updated 日期
  const legalDateMap = new Map<string, string>();
  for (const entry of await getCollection('legal')) {
    const ref = parseLegalId(entry.id);
    legalDateMap.set(`${ref.lang}:${legalPath(ref.app, ref.doc)}`, isoDay(entry.data.updated));
  }

  const posts = await allBlogPosts();
  const latestProductDate = maxDate(
    productsWithPage.map((p) => p.seo?.updated),
    ABOUT_UPDATED,
  );
  const latestBlogDate = maxDate(
    posts.map(({ entry }) => isoDay(entry.data.updated ?? entry.data.published)),
    latestProductDate,
  );
  const latestSiteDate = maxDate([latestProductDate, latestBlogDate, ABOUT_UPDATED], ABOUT_UPDATED);

  const staticEntries: { path: string; lastmod: (lang: Lang) => string }[] = [
    { path: '/', lastmod: () => latestSiteDate },
    ...CHAPTERS.map((chapter) => {
      const path = chapterPath(chapter);
      const mod = chapter.slug === 'about' ? ABOUT_UPDATED : latestProductDate;
      return { path, lastmod: () => mod };
    }),
    ...productsWithPage.map((p) => ({
      path: productPath(p),
      lastmod: () => p.seo?.updated ?? latestProductDate,
    })),
    ...productsWithFaq.map((p) => ({
      path: productFaqPath(p),
      lastmod: () => p.seo.updated,
    })),
    ...guidesWithProduct.map(({ guide }) => ({
      path: guidePath(guide),
      lastmod: () => guide.updated,
    })),
    ...(await legalPaths()).map((path) => ({
      path,
      lastmod: (lang: Lang) => legalDateMap.get(`${lang}:${path}`) ?? latestSiteDate,
    })),
  ];

  const urls = staticEntries.flatMap(({ path, lastmod }) => {
    const alternates = bilingualAlternates(path);
    return LOCALES.map((lang) => buildUrl(abs(href(lang, path)), lastmod(lang), alternates));
  });

  // 有已发布博客文章时自动纳入列表页与文章页（支持单语或双语文章，不输出指向 404 的 hreflang）
  if (posts.length > 0) {
    const blogLangs = LOCALES.filter((lang) => posts.some(({ ref }) => ref.lang === lang));
    for (const lang of blogLangs) {
      const langLatest = maxDate(
        posts.filter(({ ref }) => ref.lang === lang).map(({ entry }) => isoDay(entry.data.updated ?? entry.data.published)),
        latestBlogDate,
      );
      const alternates = alternatesFor('/blog/', blogLangs, lang);
      urls.push(buildUrl(abs(href(lang, '/blog/')), langLatest, alternates));
    }

    const bySlug = new Map<string, Partial<Record<Lang, (typeof posts)[number]>>>();
    for (const post of posts) {
      const group = bySlug.get(post.ref.slug) ?? {};
      group[post.ref.lang] = post;
      bySlug.set(post.ref.slug, group);
    }

    for (const [slug, group] of bySlug) {
      const path = blogPath(slug);
      const langs = LOCALES.filter((lang) => !!group[lang]);
      for (const lang of langs) {
        const entry = group[lang]!.entry;
        const postMod = isoDay(entry.data.updated ?? entry.data.published);
        const alternates = alternatesFor(path, langs, lang);
        urls.push(buildUrl(abs(href(lang, path)), postMod, alternates));
      }
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;

  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
