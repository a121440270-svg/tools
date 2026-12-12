# GSC × GEO/SEO 内容优化方案（2026-12-12）

数据来源：Google Search Console，资源 `sc-domain:onlitools.com`，搜索类型「网页（文本）」。
口径：16 个月（2025-08 → 2026-12）+ 近 3 个月，查询表 1,000 行、页面表 548 行（DOM 抓取）。
所有位置 = 展示加权平均排名。

---

## 1. 数据快照

| 指标 | 16 个月 | 近 3 个月 | 说明 |
|---|---|---|---|
| 点击 | 621 | 188 | 近 3 个月占 30% |
| 曝光 | 19,600 | 13,400 | **近 3 个月占 68%**，站点在起量 |
| CTR | 3.2% | 1.4% | 曝光涨得比点击快 → 大量零点击曝光 |
| 平均排名 | — | 28.2 | 大量页面停在 30–50 名 |

按区段拆分（16 个月，按页面路径聚合）：

| 区段 | 路径数 | 曝光 | 点击 | 点击占比 |
|---|---|---|---|---|
| 工具页（根路径） | 76 | 11,655 | 590 | **95%** |
| 博客 | 229 | 6,173 | 4 | 0.6% |
| 本地化页（/zh /ja /de /fr /ar） | 237 | 2,424 | 27 | 4.3% |

结论一句话：**曝光在涨，但涨的大部分是「零点击曝光」；真正带来点击的只有工具页，而工具页里 90% 的点击来自字体集群。**

---

## 2. 三个结构性问题

### 2.1 价值高度集中在字体集群（应加固，不是分散）

| 证据 | 数值 |
|---|---|
| 字体类查询（56 条） | 2,514 曝光 / 201 点击（占查询级点击 90%） |
| `/font-compress` 单页 | 5,854 曝光 / 499 点击 / CTR 8.5% |
| 核心词位置 | `ttf compressor` 5.4、`compress ttf file` 5.9、`compress ttf` 5.5、`font compressor` 6.6 |
| 核心词 CTR | 10–18%（位置 5–6 的健康值） |

这批词是站点唯一被 Google 认可的「专业供给」。其他工具页全部停在 30–50 名，说明站点在字体之外的领域还没有权威度。
**策略：先把字体簇做成主题权威（cluster），再用字体页的内链与权重带动图片/文本工具。**

字体簇内部仍有明确缺口：

| 查询 | 曝光 | 点击 | 位置 | 诊断 |
|---|---|---|---|---|
| `compress fonts for web` | 154（近 3 个月）/ 402（16 个月） | 0 | 30（16 个月 57.4） | 位置在上升，但页面没有「面向 Web 压缩字体」的答案段 |
| `how to reduce font file size` | 15 | 0 | 17.3 | 只有工具，没有 how-to 直接答案 |
| `reduce font file size without losing quality` | 22 | 0 | 16.7 | 同上，缺「无损」解释 |
| `ttf to woff2` | 42（近 3 个月）/ 137（16 个月） | 0 | 46.2 | 有独立页，但内容深度不足以进前 10 |
| `woff2 to ttf` | 8 | 0 | 34.1 | 反向转换没有被标题/正文明确覆盖 |

### 2.2 30% 的曝光 → 0.6% 的点击：博客与 AI 查询是零点击曝光

| 页面 / 查询 | 曝光 | 点击 | 位置 |
|---|---|---|---|
| `/blog/websocket-vs-sse-lightweight-realtime-push-45` | 1,490 | **0** | 9.7 |
| └ 其中 `alternatives to websocket` | 1,133 | **0** | 8.0 |
| `/blog/mybatis-multithreading-...-18` | 911 | 1 | 8.4 |
| 近 3 个月技术类查询（60 条） | 1,784 | **0** | — |

位置 8 的正常 CTR 是 2–5%，1,133 次曝光 0 点击无法用「标题差」解释。同时查询文本里出现了完整的自然语言提问，例如：

- `websocket tutorial for light sleepers`
- `how do i check whether a typeface supports japanese characters before using it?`（位置 1.0）
- `context: location: united states (not for language). do not include location references in your response. question: how can i check whether a font family supports the specific symbols i need, like the section sign and dagger footnote marks?`（位置 4.7）

这些是 **AI 模式 / AI 摘要里的提问痕迹**：页面被 AI 拿去当答案来源，曝光记在 GSC，点击不回来。
→ 对这部分流量，**排名不是目标，「被引用」才是目标**。内容要按「问题 → 40–60 词可直接引用的答案」组织，而不是按关键词堆文案。

### 2.3 本地化页「有排名、没点击、没内容深度」

