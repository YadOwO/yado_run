// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://my.yado1225.top',
  // 页面地址一律带斜杠；线上由 vercel.json 的 trailingSlash 把 /about 308 到 /about/（带扩展名的文件不受影响）
  trailingSlash: 'always',
  server: { port: 3000, host: true },
  // 悬停即预取下一页，配合跨文档视图过渡，切页几乎无等待
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'auto' },
});
