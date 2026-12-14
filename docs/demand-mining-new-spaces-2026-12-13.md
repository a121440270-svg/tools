# 新词挖掘：从知识库反推需求空位（2026-12-13）

口径：**需求侧不再以本站 GSC 为起点**，而是先从技能/知识库里的「工具品类」枚举种子，
再用 Google autocomplete（`client=chrome` + `google:suggestrelevance`）× Google Trends
（US, `today 12-m`，组内 ≤5 词 + 锚定词）× 真实 SERP（`num=20&pws=0`，CDP 抓取）打分，
最后用「我们能不能真的本地做出来」做能力闸门。GSC 只用来证明**空位是真的空**，不用来选词。

---

## 0. 一句话结论

按知识库枚举出的 60 个品类里，挖到两个**本站 16 个月零曝光、需求量却是已被验证簇
（`font compressor`，547 曝光/30 点击）10–18 倍**的空位：

1. **日期计算器簇**（`date calculator`，量级 18×）——SERP 前 10 有 6 个非品牌独立站，零依赖、纯前端；
2. **本地 OCR 簇**（`image to text` / `ocr`，量级 10.5–12.5×）——SERP 前 10 **9 个全是独立站、零大品牌**，
   且这 9 家全部要把图片上传到服务器，我们「图片不出浏览器」是唯一结构性差异。

同时用同一套数据**枪毙**了四个「看起来热」的候选：开发者工具（`svg optimizer` / `minify css` /
`sql formatter` / `yaml validator`，量级 0–0.12×）、`favicon generator`（0.125×）、
`meme generator`（8× 但 SERP 只剩 1 个独立站）、`qr code generator` 头词（10× 但 SERP 只有 3 个独立站）。

---

## 1. 为什么换起点：GSC 发现不了「从没上架的品类」

上一轮（`demand-mining-2026-12-12.md`）从 GSC 1000 条查询出发，结论是「除了字体簇全部排不动」。
这是对的，但它有个结构性盲区：**GSC 只能告诉你「你已经在打的词打输了」，不能告诉你「你根本没参赛的赛道有多大」。**

本轮先枚举品类再看 GSC，立刻验证了这个盲区（§3.4）：16 个月 1000 条查询里，
`pdf` 相关 **0 条**、`date calculator` 相关 **0 条**、`qr/barcode` **0 条**、`ocr` **0 条**、
`meme` **0 条**、`unit converter` **0 条**。不是排第 30 名，而是**一次都没被 Google 展示过**。
从 GSC 出发永远选不到这些词，因为它们不在样本里。

---

## 2. 四道闸门（沿用，但修正第 2 条的量级口径）

| 闸 | 规则 | 本轮变化 |
|---|---|---|
| 1 措辞 | autocomplete `google:suggestrelevance` ≥ 550 | 保留，但只用来判断「Google 认为这个说法自然」，**不能用来排序优先级**（见 §3.3） |
| 2 量级 | Trends 组内锚定：候选 ÷ `compress image`（同组锚点）≥ **1.0×** 才值得开页；≥ **5×** 才值得做完整工具 | **修正**：原来写「Trends ≥5」是错的——每个 Trends 组都被归一化到自己的峰值，绝对值跨组不可比。改为「同组锚点比值」 |
| 3 竞争 | SERP top10 里 ≥ **4 个非品牌独立站** | 保留，本轮逐条人工点名 hosts |
| 4 能力 | 能在浏览器本地完成，且文案不撒谎 | 保留（这条本轮直接否掉了 `/variable-font-converter` 式的假承诺） |

**新坑记录：`suggestrelevance` ≠ 量级。**
`favicon generator` rel = 1251（比 `date calculator` 的 601 高一倍），实测量级只有 **0.125×**；
`barcode generator` rel 1250，量级 5×；`contrast checker` rel 602，量级 0.375×。
rel 高分只说明「这个措辞是 Google 的首选补全」，和真实搜索量没有单调关系。

---

## 3. 需求侧结果

### 3.1 候选池怎么来的

