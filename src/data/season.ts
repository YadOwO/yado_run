/**
 * 节日：一段时间里给全站加一点应景的东西。现在是圣诞和新年，组件都在 components/season/：
 * 全站下雪（Snow），产品图标和左上角签名戴圣诞帽（SantaHat），片尾一棵线稿圣诞树和一句问候（XmasTree、Credits），
 * 片单里还没公开的作品系上礼物丝带（GiftRibbon）。
 * 站点是静态的，部署出去不会自己下线，所以分两道关：
 * - 构建时：已经过了 until 就什么都不输出，之后任何一次部署都会把它清掉；
 * - 浏览器里：Base.astro 的首帧脚本按访客的当前时间判断，在 [from, until) 里才在 <html> 上标 data-season，样式只认这个标记。
 * 时间按北京时间写。下一次再用，改 id 和日期就行。
 */
export const SEASON = {
  id: 'xmas',
  from: '2026-12-01T00:00:00+08:00',
  /** 1 月 15 日当天还在，16 日零点结束 */
  until: '2027-01-16T00:00:00+08:00',
} as const;

/** 构建时还没过期：没过期才把节日的东西放进页面 */
export const seasonShipped = Date.now() < Date.parse(SEASON.until);

/** 交给首帧脚本的时间窗（毫秒时间戳）；构建时已过期就是 null */
export const seasonWindow = seasonShipped
  ? { id: SEASON.id, from: Date.parse(SEASON.from), until: Date.parse(SEASON.until) }
  : null;

/**
 * 圣诞帽戴在哪：写在标志自己的 SVG 坐标里（产品标志的 viewBox 都是 132 132 760 760，签名是 0 0 412 305）。
 * x、y 是帽檐中心，s 是缩放（1 = 帽檐宽 276），r 是歪的角度。没写的产品不戴。
 */
export interface HatPlacement {
  x: number;
  y: number;
  s: number;
  r: number;
}

export const hats: Partial<Record<string, HatPlacement>> = {
  /** 芽豆账本：戴在 A 的尖上 */
  yadoa: { x: 478, y: 250, s: 0.78, r: -10 },
  /** 芽豆有物：戴在方块顶上 */
  yadoi: { x: 512, y: 166, s: 0.88, r: -6 },
  /** 芽豆空间：戴在钥匙圈上 */
  yadov: { x: 705, y: 200, s: 0.72, r: 12 },
  /** 签名，戴在 d 那一竖的顶上。小的是左上角那个（46px 宽，帽子大一点才看得出） */
  signature: { x: 300, y: 30, s: 0.44, r: 16 },
  /** 大的是人物页首屏那个：帽子小一点、戴低一点，不然伸出片框会被裁掉 */
  signatureLarge: { x: 298, y: 44, s: 0.3, r: 16 },
};
