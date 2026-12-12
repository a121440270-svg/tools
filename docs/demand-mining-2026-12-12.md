# 需求挖掘：为什么没抓到红海词，以及下一步该挖哪里（2026-12-12）

口径：GSC `sc-domain:onlitools.com`，网页搜索，16 个月（2025-08 → 2026-12）；
需求侧 = Google autocomplete（`client=chrome` + `google:suggestrelevance`）× Google Trends（US, today 12-m）
× 真实 SERP（`num=20&pws=0`，CDP 抓取）；供给侧 = 仓库 `pages/**` + GSC 页面报告 + `site:` 查询。

---

## 0. 一句话结论

**流量低不是「标题没匹配红海词」，而是「红海词的 SERP 我们进不去，我们在做的长尾词又几乎没有量」。**
两个具体事实：

1. 1000 条 GSC 查询里，`compress image`、`resize image`、`background remover`、`jpg to pdf` 这类头词**一条都没出现**——不是排第 11 名，是排在 100 名之外，所以「改标题」对它们完全没有杠杆。
2. 我们自己造的 19 个约束变体页（`compress-png-to-1mb` 这一类）16 个月合计 **607 曝光 / 2 点击**，平均位次 30–65，而这些短语在 Trends 里量级是 **0–4**。

结论：**继续加红海头词页 = 无效；继续加约束变体页 = 也无效。** 唯一被验证有效的模型是字体簇（`font compressor` 排第 5，小站 SERP，2,502 曝光 / 201 点击）。下一步是把「字体模型」的条件复制到另外 2–3 个窄簇上。

---

## 1. 现状：流量的真实分布

| 指标 | 值 | 说明 |
|---|---|---|
| 16 个月点击 / 曝光 | 621 / 20,252 | CTR 3.1% |
| 近 3 个月点击 / 曝光 | 188 / 13,400 | CTR 1.4%，曝光涨但点击没跟上 |
| GSC 页面报告里有曝光的路径 | **541** | 而 `site:onlitools.com` ≈ **1,330** 条 |
| 即「索引了但 16 个月零曝光」 | **≈ 790 条（59%）** | 索引不是瓶颈，排名才是 |

查询级聚类（1,000 条样本，8,849 曝光 / 224 点击）：

| 簇 | 查询数 | 曝光 | 点击 | 位置 | 判断 |
|---|---|---|---|---|---|
| 字体 / WOFF / TTF | 55 | **2,502** | **201** | 16.9 | 唯一有排名的簇（点击占 90%） |
| 博客技术文（websocket 等） | 104 | 1,958 | **0** | 17.4 | AI 摘要吸走，位置 8 也 0 点击 |
| 品牌 / 竞品词（toolmole 等） | 15 | 1,771 | 1 | 8.0 | 无法转化，接受 |
| 大小写 / 去重文本 | 87 | 766 | 8 | 43.7 | 位置太差 |
| 裁剪 / 比例 | 60 | 363 | 0 | 50.2 | 位置太差 |
| 转盘 / 随机 | 21 | 249 | 1 | 12.6 | 只有法语博彩词有量 |
| JSON / Base64 / 开发工具 | 51 | 215 | 3 | 45.3 | 位置太差 |
| 证件照 | 29 | 107 | 0 | 34.6 | 意图是「附近拍照店」，不是在线工具 |
| 放大 / 增加大小 | 28 | 92 | 0 | 33.5 | **意图错配**（见 §3.3） |
| 图片缩放 | 20 | 81 | 0 | 29.1 | 位置太差 |
| 格式转换 | 26 | 64 | 0 | 36.1 | 位置太差 |
| EXIF / 元数据 | 11 | 33 | 0 | 36.7 | 量太小 |

一句话：**除了字体，其余 15 个簇全在「有工具、有页面、但排不动」的状态。**

---

## 2. 需求侧三件套：红海词到底有多大、有多难

### 2.1 Google Trends（US, 12 个月均值，组内归一化到 100）

