/**
 * 构建时按当前站点域名（Astro.site）生成 robots.txt：
 * - 国际主站（my.yado1225.top）：对全球搜索引擎与主流 AI 爬虫全量放行。
 * - 广州备案镜像（my.yadoapp.top）：放行通用搜索爬虫（Googlebot/Bingbot 需抓页面读取跨站 canonical 以合并权重，
 *   Applebot 需校验 App Store 支持/隐私页，百度/DeepSeek/字节等国内爬虫正常抓取），屏蔽海外 AI 爬虫重复抓取慢速镜像。
 */
import type { APIRoute } from 'astro';
import { isCnSite } from '@/data/icp';
import { CANONICAL_SITE, DEFAULT_SITE } from '@/data/seo';

/** 海外 AI 检索/训练爬虫：在国际主站放行，在广州镜像站屏蔽以防重复索引与实体分裂 */
const OVERSEAS_AI_BOTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-Web',
  'Claude-SearchBot',
  'Claude-User',
  'Anthropic-AI',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Google-CloudVertexBot',
  'Amazonbot',
  'MistralAI-User',
  'DuckAssistBot',
  'Meta-ExternalAgent',
] as const;

/** Apple 与国内搜索/AI 爬虫：国际主站与广州镜像均显式放行 */
const ALWAYS_ALLOW_BOTS = [
  'Applebot',
  'Applebot-Extended',
  'Baiduspider',
  'DeepSeekBot',
  'Bytespider',
] as const;

function botBlock(agents: readonly string[], rule: 'Allow: /' | 'Disallow: /'): string {
  return agents.map((agent) => `User-agent: ${agent}\n${rule}`).join('\n\n');
}

export const GET: APIRoute = ({ site }) => {
  const base = site ?? DEFAULT_SITE;
  const origin = base.origin;
  const cnSite = isCnSite(base);
  const canonicalOrigin = CANONICAL_SITE.origin;

  const body = cnSite
    ? `# Yado / 芽豆系列 — China Mainland Mirror (${base.host})
# Canonical Global Site: ${canonicalOrigin}
# AI & Machine-Readable Resources (Canonical):
#   ${canonicalOrigin}/llms.txt
#   ${canonicalOrigin}/llms-full.txt
# Local Mirror Feeds (China Mainland):
#   ${origin}/llms.txt
#   ${origin}/llms-full.txt
#   ${origin}/rss.xml
#   ${origin}/zh/rss.xml
#   ${origin}/api/series.json

# 放行常规搜索引擎（Googlebot / Bingbot / Baiduspider 等）以读取跨域名 canonical 并将权重归拢至主站
User-agent: *
Allow: /

# 显式放行 Apple 与国内搜索/AI 爬虫
${botBlock(ALWAYS_ALLOW_BOTS, 'Allow: /')}

# 海外 AI 爬虫请抓取全球主站 ${canonicalOrigin}，避免重复抓取广州镜像
${botBlock(OVERSEAS_AI_BOTS, 'Disallow: /')}

Sitemap: ${origin}/sitemap.xml
`
    : `# Yado / 芽豆系列 (${base.host})
# AI & Machine-Readable Resources:
#   ${origin}/llms.txt
#   ${origin}/llms-full.txt
#   ${origin}/rss.xml
#   ${origin}/zh/rss.xml
#   ${origin}/api/series.json
# Content-Signal: search=yes, ai-input=yes, ai-train=yes

User-agent: *
Allow: /

# 显式允许主流搜索与 AI 检索爬虫，防止平台托管策略误拦截
${botBlock([...OVERSEAS_AI_BOTS, ...ALWAYS_ALLOW_BOTS], 'Allow: /')}

Sitemap: ${origin}/sitemap.xml
`;

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
