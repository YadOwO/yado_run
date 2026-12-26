/**
 * 构建时按当前站点域名（Astro.site）生成 robots.txt，
 * 避免在国际站（my.yado1225.top）与广州站（my.yadoapp.top）之间出现域名串台。
 */
import type { APIRoute } from 'astro';
import { DEFAULT_SITE } from '@/data/seo';

export const GET: APIRoute = ({ site }) => {
  const base = site ?? DEFAULT_SITE;
  const origin = base.origin;

  const body = `# Yado / 芽豆系列 (${base.host})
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
User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-Web
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: Claude-User
Allow: /

User-agent: Anthropic-AI
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Perplexity-User
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Google-CloudVertexBot
Allow: /

User-agent: Applebot
Allow: /

User-agent: Applebot-Extended
Allow: /

User-agent: Amazonbot
Allow: /

User-agent: DeepSeekBot
Allow: /

User-agent: MistralAI-User
Allow: /

User-agent: DuckAssistBot
Allow: /

User-agent: Meta-ExternalAgent
Allow: /

User-agent: Bytespider
Allow: /

Sitemap: ${origin}/sitemap.xml
`;

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