| 关键词 | 均值 | 近 12 周 | 变化 | 判断 |
|---|---|---|---|---|
| spin the wheel | 84 | 87 | −5% | 娱乐类头词，最大量 |
| resize image | 82 | 62 | −23% | 红海头词 |
| background remover | 75 | 61 | −31% | 红海头词 |
| passport photo size | 72 | 49 | −31% | 信息意图（尺寸表），不是工具 |
| image upscaler | 70 | 49 | −32% | 需要真超分能力 |
| upscale image | 63 | 45 | −25% | 同上 |
| compress image | 60 | 40 | −26% | 红海头词 |
| wheel spinner | 52 | 47 | −18% | 娱乐类 |
| jpg to pdf | 51 | 31 | −18% | 红海（iLovePDF/Adobe） |
| reduce image size | 45 | 34 | −28% | 红海 |
| case converter | 31 | 14 | −45% | 中等，且在下滑 |
| increase image size | 29 | 22 | −43% | 与我们的 padding 工具**意图不符** |
| font compressor | **16** | 1 | **−68%** | 我们的王牌，但盘子很小且在缩 |
| ttf to woff2 | 6 | 2 | +100% | 小但上升 |
| **compress jpg to 100kb** | **0** | 0 | — | 我们做了页面，但量级测不到 |
| **compress png to 200kb** | **0** | 0 | — | 同上 |
| **compress jpg to 1mb** | **0** | 0 | — | 同上 |
| **compress image to 250kb** | **2** | 0 | −100% | 同上 |
| remove duplicate lines online | 0 | 0 | — | SERP 很弱，但量也测不到 |
| unicode font generator | 0 | 0 | — | 与我们的「font checker」意图不同 |

**读法**：Trends 的 0–2 不代表绝对没人搜（长尾短语 Trends 有下限），但**意味着不值得为它单独做一个产品线**——只能作为附属页/FAQ。我们 19 个约束页正是「为 0–4 的词各建一页」。

### 2.2 Autocomplete（相关性 = Google 自己愿意补全的强度）

| 短语 | rel | 现状 |
|---|---|---|
| increase image size without losing quality | **1250** | 我们页面服务的是 KB 填充，意图错配 |
| bulk image compressor | **1251** | 无批量压缩页 |
| compress jpg to smaller size | **1250** | 无对应页 |
| remove background from image | **1251** | 技术已在包里（id-photo 用 @imgly），无通用页 |
| merge images to pdf | **1251** | 只有图片合并，没有 PDF 输出 |
| print multiple photos on one page | **1251** | 有内部方案文档，未上线 |
| passport photos | **1251** | 意图偏线下（near me） |
| uppercase to lowercase converter | **1250** | 有页面（`/case-converter`），位置 41 |
| ttf to woff2 converter | 558–601 | 有页面，位置 46 |
| compress font file | **1150** | 有页面，位置 30 |
| woff2 to ttf converter | 750 | **反向转换未单独成页** |
| font subsetter online | 602 | 无独立页（只有 font-compress 的一个 tab） |
| unicode font generator | **1250** | 意图是「花体字生成」，与 font checker 完全不同 |
| compress jpg to 100kb / 200kb / 500kb | 605 / 604 / 603 | **有页面**，位置 40–65 |

### 2.3 SERP 竞争形态（真实抓取，`num=20`）

