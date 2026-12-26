/**
 * 中国内地备案站（my.yadoapp.top）的 ICP 备案信息。
 * 仅在构建站点域名为 `CN_SITE_HOST` 时展示，国际站（my.yado1225.top）不输出。
 */
export const CN_SITE_HOST = 'my.yadoapp.top';
export const ICP_URL = 'https://beian.miit.gov.cn/';

export interface AppIcpRecord {
  /** 产品代号，与 products.ts 的 slug 一致 */
  slug: string;
  /** 中文应用名 */
  name: string;
  /** 工信部 App 备案号 */
  icp: string;
}

export const APP_ICP_RECORDS: readonly AppIcpRecord[] = [
  { slug: 'yadoa', name: '芽豆账本', icp: '湘ICP备2026061638号-1A' },
  { slug: 'yadov', name: '芽豆空间', icp: '湘ICP备2026061638号-2A' },
  { slug: 'yadoi', name: '芽豆有物', icp: '湘ICP备2026061638号-3A' },
] as const;

/** 判断当前构建是否面向中国内地备案域名 */
export function isCnSite(site: URL | undefined): boolean {
  return site?.host === CN_SITE_HOST;
}

/** 根据 App 代号查找对应备案记录 */
export function icpForApp(slug: string): AppIcpRecord | undefined {
  return APP_ICP_RECORDS.find((item) => item.slug === slug);
}
