/**
 * sitemap 在构建时生成：首页、每一章、每个有产品页的产品、每篇法律文档、以及已发布的博客文章。
 * 加章节、产品页或博客文章后不用再手动维护。
 */
import type { APIRoute } from 'astro';
import { allBlogPosts, blogPath } from '@/data/blog';
import { CHAPTERS, chapterPath } from '@/data/chapters';
import { legalPaths } from '@/data/legal';
import { productFaqPath, productPath, productsWithFaq, productsWithPage } from '@/data/products';
import { LOCALES, href, htmlLang, type Lang } from '@/i18n';

export const GET: APIRoute = async ({ site }) => {
  const paths = [
    '/',
    ...CHAPTERS.map(chapterPath),
    ...productsWithPage.map(productPath),
    ...productsWithFaq.map(productFaqPath),
    ...(await legalPaths()),
  ];
  const base = site ?? new URL('https://my.yado1225.top');
  const abs = (path: string) => new URL(path, base).href;
  const lastmod = new Date().toISOString().slice(0, 10);

  const buildUrl = (loc: string, mod: string, alternates: string[]) =>
    `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${mod}</lastmod>\n${alternates.join('\n')}\n  </url>`;

  const urls = paths.flatMap((path) =>
    LOCALES.map((lang) => {
      const alternates = [
        ...LOCALES.map(
          (alt) => `    <xhtml:link rel="alternate" hreflang="${htmlLang[alt]}" href="${abs(href(alt, path))}" />`,
        ),
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(href('en', path))}" />`,
      ];
      return buildUrl(abs(href(lang, path)), lastmod, alternates);
    }),
  );

  // 有已发布博客文章时自动纳入列表页与文章页（支持单语或双语文章，不输出指向 404 的 hreflang）
  const posts = await allBlogPosts();
  if (posts.length > 0) {
    const blogLangs = LOCALES.filter((lang) => posts.some(({ ref }) => ref.lang === lang));
    for (const lang of blogLangs) {
      const alternates =
        blogLangs.length === LOCALES.length
          ? [
              ...LOCALES.map(
                (alt) =>
                  `    <xhtml:link rel="alternate" hreflang="${htmlLang[alt]}" href="${abs(href(alt, '/blog/'))}" />`,
              ),
              `    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(href('en', '/blog/'))}" />`,
            ]
          : [`    <xhtml:link rel="alternate" hreflang="${htmlLang[lang]}" href="${abs(href(lang, '/blog/'))}" />`];
      urls.push(buildUrl(abs(href(lang, '/blog/')), lastmod, alternates));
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
        const postMod = (entry.data.updated ?? entry.data.published).toISOString().slice(0, 10);
        const alternates =
          langs.length === LOCALES.length
            ? [
                ...LOCALES.map(
                  (alt) =>
                    `    <xhtml:link rel="alternate" hreflang="${htmlLang[alt]}" href="${abs(href(alt, path))}" />`,
                ),
                `    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(href('en', path))}" />`,
              ]
            : [`    <xhtml:link rel="alternate" hreflang="${htmlLang[lang]}" href="${abs(href(lang, path))}" />`];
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