从技能/知识库里的工具品类枚举 60 个种子（PDF、音视频、AI、社交尺寸、开发工具、单位/日期计算、
条码/二维码、OCR、调色板、meme、简历/发票……），跑 autocomplete 拿到 **899 条补全**，
按 rel ≥ 550 去重后落到 **约 30 个可判定的簇**，再进 Trends。

### 3.2 锚定量级表（US，12 个月，锚点 = `compress image`）

| 簇（代表词） | Trends avg | 相对 `compress image` | 判读 |
|---|---:|---:|---|
| date calculator | 72 | **18.0×** | 单一最大空位 |
| ocr | 50 | **12.5×** | 语义偏杂（含品牌 Ocrevus），以 image to text 为准 |
| image to pdf | 44 | **11.0×** | 量大但 SERP 锁死 |
| image to text | 42 | **10.5×** | 量 + 竞争双优 |
| qr code generator | 40 | **10.0×** | 量优、SERP 锁死 |
| meme generator | 64 | **8.0×** | 量优、SERP 只剩 1 独立站 |
| barcode generator | 20 | **5.0×** | 中等量 + 弱 SERP |
| png to pdf | 17 | 4.3× | 头词的长尾反而更好打 |
| color palette generator | 10 | 1.25× | 站点已有近邻能力 |
| unit converter | 5 | 1.25× | 头词小，长尾（kg to lbs）才是主体 |
| time zone converter | 5 | 1.25× | 小 |
| heic to pdf | 4 | 1.0× | 现有 HEIC 管线可直接延伸 |
| markdown to pdf | 10 | 1.1× | 需求偏 VS Code 插件意图 |
| contrast checker | 3 | 0.38× | 太小 |
| timestamp converter | 1 | 0.25× | 站点 `date-format` 已覆盖 |
| excel to json | 1 | 0.25× | 太小 |
| favicon generator | 1 | **0.13×** | rel 1251 但没量 |
| sql formatter | 7 | 0.12× | 开发者意图，几乎无量 |
| yaml validator | 1 | 0.02× | 无量 |
| svg optimizer | 0 | **0×** | 意图是 npm/github 包，不是在线工具 |
| minify css | 0 | **0×** | 无量 |
| fake data generator | 0 | **0×** | 无量 |
| webp to pdf | 1 | 0.25× | — |

### 3.3 跨组校验（证明比值法稳定）

同一个五词组内（`image to text` / `image to pdf` / `date calculator` / `qr code generator` /
`barcode generator`）一次成型，换算成 `image to text` = 1：

| 词 | 同组 avg | 比值 |
|---|---:|---:|
| date calculator | 72 | 1.71 |
| image to pdf | 44 | 1.05 |
| image to text | 42 | 1.00 |
| qr code generator | 40 | 0.95 |
| barcode generator | 20 | 0.48 |

这五个词在各自独立组里算出的比值（1.71 / 1.05 / 1.00 / 0.95 / 0.48）与同组结果偏差 < 5%，
说明「锚点比值」是稳的，可以直接横向排名。

### 3.3b 深挖长尾（26 字母扩展，看子意图）

对 10 个胜出词各跑 26 次字母扩展（`stem + " a"…" z"`），拿到的不是更多词，而是**子意图结构**：

| 头词 | 有效子意图（去掉品牌词/地域噪声后） | 对页面设计的含义 |
|---|---|---|
| `date calculator` | ① between two dates / between 2 dates / from date to date / time between dates ② count days / how many days / number of days ③ add or subtract days ④ in months ⑤ **excluding weekends and holidays** ⑥ pregnancy / legal / uscis | 一页三 tab（差 / 加减 / 工作日），工作日排除是明确的差异化需求；`pregnancy`/`uscis` 是另一个受众，别混进主页面 |
| `image to text` | ① ocr / converter / extractor / reader ② word（导出 docx）③ bulk / no limit ④ japanese / korean（语言包）⑤ **prompt / description / llm / models / art**（多模态大模型意图，不是 OCR） | 头词被 AI 生图/描述意图污染，落地页必须用 `OCR`、`copy text` 明确锚定文字提取；语言包（日/韩）是加分项不是主卖点 |
| `color palette generator` | ① from photo / from image ② hex codes / rgb / hex ③ based on one color ④ **no ai** ⑤ interior design ⑥ from name | 「from image」是最匹配我们能力的子意图（也正好是 GSC 那 61 曝光的来源）；`no ai` 说明有一批人反感 AI 生成色板 |

