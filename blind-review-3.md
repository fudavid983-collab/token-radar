# Q24 中期盲评 #3 · 主线与变体 C

**推荐主线 `315af75`。** 两版用官方输入生成的密封榜单都收齐 40 个必选协议。选择主线的理由是评委拿到的三张图、估值榜和详情能互相核对，仓库访客打开首页也能查到同一份榜单。C 的报刊式首页更善于讲清 TVL 集中度和趋势，但这组内容主要在历史评分页；其正式交付仍沿用改版前的三张图。两次匿名判决都选了主线，选中率 **2/2（100%）**；按官方 margin 折算，本场对 C 的双向平均得分为 **85%**。

## 基线

2026-12-03（北京时间）核对远端。main 已依次合入 watchlist 修订 #33（`2bf3c8d`）、交付记录 #34（`d5e1a45`）、dossier 与三张截图刷新 #35（`315af75`）。收尾时 #25（C，`963ef96`）、#10（B，`d92a160`）和 #36（P12）均开放。B 和 P12 不参评。沿用的 `q24-blind-review-3` 原头 `cfab31b` 已有计数笔记，基于 #34，无 PR。#35 的四个改动仅涉及三张提交截图和根 dossier，榜单、生成器与官方输入均与 #34 相同。[主线](https://github.com/fudavid983-collab/token-radar/commit/315af75224363ff90e468ad1b9671d15a9750dc2) · [C](https://github.com/fudavid983-collab/token-radar/commit/963ef9677c21649477bbed98810799b6743fb917) · [前次计数原件](https://github.com/fudavid983-collab/token-radar/blob/cfab31bb30d6a672369f2e68e094112d97f12e7b/blind-review-3.md)

## 两两盲判与胜率