| 查询 | top10 构成 | 判定 |
|---|---|---|
| compress image | Adobe Express、TinyPNG、TinyJPG、FreeConvert、iLoveIMG + **AI Overview** | 进不去 |
| compress image size | 同上 | 进不去 |
| compress jpg to 100kb | 11zon、Pi7、jpeg-optimizer、Cloudinary、ResizePixel、Zamzar、Evernote、SmallJPG、iLoveIMG + AI Overview | 全是精确匹配专用工具站，且已占位 |
| compress png to 200kb | Cloudinary、zeeconvert、11zon、compresspng、Pi7、iLoveIMG、Adobe、Smallpdf、ezyzip | 同上 |
| increase image size without losing quality | Adobe Firefly、simpleimageresizer、ResizePixel、Canva、Fotor、Pixlr、Picsart、imageupscaler | AI 超分产品垄断 |
| merge images to pdf | iLovePDF、PDF24、dpdf、Adobe、Smallpdf、CamScanner、Canva | 进不去 |
| background remover | remove.bg、Adobe Firefly、Canva、PicWish 等 | 进不去 |
| spin the wheel | wheelofnames、spinthewheel.io/.app、pickerwheel、yayspinner | 专用站 + 品牌 |
| **font compressor** | fontcompressor.com、nanofile.io、fontsource、fonts2u、**onlitools（第 5）**、memejpg、youcompress、aicreate | **小站混战，我们在里面** |
| compress ttf to woff2 | cloudconvert、fontsource、routenote、dplugins、everythingfonts、madegooddesigns、youcompress、convertsimple、freefileconvert | 无品牌垄断，可打 |
| font subsetter | everythingfonts、fontsubset.com、fonttools 文档、paulcalvano、monotype 文档、abacktools、github | 文档 + 小站混合，可打 |
| woff2 converter | cloudconvert、fontsource、kombu、routenote、groupdocs、dplugins | 中等，可打 |
| remove duplicate lines online | dedupelist、textfixer、browserling、pinetools、openreplay、json2csharp、wordcounttool、listcombinator、infobyip | **全是个体小站**（最弱的 SERP），但 Trends 量级 0 |
| bild komprimieren（DE） | iLoveIMG、PDF24、Adobe、compressjpeg、Smallpdf、Canva | 本地也是品牌局 |
| compresser une image（FR） | iLoveIMG、Adobe、imagecompressor、imageresizer、filevert、osmova、FreeConvert | 本地词有小站缝隙 |
| comprimir imagen（ES） | iLoveIMG、compressnow、Adobe、TinyPNG、compressjpeg、compressimage.io | 同上 |

**我们站点在 12 个受检 SERP 里只出现 1 次（font compressor #5）。** 这就是「没抓到红海词」的全部答案：不是没写，是没资格。

---

## 3. 三个被数据推翻的假设

### 3.1 「约束变体页能切红海」——已被自己的数据推翻

19 个约束页，16 个月：

| 页面 | 曝光 | 点击 | 位置 |
|---|---|---|---|
| `/compress-image-to-5mb` | 228 | 2 | 38.9 |
| `/compress-jpg-to-150kb` | 61 | 0 | 44.8 |
| `/reduce-image-size-to-2mb` | 40 | 0 | 40.4 |
| `/compress-png-to-1mb` | 37 | 0 | 64.6 |
| 其余 15 页 | **≤35** | 0 | 20–65 |
| **合计** | **607** | **2** | — |

同一时期字体簇 2,502 曝光 / 201 点击。**19 个页面的产出 = 1 个字体页的 24%。**

### 3.2 「索引不够」——不成立

`site:onlitools.com` ≈ 1,330 条；GSC 有曝光的路径 541 条；`site:onlitools.com/compress` ≈ 25 条（约束页确实被索引）。
问题在排名与权重，不在抓取。

### 3.3 「`/increase-image-size` 是放大工具」——意图错配，且是搜索量最大的那一档

- 搜索侧：`increase image size without losing quality` rel=1250；`image upscaler` Trends 70、`upscale image` 63。
- 我们的页面：把文件字节填充到目标 KB，**像素尺寸不变**。
- 结果：在位置 35 拿到 321 曝光、0 点击——用户在找「变大变清晰」，我们给的是「变大不变」。
- 处理：已在上一次改动里把文案改正确（并明确写出「不提升画质」），但**这个页面只能吃 `increase image size in kb` 这一档**（GSC 位置 9.2，13 曝光）。真要进这一簇，需要真实超分能力（WASM 放大模型），成本高，见 §5 P2。

---

## 4. 唯一成功模型：字体簇为什么成立

