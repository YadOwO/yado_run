# 芽豆系列 SEO & GEO 执行手册

适用产品：芽豆账本（yadoA）、芽豆有物（yadoI）、芽豆空间（yadoV）。  
官网：`https://my.yado1225.top`（产品站，Astro）+ `https://yado1225.top`（根域名博客，承接长尾深度文章）。

---

## 一、站内已完成基建（`yado_run`）

每次构建自动随 `src/data/products.ts` 更新，无需重复维护：

- **结构化数据（JSON-LD）**：`src/data/seo.ts`
  - 首页 / 关于页：`WebSite` + `ProfilePage` + `Person`（`sameAs` 关联 GitHub 与 `yado1225.top`）
  - 作品页：`CollectionPage` + `ItemList`（仅列公开产品，不泄露未公开的 App）
  - 产品页：`SoftwareApplication` + `BreadcrumbList`（含别名、系统要求、功能列表、FAQ 入口；上架填入 `appStoreId` 后自动带 `downloadUrl` 与 iOS Smart App Banner）
  - FAQ 页：`FAQPage` + `BreadcrumbList`
- **双语 FAQ 与事实规格页**：`/works/<slug>/faq/` 与 `/zh/works/<slug>/faq/`（已覆盖 yadoA、yadoI、yadoV，并加入 `sitemap.xml` 与产品页底部的「下载」区块入口）
- **AI 爬虫事实索引**：`/llms.txt`（精简目录）与 `/llms-full.txt`（全量双语事实 + FAQ）
- **社交分享卡片（1200×630 PNG）**：`/og-image.png`（全站）及 `/og/{yadoa,yadoi,yadov}.png`（各产品专属），补全 Open Graph 与 Twitter Card meta

### 某款 App 正式上架 App Store 时的 2 步切换

在 `src/data/products.ts` 中找到对应产品：
1. `status` 改为 `'now-showing'`，删掉 `testFlight`；
2. `series.appStoreId` 填入 App Store 数字 ID。

构建后，产品页按钮、Smart App Banner、JSON-LD `downloadUrl`、`/llms.txt`、`/llms-full.txt` 与 `/api/series.json` 会全部自动同步。

---

### 页面文案（2026-12-14 起）

全站文案从「电影感」改成正常的产品说法，以搜索为目标：
- **标题**：每页 `<title>` 写清这一页是什么，末尾接品牌（英文 `| Yado`，中文 `| 芽豆系列`）。产品页用 `seo.title`，和 App Store 名称、副标题同一批词（芽豆账本「AI 语音记账」、芽豆空间「私密相册 · 隐藏照片视频」）。
- **一行定位** `kind`：产品名下面那一行（首页、作品章、产品页、常见问题页、llms.txt 都用它），让人和 AI 一眼知道这是什么 App。
- **可见的定义句**：产品页规格表下面直接显示 `seo.description`（「芽豆账本是一款面向 iPhone 的……」），AI 引用时有一句完整的话可抄。
- **首页 h1**：首屏是动画，h1 是一句读屏/搜索引擎读的「Yado，独立 iOS 开发者，和芽豆系列 iPhone App」。
- **状态**：已上架 / 即将上架 / 开发中 / 规划中；不再用上映、拍摄中、片单这类词。

## 二、合入 `main` 上线后 10 分钟必做

1. **Google Search Console**：添加属性 `https://my.yado1225.top`（建议用 DNS TXT 验证整个 `yado1225.top` 域属性，一次覆盖根域和子域），提交 `https://my.yado1225.top/sitemap.xml`。
2. **Bing Webmaster Tools（关键：ChatGPT Search 直接吃 Bing 索引）**：导入 GSC 或直接验证，提交 `https://my.yado1225.top/sitemap.xml`。
   - **IndexNow 已自动推送**：每次 Vercel 生产部署成功，GitHub Action `IndexNow`（`.github/workflows/indexnow.yml`）会运行 `scripts/ping-indexnow.mjs`，把线上 sitemap 里的全部 URL 推给 IndexNow。只在 `deployment_status` 事件的 environment 为 `Production`、state 为 `success` 时执行，预览部署不触发。脚本推送前会先校验线上 key 文件 `/6c3ed800b72aa5c12a7522f0d13707c3.txt`，不要删掉 `public/` 里的这个文件。
   - **需要手动推送时**：本地执行 `node scripts/ping-indexnow.mjs`（Node 18 以上，无需安装依赖），或在 GitHub 仓库的 Actions → IndexNow → Run workflow 手动运行。运行结果看 Action 日志里的 `IndexNow 响应: HTTP 200/202`。
3. **上线抽检**：
   - Rich Results Test 跑一遍 `/works/yadoa/` 和 `/works/yadoa/faq/`，确认 `SoftwareApplication` 和 `FAQPage` 无报错；
   - 访问 `https://my.yado1225.top/llms.txt` 和 `/llms-full.txt`，确认返回 `200`；
   - 用 OpenGraph / X Card 预览检查 `/og/yadoa.png` 正常展示。