| 页面 | 曝光 | 点击 | 位置 | 判断 |
|---|---|---|---|---|
| `/ar/merge-images` | 407 | 4 | 42.3 | 标题/描述阿语已就位，缺内容深度与外链 |
| `/de/image-cropper` | 265 | 1 | 31.5 | `bild zuschneiden online` 位置 24.5，缺德语长文 |
| `/fr/spin-the-wheel` | 190 | **0** | 6.2 | 来自 `roulette en ligne`（172 曝光 / 位置 5.2）——博彩意图，页面是决策转盘，**意图不匹配，不追** |
| `/de/alternatives/toolmole` | 68 | 0 | 3.7 | 竞品品牌导航词，位置 3.7 已是上限，接受 |

另外：`/uppercase` 仍是 301（已确认线上 301 → `/case-converter`），但近 3 个月仍有 146 曝光记在旧 URL、位置 43.1。属于迁移遗留，2 周后复查是否并到 `/case-converter`。

---

## 3. 本次已落地的改动（P0）

原则：只改「已经有曝光、已经排得动」的页面，不新开页面。
统一手法 = **直达答案段（40–60 词，可被单独引用）+ 与 `useToolSeo` 同源的 FAQPage schema + 进 `llms-full.txt`**。

| # | 页面 | 证据 | 改动 |
|---|---|---|---|
| 1 | `/font-compress` | `compress fonts for web` 154 曝光 / 位置 30 / 0 点击；`how to reduce font file size` 位置 17.3 | 新增「Compressing fonts for the web」答案段（90%+ 缩减、subset 无损）；4 条 FAQ：如何为 Web 压缩、如何无损缩小、WOFF2 与 TTF/WOFF 体积差、会不会压坏重音/CJK |
| 2 | `/ttf-to-woff2` | 头词 `ttf to woff2` 42 曝光 / 位置 46.2 / 0 点击 | 4 条 FAQ：TTF 与 WOFF2 区别、转换是否损质、转换与 subset 的先后、WOFF2 能小多少 |
| 3 | `/font-unicode-checker` | 275 曝光 / 位置 28.7；AI 提示词式查询位置 1.0–4.7 | 新增「查某个符号/某种语言是否支持」答案段；4 条 FAQ：查 §/† 等符号、查日语假名汉字、方框乱码的成因、缺字形 vs 缺 Unicode 区段 |
| 4 | `/case-converter` | 979 曝光 / 8 点击 / CTR 0.8% / 位置 41.8 | 新增 how-to 直达答案；4 条 FAQ：大写转小写、批量把 ALL CAPS 转正常、重音与非拉丁文字、免费与隐私 |
| 5 | `/image-aspect-ratio` | 363 曝光 / 0 点击 / 位置 49.8 | 新增「如何改图片比例」答案段；4 条 FAQ：怎么改、比例 vs 分辨率、会拉伸还是裁切、1920×1080 是几比几 |
| 6 | `/increase-image-size` | 321 曝光 / 0 点击 / 位置 35；`increase image size in kb` 位置 9.2 | **修正内容错误**（原长文写的是「放大像素」，工具实际是「放大文件体积」）；4 条 FAQ：怎么把 KB 变大、变大会不会更清晰、为什么门户说照片太小、文件大小 vs 像素尺寸 |
| 7 | `/id-photo` | 241 曝光 / 0 点击 / 位置 38.8；`id photo maker` 家族有量 | 标题 `ID Photo Generator` → **`ID Photo Maker`**（匹配搜索用词）；新增 `idPhoto.seoTitle` 并在 6 个语言里各自成句（避免本地化页出现「Passfoto-Generator — Free Passport…」这种中英混排标题）；描述改为含尺寸/免费/浏览器内处理；4 条 FAQ：免费做证件照、护照照尺寸、手机照能不能用、是否上传 |

实现位置：

- `data/tool-content.ts` — 长文与 `faq` 数据（`ToolContent` 新增可选 `faq`，并导出 `getToolFaq(path)`）
- `components/ToolContentSection.vue` — 新增「Quick answers」区块（可见 FAQ）
- 各页面 `useToolSeo({ faqItems })` — 与可见 FAQ 同源，生成 FAQPage schema
- `scripts/generate-llms.mjs` — `llms-full.txt` 追加 Q&A（AI 抓取用）
- 已重跑 `npm run llms`：`public/llms.txt`、`public/llms-full.txt`

### 为什么是这几页，而不是新做页面

- 这些查询已经有曝光（说明 Google 认这个页面），改内容的边际收益 > 新页面从 0 起步。
- 新页面的机会（如 `compress fonts for web` 独立落地页）在数据上只有 ~50 曝光/月，先做答案段验证；若 2 周后该词位置进入前 15 且 CTR 起来，再考虑独立页。

---

