/**
 * 内容集合：
 * - legal：法律文档（隐私政策、用户协议、第三方共享清单），放在 `src/content/legal/<app>/<lang>/<doc>.md`
 * - blog：官网开发笔记与长尾文章，放在 `src/content/blog/<slug>/<lang>.md`（`en.md` / `zh.md`）
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const legal = defineCollection({
  loader: glob({
    pattern: '*/*/*.md',
    base: './src/content/legal',
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    /** 产品在该语言下的名字，例如「芽豆账本」 */
    app: z.string(),
    /** 文档标题，例如「隐私政策」，页面标题为「产品名 + 标题」 */
    title: z.string(),
    /** 最近更新日期，YAML 里写 `2026-11-09` 会被解析成日期 */
    updated: z.coerce.date(),
    /** 生效日期；上线前可以先写占位文字 */
    effective: z.union([z.coerce.date(), z.string()]).optional(),
  }),
});

const blog = defineCollection({
  loader: glob({
    pattern: '*/*.md',
    base: './src/content/blog',
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    /** 文章标题 */
    title: z.string(),
    /** SEO / GEO 摘要（建议 120～160 字） */
    description: z.string(),
    /** 发布日期，例如 `2026-12-18` */
    published: z.coerce.date(),
    /** 最近更新日期（可选） */
    updated: z.coerce.date().optional(),
    /** 关联产品 slug（可选），用于文章页自动展示产品卡片与 JSON-LD 关联 */
    product: z.enum(['yadoa', 'yadoi', 'yadov']).optional(),
    /** 关键词标签（可选） */
    tags: z.array(z.string()).default([]),
    /** 草稿不参与构建和索引 */
    draft: z.boolean().default(false),
  }),
});

export const collections = { legal, blog };
