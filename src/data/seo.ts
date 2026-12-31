/**
 * 结构化数据（JSON-LD）构造器：集中生成全站的 Schema.org 数据，供搜索引擎与 AI（GEO）识别实体与关系。
 * 全站通过统一 @id（#website / #brand / #person / #app）建立「芽豆系列（Yado）→ 旗下独立 iOS 应用」知识图谱。
 * 国际站（my.yado1225.top）为唯一权威主站，广州备案镜像（my.yadoapp.top）也锚定主站 @id 并通过 sameAs 互认，避免实体分裂。
 */
import { contact, href, htmlLang, strings, type L10n, type Lang } from '@/i18n';
import { blogPath, type BlogPostItem } from './blog';
import { guidePath, type ProductGuide } from './guides';
import { CN_SITE_HOST } from './icp';
import {
  productFaqPath,
  productOgImage,
  productPath,
  productStoreUrl,
  productsWithPage,
  type Product,
  type ProductPage,
  type ProductSeo,
} from './products';

export const DEFAULT_SITE = new URL('https://my.yado1225.top');
/** 全站 SEO / GEO 的唯一权威主站（国际站）；广州备案镜像的 canonical、hreflang 与 JSON-LD 实体均锚定到此域名 */
export const CANONICAL_SITE = DEFAULT_SITE;
/** 中国内地备案镜像域名 origin（供 JSON-LD sameAs 与 llms.txt 互认） */
export const CN_SITE_ORIGIN = `https://${CN_SITE_HOST}`;
export const BLOG_URL = 'https://yado1225.top';

function abs(site: URL, path: string): string {
  return new URL(path, site).href;
}

function brandDescription(lang: Lang): string {
  const names = productsWithPage.map((p) => `${p.name.en} (${p.name.zh})`).join(', ');
  if (lang === 'zh') {
    return `芽豆系列（Yado / Yado Apps）是由独立开发者 Yado 打造的 iOS 应用系列，包含多款功能相互独立的应用：${names}。`;
  }
  return `Yado (the Yado series / 芽豆系列) is an indie iOS app series by developer Yado, consisting of separate, single-purpose apps: ${names}.`;
}

/** 品牌实体：将芽豆系列（Yado Apps）与旗下各独立 App 明确绑定，避免 AI 跨产品混淆 */
export function brandJsonLd(lang: Lang, _site: URL = CANONICAL_SITE) {
  const site = CANONICAL_SITE;
  return {
    '@context': 'https://schema.org',
    '@type': 'Brand',
    '@id': `${site.origin}/#brand`,
    name: lang === 'zh' ? '芽豆系列 (Yado)' : 'Yado',
    alternateName: ['Yado', 'Yado Apps', 'Yado Series', 'The Yado series', '芽豆', '芽豆系列', '芽豆出品'],
    url: site.origin,
    sameAs: [CN_SITE_ORIGIN, BLOG_URL, contact.github.url],
    logo: abs(site, '/favicon.svg'),
    description: brandDescription(lang),
  };
}

/** 开发者本人实体（全站通过 @id 引用，避免被拆成多个实体） */
export function personJsonLd(_site: URL = CANONICAL_SITE) {
  const site = CANONICAL_SITE;
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${site.origin}/#person`,
    name: 'Yado',
    alternateName: ['芽豆', '芽豆出品', 'YadOwO'],
    url: site.origin,
    email: `mailto:${contact.email}`,
    jobTitle: 'Indie iOS Developer',
    brand: { '@id': `${site.origin}/#brand` },
    knowsAbout: [
      'iOS app development',
      'SwiftUI',
      'Personal finance & ledger apps',
      'On-device encryption & privacy software',
      'Personal inventory tracking',
    ],
    sameAs: [contact.github.url, BLOG_URL, CN_SITE_ORIGIN],
  };
}

