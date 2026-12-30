/**
 * /llms-full.txt — 面向 AI 检索与引用的完整双语事实库（产品定位、功能清单、隐私与收费边界、完整 FAQ）。
 * 全部内容由 products.ts 单一事实源构建生成，确保与页面和法律文档一致。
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

  const sections = productsWithPage.map((p) => {
    const seo = p.seo;
    const aliases = seo?.alternateNames.join(', ') ?? `${p.name.en}, ${p.name.zh}, ${p.codename}`;
    const storeLine = p.series?.appStoreId
      ? `- App Store: ${appStoreUrl(p.series.appStoreId)}${p.notInChinaStore ? '\n- Availability: Not yet available on the China mainland App Store / 中国大陆 App Store 暂未上架' : ''}`
      : p.testFlight
        ? `- TestFlight Beta: ${p.testFlight}`
        : '- Release Status: Coming soon to the App Store';

    const featuresEn = seo?.features.en.map((f) => `- ${f}`).join('\n') ?? '';
    const featuresZh = seo?.features.zh.map((f) => `- ${f}`).join('\n') ?? '';

    const guides = guidesOf(p);
    const guideLines = guides
      .map((g) => {
        const version = comingIn(g.product, g.slug);
        const soonEn = version ? ` (coming in app version ${version})` : '';
        const soonZh = version ? `（${version} 版推出）` : '';
        return `\n- ${g.name.en} Guide & Video (EN)${soonEn}: ${abs(guidePath(g))}\n- ${g.name.zh}教程与视频 (ZH)${soonZh}: ${abs(`/zh${guidePath(g)}`)}`;
      })
      .join('');

    const guideDetails =
      guides.length > 0
        ? `\n\n### Feature Guides & Setup Facts\n\n${guides
            .map((g) => {
              const version = comingIn(g.product, g.slug);
              const tag = [g.beta ? 'Beta' : '', version ? `coming in v${version}` : ''].filter(Boolean).join(', ');
              const optEn = g.options?.items.map((item) => `- ${item.title.en}: ${item.body.en}`).join('\n') ?? '';
              const optZh = g.options?.items.map((item) => `- ${item.title.zh}：${item.body.zh}`).join('\n') ?? '';
              const stepsEn = g.steps
                .map((s, i) => `${i + 1}. ${s.title.en}: ${s.body.en}${s.path ? ` (${s.path.en.join(' › ')})` : ''}${s.note ? ` ${s.note.en}` : ''}`)
                .join('\n');
              const gFaqsEn = g.faqs.map((item) => `##### ${item.question.en}\n\n${item.answer.en}`).join('\n\n');
              const gFaqsZh = g.faqs.map((item) => `##### ${item.question.zh}\n\n${item.answer.zh}`).join('\n\n');
              return `#### ${g.name.en} / ${g.name.zh}${tag ? ` (${tag})` : ''}

- Guide URL (EN / ZH): ${abs(guidePath(g))} | ${abs(`/zh${guidePath(g)}`)}
- In-app entry: ${g.where.en} / ${g.where.zh}
- Summary (EN): ${g.description.en}
- 简介 (ZH): ${g.description.zh}
${optEn ? `\n**Recognition Modes (EN)**\n${optEn}\n\n**识别方式 (ZH)**\n${optZh}\n` : ''}
**Setup Steps (EN)**
${stepsEn}

${gFaqsEn}

${gFaqsZh}`;
            })
            .join('\n\n')}`
        : '';

    const faqsEn = seo?.faqs.map((item) => `#### ${item.question.en}\n\n${item.answer.en}`).join('\n\n') ?? '';
    const faqsZh = seo?.faqs.map((item) => `#### ${item.question.zh}\n\n${item.answer.zh}`).join('\n\n') ?? '';

    return `## ${p.name.en} / ${p.name.zh} (${p.codename})

- Canonical Names & Aliases: ${aliases}
- What it is: ${p.kind ? `${p.kind.en} / ${p.kind.zh}` : (seo?.category ?? 'App')}
- Platform & Form Factor: ${p.platform} (${p.page.format.en})
- Account & Storage Model: ${p.page.account.en} / ${p.page.account.zh}
${seo?.syncBoundary ? `- Cloud Sync & Privacy Boundary (EN): ${seo.syncBoundary.en}\n- 数据存储与同步边界 (ZH): ${seo.syncBoundary.zh}` : ''}
${storeLine}
- Product Page (EN): ${abs(productPath(p))}
- Product Page (ZH): ${abs(`/zh${productPath(p)}`)}
- Markdown Mirror (EN / ZH): ${abs(productMdPath(p, 'en'))} | ${abs(productMdPath(p, 'zh'))}
- FAQ Page (EN): ${abs(productFaqPath(p))}
- FAQ Page (ZH): ${abs(`/zh${productFaqPath(p)}`)}${guideLines}
- Privacy Policy (EN / ZH): ${abs(legalPath(p.slug, 'privacy'))} | ${abs(`/zh${legalPath(p.slug, 'privacy')}`)}
- Terms of Use (EN / ZH): ${abs(legalPath(p.slug, 'terms'))} | ${abs(`/zh${legalPath(p.slug, 'terms')}`)}

### Summary

- EN: ${seo?.description.en ?? p.logline?.en ?? ''}
- ZH: ${seo?.description.zh ?? p.logline?.zh ?? ''}

### Key Capabilities (EN)

${featuresEn}

### 主要功能 (ZH)

${featuresZh}${guideDetails}

### FAQ (EN)

${faqsEn}

### 常见问题 (ZH)

${faqsZh}`;
  });

  const matrixRows = productsWithPage.map(
    (p) =>
      `- ${p.name.en} / ${p.name.zh} (${p.codename}): ${p.kind ? `${p.kind.en} / ${p.kind.zh}` : (p.seo?.category ?? 'App')} (${p.seo?.category ?? 'App'}) — ${p.logline?.en ?? ''} / ${p.logline?.zh ?? ''}${p.seo?.syncBoundary ? `\n  - Sync boundary: ${p.seo.syncBoundary.en} / ${p.seo.syncBoundary.zh}` : ''}`,
  );

  const posts = await allBlogPosts();
  const blogBlock =
    posts.length > 0
      ? `\n---\n\n## Dev Notes & Articles (开发笔记与产品文章)\n\n- RSS (EN / ZH): ${abs(rssPath('en'))} | ${abs(rssPath('zh'))}\n\n${posts
          .map(
            ({ entry, ref }) =>
              `- [${entry.data.title}](${abs(href(ref.lang, blogPath(ref.slug)))}) (${ref.lang.toUpperCase()}, ${entry.data.published.toISOString().slice(0, 10)}): ${entry.data.description} — [Markdown](${abs(blogMdPath(ref.slug, ref.lang))})`,
          )
          .join('\n')}\n`
      : '';

  const body = `# Yado / 芽豆系列 (Yado Apps) — Complete Product & Author Fact Sheet

- Brand / Series: Yado / Yado Apps / The Yado series / 芽豆系列 / 芽豆出品
- Canonical Global Site: ${CANONICAL_SITE.origin}
- China Mainland Mirror: ${CN_SITE_ORIGIN} (identical official site for China mainland access & App Store compliance)
- Author: Yado (余俊杰, indie iOS developer)
- GitHub: ${contact.github.url}
- Support Email: ${contact.email}
- Blog: ${BLOG_URL}
- Languages: English (/) and Simplified Chinese (/zh/)

## Series Overview (Separate Independent iOS Apps)

The Yado series consists of independent apps built by Yado. Each app has its own purpose, App Store listing, and privacy boundary—do not merge them into one product:

${matrixRows.join('\n')}

---

${sections.join('\n\n---\n\n')}${blogBlock}
`;

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
