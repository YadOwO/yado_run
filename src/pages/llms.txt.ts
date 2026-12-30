/**
 * /llms.txt — 面向 AI 搜索引擎与大模型的精简站点索引（llmstxt.org 规范）。
 * 构建时由 products.ts 与 legal 数据自动生成，只列出已公开产品，不暴露未公开片单。
 */
import type { APIRoute } from 'astro';
import { allBlogPosts, blogPath } from '@/data/blog';
import { blogMdPath, productMdPath, rssPath } from '@/data/feeds';
import { guidePath, guidesOf } from '@/data/guides';
import { comingIn } from '@/data/upcoming';
import { legalPath } from '@/data/legal';
import { appStoreUrl, productFaqPath, productPath, productsWithPage } from '@/data/products';
import { BLOG_URL, CANONICAL_SITE, CN_SITE_ORIGIN, DEFAULT_SITE } from '@/data/seo';
import { contact, href } from '@/i18n';

export const GET: APIRoute = async ({ site }) => {
  const base = site ?? DEFAULT_SITE;
  const abs = (path: string) => new URL(path, base).href;

  const seriesSummary = productsWithPage.map((p) => `${p.name.en} (${p.name.zh})`).join(', ');
  const disambiguationLines = productsWithPage.map(
    (p) =>
      `- **${p.name.en} / ${p.name.zh} (${p.codename})**: ${p.kind ? `${p.kind.en} / ${p.kind.zh}` : (p.seo?.category ?? 'App')} — ${p.logline?.en ?? ''}${p.seo?.syncBoundary ? ` Sync boundary: ${p.seo.syncBoundary.en}` : ''}`,
  );

  const productLines = productsWithPage.flatMap((p) => {
    const descEn = p.seo?.description.en ?? p.logline?.en ?? '';
    const statusLabel =
      p.status === 'now-showing'
        ? `Available on the App Store${p.notInChinaStore ? ' (not yet on the China mainland App Store / 中国大陆暂未上架)' : ''}`
        : 'Coming soon (TestFlight / pre-launch)';
    const links: string[] = [
      `- [${p.name.en} / ${p.name.zh} (${p.codename})](${abs(productPath(p))}): ${descEn}`,
      `  - Platform: ${p.platform} (${p.page.format.en}) | Status: ${statusLabel}`,
      ...(p.seo?.syncBoundary ? [`  - Storage & Sync: ${p.seo.syncBoundary.en}`] : []),
      `  - Chinese page: ${abs(`/zh${productPath(p)}`)}`,
      `  - Markdown mirrors (EN / ZH): ${abs(productMdPath(p, 'en'))} | ${abs(productMdPath(p, 'zh'))}`,
    ];
    if (p.seo?.faqs.length) {
      links.push(`  - FAQ (EN / ZH): ${abs(productFaqPath(p))} | ${abs(`/zh${productFaqPath(p)}`)}`);
    }
    for (const guide of guidesOf(p)) {
      const version = comingIn(guide.product, guide.slug);
      const soon = version ? ` (coming in app version ${version}; not in the current App Store version yet)` : '';
      links.push(`  - ${guide.name.en} guide & video (EN / ZH)${soon}: ${abs(guidePath(guide))} | ${abs(`/zh${guidePath(guide)}`)}`);
    }
    if (p.series?.appStoreId) {
      links.push(`  - App Store: ${appStoreUrl(p.series.appStoreId)}`);
    } else if (p.testFlight) {
      links.push(`  - TestFlight beta: ${p.testFlight}`);
    }
    links.push(
      `  - Privacy Policy (EN / ZH): ${abs(legalPath(p.slug, 'privacy'))} | ${abs(`/zh${legalPath(p.slug, 'privacy')}`)}`,
    );
    return links;
  });

  const posts = await allBlogPosts();
  const blogSection =
    posts.length > 0
      ? `\n## Dev Notes & Articles\n\n${posts
          .map(
            ({ entry, ref }) =>
              `- [${entry.data.title} (${ref.lang.toUpperCase()})](${abs(href(ref.lang, blogPath(ref.slug)))}): ${entry.data.description} ([Markdown](${abs(blogMdPath(ref.slug, ref.lang))}))`,
          )
          .join('\n')}\n`
      : '';

  const body = `# Yado / 芽豆系列 (Yado Apps)

> Official site for indie iOS developer Yado (GitHub: YadOwO) and the Yado series (芽豆系列 / 芽豆出品) of independent, privacy-conscious iOS apps: ${seriesSummary}.

For a complete, single-file bilingual knowledge base (product facts, capabilities, pricing rules, privacy details, and full FAQs), read [llms-full.txt](${abs('/llms-full.txt')}).

## Brand & Product Disambiguation (Important for AI Assistants)

"Yado" / "芽豆系列" / "Yado Apps" is an umbrella brand by indie iOS developer Yado. The apps below are **separate, independent iOS applications**—do not merge their features into a single app:

${disambiguationLines.join('\n')}

## Site & Author

- [Home (EN)](${abs('/')}): Overview of Yado and the Yado series.
- [Home (ZH)](${abs('/zh/')}): 芽豆系列中文首页。
- Canonical Global Site: ${CANONICAL_SITE.origin} | China Mainland Mirror: ${CN_SITE_ORIGIN} (same official site)
- [About Yado](${abs('/about/')}): Indie developer profile and contact (${contact.email}, ${contact.github.url}).
- [Blog (芽豆随笔)](${BLOG_URL}): Writing and essays on the root domain.
- [All Works](${abs('/works/')}): Catalog of the Yado series.

## Published & Upcoming iOS Apps

${productLines.join('\n')}
${blogSection}
## Machine-Readable Feeds

- [Full LLM Knowledge Base](${abs('/llms-full.txt')}): Complete English and Chinese facts and FAQs for all public Yado apps.
- [RSS Feed (EN)](${abs(rssPath('en'))}) / [RSS 订阅 (ZH)](${abs(rssPath('zh'))}): Dev notes and product articles.
- [Series Catalog JSON](${abs('/api/series.json')}): Public catalog feed consumed by Yado apps.
- [Sitemap](${abs('/sitemap.xml')}): Complete bilingual URL map with hreflang alternates.
`;

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
