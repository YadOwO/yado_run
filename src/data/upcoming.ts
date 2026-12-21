import { strings, type L10n, type Lang } from '@/i18n';

/**
 * 官网已经介绍、但 App Store 上的版本还没有的功能：键是「产品 slug/功能」，值是推出它的 App 版本号。
 *
 * 这里是唯一的开关。填了这一行：
 * - 功能教程页标题旁、产品页功能列表和常见问题页的入口旁，都标上「1.5 版推出 / Coming in version 1.5」；
 *   教程页标题上方暂时不显示「已上架」状态标签，只留「1.5 版推出」和 Beta；
 * - 写给搜索引擎和 AI 的事实层（教程页说明、功能清单、常见问题回答、llms.txt、llms-full.txt、Markdown 镜像、JSON-LD）
 *   都写成「更新到 1.5 版后可用 / 1.5 版起」，不说成现在就能用。
 * 这个版本在 App Store 上架后，删掉对应的那一行即可：所有标注和说法一起消失，其余文案不用改。
 */
export const UPCOMING: Record<string, string> = {
  // 截图记账（/works/yadoa/screenshot/）：1.5 上架后删掉这一行，
  // 同时删掉博客 iphone-back-tap-screenshot-bookkeeping（zh.md、en.md）开头那句「1.5 还在审核」的提示
  'yadoa/screenshot': '1.5',
};

/** 这个功能在哪个版本推出；已经上架（不在 UPCOMING 里）时为 undefined */
export function comingIn(product: string, feature: string): string | undefined {
  return UPCOMING[`${product}/${feature}`];
}

/** 一段说明后面补一句「更新到 x 版后可用。」；已经上架时原样返回 */
export function untilShipped(text: L10n, product: string, feature: string): L10n {
  const version = comingIn(product, feature);
  if (!version) return text;
  return {
    en: `${text.en} ${strings.en.upcoming.availableAfter(version)}`,
    zh: `${text.zh}${strings.zh.upcoming.availableAfter(version)}`,
  };
}

/** 写在括号里的短说法「1.5 版起 / from version 1.5」；已经上架时为 undefined */
export function sinceLabel(product: string, feature: string, lang: Lang): string | undefined {
  const version = comingIn(product, feature);
  return version ? strings[lang].upcoming.since(version) : undefined;
}