/** 单款产品实体（可供产品页完整输出，也可供首页与作品页清单引用以防串台） */
function softwareApplicationEntity(
  product: Product & { page: ProductPage },
  lang: Lang,
  site: URL,
  detailed: boolean,
  screenshots: string[] = [],
) {
  const url = abs(site, href(lang, productPath(product)));
  const storeUrl = productStoreUrl(product);
  const seo = product.seo;

  const app: Record<string, unknown> = {
    '@type': 'SoftwareApplication',
    '@id': `${abs(site, productPath(product))}#app`,
    name: product.name[lang],
    alternateName: seo?.alternateNames ?? [product.name.en, product.name.zh, product.codename],
    description: seo?.description[lang] ?? product.logline?.[lang],
    url,
    inLanguage: ['en', 'zh-CN'],
    operatingSystem: product.platform,
    applicationCategory: seo?.category ?? 'UtilitiesApplication',
    image: abs(site, productOgImage(product)),
    author: { '@id': `${site.origin}/#person` },
    brand: { '@id': `${site.origin}/#brand` },
    publisher: { '@id': `${site.origin}/#person` },
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      availability:
        product.status === 'now-showing' ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder',
      // 中国大陆 App Store 还没上架（ISO 3166 国家代码）
      ...(product.notInChinaStore && { ineligibleRegion: 'CN' }),
    },
  };

  if (storeUrl) {
    app.downloadUrl = storeUrl;
    app.installUrl = storeUrl;
    app.sameAs = [storeUrl];
  }

  if (detailed) {
    app['@context'] = 'https://schema.org';
    if (seo?.features[lang]?.length) {
      app.featureList = seo.features[lang];
    }
    if (screenshots.length) {
      app.screenshot = screenshots;
    }
    if (seo?.faqs.length) {
      app.softwareHelp = {
        '@type': 'WebPage',
        url: abs(site, href(lang, productFaqPath(product))),
      };
    }
  }

  return app;
}

/** 系列产品清单实体：在首页与作品页明确列出每款独立 App 及其独立类别 */
function seriesItemListJsonLd(lang: Lang, site: URL) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': `${site.origin}/#series`,
    name: lang === 'zh' ? '芽豆系列独立 iOS 应用' : 'The Yado series of independent iOS apps',
    numberOfItems: productsWithPage.length,
    itemListElement: productsWithPage.map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: softwareApplicationEntity(product, lang, site, false),
    })),
  };
}

/** 首页：WebSite + Brand + Person + 系列产品清单 */
export function websiteJsonLd(lang: Lang, _site: URL = CANONICAL_SITE) {
  const site = CANONICAL_SITE;
  const t = strings[lang];
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${site.origin}/#website`,
      name: t.site.homeTitle,
      alternateName: ['Yado', 'Yado Apps', '芽豆系列', '芽豆出品'],
      description: t.site.homeDescription,
      url: abs(site, href(lang, '/')),
      sameAs: [CN_SITE_ORIGIN],
      inLanguage: htmlLang[lang],
      author: { '@id': `${site.origin}/#person` },
      publisher: { '@id': `${site.origin}/#person` },
      about: { '@id': `${site.origin}/#brand` },
    },
    brandJsonLd(lang, site),
    personJsonLd(site),
    seriesItemListJsonLd(lang, site),
  ];
}

/** 人物章：ProfilePage + Brand + Person */
export function aboutJsonLd(lang: Lang, _site: URL = CANONICAL_SITE) {
  const site = CANONICAL_SITE;
  const pageUrl = abs(site, href(lang, '/about/'));
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url: pageUrl,
      inLanguage: htmlLang[lang],
      mainEntity: { '@id': `${site.origin}/#person` },
      about: { '@id': `${site.origin}/#brand` },
    },
    brandJsonLd(lang, site),
    personJsonLd(site),
  ];
}

/** 作品章：CollectionPage + ItemList（含各产品独立实体，仅列有公开产品页的作品，不泄露未公开片单） */
export function worksJsonLd(lang: Lang, _site: URL = CANONICAL_SITE) {
  const site = CANONICAL_SITE;
  const t = strings[lang];
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: t.works.title,
      description: t.works.lede,
      url: abs(site, href(lang, '/works/')),
      inLanguage: htmlLang[lang],
      author: { '@id': `${site.origin}/#person` },
      about: { '@id': `${site.origin}/#brand` },
      mainEntity: { '@id': `${site.origin}/#series` },
    },
    brandJsonLd(lang, site),
    personJsonLd(site),
    seriesItemListJsonLd(lang, site),
  ];
}

