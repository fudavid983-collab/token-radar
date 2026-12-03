# Q26 提交前终审

评审对象为 `fudavid983-collab/token-radar` 的 `main`，完整提交为 `2bf7598a741546d5fcb6ddc019f9c5d3eaed2f9b`。远端 `main` 与本地检出的提交一致。该提交已合入 Q25（#39）。开工时 #40、#38、#37、#36、#25、#10 均为 Open。本轮续做前通过 `git ls-remote` 确认 `main` 仍指向上述 SHA，已有 `q26-final-review` 指向初版 `5956f9fa1c00eb95036ad4015701b1b2e679c8b3`。分支与 `main` 的差异仅为本笔记。

## 1. 默认首页、详情和方法页是否使用同一口径

**不一致。** 在仓库默认首页点击 “Scoring methodology” 会从 11 月的密封估值榜进入 12 月的历史评分方法。两页各自显示的日期属实，但入口没有标明切换样本，方法页也不能据以复算刚才看到的榜单名次。

| 从哪里读 | 页面实际使用的数据 | 用 Steakhouse Financial 核对 |
| --- | --- | --- |
| 默认首页 `dashboard/index.html` | `dashboard/app.js` 默认读取 `dashboard/view-data.js`，对应 `input/snapshot.json` 的 2026-11-14 密封样本。758 个源协议，40 个必选，榜单 150 行，按隐含美元估值降序。 | 估值第 1，TVL 为 $2,753,981,495，以 Api3 为同业的隐含估值为 $8,192,336,959。 |
| 从默认榜进入的协议详情 | 同一密封行，详情把估值名次和五维分数作为两个指标。 | 分项依次为 85.67619、缺失、13.79631、76.57757、80.97484。按 25、20、15、15 加权并除以 75 得 **63.74823 → 63.75**，与详情相符。 |
| 从默认首页进入的 `dashboard/methodology.html` | `dashboard/methodology.js` 读取 `dashboard/data.js`，对应 `data/snapshot.json` 的 **2026-12-01 17:10:48.815 UTC**。9,142 个源协议，354 个有同业、12 个无同业，前 150 按分数排名。 | 在这套历史数据中，五项分为 95.75173、50、16.19228、70.29746、84.06067，分母 100，得 **62.83011 → 62.83**，历史第 11。 |

分项的正式算法是把观测值在该期所有合格候选（含无同业者）的 `log1p` 最小值和最大值之间线性映射到 0–100。常量维度计 50，缺失维度从分子与分母同时剔除。名义权重依次为规模 25、费用适配器 25、七日 TVL 变化绝对值 20、类别 15、收录时长 15。历史与密封使用各自的边界。实现见 `src/scoring.ts`、`src/sealed-board.ts` 和 `main.ts`。

**三份文字披露也未对齐。** `README.md` 把 12 月排名写成根 `board.json`，仍写正 TVL 链数及 `log1p(x)/log1p(max)`。`README-EN.md` 正确区分两榜且写明当前公式。方法页的公式适用于其历史数据，但 “Highest scores”、样本规模和观测范围均不能解释默认估值名次。根目录 `dossier.json` 是密封提交包，方法页却把它链接为历史报价与时间戳的依据。`src/dossier.ts` 打包时会去掉历史入口，所以裁判收到的密封首页本身没有这个跨期方法链接。上述发现足以暂缓提交。


## 2. 官方 gate、挂载入口与提交资格

