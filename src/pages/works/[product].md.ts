import type { APIRoute, GetStaticPaths } from 'astro';
import { renderProductMarkdown } from '@/data/feeds';
import { productsWithPage, type Product, type ProductPage } from '@/data/products';
import { DEFAULT_SITE } from '@/data/seo';

export const getStaticPaths: GetStaticPaths = () =>
  productsWithPage.map((product) => ({ params: { product: product.slug }, props: { product } }));

export const GET: APIRoute = ({ props, site }) => {
  const { product } = props as { product: Product & { page: ProductPage } };
  const body = renderProductMarkdown(product, 'en', site ?? DEFAULT_SITE);
  return new Response(body, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