---

## 三、GEO 站外破冰清单（yadoA 首发窗口）

ChatGPT、Perplexity、Google AI Overview、DeepSeek 推荐 App 时，**第三方讨论与目录收录的权重高于官网自述**。建议在 yadoA 过审上架当天至首周集中铺一轮：

### 1. 统一实体命名（非常重要）
全网发帖、目录提交、个人简介里保持一致写法，避免 AI 把同一产品拆成多个实体：
- 芽豆账本：`Yado Asset` / `芽豆账本`（2026-12-10 由「芽豆资产」改名；App 桌面名、隐私政策已统一，App Store 名称随 1.1 提审一起改；旧名字留在结构化数据的 alternateNames 里）
- 芽豆有物：`Yado Items` / `芽豆有物`（2026-12-14 起首字母大写，和 Yado Asset、Yado Vault 一致；旧写法 yado Items 留在 alternateNames 里）
- 芽豆空间：`Yado Vault` / `芽豆空间`

### 2. 高权重第三方信源（按 GEO 权重排序）
- **海外英文**：
  1. **Product Hunt**：做一次正式 Launch（带演示视频/截图 + 官网链接 `https://my.yado1225.top/works/yadoa/`）。
  2. **Reddit**：在 `r/iosapps`、`r/SideProject`、`r/iOSProgramming`、`r/personalfinance`（遵守版规，用真实开发故事和具体痛点切入，不要纯广告；附上 TestFlight 或 App Store + 官网链接）。
  3. **目录与替代品站**：AlternativeTo、SaaSHub、AppRaven、Indie Hackers（把对比标签打到清晰类别：Voice Expense Tracker / Net Worth Tracker / Subscription Tracker）。
- **中文社区**：
  1. **V2EX**（`/go/apple` 或 `/go/create`）：程序员群体对「本地优先、无追踪 SDK、说一句话记多笔、清晰隐私政策」反馈极好，且搜索引擎和国产大模型收录权重极高。
  2. **少数派 / 即刻 / 小红书**：写「为什么我做一个以账户和净资产为核心的语音记账 App」，正文自然带出产品名和官网/App Store 链接。

### 3. 评论与问答引导
App Store 真实评价里的自然词句会被 Apple 和 AI 抓取。后续可在合适的时机（例如用户连续记账 7 天后）温和触发一次系统评分弹窗，不强推。

---

## 四、根域名博客 `yado1225.top` 长尾文章规划

产品站保持克制，长尾搜索和深度对比放 `yado1225.top` 博客，每篇文章文末与正文自然内链到 `my.yado1225.top/works/<slug>/` 和 `/faq/`，双向导流、共享主域权重。

### 芽豆账本（yadoA，优先写）
1. **《为什么普通记账 App 越记越累：用一句话语音记账管理多账户净资产》**（命中：语音记账、净资产管理、账户中心记账）
2. **《多币种与海外订阅管理指南：怎么把美元/港币/人民币消费算进同一本净资产账》**（命中：外币记账、订阅管理、海外华人记账 App）
3. **《本地优先记账 App 的隐私边界：录音、云同步与数据导出应该怎么选》**（命中：隐私记账 App、本地存储记账、不登录记账）

### 芽豆有物（yadoI，临近上架写）
1. **《买一件数码产品每天到底花多少钱？物品日均成本计算方法与实践》**（命中：物品日均成本、使用成本计算、芽豆有物）
2. **《怎么整理家里的电子设备与保修单：从买来到退役/卖出的完整物品清单》**（命中：物品管理 App、电子产品保修提醒、极简物品清单）

### 芽豆空间（yadoV，临近上架写）
1. **《为什么 iPhone 的「已隐藏」相簿和 App 锁防不住知道锁屏密码的人？》**（命中：iPhone 隐藏照片、独立密码相册、防锁屏密码查看）
2. **《无服务器、纯客户端加密 + 自有 iCloud：私密相册的真正安全架构怎么选》**（命中：加密私密相册 iOS、iCloud 加密相册、零服务器隐私相册）

---

## 五、yadoA ASO 现状复核（基于 `yadoA/docs/appstore/listing.md`）

`yadoA` 已于 2026-12-09 完成一轮高质量四语言 ASO（zh-Hans / en-US / zh-Hant / en-GB 名称+副标题+关键词全去重并逼近字数上限，严格符合审核指南）。当前无需重写，仅附两条上架后迭代建议：
1. **上架 2 周后看 App Store Connect 搜索展示数据**：根据真实曝光词微调 100 字符关键词字段，优先保留带来下载转化的词（如 `net worth`、`voice`、`receipt`、`subscription`、`多币种`、`净资产`）。
2. **英文名口径已统一**：`yado_run`、App 桌面名、App Store 名称与隐私政策均已统一为 `Yado Asset`。
