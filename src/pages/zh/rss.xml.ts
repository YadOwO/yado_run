import type { APIRoute } from 'astro';
import { renderRss } from '@/data/feeds';
import { DEFAULT_SITE } from '@/data/seo';

export const GET: APIRoute = async ({ site }) => {
  const xml = await renderRss('zh', site ?? DEFAULT_SITE);
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