| 条件 | 字体簇 | 约束页簇（失败） |
|---|---|---|
| 搜索意图 | 「把我的字体变小」= 具体作业 | 「压到 100KB」= 参数，用户其实搜 `compress image` |
| SERP 对手 | 全是独立小站（fontcompressor.com、nanofile.io、fonts2u…） | 品牌 + 精确匹配工具站集群 |
| 我们有没有真能力 | 有（subset + WOFF2 全流程） | 有，但同质化 |
| 有没有内容可展开 | 有（字形覆盖、语言子集、variable、反向转换） | 无（只是数字不同） |
| 结果 | 2,502 曝光 / 201 点击，位置 5–6 | 607 曝光 / 2 点击，位置 30–65 |

**可复制的四条准入条件**（后续所有新页面按此判定）：

1. autocomplete rel ≥ 550；
2. Trends 相对量 ≥ 5，**或** GSC 已有 ≥20 曝光；
3. SERP top10 中 ≥4 个是非品牌独立站；
4. 我们有**真实能力**（不是改个标题就能「服务」的意图）。

---

## 5. 方案

### P0（2 周内，最高 ROI）

**P0-1 停止新建约束变体页，收敛现有 19 页。**
保留有曝光的 5 个（`compress-image-to-5mb`、`compress-jpg-to-150kb`、`reduce-image-size-to-2mb`、`compress-png-to-1mb`、`image-compress-to-200kb`），
其余 14 个（曝光 ≤25）301 到对应主工具页；把内链和抓取预算集中到能排的 5 个。
证据：19 页合计 607 曝光，前 5 页占 401 / 607 = 66%。

**P0-2 字体簇纵向做深（唯一已验证的簇，SERP 无品牌）。**
按 autocomplete + SERP 证据，三个具体缺口：

| 新页/改造 | 证据 | 动作 |
|---|---|---|
| `/variable-font-converter`（变量字体 TTF↔WOFF2） | SERP `compress ttf to woff2` 出现 dplugins「Variable Font Converter」，无大牌；autocomplete `ttf to woff2 variable` rel=601 | 现有 subsetter 增变量字体轴保留，独立页 + 独立 title |
| `/woff2-to-ttf`（反向转换独立页） | autocomplete `woff2 to ttf converter` rel=750；GSC 已有 8 曝光、位置 34 | 从 `/ttf-to-woff2` 拆出独立 URL（双向转换本来就是同一工具），独立 title/H1 |
| `/font-subsetter` 内容加深为「按 Unicode 区段/语言子集」 | SERP `font subsetter` 全是文档 + 小站；autocomplete `font subsetter online` rel=602 | 已有页面，加「Google Fonts 子集 / 按语言 / 按字符」直达答案段 + 3 条 FAQ |

**P0-3 把 `compress fonts for web` 当「非约束型头词」试点。**
上次改动已加答案段。该词 410 曝光、位置 57（近 3 个月位置 30，在上升），是唯一「头词形态 + 我们在往上爬」的组合。2 周后只看它的位置。

### P1（4 周内，需一点新能力）

| 机会 | 证据 | 判断 |
|---|---|---|
| `/background-remover`（通用抠图） | `background remover` Trends 75；`remove background from image` rel=1251；@imgly 已在依赖里（id-photo 在用） | 头词进不去，但可打 `remove background from photo/passport photo` + 「不上传、浏览器内处理」差异；先做 1 页验证 |
| `print multiple photos on one page` | rel=1251；SERP 是论坛 + 少量工具（已有 `docs/demand-print-layout.md`） | 工具已具备（merge-images + 布局），差一个专用落地页；量级用 Trends 测不到，按「附属功能页」做 |
| 本地化约束长尾（DE/FR/ES） | DE `bild komprimieren` 也是品牌局，但 `bild auf 100 kb verkleinern` 这类本地约束词 SERP 是小站；FR `compresser image en 100 ko` 同理 | 我们 6 语言骨架已在，缺的是**本地语言正文**（tool-content 目前英文）。只给 5–8 个本地长尾写母语文案，比新开英文页便宜 |