依据 [官方 kit](https://make.fun/c/token-radar-01/kit) 的 `RULES.txt` 和 [当前提交要求](https://make.fun/api/competitions/token-radar-01/requirements) 核查。根 `LICENSE` 为 [OSI 批准的 MIT](https://opensource.org/license/mit)，[GitHub 元数据](https://api.github.com/repos/fudavid983-collab/token-radar) 也识别为 MIT，仓库公开且创建于 2026-12-01 14:30:29 UTC，晚于赛题开放。官方包内快照和库与仓库逐字节一致：快照 SHA-256 为 `42a71213519479f3a180cc5010cbbf6bd18a2447fa0ad29e4c5122b6c9184393`，库为 `9ca51b6e5cd84fe46cb0efa61e2ea99365a1fb0e21f2b75e6007f977f0dc326e`。

在两个空输出目录分别绑定只读 `/bot`、只读 `/input`、可写 `/output`，无参数执行 `node main.ts`。Node v24.22.3 权限模式只准写 `/output`，入口仅用标准库。两次输出文件逐字节一致，与根榜、两份密封页面数据和根 dossier 也分别一致。实际运行版本见上，官方 Node 22 容器与服务端 scorer 结果尚未取得。官方 CLI 的 `grade-local` 明确返回 scorer 和 reference 未在 kit 发布。下表为本地对照规则的结论。

| 官方检查 | 结果与证据 |
| --- | --- |
| `board_file` | 通过本地检查。231,828 字节，150 行、150 个唯一合法 slug，均在官方 758 项中。名称、排名、估值整数范围及步骤字段满足规则。SHA-256 为 `d480cc01870aa41b131ba749e01a9f2a670cccbbfb5c8a01f9091f909debd3c1`。 |
| `coverage` | 通过本地检查。40/40。 |
| `sorted_by_value` | 通过本地检查。排名连续 1–150，150 个估值互异且严格降序。 |
| `farm_steps` | 通过本地结构检查。482 条，每行 3–5 条，去首尾空白后 141–408 字符。 |
| `dashboard_files` | 通过本地检查。6 个普通文件共 292,967 字节，含 index、CSS、JS。文件名合规，静态 HTML 属性、内嵌样式、CSS 和 JS 网络模块引用通过扫描。 |
| `screenshots` | 通过本地文件检查。榜单 132,234 字节、详情 133,202 字节、筛选 137,589 字节，三张均为可完整解码的 1440×810 PNG。画面与当前版本的一致性见 Playwright 复核。 |
| `dossier_matches` | 通过本地检查。由 kit 原版 `buildDossier` 只传 65,536 字节文本上限独立重建，逐字节一致。格式 `makefun/dossier/v1`，601,158 字节，SHA-256 为 `e8f5e76a3712601d3196413b78db0e8b8cd718027e422eecdbcddfef37af9713`。文本保留 61,645 字节，末尾报告截去 1 个文件、231,854 字节（`view-data.js`）。 |

**Transcript gate 待验。** 受审提交的 `transcripts/` 只有交付文档、索引和一个 TSV，未见 harness 原始日志、原生导出、提交 bundle 或 `makefun-run.json`。官方表单允许在仓库之外另上传，当前证据没有覆盖那份上传材料。须用实际拟提交的原始记录和 run record 执行当前 kit 的 `check`，取得通过结果后再判断提交资格。


## 3. 评分、候选选取与估值复算

从两份快照独立重建候选、同类计数、peer 匹配、归一化边界与权重，逐行比较输出。历史样本的 354 个有 peer、12 个无 peer，页面 150 条评分及排名和 20 个详情分项均复算一致。历史前三为 USDT0 73.76、Function FBTC 71.22、Tydro 68.55。密封评分群为 244 条（228 条有 peer）。150 个展示行中，147 条分项和总分一致，b14g、Saturn、Réti Pooling 位于评分群外，分数与雷达均为空。密封费用适配器整维缺失，历史样本中观测到的适配器标记恒为 1，所以每个有观测值的历史候选该项得 50。七日变化取绝对值，对两个时期分别归一化。

150 条密封估值均可复算。143 条使用候选 TVL × 同类最近 peer 的流通市值 / TVL，7 条使用 kit 的增长与成熟度回退。密封前 20 和历史详情前 20 的 1×、2×、3× 均由未舍入锚值各自取整。密封最终展示顺序按估值，评分只用于补充说明及候选筛选相关口径。

**候选补位使用了另一套评分。** `src/sealed-board.ts` 从 `src/ranking.ts` 的 `ranked` 顺序取 110 个可选名额，后者仍用活跃链数及仅除对数最大值的旧评分，密封输入没有链级 TVL。页面得分则来自 `scoreCandidates`。保持 40 个必选、peer、TVL 门槛和版本过滤，仅将补位改按页面现行五维分排序，110 个名额中会替换 16 个。例如当前入选 Decibel（35.84），未入选 Shift DeFi（60.68）。这影响入榜成员，和已验证的最终估值降序是两个判断。

**估值口径有一个赛制披露缺口。** 143/150 的 peer 锚值只依赖 TVL 和流通市值比，七日增长与收录时长进入雷达分，直接进入估值的只有 7 条回退。官方 AI 评委的估值维度明确考察 TVL、七日增长和无代币运行时长。七项机器 gate 未要求三个因子全部进入主估值，这是评审契合度问题。


## 4. 数据真实性抽查

- **密封数据。** 逐行检查 150 条榜单的十个原始字段均来源于 kit 快照。另复核 Steakhouse Financial、Gauntlet、Veda、USDD、Nonce Capital、b14g、USDT0 与对标 Api3 的 TVL、变化、上市日及代币元数据。以 Steakhouse 为例，输入 TVL 为 $2,753,981,495，Api3 的快照 TVL $11,776,271、流通市值 $35,031,165，复算估值 $8,192,336,959。
- **30 日曲线。** 以 DefiLlama 的 [Steakhouse](https://api.llama.fi/protocol/steakhouse-financial)、[Gauntlet](https://api.llama.fi/protocol/gauntlet)、[Veda](https://api.llama.fi/protocol/veda)、[USDD](https://api.llama.fi/protocol/usdd)、[Nonce Capital](https://api.llama.fi/protocol/nonce-capital) 日序列回查，2026-10-15 至 11-13 共 150/150 个日点相符。11-14 的五个末点都等于密封 TVL，来源时点为 01:18:33.201 UTC。五个末点均与同日日线端点不同，页面已有混合口径注释。历史详情另抽查前三个协议的 30/90 日六个基线，6/6 相符。
- **历史 FDV。** `data/detail-observations.json` 为 Api3、Concrete 和 Aquarius 留有 12-01 报价与时间戳，[CoinGecko markets](https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=api3,concrete,aquarius) 实际也有三个 ID、FDV 和更新时间。接口返回的是 12-03 报价，无法独立追证此前报价值。FDV 情景的锚由冻结流通市值计算，历史 Peer FDV 报价用于历史分配情景。
- **代币分类。** 11 月密封榜没有 USDT0 或 Function FBTC，150 行的快照代币信号字段均未记录代币。12 月历史榜却在 “Tokenless Protocols” 下列出 USDT0（第 1）及 Function FBTC（第 2）。官方 [USDT0 文档](https://docs.usdt0.to/) 说明其锁定 USDT 后 1:1 铸造，[Function FBTC 文档](https://docs.fbtc.com/) 说明 FBTC 已以 BTC 1:1 支持。历史榜标题需要把快照未记录与已核验产品区分开；这不是密封榜的 slug 或覆盖违规。

补验官方运行版本：Node **22.23.5** 在只读 `/bot` 和 `/input`、可写 `/output` 的两个空环境均运行成功，输出与 Node 24 结果逐字节一致。使用 Node 的权限模式限制文件写入和禁开子进程，入口及运行路径只访问本地文件。服务器容器的判分结果仍待取得。入场账户的仓库归属和签名也须在提交时由实际账户确认；受审提交未见 `.makefun/owner.json`，若 GitHub 登录与仓库 owner 已关联则无需该文件。


## 5. Playwright 离线复核与截图核对

在 Node 22.23.5 下用临时检出运行 `npm run start`，类型检查成功，生成的两榜页面数据和根榜单与受审提交逐字节一致，根 dossier 也维持一致。Playwright 使用 Chromium 158.0.8127.0、离线上下文及 1440×810 视口，从磁盘打开仓库默认页和实际 `/output` 密封页。两套均显示 150 行、40/40，默认排名一致。按 Risk Curators 筛出 22 行，逐项验证按估值、TVL 及七日变化排序、零匹配、清空筛选及详情返回操作。

两套页面各打开全部 150 个详情，验证名称、估值名次、美元估值、雷达、缺失分提示、前 20 的 peer 面板显隐和所有 farming 步骤。两套均为 0 个外部请求、0 个控制台或页面错误、0 个资源失败。另验证仓库历史 Top 20、热力图、Steakhouse 62.83 详情，以及默认首页的方法入口会进入 12 月五维说明。新发现的方法页跨页返回问题见下节。

**截图画面未跟上 Q25。** 三张提交图最近改于 P11（`315af75`）。Q25（`081f436`）改了首页和 dossier，未重抓截图。OCR 与实际密封页重抓对比确认，`1-board.png` 仍是旧布局和三张故事卡，缺少现在的 TVL concentration、五张 30-day TVL trends 卡和新故事区位置。现行密封首页有两张故事卡，TVL 集中度独立成块。`2-detail.png` 的第 1、63.75、Api3 及雷达对应当前数据。`3-filtered.png` 的 Risk Curators、TVL 排序和 22/150 仍符合现行数据，截取的旧榜单布局需与当前导出一起刷新。当前 dossier 字节可重建，但封面显示的是旧版，存在评委第一项所检查的画面与代码不一致。


## 6. 两份 README 与方法页逐项对照

| 初版指出的差异 | 续做核对与修复位置 |
| --- | --- |
| `README.md` 把历史分数榜写成根 `board.json`，评分公式过时 | 第 14、20、32、36、42–44 行须对齐当前产物。根 JSON 为 11-14 估值榜，无 `url` 或 `tvlGrowth30d` 字段。历史评分实际在 `dashboard/data.js`。历史 Top 50 是基线目标样本，当前有 21/150 条可算，详情 13/150 条可算，二者首位均为 Tydro（+301.27%）。`npm run start` 生成榜和页面数据，独立密封命令重建 dossier。Users 和归一化见第 3 节。 |
| 默认首页的方法入口切到历史样本 | `dashboard/index.html:214` 的入口无日期和用途提示。`dashboard/methodology.html` 的 9,142/354/150/12 与历史样本相符，其公式和排名说明以 12 月数据为上下文。默认入口应提供密封方法或显式标注历史跳转。方法页的估值表由 `dashboard/methodology.js:32` 生成链接，遗漏 `?view=score`，Playwright 从方法表点击 Steakhouse 落回密封 63.75；对应的历史详情是 62.83。 |
| 历史方法页以根 dossier 作为历史报价和来源证据 | `dashboard/methodology.html:72,80,90` 的引用指向密封 dossier 或声称其中有历史覆盖。根文件只有 `cover/images/schema/text`，由 11 月密封包重建。历史日期与报价在 `data/detail-observations.json`，历史估值锚、历史详情及未匹配原因在 `dashboard/data.js`。应引用实际证据。 |

`README-EN.md:41,43,53,57` 已区分两榜、给出现行 Users 与归一化算法。第 33、65–71 行仍把当前根 dossier 和提交套图描述成 P9，实际根 dossier 随 Q25 重建，PNG 停在 P11。第 42 行说两套视图都展示三张故事卡，Q25 密封默认页实际显示两张故事卡、独立的 TVL 集中度及五条 30 日趋势。方法页的历史 30 日统计已正确显示 21/150、13/150，应反向用于校对 README。


## 7. 正式裁决 · NO-GO

暂缓以 `2bf7598a741546d5fcb6ddc019f9c5d3eaed2f9b` 提交。七项产物的本地验收和 Node 22 两次字节复跑均通过。提交前仍有资格证据和评审交付缺口：实际 transcript 包未通过可核查的预检，官方收到的封面画面与 Q25 密封首页存在可复现的不一致。后一项直接影响官方评委的首项标准。候选补位使用旧公式、历史链接和披露错位进一步增加评审时的解释成本。现有证据支持暂缓提交，服务端有效性仍以实际检查为准。

### 精确修复清单

1. **补正式提交预检。** 以实际提交 SHA 配齐拟上传的 harness 原始记录或平台原生导出、run record、指令及系统提示状态和必要父会话，运行官方 kit 的 `check --kit . --repo <repo> --transcripts <bundle>`。保留通过输出，同时以实际参赛账户核实仓库归属和签名条件。
2. **刷新评委实际看到的套图和 dossier。** 从最终密封 `/output/dashboard` 重拍同一 SHA 下的榜单、详情、筛选三图。榜单画面同时交代 Q25 的 TVL 概览及实际数据行，详情保留 Steakhouse 雷达和 Api3，筛选复核 Risk Curators + TVL。重新运行入口，生成根 dossier 和密封 dossier，校验 1440×810、单图 ≤512 KiB、dossier ≤1.5 MiB，并用原版 kit 校验逐字节相同。保留新图和实际页面逐图比对结果。
3. **兑现密封榜的补位口径。** 在 `src/sealed-board.ts` 明确补位排序。若采用展示的五维分，以 `scoreCandidates` 的总分、TVL、slug 重排可选席位，并重跑独立复算。若产品有意保留旧补位规则，在密封方法中给出该规则及其输入，说明它与雷达分的区别。两个方案均需复验 40/40、150 行、最终估值降序与新增缺失值行为。
4. **统一方法入口、证据和 README。** 按第 6 节修正默认入口的快照语义、20 条历史详情链接的 `?view=score`、历史报价与未匹配项的证据链接，以及两份 README 的生成流程、代理变量、历史覆盖、Q25 首页和提交图版本。验收用同一个 Steakhouse 例子在各自页面闭环复算。把历史 USDT0、Function FBTC 标为已核实的代币产品，或从历史候选集排除后重新生成历史披露。
5. **对照估值评分项复核模型说明。** 在密封页和可被 dossier 收录的源码中明确主估值、7 个回退以及雷达之间的关系。在下一轮决定是否把增长和时长纳入当前 143 行的主估值。若采用，复算估值顺序、详情、图和 dossier。若保留 peer 锚，在提交决策中明确承担官方评委估值维度的契合度风险。

先完成第 1、2 项，再以拟提交 SHA 重开终审。第 3、4 项为本项目的口径与披露验收。第 5 项为评委质量复核。正式裁决只适用于上述受审 SHA。

### Astra 限范围复核

本节草案推送后，Astra 单次复核了证据和推导，结论同意内部 NO-GO。复核确认两项暂缓依据各自成立：实际 transcript 上传件的提交资格待证，封面与当前密封首屏的差异可复现。七项本地通过及字节复现的结论限于本地。模型和披露问题作为项目验收或评委质量项，正式裁决按此限定。
