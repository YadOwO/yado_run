// @ts-check
import { defineConfig } from 'astro/config';

const site = process.env.PUBLIC_SITE_URL?.trim() || 'https://my.yado1225.top';
const outDir = process.env.ASTRO_OUT_DIR?.trim() || 'dist';

export default defineConfig({
  site,
  outDir,
  // 页面地址一律带斜杠；Vercel 由 vercel.json 的 trailingSlash、广州站由 nginx 把 /about 重定向到 /about/（带扩展名的文件不受影响）
  trailingSlash: 'always',
  server: { port: 3000, host: true },
  // 悬停即预取下一页，配合跨文档视图过渡，切页几乎无等待
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'auto' },
});