### P2（明确不做，写进决策记录）

| 不做的 | 原因 |
|---|---|
| `compress image` / `resize image` / `background remover` 头词 | Adobe/TinyPNG/iLoveIMG/remove.bg 垄断 + AI Overview |
| `merge images to pdf` / `jpg to pdf` 头词 | iLovePDF/PDF24/Adobe/Smallpdf 垄断，需新增 pdf-lib 能力 |
| `image upscaler` / `upscale image` | 需真实超分模型（WASM），当前 padding 工具无法承接；先把 `/increase-image-size` 限定在 KB 意图 |
| `unicode font generator` | 是「花体字生成」，与 font checker 意图不同，红海且技术栈不同 |
| `spin the wheel` / `wheel spinner` | wheelofnames 等专用站垄断；我们的 249 曝光基本来自法语博彩词，不追 |
| 继续新增 `compress-*-to-*` 变体页 | 19 页 607 曝光 / 2 点击，边际收益为负 |

---

## 6. 判定规则（写死，供以后每个新页面过一遍）

新页面上线前必须同时满足：

1. autocomplete rel ≥ 550 的短语出现在 title/H1；
2. Trends 均值 ≥ 5 **或** GSC 该意图已有 ≥20 曝光；
3. SERP top10 中 ≥4 个是非品牌独立站；
4. 工具具备**该意图**的能力（不是文案改写）。

不满足 1–3 的一律降级为「现有页面的 FAQ / 答案段」，不新开 URL。

---

## 7. 验证（2 周 / 4 周）

| 指标 | 现状 | 2 周目标 | 4 周目标 |
|---|---|---|---|
| `compress fonts for web` 位置 | 30 | ≤22 | ≤15 |
| `font compressor` 位置 | 5.5 | 保持 ≤6 | ≤4 |
| `/woff2-to-ttf` 新页曝光 | 0 | 出现曝光 | ≥50 |
| 变量字体 / OTF 转换 | — | 引擎升级（保留 fvar/GSUB）后再评估，见 §9.2 |
| `/font-subsetter` 位置 | 28.7 | — | ≤20 || 约束页合并后（5 页）曝光 | 401 | ≥480 | ≥650 |
| 站点整体 CTR | 1.4% | ≥2% | ≥2.5% |

判据：**不再看「加了多少页」，只看「每个簇有没有出现位置 ≤15 的页面」**。没有位置 ≤15 的簇，就该停手换方向。

---

## 8. 数据文件