### 3.4 GSC 空位证明（16 个月，1000 条查询）

| 簇 | 匹配查询数 | 曝光 | 点击 |
|---|---:|---:|---:|
| `pdf`（任意形态） | **0** | 0 | 0 |
| image → pdf | 0 | 0 | 0 |
| date calculator 类 | 0 | 0 | 0 |
| qr / barcode | 0 | 0 | 0 |
| ocr / image to text | 0 | 0 | 0 |
| meme | 0 | 0 | 0 |
| unit converter 类 | 0 | 0 | 0 |
| favicon | 0 | 0 | 0 |
| svg | 0 | 0 | 0 |
| timestamp / timezone | 2 | 8 | 0 |
| 调色板 / 取色 | **13** | **61** | 0 |

唯一的既有信号是取色：`hex color picker from image` 19 曝光（pos 11.7）、
`hex code from image` 10、`rgb color picker from image` 8，全部 0 点击。
说明 `/image-color-picker` 的**能力对，但页面没有承接「从图片取调色板」这个说法**。

---

## 4. 竞争侧结果（真实 SERP top10，非品牌独立站计数）

| 簇 | top10 主要 hosts | 独立站 | 判定 |
|---|---|---:|---|
| date calculator | timeanddate×2, calculator.net, **bestcase**, **shiftflow**, **thecalculatorsite**, **economictimes**, **omnicalculator**, **easecloud** | 6 | **PASS** |
| image to text | **imagetotext.info / .io / .cc**, quillbot, **imgocr**, **transkribus**, **prepostseo**, **picturetotext**, **klippa** | 8–9 | **PASS（零大品牌）** |
| barcode generator | **barcodesinc, tec-it**, yotpo, cognex, **opticon**, **mobiledemand**, **me-qr**, **labeltac**, **barcodeapi** | 6 | **PASS** |
| unit converter | **unitconverters.net**, **digitaldutch**, knovel, **unitslab**, calculator.net, **unitconverterpro** | 6 | **PASS** |
| color palette generator | coolors, canva, figma, adobe, **magicpattern**, **mycolor.space**, **jukeboxprint**, **paletton**, **muz.li**, **colourpalettegenerator** | 6 | **PASS** |
| image to pdf | ilovepdf, acrobat.adobe, smallpdf, **dpdf**, **pdf24**, canva, camscanner, **drawboard** + 1 YouTube | 3 | FAIL（头词锁死） |
| qr code generator | qr-code-generator.com, adobe, **qrcode-monkey**, **tqrcg**, canva, qr.io, **goqr.me** | 3 | FAIL（头词锁死） |
| meme generator | imgflip, **memebetter**, adobe, iloveimg, 9gag, canva, kapwing, viggle | 1–3 | FAIL（模板资产是壁垒） |

**读法**：`image to text` 的 SERP 是最健康的一条——9 个结果里 6 个是同一个模板的独立站
（imagetotext.info/.io/.cc 三家同构），零大品牌，说明这个意图**没有被打成品牌壁垒**；
而 `date calculator` 里 `shiftflow.app`、`easecloud.io` 这种小站能进前 10，说明权重门槛也不高。

---

## 5. 评分与决策

评分 = 量级比值 × SERP 健康度 × 能力贴合度（站点现有能力的复用程度）/ 建造成本。

