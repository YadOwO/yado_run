/**
 * 面向 RSS 阅读器、搜索引擎与 AI 检索的纯文本 / XML 输出共用层：
 * - 双语 RSS 2.0（`/rss.xml`、`/zh/rss.xml`）
 * - 核心产品页纯 Markdown 镜像（`/works/<slug>.md`、`/zh/works/<slug>.md`，含功能教程页的内容）
 * - 博客文章纯 Markdown 镜像（`/blog/<slug>.md`、`/zh/blog/<slug>.md`）
 * 所有路径和事实均从 `products.ts`、`blog.ts`、`legal.ts` 派生，不重复维护文案。
 */
import { blogEntries, blogPath, type BlogPostItem } from '@/data/blog';
import { guidePath, guidesOf } from '@/data/guides';
import { comingIn } from '@/data/upcoming';
import { legalPath } from '@/data/legal';
import {
  appStoreUrl,
  productFaqPath,
  productPath,
  productsWithPage,
  type Product,
  type ProductPage,
} from '@/data/products';
import { DEFAULT_SITE } from '@/data/seo';
import { contact, href, htmlLang, strings, type Lang } from '@/i18n';

/** 双语 RSS 路径 */
export function rssPath(lang: Lang): string {
  return lang === 'zh' ? '/zh/rss.xml' : '/rss.xml';
}

/** 产品页对应的纯 Markdown 镜像路径 */
export function productMdPath(product: Pick<Product, 'slug'>, lang: Lang): string {
  return lang === 'zh' ? `/zh/works/${product.slug}.md` : `/works/${product.slug}.md`;
}

