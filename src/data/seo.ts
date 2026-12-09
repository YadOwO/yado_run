/**
 * 结构化数据（JSON-LD）构造器：集中生成全站的 Schema.org 数据，供搜索引擎与 AI（GEO）识别实体与关系。
 * 所有链接均由 `site` 与 `href(lang, path)` 推导，不硬编码域名。
 */
import { contact, href, htmlLang, strings, type Lang } from '@/i18n';
import {
  appStoreUrl,
  productFaqPath,
  productOgImage,
  productPath,
  productsWithPage,
  type Product,
  type ProductPage,
  type ProductSeo,
} from './products';

export const DEFAULT_SITE = new URL('https://my.yado1225.top');
export const BLOG_URL = 'https://yado1225.top';

function abs(site: URL, path: string): string {
  return new URL(path, site).href;
}

/** 开发者本人实体（全站通过 @id 引用，避免被拆成多个实体） */
export function personJsonLd(site: URL = DEFAULT_SITE) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${site.origin}/#person`,
    name: 'Yado',
    alternateName: ['芽豆', 'YadOwO'],
    url: site.origin,
    email: `mailto:${contact.email}`,
    jobTitle: 'Indie iOS Developer',
    sameAs: [contact.github.url, BLOG_URL],
  };
}

/** 首页：WebSite + Person */
export function websiteJsonLd(lang: Lang, site: URL = DEFAULT_SITE) {
  const t = strings[lang];
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${site.origin}/#website`,
      name: t.site.title,
      description: t.site.description,
      url: abs(site, href(lang, '/')),
      inLanguage: htmlLang[lang],
      author: { '@id': `${site.origin}/#person` },
    },
    personJsonLd(site),
  ];
}

/** 人物章：ProfilePage + Person */
export function aboutJsonLd(lang: Lang, site: URL = DEFAULT_SITE) {
  const pageUrl = abs(site, href(lang, '/about/'));
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url: pageUrl,
      inLanguage: htmlLang[lang],
      mainEntity: { '@id': `${site.origin}/#person` },
    },
    personJsonLd(site),
  ];
}

/** 作品章：CollectionPage + ItemList（仅列有公开产品页的作品，不泄露未公开片单） */
export function worksJsonLd(lang: Lang, site: URL = DEFAULT_SITE) {
  const t = strings[lang];
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: t.works.title,
    description: t.works.lede,
    url: abs(site, href(lang, '/works/')),
    inLanguage: htmlLang[lang],
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: productsWithPage.map((product, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: product.name[lang],
        url: abs(site, href(lang, productPath(product))),
      })),
    },
  };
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

/** 产品页：SoftwareApplication + BreadcrumbList */
export function productJsonLd(product: Product & { page: ProductPage }, lang: Lang, site: URL = DEFAULT_SITE) {
  const t = strings[lang];
  const url = abs(site, href(lang, productPath(product)));
  const storeUrl = product.series?.appStoreId ? appStoreUrl(product.series.appStoreId) : undefined;
  const seo = product.seo;

  const app: Record<string, unknown> = {
    '@context': 'https://schema.org',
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
    author: personJsonLd(site),
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      availability:
        product.status === 'now-showing' ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder',
    },
  };

  if (seo?.features[lang]?.length) {
    app.featureList = seo.features[lang];
  }
  if (seo?.faqs.length) {
    app.softwareHelp = {
      '@type': 'WebPage',
      url: abs(site, href(lang, productFaqPath(product))),
    };
  }
  if (storeUrl) {
    app.downloadUrl = storeUrl;
    app.installUrl = storeUrl;
  }

  const breadcrumb = breadcrumbJsonLd([
    { name: 'Yado', url: abs(site, href(lang, '/')) },
    { name: t.works.title, url: abs(site, href(lang, '/works/')) },
    { name: product.name[lang], url },
  ]);

  return [app, breadcrumb];
}

/** 产品 FAQ 页：FAQPage + BreadcrumbList */
export function faqJsonLd(
  product: Product & { page: ProductPage; seo: ProductSeo },
  lang: Lang,
  site: URL = DEFAULT_SITE,
) {
  const t = strings[lang];
  const productUrl = abs(site, href(lang, productPath(product)));
  const faqUrl = abs(site, href(lang, productFaqPath(product)));

  const faqPage = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    url: faqUrl,
    inLanguage: htmlLang[lang],
    about: { '@id': `${abs(site, productPath(product))}#app` },
    mainEntity: product.seo.faqs.map((item) => ({
      '@type': 'Question',
      name: item.question[lang],
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer[lang],
      },
    })),
  };

  const breadcrumb = breadcrumbJsonLd([
    { name: 'Yado', url: abs(site, href(lang, '/')) },
    { name: t.works.title, url: abs(site, href(lang, '/works/')) },
    { name: product.name[lang], url: productUrl },
    { name: t.scenes.faq, url: faqUrl },
  ]);

  return [faqPage, breadcrumb];
}