| 簇 | 量级 | SERP | 能力现状 | 成本 | 决策 |
|---|---:|---|---|---|---|
| date calculator | 18.0× | PASS 6 | `date-format` 已存在，纯日期运算 | 极低 | **P0** |
| image to text（本地 OCR） | 10.5–12.5× | **PASS 9** | 站点是图片工具站，天然贴合；tesseract.js 探针已通过（§6.2） | 中 | **P0**（已上线） |
| barcode generator | 5.0× | PASS 6 | 纯 canvas 绘制，JsBarcode ~50 KB | 低 | **P1** |
| color palette from image | 1.25×（长尾 61 曝光） | PASS 6 | `/image-color-picker` 已有取色内核 | 极低 | **P1** |
| image → pdf 长尾 | 1.0–4.3× | 头词 FAIL，长尾未验 | `heic2any` + 图片解码已有，需 pdf-lib | 低 | **P1**（只做 heic/png/webp→pdf） |
| image → pdf 头词 | 11.0× | FAIL 3 | 同上 | 低 | **不做头词** |
| unit converter 长尾程序 | 1.25× | PASS 6 | 纯换算表 | 中（批量页） | P2 |
| qr code generator | 10.0× | FAIL 3 | `qrcode` 依赖**已在仓库** | ~0 | P2（只做「无过期/无水印/免登录」长尾） |
| meme generator | 8.0× | FAIL 1 | 需模板资产 | 高 | 拒绝 |
| 开发者工具 4 件套 | 0–0.12× | — | — | 低 | **拒绝** |
| favicon generator | 0.13× | — | — | 低 | **拒绝** |
| contrast checker | 0.38× | — | — | 低 | 拒绝（可并入 palette 页的次要模块） |
| markdown to pdf | 1.1× | — | 需 PDF 排版 | 中 | 拒绝（意图偏插件） |

---

## 6. P0 落地设计

### 6.1 `/date-calculator`（第一优先，零风险）

**意图三分（从补全直接读到）**：`between two dates`（差多少天）、`add to or subtract from a date`
（日期加减 N 天/周/月）、`business days` / `count days`。三种模式做进同一页的三个 tab，
默认落在「两个日期相差几天」。

- 路由：`/date-calculator`，六语言。
- H1：`Date Calculator: Days Between Dates and Add or Subtract Days`（en），各语言独立标题。
- 输出：相差天数 / 周+天 / 月+天 / 工作日数（排除周六日）；加减后的日期 + 星期 + 第几周。
- 本地处理声明：日期只在本机运算，不上传（这是真的）。
- FAQ（4 条）：含不含起始日、闰年、时区/DST、工作日怎么算。
- 子页（长尾，P1）：`/days-between-dates`、`/add-days-to-date`、`/business-days-calculator`、
  `/age-calculator`。长尾结构见 §3.3b：`between two dates` 与 `count days` 是同一意图的两种说法，
  优先做「工作日排除周末/节假日」这一条（补全里明确出现 `excluding weekends and holidays`，
  且现有竞品多数只算自然日）。
- 与 `date-format` 互链：`date-format` 管时间戳/格式化，`date-calculator` 管日期运算——两个不同意图，
  避免自相残杀。

### 6.2 `/image-to-text`（本地 OCR，第二优先，需先过能力闸）

**为什么值得**：量级 10.5–12.5×，SERP 零大品牌，且 9 个竞品全部上传图片。
我们若真做到本地，唯一的差异点是可验证的，不是营销话术。

