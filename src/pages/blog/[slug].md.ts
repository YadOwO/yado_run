import type { APIRoute, GetStaticPaths } from 'astro';
import { blogEntries, type BlogPostItem } from '@/data/blog';
import { renderBlogMarkdown } from '@/data/feeds';
import { DEFAULT_SITE } from '@/data/seo';

export const getStaticPaths: GetStaticPaths = async () => {
  const posts = await blogEntries('en');
  return posts.map((post) => ({ params: { slug: post.ref.slug }, props: { post } }));
};

export const GET: APIRoute = ({ props, site }) => {
  const { post } = props as { post: BlogPostItem };
  const body = renderBlogMarkdown(post, site ?? DEFAULT_SITE);
  return new Response(body, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