/** 面包屑导航 */
function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/** 产品页：SoftwareApplication + Brand + Person + BreadcrumbList（screenshots 是截图的完整地址） */
export function productJsonLd(
  product: Product & { page: ProductPage },
  lang: Lang,
  _site: URL = CANONICAL_SITE,
  screenshots: string[] = [],
) {
  const site = CANONICAL_SITE;
  const t = strings[lang];
  const url = abs(site, href(lang, productPath(product)));
  const app = softwareApplicationEntity(product, lang, site, true, screenshots);

  const breadcrumb = breadcrumbJsonLd([
    { name: 'Yado', url: abs(site, href(lang, '/')) },
    { name: t.works.title, url: abs(site, href(lang, '/works/')) },
    { name: product.name[lang], url },
  ]);

  return [app, brandJsonLd(lang, site), personJsonLd(site), breadcrumb];
}

/** FAQPage 实体：产品 FAQ 页和功能教程页共用，只有问题列表和页面地址不同 */
function faqPageEntity(
  faqs: ReadonlyArray<{ question: L10n; answer: L10n }>,
  url: string,
  product: Product,
  lang: Lang,
  site: URL,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    url,
    inLanguage: htmlLang[lang],
    about: { '@id': `${abs(site, productPath(product))}#app` },
    publisher: { '@id': `${site.origin}/#person` },
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question[lang],
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer[lang],
      },
    })),
  };
}

/** 产品 FAQ 页：FAQPage + Brand + BreadcrumbList */
export function faqJsonLd(
  product: Product & { page: ProductPage; seo: ProductSeo },
  lang: Lang,
  _site: URL = CANONICAL_SITE,
) {
  const site = CANONICAL_SITE;
  const t = strings[lang];
  const productUrl = abs(site, href(lang, productPath(product)));
  const faqUrl = abs(site, href(lang, productFaqPath(product)));

  const faqPage = faqPageEntity(product.seo.faqs, faqUrl, product, lang, site);

  const breadcrumb = breadcrumbJsonLd([
    { name: 'Yado', url: abs(site, href(lang, '/')) },
    { name: t.works.title, url: abs(site, href(lang, '/works/')) },
    { name: product.name[lang], url: productUrl },
    { name: t.scenes.faq, url: faqUrl },
  ]);

  return [faqPage, brandJsonLd(lang, site), breadcrumb];
}

/** 功能教程页：HowTo（带教学视频 VideoObject 和每一步）+ Brand + BreadcrumbList */
export function guideJsonLd(
  guide: ProductGuide,
  product: Product & { page: ProductPage },
  lang: Lang,
  _site: URL = CANONICAL_SITE,
) {
  const site = CANONICAL_SITE;
  const t = strings[lang];
  const productUrl = abs(site, href(lang, productPath(product)));
  const guideUrl = abs(site, href(lang, guidePath(guide)));
  const { video } = guide;

  const howTo = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: guide.title[lang],
    description: guide.description[lang],
    url: guideUrl,
    inLanguage: htmlLang[lang],
    image: abs(site, video.poster[lang]),
    totalTime: 'PT1M',
    about: { '@id': `${abs(site, productPath(product))}#app` },
    publisher: { '@id': `${site.origin}/#person` },
    video: {
      '@type': 'VideoObject',
      name: t.guide.videoLabel(`${product.name[lang]} ${guide.name[lang]}`),
      description: guide.description[lang],
      thumbnailUrl: abs(site, video.poster[lang]),
      contentUrl: abs(site, video.src[lang]),
      uploadDate: video.uploaded,
      duration: `PT${Math.floor(video.seconds / 60)}M${video.seconds % 60}S`,
      width: video.width,
      height: video.height,
      inLanguage: htmlLang[lang],
    },
    step: guide.steps.map((step, i) => ({
      '@type': 'HowToStep',
      position: i + 1,
      name: step.title[lang],
      text: [step.body[lang], step.path && `(${step.path[lang].join(' › ')})`, step.note?.[lang]].filter(Boolean).join(' '),
      url: `${guideUrl}#step-${i + 1}`,
    })),
  };

  const breadcrumb = breadcrumbJsonLd([
    { name: 'Yado', url: abs(site, href(lang, '/')) },
    { name: t.works.title, url: abs(site, href(lang, '/works/')) },
    { name: product.name[lang], url: productUrl },
    { name: guide.name[lang], url: guideUrl },
  ]);

  const entities: Record<string, unknown>[] = [howTo];

  if (guide.faqs.length > 0) {
    entities.push(faqPageEntity(guide.faqs, guideUrl, product, lang, site));
  }

  entities.push(brandJsonLd(lang, site), breadcrumb);
  return entities;
}

