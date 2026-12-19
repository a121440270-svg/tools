# 流量破局：8 周收口验证跟踪表

> 起点：2026-11-23 ｜ 验收：2026-01-18（满 8 周）
> 背景：GSC 16 个月里 `/font-compress` 占全站搜索点击 91%，其余页面大多上线不足 2 个月。
> 本轮**不再开新战场**，只做四件收口动作：索引请求续跑、canonical 重复页复核、GA4 工具事件、8 周数据跟踪。

---

## 一、基线（2026-11-19 GSC 复核）

| 指标 | 基线值 |
|---|---|
| 站点曝光（页面表合计，16 个月） | 12,172 |
| 站点点击（页面表合计，16 个月） | 509 |
| `/font-compress` 曝光 / 点击 / CTR / 均位 | 5,369 / 464 / 8.6% / 12.7 |
| font-compress 点击占比 | **91.2%** |
| `/blog/websocket-vs-sse-...-45` | 1,351 / **0** / 0% / 7.7 |
| `/blog/mybatis-multithreading-...-18` | 911 / 1 / 0.1% / 8.4 |
| `/` | 351 / 4 / 1.1% / 9.4 |
| 已编入索引 / 未编入索引 | 1,320 / 816（其中 497 是 301，正常） |
| 「Google 选择的规范网页不同」 | 104 |

GA4 基线（11-19）：近 30 天活跃用户 ~12；来源 google/organic 25、direct 6、cn.bing 5；
浏览量 Top 为 JSON Formatter(69)、站点导航(38/39)、OpsDrop(16)——**有直接访问，但搜索发现高度单一**。

## 二、本轮已做 / 在做

| 日期 | 动作 | 状态 |
|---|---|---|
| 2026-11-13 | P0：标题对齐、内链、WebP 收敛进 sitemap、元数据重复页 301、孤儿约束页补链 | 已上线 |
| 2026-11-19 | canonical/hreflang 剥离 query string；私有路由 Worker 级 noindex；WebSocket 文改标题覆盖 `alternatives to websocket`；部署 `fc98a25e` | 已上线验证 |
| 2026-11-21~22 | wheel 工具 + GEO/SEO 接线（FAQ / 场景长尾 / 对比页） | 已上线 |
| 2026-11-23 | GSC 账号复核 `huiqinliu1005@gmail.com`、域属性 `sc-domain:onlitools.com` ✅ | 完成 |
| 2026-11-23 | 重复页复核：仍 104 条，全部发现于 11-09~11-16（修复部署前），**11-17 之后零新增**；47 条带 query string | 完成（待报告刷新） |
| 2026-11-23 | 线上复查 `/image-compress?size=50`、`/send-script-to-remote-user?share=abc`：canonical 均为不带 query 的干净 URL | 完成 ✅ |
| 2026-11-23 | 剩余 14 个新页请求编入索引：本轮成功 5 条，累计 done 9 条；命中 24h 配额已停，剩 9 条待窗口释放续跑 | 进行中（断点已存） |
| 2026-11-23 | GA4 工具事件埋点：8 个工具接入 `tool_start` / `tool_success` / `tool_error`；构建通过 | 代码完成 ✅，**部署受阻** |
| 2026-11-23 | 部署：Cloudflare `wrangler deploy` 失败——SOCKS5 代理 4080 在监听但不转发（google.com / dash.cloudflare.com 全部 HTTP 000 超时）。非 token 吊销，勿跑 `npm run login` | 阻塞，待代理恢复后重跑 `npm run deploy` |