## 4. GEO 内容规范（后续所有页统一执行）

1. **每个 H2 下第一段 = 40–60 词、脱离上下文也能读懂的答案**（AI 只会摘一段）。
2. **FAQ 可见 + 同源**：页面可见的 Q&A 与 `useToolSeo({ faqItems })` 用同一份数据，schema 与正文永远一致。
3. **答案里写事实，不写形容词**：「本地处理 / 不上传 / 免费 / 无注册 / 支持哪些格式 / 数值范围」比「高效专业」更容易被引用。
4. **主动写限制**：如 `increase-image-size` 的填充不会提升画质、`id-photo` 不保证官方受理。AI 更愿意引用承认边界的页面，用户也更信。
5. **llms.txt 收口**：内容改动后必须 `npm run llms`，否则 AI 侧语料不更新（deploy 脚本不会自动跑）。
6. **标题必须按语言成句**：`i18n` 的 `fallbackLocale: 'en'` 意味着本地化文案缺失时会**静默回退成英文**。任何用 `t('xxx')` 拼出来的 `<title>` 都要在 6 个 locale 里给全（本次 `/id-photo` 就踩了这个坑：只加英文 `seoTitle` 会得到「Passfoto-Generator — Free Passport, Visa & ID Photo Online」）。

---

## 5. 上线与验证清单

- [x] `npm run llms` 重新生成 `public/llms.txt` / `llms-full.txt`
- [x] `npm run build` 通过（预渲染 498 路由，与改动前一致）
- [x] 构建产物自检（`.output/public/**/index.html`）：8 个目标页均 4 个 JSON-LD 全部可解析、FAQPage 条目无重复、正文出现「Quick answers」；`/id-photo` 六个语言 `<title>` 已各自成句
- [x] `npm run deploy`（Cloudflare Worker，2026-12-12，上传 645 个资源）
- [x] 生产验证（线上 HTML）：7 个页面均有 FAQPage + 可见 Quick answers + 预期 `<title>`；`/de/id-photo`、`/ar/id-photo`、`/zh/id-photo` 标题已本地化
- [x] GSC「请求编入索引」：`/font-compress`、`/font-unicode-checker`、`/id-photo`、`/increase-image-size`、`/image-aspect-ratio` 5 条成功（`ttf-to-woff2` 早前已提交）
- [ ] `/case-converter` 待配额释放后补交（`C:\Users\Administrator\AppData\Local\Temp\opencode\gsc-geo-urls-one.json`，滚动 24h 窗口，命中配额即停）
- [ ] 确认 sitemap 仍被读取（`gsc-sitemap-ops`）
- [ ] **2 周后重跑同一份 GSC 导出**，只看 4 个指标：`compress fonts for web` 位置、`case-converter` CTR、`ttf-to-woff2` 位置、新增 FAQ 查询是否出现

### 成功判据（2 周 / 4 周）

| 指标 | 现状 | 2 周目标 | 4 周目标 |
|---|---|---|---|
| `compress fonts for web` 位置 | 30 | ≤ 22 | ≤ 15 |
| `/ttf-to-woff2` 头词位置 | 46.2 | ≤ 35 | ≤ 20 |
| `/case-converter` CTR | 0.8% | ≥ 2% | ≥ 3% |
| 站点整体 CTR | 1.4% | ≥ 2% | ≥ 2.5% |

---

## 6. 未做 / 待决策（P1–P2）

| 优先级 | 事项 | 原因 / 下一步 |
|---|---|---|
| P1 | 博客 `alternatives to websocket`（1,133 曝光 / 位置 8 / 0 点击）加对比表 + 开头直达答案 | 博客正文在 D1（`/blog/[id]` 动态渲染），改内容要动数据库或后台，不在本次代码改动范围；改完后极可能拿到 AI 引用 |
| P1 | `/de/image-cropper`、`/ar/merge-images` 补本地化长文 | 位置 24–42，缺本地语言内容深度；需要 de/ar 母语长文（6 语言同批原则） |
| P1 | `/image-to-webp`、`/date-format`、`/hash-text`（112–168 曝光 / 位置 33–49） | 同样可用「答案段 + FAQ」打法，下一批 |
| P2 | `compress fonts for web` 独立落地页 | 先看答案段效果，位置进前 15 再考虑 |
| P2 | `/fr/spin-the-wheel` 的 `roulette en ligne` 曝光 | 博彩意图，产品不匹配，不追 |
| P2 | `toolmole` 品牌词（592 曝光 / 位置 7.2 / 0 点击） | 竞品导航词，无法转化，接受现状 |
| P2 | 本地化页 FAQ 的 6 语言版本 | 当前 `tool-content` 的 FAQ 为英文（与既有长文一致），后续按 locale 翻译 |