/** 博客文章对应的纯 Markdown 镜像路径 */
export function blogMdPath(slug: string, lang: Lang): string {
  return lang === 'zh' ? `/zh/blog/${slug}.md` : `/blog/${slug}.md`;
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

/** 生成指定语言的 RSS 2.0 订阅源（覆盖该语言下全部已发布博客文章） */
export async function renderRss(lang: Lang, site: URL = DEFAULT_SITE): Promise<string> {
  const t = strings[lang];
  const abs = (path: string) => new URL(path, site).href;
  const posts = await blogEntries(lang);
  const selfUrl = abs(rssPath(lang));
  const channelLink = abs(href(lang, '/blog/'));
  const latestDate = posts.reduce<Date | undefined>((max, { entry }) => {
    const d = entry.data.updated ?? entry.data.published;
    return !max || d > max ? d : max;
  }, undefined);

  const items = posts
    .map(({ entry, ref }) => {
      const link = abs(href(lang, blogPath(ref.slug)));
      const categories = entry.data.tags
        .map((tag) => `      <category>${escapeXml(tag)}</category>`)
        .join('\n');
      return [
        '    <item>',
        `      <title>${escapeXml(entry.data.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${entry.data.published.toUTCString()}</pubDate>`,
        `      <description>${escapeXml(entry.data.description)}</description>`,
        ...(categories ? [categories] : []),
        '    </item>',
      ].join('\n');
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(t.blog.seoTitle)}</title>
    <link>${escapeXml(channelLink)}</link>
    <description>${escapeXml(t.blog.description)}</description>
    <language>${htmlLang[lang]}</language>
${latestDate ? `    <lastBuildDate>${latestDate.toUTCString()}</lastBuildDate>\n` : ''}    <atom:link href="${escapeXml(selfUrl)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
}

/** 生成单款公开产品的纯 Markdown 说明书镜像（含定位、同步与隐私边界、功能、功能教程、FAQ 与官方链接） */
export function renderProductMarkdown(
  product: Product & { page: ProductPage },
  lang: Lang,
  site: URL = DEFAULT_SITE,
): string {
  const abs = (path: string) => new URL(path, site).href;
  const { page, seo } = product;
  const isZh = lang === 'zh';
  const htmlUrl = abs(href(lang, productPath(product)));
  const faqUrl = seo?.faqs.length ? abs(href(lang, productFaqPath(product))) : undefined;
  const storeUrl = product.series?.appStoreId ? appStoreUrl(product.series.appStoreId) : undefined;
  const guides = guidesOf(product);
  const statusText = product.testFlight
    ? isZh
      ? 'TestFlight 公开测试中'
      : 'TestFlight public beta'
    : product.status === 'now-showing'
      ? isZh
        ? `已在 App Store 上架${product.notInChinaStore ? '（中国大陆 App Store 暂未上架）' : ''}`
        : `Available on the App Store${product.notInChinaStore ? ' (not yet on the China mainland App Store)' : ''}`
      : isZh
        ? '即将上架'
        : 'Coming soon';

  const lines: string[] = [
    `# ${product.name[lang]} (${product.codename})`,
    '',
    `> ${seo?.description[lang] ?? product.logline?.[lang] ?? ''}`,
    '',
    isZh ? '## 基本信息' : '## Overview',
    '',
    `- ${isZh ? '产品别名' : 'Aliases'}: ${(seo?.alternateNames ?? [product.name.en, product.name.zh, product.codename]).join(', ')}`,
    `- ${isZh ? '定位' : 'Category'}: ${product.kind ? product.kind[lang] : (seo?.category ?? 'App')}`,
    `- ${isZh ? '平台与设备' : 'Platform'}: ${product.platform} (${page.format[lang]})`,
    `- ${isZh ? '发布状态' : 'Status'}: ${statusText}`,
    `- ${isZh ? '账号与本机策略' : 'Account Model'}: ${page.account[lang]}`,
    ...(seo?.syncBoundary ? [`- ${isZh ? '数据存储与同步边界' : 'Storage & Sync Boundary'}: ${seo.syncBoundary[lang]}`] : []),
    `- ${isZh ? '官方产品页' : 'Product Page'}: ${htmlUrl}`,
    ...(faqUrl ? [`- ${isZh ? '常见问题页' : 'FAQ Page'}: ${faqUrl}`] : []),
    ...guides.map((g) => `- ${isZh ? `${g.name.zh}教程与视频` : `${g.name.en} Guide & Video`}: ${abs(href(lang, guidePath(g)))}`),
    ...(storeUrl
      ? [`- App Store: ${storeUrl}`]
      : product.testFlight
        ? [`- TestFlight: ${product.testFlight}`]
        : []),
    `- ${isZh ? '隐私政策' : 'Privacy Policy'}: ${abs(href(lang, legalPath(product.slug, 'privacy')))}`,
    `- ${isZh ? '用户协议' : 'Terms of Use'}: ${abs(href(lang, legalPath(product.slug, 'terms')))}`,
    `- ${isZh ? '开发者' : 'Developer'}: Yado (${contact.github.url} · ${contact.email})`,
  ];

  if (seo?.features[lang]?.length) {
    lines.push('', isZh ? '## 主要功能' : '## Key Capabilities', '');
    for (const feat of seo.features[lang]) {
      lines.push(`- ${feat}`);
    }
  }

  if (page.spotlights?.length) {
    for (const spotlight of page.spotlights) {
      lines.push('', `## ${spotlight.label[lang]}: ${spotlight.title[lang]}`, '', spotlight.body[lang], '');
      for (const pt of spotlight.points) {
        lines.push(`- **${pt.title[lang]}**: ${pt.body[lang]}`);
      }
      if (spotlight.note) {
        lines.push('', `> ${spotlight.note[lang]}`);
      }
    }
  }

  // 功能教程页：识别方式、设置步骤和这个功能自己的问答
  for (const g of guides) {
    const version = comingIn(g.product, g.slug);
    const name = `${g.name[lang]}${g.beta ? ' (Beta)' : ''}${version ? ` (${strings[lang].upcoming.label(version)})` : ''}`;
    lines.push('', `## ${name}: ${g.title[lang]}`, '', g.description[lang], '');
    lines.push(`- ${isZh ? '教程与视频' : 'Guide & video'}: ${abs(href(lang, guidePath(g)))}`);
    lines.push(`- ${isZh ? '在 App 里' : 'In the app'}: ${g.where[lang]}`);
    if (g.options) {
      lines.push('', `### ${g.options.label[lang]}`, '');
      for (const item of g.options.items) {
        lines.push(`- **${item.title[lang]}**: ${item.body[lang]}`);
      }
      if (g.options.note) lines.push('', `> ${g.options.note[lang]}`);
    }
    lines.push('', `### ${isZh ? '设置步骤' : 'Setup'}`, '', g.stepsTitle[lang], '');
    g.steps.forEach((step, i) => {
      const extra = [step.path && `(${step.path[lang].join(' › ')})`, step.note?.[lang]].filter(Boolean).join(' ');
      lines.push(`${i + 1}. **${step.title[lang]}**: ${step.body[lang]}${extra ? ` ${extra}` : ''}`);
    });
    for (const item of g.faqs) {
      lines.push('', `### ${item.question[lang]}`, '', item.answer[lang]);
    }
  }

  if (seo?.faqs.length) {
    lines.push('', isZh ? '## 常见问题' : '## Frequently Asked Questions', '');
    for (const item of seo.faqs) {
      const guide = item.guide ? guides.find((g) => g.slug === item.guide) : undefined;
      const more = guide ? ` (${abs(href(lang, guidePath(guide)))})` : '';
      lines.push(`### ${item.question[lang]}`, '', `${item.answer[lang]}${more}`, '');
    }
  }

  lines.push(
    '---',
    '',
    isZh
      ? `完整芽豆系列事实库见 ${abs('/llms-full.txt')}；其他语言镜像见 ${abs(productMdPath(product, 'en'))}。`
      : `Full Yado series knowledge base: ${abs('/llms-full.txt')} | Chinese mirror: ${abs(productMdPath(product, 'zh'))}`,
    '',
  );

  return lines.join('\n');
}

/** 生成单篇博客文章的纯 Markdown 镜像 */
export function renderBlogMarkdown(post: BlogPostItem, site: URL = DEFAULT_SITE): string {
  const abs = (path: string) => new URL(path, site).href;
  const { entry, ref } = post;
  const { data } = entry;
  const isZh = ref.lang === 'zh';
  const htmlUrl = abs(href(ref.lang, blogPath(ref.slug)));
  const product = data.product ? productsWithPage.find((p) => p.slug === data.product) : undefined;
  const published = data.published.toISOString().slice(0, 10);
  const updated = data.updated?.toISOString().slice(0, 10);

  const meta: string[] = [
    `# ${data.title}`,
    '',
    `> ${data.description}`,
    '',
    `- ${isZh ? '原文地址' : 'Canonical URL'}: ${htmlUrl}`,
    `- ${isZh ? '发布日期' : 'Published'}: ${published}`,
    ...(updated ? [`- ${isZh ? '更新日期' : 'Updated'}: ${updated}`] : []),
    `- ${isZh ? '作者' : 'Author'}: Yado (${abs(href(ref.lang, '/about/'))})`,
    ...(product
      ? [`- ${isZh ? '关联产品' : 'Related App'}: ${product.name[ref.lang]} (${abs(href(ref.lang, productPath(product)))})`]
      : []),
    ...(data.tags.length ? [`- ${isZh ? '标签' : 'Tags'}: ${data.tags.join(', ')}`] : []),
    '',
    '---',
    '',
    (entry.body ?? '').trim(),
    '',
  ];

  return meta.join('\n');
}