原始数据：`C:\Users\Administrator\AppData\Local\Temp\opencode\gsc-verify\`
（`state-recheck.json`、`duplicate-rows-all.json`、`urls-remaining.json`、`request-indexing-batch.mjs`）。
权威断点（已合并 9 条 done）：`C:\Users\Administrator\AppData\Local\Temp\opencode\gsc-req-batch-state.json`。

**24h 配额释放后待跑的 9 条**（2 条失败重试 + 7 条未提交）：
`compress-png-to-2mb`、`compress-jpg-to-150kb`、`compress-image-to-{250kb,2mb,5mb}`、
`reduce-image-size-to-{250kb,2mb,5mb}`、`compress-woff`。
续跑命令：
```
cd C:\Users\Administrator\AppData\Local\Temp\opencode\gsc-verify
node request-indexing-batch.mjs FF59742495DA462230AF8370C5A8358B 14 --domain=onlitools.com --urls=urls-remaining.json --state=C:\Users\Administrator\AppData\Local\Temp\opencode\gsc-req-batch-state.json
```
命中配额即停，成功后立即写回 state；GA4 事件需部署后在 GA4 实时报告验证。

## 三、8 周验收线

| 指标 | 达标线（2026-01-18） | 不达标的处理 |
|---|---|---|
| font-compress 点击占比 | **< 80%**（总量涨、占比降） | 判定仍是单页站，停止扩页，转向外部权重/引用 |
| 非 font-compress 点击 | > 0 且连续 4 周增长 | 同上 |
| `/ttf-to-woff2` | 曝光 ≥ 150/月 | 检查索引与内链，不扩页 |
| `/json-csv-convert` | 均位 ≤ 15 | 放弃该页，转内链支撑 |
| `/hash-text` | 均位 ≤ 30 | 标题二次迭代 |
| WebSocket 文 | CTR > 0（1,101 曝光的 `alternatives to websocket`） | 补 SSE/长轮询/MQTT 正面对比段后再给 4 周 |
| `/font-compress` | CTR ≥ 11%、点击 ≥ 35/周 | 继续改首屏文案，不动功能 |
| 规范重复页 | 11-17 之后无新增，存量 104 逐步回落 | 若继续新增，说明还有别的 canonical 污染源 |
| GA4 工具事件 | 至少 5 个工具每周有 `tool_success` 事件 | 无使用数据的页面不进入下一轮投资池 |

> 流量基数很小（~32 点击/月），**用 28 天滚动窗口记录，不要被单周噪声带节奏**。

## 四、每周记录（每周一填，28 天滚动窗口）

| 周次 | 日期 | 曝光 | 点击 | font 点击 | font 占比 | font CTR | 非 font 点击 | 规范重复页 | 索引请求 done | GA4 tool_success | 备注 |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---|
| W0 | 11-23 | 12172* | 509* | 464* | 91.2%* | 8.6%* | 45* | 104 | 4+进行中 | 待测 | *16 个月累计基线 |
| W1 | 11-30 | | | | | | | | | | |
| W2 | 12-07 | | | | | | | | | | |
| W3 | 12-14 | | | | | | | | | | |
| W4 | 12-21 | | | | | | | | | | 中点复盘 |
| W5 | 12-28 | | | | | | | | | | |
| W6 | 01-04 | | | | | | | | | | |
| W7 | 01-11 | | | | | | | | | | |
| W8 | 01-18 | | | | | | | | | | **验收** |

### 重点页逐周曝光（28 天窗口）

| 周次 | ttf-to-woff2 | json-csv | hash-text | websocket 文 | image-info | spin-the-wheel |
|---|---:|---:|---:|---:|---:|---:|
| W0 | 0（新页） | 64* | 118* | 1351* | 0（新页） | 0（新页） |
| W1 | | | | | | |
| W2 | | | | | | |
| W3 | | | | | | |
| W4 | | | | | | |
| W5 | | | | | | |
| W6 | | | | | | |
| W7 | | | | | | |
| W8 | | | | | | |

*标记为 16 个月累计基线，不是 28 天值；W1 起统一用 28 天窗口。

## 五、采集方式（固定口径，避免每周换算法）

1. GSC → 效果 → 域属性 `sc-domain:onlitools.com`，日期选**最近 28 天**，按页面细分；
   顶部卡片取点击/曝光/CTR/均位，页面表取 `/font-compress` 行，其余相减得「非 font」。
2. 索引 → 网页 → 「Google 选择的规范网页与用户指定的不同」行数；同时看发现日期有无 11-17 之后的新行。
3. GA4 → 事件 → 按事件名 `tool_success` 的 `tool` 参数分组，看近 28 天各工具计数。
4. 数据源与旧报告：`docs/seo-gsc-2026-11-19.md`、`docs/demand-tools-audit.md`、`docs/demand-analysis.md`。

## 六、结论分支

- **达标**：把「小而独占的精确词 × 真工具 × 首屏内链」复制到下一个字体页或 wheel 场景页；每月跑一次需求挖掘循环。
- **不达标**：页面/标题不是瓶颈，瓶颈是域名权重与外部引用。停止建页，改做外链/目录收录/AI 引用（GEO），并保留 font-compress 作为唯一流量入口继续优化 CTR。
