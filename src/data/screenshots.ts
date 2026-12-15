/**
 * 产品页的 App Store 截图：图片放在 `src/assets/screenshots/<slug>/<en|zh>/01.jpg、02.jpg…`，
 * 说明写在产品的 `page.screenshots` 里，按顺序一一对应。
 * 图片宽 880（App Store 原图 1320×2868 缩下来的），构建时再由 astro:assets 转成各尺寸的 webp。
 */
import type { ImageMetadata } from 'astro';
import type { Lang, L10n } from '@/i18n';
import type { Product, ProductPage } from './products';

const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/screenshots/*/*/*.{jpg,png}', {
  eager: true,
});

export interface Screenshot {
  src: ImageMetadata;
  caption: L10n;
}

/** 某个产品某种语言的截图；没有截图返回空数组，张数和说明对不上直接报错 */
export function screenshotsOf(product: Product & { page: ProductPage }, lang: Lang): Screenshot[] {
  const captions = product.page.screenshots ?? [];
  const prefix = `/src/assets/screenshots/${product.slug}/${lang}/`;
  const images = Object.keys(files)
    .filter((path) => path.startsWith(prefix))
    .sort()
    .map((path) => files[path].default);

  if (images.length !== captions.length) {
    throw new Error(
      `${product.slug} 的 ${lang} 截图有 ${images.length} 张，page.screenshots 里的说明有 ${captions.length} 条，要一样多`,
    );
  }
  return images.map((src, i) => ({ src, caption: captions[i] }));
}