**能力闸门（已通过，2026-12-13 实测）**：tesseract.js `6.0.1`，引擎 + 语言包自托管在
`public/ocr/`，探针脚本与样本留在 `C:\Users\Administrator\AppData\Local\Temp\opencode\ocr-probe\`。

| 样本 | 版面 | eng | eng+chi_sim |
|---|---|---|---|
| 干净英文账单截图（1000px 宽） | psm 3 自动 | 89.2% | 89.2% |
| 同一张 | **psm 11 稀疏** | **98.7%** | **98.7%** |
| 中英混排 | psm 3 | 71.4%（英文模型读不了中文，预期） | **98.9%** |
| 表格（数字 + 金额） | psm 11 | 95.2% | 95.2% |
| 旋转 + 提亮的手机翻拍 JPEG | psm 11 | 95.5% | 95.5% |

字级准确率 = 去空白后 Levenshtein（与人工校对真值比）。浏览器内（自托管 wasm，非 Node）
复测三张：97.8% / 98.2% / 98.9%，引擎置信度 93–95，`createWorker` 968 ms，
单张识别 0.85–1.72 s。

三条影响实现的结论：

1. **默认必须 psm 11（稀疏）**。psm 3 会跳过按钮、卡片、表格单元格里的文字；同一张账单
   psm 3 读不到 `Download PDF` / `Manage billing`，psm 11 读到了，准确率也从 89.2% 升到 98.7%。
2. **中文模型会在每个汉字之间插空格**，直接复制会得到 `论文 摘要`；必须在前端做 CJK 空格折叠。
3. **纯 `eng` 模型跑中英混排会输出乱码**（71.4%），所以语言选择要显式提供 `eng+chi_sim`，
   且默认语言按界面语言给：zh→chi_sim、ja→jpn、de→deu、fr→fra、ar→ara。

体积（`public/ocr/` 合计 13.8 MB，全部按需加载）：core `simd-lstm` wasm.js 3.95 MB、
worker 111 KB、`eng` 2.95 MB、`chi_sim` 1.72 MB、`jpn` 1.98 MB、`deu` 1.30 MB、
`fra` 0.69 MB、`ara` 1.62 MB。用户只下载自己选的那一种语言。

- 路由：`/image-to-text`，六语言；H1 `Image to Text: Copy the Text Out of Any Image`（含
  `Image to Text` + `copy`，命中 `copy text from image` 的搜索意图）。
- 输出：可编辑文本框 + 一键复制 + `.txt` 下载 + 语言选择 + 三种版面模式。
- 文案硬约束：只声称实测过的语言与准确率区间（干净截图 97–99%，倾斜照片更低，手写最弱）；
  不写「100% 准确」；标题/首屏必须出现 `OCR` 与 `copy text`，因为 `image to text` 这个头词被
  多模态大模型意图污染（§3.3b）。

### 6.3 P1 落地点

| 页面 | 复用 | 说明 |
|---|---|---|
| `/barcode-generator` | 新增 JsBarcode | CODE128/EAN/UPC/Code39，导出 PNG/SVG，纯本地 |
| `/color-palette-from-image` | `/image-color-picker` 内核 | 承接 `hex color picker from image` 这 61 曝光；输出 5–8 色 + HEX + 复制 |
| `/heic-to-pdf`、`/png-to-pdf`、`/webp-to-pdf` | `heic2any` + pdf-lib | 落在一个 `/image-to-pdf` 工具上，长尾做独立标题页 |

---

## 7. 执行顺序

1. `/date-calculator` → 六语言 → 验证 → 部署（不依赖任何新包）。
2. `/image-to-text`：tesseract.js 探针已通过（§6.2），已与 `/date-calculator` 同一批上线。
3. `/barcode-generator`、`/color-palette-from-image`、三张 `*-to-pdf` 长尾。
4. 每上新页仍走四闸门 + 六语言 + `data/tool-content.ts` + `llms.txt` + sitemap 自检。

---

## 8. 本轮发现的待修问题

1. **`public/llms.txt` 里有一句过期文案**：「Exact-size compression pages exist for 20 KB, 50 KB,
   100 KB, 200 KB, 500 KB and 1 MB targets」——20/50/100/500 KB 四页已在 `0b401d1` 折叠并 301，
   这句话现在是错的，且是直接喂给 AI 助手的句子，优先级高。
2. 代理端口已从 `4080` 变为 `7890`（clash.meta-windows-386）；`trends.mjs` 已改为
   `process.env.SOCKS_PROXY || 'socks5h://127.0.0.1:7890'`，`autocomplete-*.mjs` 同步。
3. 上一轮遗留的 GSC 索引请求本轮已处理：`/case-converter` 重新提交并确认（`requested:true, confirmed:true`），
   `/woff2-to-ttf` 返回 `requested:false, confirmed:true`（已被 Google 收录，无需再提）。当日配额未触顶。

---

## 9. 数据文件

| 文件 | 内容 |
|---|---|
| `autocomplete-new-2026-12-13.json` | 60 种子 × 补全 + rel（899 条） |
| `ac-expand-2026-12-13.json` | 10 个胜出词 × 26 字母的深挖长尾 |
| `trends-new-out.json` / `trends-calib-out.json` | Trends 分组 + 锚定交叉校验 |
| `serp-new-out.json` | 8 个候选词的 SERP top10 hosts 与标题 |
| `gsc-gap.txt` | GSC 空位统计（pdf/date/qr/ocr/meme/unit/favicon/svg 全 0） |