/** 博客列表页：Blog + Brand + Person + BreadcrumbList */
export function blogIndexJsonLd(lang: Lang, posts: BlogPostItem[], _site: URL = CANONICAL_SITE) {
  const site = CANONICAL_SITE;
  const t = strings[lang];
  const indexUrl = abs(site, href(lang, '/blog/'));

  const blog = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': `${site.origin}/blog/#blog`,
    name: t.blog.seoTitle,
    description: t.blog.description,
    url: indexUrl,
    inLanguage: htmlLang[lang],
    author: { '@id': `${site.origin}/#person` },
    publisher: { '@id': `${site.origin}/#person` },
    about: { '@id': `${site.origin}/#brand` },
    blogPost: posts.map(({ entry, ref }) => ({
      '@type': 'BlogPosting',
      headline: entry.data.title,
      description: entry.data.description,
      url: abs(site, href(lang, blogPath(ref.slug))),
      datePublished: entry.data.published.toISOString().slice(0, 10),
      ...(entry.data.updated && { dateModified: entry.data.updated.toISOString().slice(0, 10) }),
      author: { '@id': `${site.origin}/#person` },
    })),
  };

  const breadcrumb = breadcrumbJsonLd([
    { name: 'Yado', url: abs(site, href(lang, '/')) },
    { name: t.blog.title, url: indexUrl },
  ]);

  return [blog, brandJsonLd(lang, site), personJsonLd(site), breadcrumb];
}

/** 单篇博客文章：BlogPosting + Brand + Person + BreadcrumbList */
export function blogPostJsonLd(post: BlogPostItem, lang: Lang, _site: URL = CANONICAL_SITE) {
  const site = CANONICAL_SITE;
  const t = strings[lang];
  const { entry, ref } = post;
  const { data } = entry;
  const indexUrl = abs(site, href(lang, '/blog/'));
  const postUrl = abs(site, href(lang, blogPath(ref.slug)));
  const product = data.product ? productsWithPage.find((p) => p.slug === data.product) : undefined;
  const image = product ? abs(site, productOgImage(product)) : abs(site, '/og-image.png');

  const article = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${postUrl}#article`,
    headline: data.title,
    description: data.description,
    url: postUrl,
    mainEntityOfPage: { '@type': 'WebPage', '@id': postUrl },
    inLanguage: htmlLang[lang],
    datePublished: data.published.toISOString().slice(0, 10),
    dateModified: (data.updated ?? data.published).toISOString().slice(0, 10),
    image,
    author: { '@id': `${site.origin}/#person` },
    publisher: { '@id': `${site.origin}/#person` },
    isPartOf: { '@id': `${site.origin}/blog/#blog` },
    about: product ? { '@id': `${abs(site, productPath(product))}#app` } : { '@id': `${site.origin}/#brand` },
    ...(data.tags.length > 0 && { keywords: data.tags.join(', ') }),
  };

  const breadcrumb = breadcrumbJsonLd([
    { name: 'Yado', url: abs(site, href(lang, '/')) },
    { name: t.blog.title, url: indexUrl },
    { name: data.title, url: postUrl },
  ]);

  return [article, brandJsonLd(lang, site), personJsonLd(site), breadcrumb];
}