| 文件 | 内容 |
|---|---|
| `gsc-queries.json` / `gsc-pages.json` | GSC 16 个月查询/页面（DOM 抓取） |
| `autocomplete-en-us.json` | 45 个 seed × 10 条 suggestion + rel 分值 |
| `trends-2026-12-12.json` | 10 组 × 5 词，US 12 个月时序 |
| `serp-2026-12-12.json` / `serp2` / `serp3` | 25 个真实 SERP 的 top10 标题与域名 |
| 站点：`C:\Users\Administrator\AppData\Local\Temp\opencode\` | 以上均为临时目录，可重跑 |

---

## 9. 执行记录（2026-12-12 当天落地）

### 9.1 P0-1 已上线：20 个约束页 301 收敛

| 项 | 结果 |
|---|---|
| 全量文件数 | **25 个**（不是估算的 19 个；GSC 页面报告只显示有曝光的 19 个） |
| 保留 | 5 个有曝光：`compress-jpg-to-150kb`(61)、`compress-png-to-1mb`(37)、`compress-image-to-5mb`(228)、`image-compress-to-200kb`(35)、`reduce-image-size-to-2mb`(40) = 401 / 607 曝光 |
| 301 | 其余 **20 个**（含 6 个 16 个月零曝光）→ `/image-compress?size=…`，六个语言前缀各自一条规则，共 120 条 |
| 实现 | `nuxt.config.ts` 的 `FOLDED_IMAGE_SIZE_PAGES` 单一映射 + `PRERENDER_EXCLUDE` 同源展开，生成 `foldedImageSizeRedirects` |
| 内链清理 | 5 个保留页的兄弟按钮改指向存活页或 `?size=` 预填；`/image-compress` 预设网格去掉 6 条 path、related 导航换成 3 个存活页；ToolMole 对比页 2 处链接与「每个尺寸都有专用页」的说法一并改掉 |
| 生产验证 | `/compress-jpg-to-100kb` → `301 /image-compress?size=100`；`/de/…`、`/zh/…` 同样 301 到带前缀目标；5 个保留页 200；`__sitemap__/en.xml` 312 条且不含任何收敛页 |

### 9.2 P0-2 修正：变量字体页**不做**（有实测证据）

原计划做 `/variable-font-converter`。实测本站转换引擎（`fonteditor-core`）对可变字体
（Inter Variable，输入含 `fvar gvar avar HVAR MVAR STAT`）写回 TTF 后，表只剩
`GPOS OS/2 cmap gasp glyf head hhea hmtx loca maxp name post prep`：

- `fvar / gvar / avar / STAT` 全部丢失 → 输出是**默认实例的静态字体**；
- `GSUB / GDEF` 也丢失 → 连字等 OpenType 替换特性不保留（`GPOS` 保留）。

也就是说，承诺「保留变体轴」会是一句假话，违反准入第 4 条。**改为**：

1. `/woff2-to-ttf` 已上线（真能力：同一引擎反解压），FAQ 里把「可变字体被压平、
   OpenType 替换表不保留」写明；
2. `/font-subsetter` 增加 3 条 FAQ（它原本只有长文、没有 FAQ/schema）；
3. 变量字体 / OpenType 保真作为 **P2 引擎升级**：换 `harfbuzzjs` 子集/转换管线
   （保留 `fvar/gvar/GSUB`），再把 `/variable-font-converter` 捡回来。

### 9.3 准入规则修订：Trends 绝对值不可跨组比较

Trends 的 0–100 是**组内归一化**结果，跨组直接比会得出错误结论。修正第 2 条：

> Trends 均值 ≥ 5 **或** 在同一组里 ≥ 我们已排进 top-10 的某个词的 30% **或** GSC 该意图已有 ≥ 20 曝光。

依据：单独一组测 `woff2 to ttf | ttf to woff2 | woff2 converter | font converter | font compressor`，
得 `font converter 66`、`font compressor 5`、`woff2 to ttf 2`、`ttf to woff2 2`。
`woff2 to ttf` 绝对值只有 2（低于旧阈值 5），但它在我们已验证能排到第 5 名的
`font compressor` 的 40% 左右，且 autocomplete rel=750、SERP 前 10 里 8 个是
cloudconvert / fontsource / routenote / everythingfonts / fontdance / fontconverter.io /
freefileconvert / transjt.ai 这类可竞争的站，并非品牌垄断。

### 9.4 顺带测量的两个「看似更大」的机会

| 关键词 | 组内量 | SERP 形态 | 结论 |
|---|---|---|---|
| `font converter` | 66（本组最大） | lingojam、textfancy、picsart 等**花体字生成器**占了 4 席 | 意图混杂（用户要 fancy text），我们的真转换工具不服务它 → 不做 |
| `otf to ttf` / `ttf to otf` | 未测（同族） | cloudconvert/convertio/routenote/everythingfonts/convertsimple 等 | 可打，但 `fonteditor-core` **不做 CFF→glyf 轮廓转换**，OTF→TTF 会失真 → 需引擎升级后再做（并入 P2） |

### 9.5 引擎保真度：单独记一条债

现在 `/ttf-to-woff2` 与 `/woff2-to-ttf` 的文案只说「轮廓/度量/hinting 不变」，这是准确的，
但用户最容易踩的是「连字没了、可变字体变静态」。已写进 `/woff2-to-ttf` 的长文与 FAQ。
**下一步（P2）**：换用保留全部表（除显式子集外）的管线，届时再对外强调「保真」。