用两个彼此独立、无项目上下文的模型会话。每位评审只见按代号隔离的正式 dossier 内容，先看榜单、详情、筛选三张原图，再看同包的源码文本（保留官方截断）。两次出场顺序相反，评审锁票后揭盲：R8 为主线，T4 为 C。优先判断页面能否与源码相互印证，再看估值、farming、查榜操作和视觉。[官方 The judge](https://make.fun/api/competitions/token-radar-01?submissions=summary) · [仓库盲评口径](BLIND-REVIEW-PACK.md)

| 出场顺序 | 选择 | 优势幅度（1–5） | 影响判决的可见证据 |
| --- | --- | ---: | --- |
| R8 → T4 | R8 | 3 | 两张封面都写 40/40、榜首约 81.9 亿美元。R8 的深色样式、故事卡与同行估值面板能在源码中定位。T4 的图是深底无衬线标题，CSS 指定纸白底和衬线标题。T4 首屏能看到更多榜行，详情图还能直接读到 10 USDC 的未签名预演。 |
| T4 → R8 | R8 | 4 | 同样先在截图与源码一致性处分出胜负。R8 筛 Risk Curators、按 TVL 排序后显示 22/150；详情中的 `renderPeer` 对应 Api3 的 2.9747× 流通市值/TVL，且标明 FDV 缺失。T4 的 `../data.js` 在实际输出根目录，位于 dossier 的 dashboard 源码清单之外。 |

**内部选中率**为主线 2/2、C 0/2，主线达到仓库 80% 的内部线。**官方公式下的本地对局估计**取两次 margin 对应的分数均值：主线 (0.8 + 0.9)/2 = **0.85**，C = **0.15**。这是一对固定提交、两个模型会话的结果；全赛场胜率和服务端判决均未知。主线的 `view-data.js` 已列入文件清单，但其单行数据超过剩余展示预算，评审也无法靠 dossier 源码逐行核验它。下文的计数抽查独立于盲票。

## 两个入口的证据

**密封榜单**由根入口读取赛方冻结的 2026-11-14 快照并写入输出目录。两版先纳入所有必选 slug，再补足候选，最终按隐含美元估值降序排名。前次已逐份计算官方名单与顶层行 slug 的交集。[主线选行与估值](src/sealed-board.ts) · [C 选行与估值](https://github.com/fudavid983-collab/token-radar/blob/963ef9677c21649477bbed98810799b6743fb917/src/sealed-board.ts)

| 密封输出 | 行数 | 必选覆盖 | 快照外行 | 榜单 SHA-256 前缀 |
| --- | ---: | ---: | ---: | --- |
| 主线 | 150 | **40/40** | 0 | `d480cc01870a` |
| C | 150 | **40/40** | 0 | `29ba59926c34` |

**仓库默认榜单**取各提交根目录的 `board.json`。主线默认页与密封输出共用估值榜。C 的无参入口按 12 月 1 日历史快照评分，根榜单截前 150，首页显示评分前 20。C 的 20/40 表示 150 行中有 20 个不同的必选 slug；与首页显示多少行是两个计数。[主线入口](main.ts) · [C 入口](https://github.com/fudavid983-collab/token-radar/blob/963ef9677c21649477bbed98810799b6743fb917/main.ts) · [C 历史榜单](https://github.com/fudavid983-collab/token-radar/blob/963ef9677c21649477bbed98810799b6743fb917/src/historical.ts)

| 仓库根文件 | 行数 | 必选覆盖 | 快照外行 | 榜首 |
| --- | ---: | ---: | ---: | --- |
| 主线 | 150 | **40/40** | 0 | Steakhouse Financial |
| C | 150 | **20/40** | 49 | Gauntlet |

## 影响选择的差异与修复

| 优先级 | 差异和判断 | 后续修复与验收 |
| --- | --- | --- |
| P0 | C 的默认与正式入口给出不同日期、榜首及覆盖率。主线把历史评分榜放在单独入口，默认展示提交用的估值榜。 | C 默认页改读同一密封榜单，历史评分保留具名入口。核对首页、根文件、密封输出的榜首，以及必选协议的行、名次和估值。 |
| P0 | #35 为主线刷新榜单、详情和筛选图。#25 只改 HTML/CSS，打包时仍复制改版前的三张图。截图过格式门槛后，评委还要核对画面与源码。 | C 从自己的密封输出重拍三个视图，记录详情 slug 和筛选条件，再用官方库重建 dossier 并核对图像哈希。 |
| P1 | 主线密封详情展示五维分项、缺失值与前 20 名可用的对标情景。两版密封估值主公式及 farming 步骤生成逻辑相同，主线的优势在于读者能从页面复核依据。 | 把可用权重、缺项与估值来源放在 C 详情同一屏；分别验一个有同类对标和一个使用回退估值的协议。 |
| P2 | C 用纸白底、酒红衬线标题、标题旁的集中度摘要和横向 30 天趋势带安排默认首页阅读顺序。导出时会移除历史区块。主线的正式榜单已有同一批数据算出的 TVL、7 天变动及板块故事。 | 若采用 C 的排版，移植到主线的正式页面，保留快照日期、时间窗口和样本分母；在密封首页检查故事、筛选和首行的可见性。 |

[主线详情模板](dashboard/index.html) · [主线生成详情](src/sealed-board.ts) · [C 首页](https://github.com/fudavid983-collab/token-radar/blob/963ef9677c21649477bbed98810799b6743fb917/dashboard/index.html) · [C 密封打包](https://github.com/fudavid983-collab/token-radar/blob/963ef9677c21649477bbed98810799b6743fb917/src/dossier.ts) · [#25 改动](https://github.com/fudavid983-collab/token-radar/pull/25/files) · [#35 截图](https://github.com/fudavid983-collab/token-radar/pull/35/files)

## 官方 gate 逐项结论

按赛方 `RULES.txt` 第 9、20–35、102–108 行复核。主线 `315af75` 与 C `963ef96` 各在锁定的 Node 22.23.5 环境生成一份复核输出，既有盲票保持原记录。两版七项输出 gate 均通过本地核验。官方 `grade-local` 返回 scorer 和 reference data 仅在服务端提供，本报告没有服务端 gate 回执。[官方规则](https://make.fun/api/competitions/token-radar-01?submissions=summary) · [官方 dev kit](https://make.fun/c/token-radar-01/kit) · [复核证据与输出指纹](blind-review-3-evidence.md)

### 提交前置与入口适配

| 检查 | 主线 | C | 证据 |
| --- | --- | --- | --- |
| OSI 许可证与公开仓库 | **通过** | **通过** | 两个提交均含相同的根 MIT 许可证。GitHub 记录仓库公开，创建于 2026-12-01 14:30:29 UTC，晚于赛事开启的 2026-11-14 10:00 UTC。[主线 LICENSE](LICENSE#L1-L21) · [C LICENSE](https://github.com/fudavid983-collab/token-radar/blob/963ef9677c21649477bbed98810799b6743fb917/LICENSE#L1-L21) · [OSI MIT 许可](https://opensource.org/license/mit) · [GitHub 仓库元数据](https://api.github.com/repos/fudavid983-collab/token-radar) |
| 官方 vendor 适配 | **通过** | **通过** | 两份 `vendor/makefun-board.ts` 与 kit 的 starter 文件逐字节一致，入口均直接调用其中的 `buildDossier`。[引入提交](https://github.com/fudavid983-collab/token-radar/commit/5fdc7ed7157651ead39566b21200285668f974f9) · [主线调用](src/dossier.ts#L95-L106) · [C 调用](https://github.com/fudavid983-collab/token-radar/blob/963ef9677c21649477bbed98810799b6743fb917/src/dossier.ts#L33-L44) |
| `/input` / `/output` 接口 | **通过** | **通过** | 无网络、无项目依赖、只读 `/bot` 与 `/input` 的 Node 22.23.5 容器内，无参 `node main.ts` 从 `/input/snapshot.json` 读入官方快照，在 `/output` 写出榜单、页面数据、dashboard、截图和 dossier。[主线入口](main.ts#L217-L225) · [主线路径](src/dossier.ts#L72-L94) · [C 入口](https://github.com/fudavid983-collab/token-radar/blob/963ef9677c21649477bbed98810799b6743fb917/main.ts#L5-L13) · [C 路径](https://github.com/fudavid983-collab/token-radar/blob/963ef9677c21649477bbed98810799b6743fb917/src/dossier.ts#L10-L31) |

### 七项密封输出 gate

| Gate | 主线 | C | 全量检查与证据 |
| --- | --- | --- | --- |
| `dashboard_files` | **通过** | **通过** | 主线 6 个文件、281,844 字节，C 3 个文件、36,386 字节。两版均含 `index.html`、CSS 与 JS，逐文件检查类型、命名和大小。HTML 属性、内联 style / 模块说明符及 CSS / JS 模块引用均无 HTTP(S) 外链。主线唯一含外部 URL 的页面脚本位置是历史详情的来源链接赋值，密封详情的 peer 数据未提供触发链接的 `tvlSource`。[文件清单](blind-review-3-evidence.md#密封输出清单) · [链接分支](dashboard/protocol-detail.js#L125-L132) · [密封 peer 数据](src/sealed-board.ts#L85-L101) |
| `board_file` | **通过** | **通过** | 两份均为 UTF-8 JSON 的 `rows` 对象，各 150 行、150 个唯一 slug、0 个快照外 slug，大小为 231,828 / 159,275 字节。逐行核对名称、slug、正整数名次、范围内的整数美元估值及 farming 数组。两版每行的 10 项原始字段均与快照记录相同。[榜单证据](blind-review-3-evidence.md#四份榜单覆盖) · [主线写盘](src/dossier.ts#L63-L86) · [C 写盘](https://github.com/fudavid983-collab/token-radar/blob/963ef9677c21649477bbed98810799b6743fb917/src/dossier.ts#L15-L23) |
| `sorted_by_value` | **通过** | **通过** | 两版名次恰为 1–150，每个名次只出现一次。150 个估值按名次严格递减，范围为 41,557–8,192,336,959 美元。两版对应 slug 的名次及估值一致。[主线排序](src/sealed-board.ts#L68-L91) · [C 排序](https://github.com/fudavid983-collab/token-radar/blob/963ef9677c21649477bbed98810799b6743fb917/src/sealed-board.ts#L66-L80) |
| `coverage` | **通过，40/40** | **通过，40/40** | 用同一份官方名单与四份榜单的顶层 slug 逐一求交集，并记录全部 40 项的名次和密封估值。主线根榜单 40/40，C 根榜单 20/40，缺少的 20 项均在复核表标明。离线验证两版密封首页实际渲染全部必选协议。[官方名单](input/snapshot.json#L13687-L13728) · [完整交集与差集](blind-review-3-evidence.md#四份榜单覆盖) · [首页核验](blind-review-3-evidence.md#离线页面和入口) |
| `farm_steps` | **通过** | **通过** | 每版逐行检查全部 150 行、482 条字符串，每行 3–5 步，去除首尾空白后每条 141–408 字符。浏览器逐一打开详情，比对每条显示文本和榜单原值。[主线步骤生成](src/sealed-board.ts#L26-L43) · [C 步骤生成](https://github.com/fudavid983-collab/token-radar/blob/963ef9677c21649477bbed98810799b6743fb917/src/sealed-board.ts#L25-L42) · [页面核验](blind-review-3-evidence.md#离线页面和入口) |
| `screenshots` | **通过** | **通过** | 两版各三张命名合规、完整解码的 1440 × 810 PNG，逐张低于 512 KiB，输出与各自提交内图像逐字节一致。C 的三张图与改版前 `2abf040` 相同，图与新版源码的一致性见上文盲评记录。[主线截图提交](https://github.com/fudavid983-collab/token-radar/pull/35/files) · [C 改版前截图](https://github.com/fudavid983-collab/token-radar/tree/2abf040/screenshots/submission) · [图片大小与指纹](blind-review-3-evidence.md#密封输出清单) |
| `dossier_matches` | **通过** | **通过** | 独立用官方 kit 的 `buildDossier(dir, { text_max_bytes: 65536 })` 重建，分别与两份密封输出逐字节相同。均为 `makefun/dossier/v1`，嵌图 SHA-256 与输出图一致。主线 589,710 字节，C 573,970 字节，均小于 1.5 MiB。主线复核输出还与 #35 的根 dossier 相同。[官方库](vendor/makefun-board.ts#L218-L290) · [完整指纹及正文收录情况](blind-review-3-evidence.md#密封输出清单) |

**正式提交的 transcripts 与 run record 未达到本地验收。** 两个提交的归档索引记录了交付证据，现有材料缺可解析的原始会话和 run record，无法复核 `thinking_reproduces` 所要求的至少 30% 计数行归因与入口至少一行由 agent 编写。赛方另要求在隔离环境运行两次并核对全部输出，现有前次完整指纹覆盖榜单，本轮没有赛方 `run_deterministic` 回执。[官方提交要求](https://make.fun/api/competitions/token-radar-01/requirements) · [主线归档说明](transcripts/README.md#L1-L3) · [C 归档说明](https://github.com/fudavid983-collab/token-radar/blob/963ef9677c21649477bbed98810799b6743fb917/transcripts/README.md#L1-L3)

## 本地验证

在主线快照副本用 Node 22.23.5 执行 `node main.ts` 和 `npm run start`，两者均退出 0，后者含 TypeScript 检查。Playwright 离线核验主线默认首页、方法页和 150 条详情，以及两版密封首页、筛选和各 150 条详情。每组均为 0 个外部请求、0 个页面/控制台/资源加载错误。[运行记录](blind-review-3-evidence.md#离线页面和入口)
