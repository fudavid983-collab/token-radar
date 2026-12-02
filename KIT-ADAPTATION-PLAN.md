# make.fun token-radar-01 适配计划

Q15 缺口核验基线为 PR #19 合入后的 `main`（`664629d`）。Q23 对照基线为 PR #30、#31 均已合入的 `928ed91`。官方 dev kit 取自[赛题页](https://make.fun/bounty/token-radar-01)公布的 [tarball](https://make.fun/c/token-radar-01/kit)。规则以 [summary 接口的 rules 和 rulesNote](https://make.fun/api/competitions/token-radar-01?submissions=summary)及[当前提交检查](https://make.fun/api/competitions/token-radar-01/requirements)为准。按[官方 kit 清单](https://make.fun/api/competitions/token-radar-01/kit)核对库和快照。

- `starter/vendor/makefun-board.ts` 原样复制到 `vendor/makefun-board.ts`，SHA-256 为 `9ca51b6e5cd84fe46cb0efa61e2ea99365a1fb0e21f2b75e6007f977f0dc326e`。
- kit 的 `input/snapshot.json` SHA-256 为 `42a71213519479f3a180cc5010cbbf6bd18a2447fa0ad29e4c5122b6c9184393`，包含 758 个协议及 40 个 watchlist slug。

## Q15 缺口核验

| 项目 | 基线结论与证据 | 本轮状态 |
| --- | --- | --- |
| OSI 许可证 | **属实。** 基线根目录无许可证。官方规则的 Submitting 条款要求仓库采用 OSI 批准的许可证，并公开且创建于比赛开始之后。仓库公开，创建时间为 2026-12-01，根入口存在。[官方规则](https://make.fun/api/competitions/token-radar-01?submissions=summary) | 新增 MIT 许可证，仓库所有者可更换。 |
| 密封输入和输出 | **属实。** `src/data.ts` 读取仓库快照，`main.ts` 将结果写回仓库。kit `starter/main.ts:37–55,72–86` 演示读取 `/input/snapshot.json` 并输出榜单、页面数据、dashboard、screenshots 和 dossier。官方沙箱中的仓库只读，运行前无依赖安装。 | 已引入官方库，入口与输出待适配。 |
| 榜单字段、成员资格和估值排名 | Q15 基线覆盖 20/40，有 49 行在快照外。Q23 的 `928ed91` 根榜单和首页均为 150 行、覆盖 27/40，有 35 行在快照外，且 150 行均缺估值和 farming 字段。同版本密封输出为 40/40。 | **通过（Q23 本地）。** 根榜单、密封输出及默认首页共用 [`buildSealedBoard`](src/sealed-board.ts) 的 150 行。40/40，快照外 0 行，逐行含估值及 farming，按估值连续排名。 |
| Dossier 与源码预算 | **属实。** 基线的内部详情 `dossier.json` 为 1,954,560 字节，超过赛事的 1,572,864 字节且格式不同。`dashboard/data.js` 单独已有 143,907 字节，超过 65,536 字节的源码展示预算。超出展示预算会截断文本，dossier 总字节限制是独立的 gate 条件。[官方规则的 The dossier](https://make.fun/api/competitions/token-radar-01?submissions=summary) | 用临时目录试组包为 811,441 字节。正式输出与源码压缩待修。 |
| HTML 外部 URL | **属实。** 基线的首页和方法页在 HTML 属性中包含 DefiLlama URL。规则还禁止 CSS URL、HTML style 正文外链及 JS 的网络模块说明符，允许可见文本和注释出现 URL。[官方规则的 The dashboard](https://make.fun/api/competitions/token-radar-01?submissions=summary) | 两处静态 HTML 外链改为原文案纯文本。详情页脚本仍生成资料链接，离线验证未触发外部请求。 |
| 提交截图 | **属实。** 基线有 13 张 1920×1080 归档图，缺独立的提交规格筛选图。gate 接收 3–4 张完整 PNG/JPEG，长边 ≤1440、短边 ≥800，每张 ≤512 KiB。评审要求榜单、详情和筛选视图。[官方规则的 The gate 与 The judge](https://make.fun/api/competitions/token-radar-01?submissions=summary) | 新抓取三张 1440×810 PNG，归档保留。正式组包须将 `screenshots/submission/` 中的图直接复制到 `/output/screenshots/`。 |
| 全量筛选、详情及 farming | Q23 基线的仓库首页显示历史评分 Top 20，已有的密封页可访问全榜。 | **通过（Q23 离线浏览器）。** [默认首页](dashboard/index.html)与密封页均渲染 150 行、覆盖 40/40，逐条核对 150 个详情的估值排名、雷达图和 farming 步骤。 |
| 原始 transcripts | **属实。** `transcripts/` 只有索引与字段审计 TSV。正式提交须带可解析的 harness 原始日志或原生导出，并按现行要求附 run record 和相应证据。规则包含至少 30% 计数行可归因且入口至少一行由 agent 编写等检查。手交记录例外可排名，但无奖金资格。任务页可达性和 Q1.5 归属是 Q15 归档问题，**不属实**作为独立的官方 gate 条件。现有材料无法证实私有任务页可达性或 Q1.5 归属。[官方 Transcript gate 和 rulesNote](https://make.fun/api/competitions/token-radar-01?submissions=summary) · [当前提交检查](https://make.fun/api/competitions/token-radar-01/requirements) | 待补原始记录并运行检查。 |
| USDT0 | **属实。** 官方 The snapshot 明示 USDT0 属于已交易代币的封装或质押产品一类，排除出 watchlist。密封快照保留 `usdt0`，类别为 Bridge，watchlist 无此项，现榜单仍有此项。若将 watchlist 排除解读为 gate 禁止该 slug 上榜，**不属实**。gate 接受密封快照内的 watchlist 之外成员。现有分类口径仍需复核。[官方规则的 The snapshot 与 The gate](https://make.fun/api/competitions/token-radar-01?submissions=summary) | 待复核分类与展示。 |

## 七行 gate 与修复顺序

先处理提交资格与 transcript 预检，原始记录与 run record 必须能随提交交付。再完成只读 `/bot`、密封输入及可写 `/output` 的入口适配。以下按实现依赖排列，七行均须通过。

1. `board_file` **通过（本地）**。UTF-8 JSON 为带 `rows` 的对象，共 231,828 字节，含 150 个非空名称及唯一 slug，全部属于官方快照。150/150 含合法正整数估值和 `farm_steps` 数组，35 个基线快照外 slug 全部清理。
2. `coverage` **通过（本地）**。官方冻结快照的 40 个 watchlist slug 全部上榜，较 `928ed91` 的 27/40 补齐 13 个。历史任务名中的 20/40 对应 Q15 核验基线。
3. `sorted_by_value` **通过（本地）**。150 个不同的 `implied_value_usd` 严格降序，排名连续且唯一，为 1–150。
4. `farm_steps` **通过（本地）**。150 行共 482 条字符串，每行 3–5 条，去除首尾空白后每条 141–408 字符。
5. `dashboard_files`。输出包含 `index.html` 且至少各有一个 CSS 和 JS 文件。最多 400 个普通文件，总大小 ≤4 MiB。文件名 1–128 字符，仅字母、数字及 `._-`，首字符不能是点或连字符，目录不能以点开头。扫描 HTML 属性、style、脚本模块说明符及 CSS 的外部地址。本轮已处理静态 HTML 外链。
6. `screenshots`。从提交目录复制 3–4 张符合命名和尺寸要求的普通 PNG/JPEG 到输出截图目录，忽略点文件。切换至正式数据后更新截图，使画面和输出一致。
7. `dossier_matches`。最后写入 `buildDossier('/output', { text_max_bytes: 65536 })` 的原始字节，确保与 scorer 重建结果逐字节相同且 ≤1.5 MiB。收紧页面源码展示体积，并以官方 gate 验证完整输出。

`vendor/makefun-board.ts:55–60,218–241` 定义 `buildDossier(dir: string, caps: DossierCaps): Uint8Array`。它从目录下的 `dashboard/` 和 `screenshots/` 读取文件，返回规范化的 `makefun/dossier/v1` JSON 字节。截图按文件名排序，首图为封面。必填 `text_max_bytes` 以 UTF-8 字节计算，先写文件清单，再按路径收录源码，必要时截到最后一整行并标明省略项。可选 `screenshots: { max, max_bytes }` 和 `dashboard: { max_files, max_bytes }` 用于拒绝超限。库的通用默认上限是 4 MiB 和 8 图，赛事更严的 1.5 MiB、3–4 图、尺寸条件还须按官方 gate 核验。

## Q23 复现与验证

- `928ed91` 的本地入口从 `data/snapshot.json` 写出历史评分榜单和首页数据，密封入口从 `input/snapshot.json` 通过 `buildSealedBoard` 生成估值榜单。Q23 让两个入口共用密封榜单和页面数据的序列化。历史评分视图可从默认首页进入。
- 合入前以 PR #32 更新后的 `cdd3180` 复跑。默认生成只写榜单和 dashboard 数据，根目录的 P9 dossier 保留，正式组包由密封入口生成。
- Node 22.23.5 禁用网络套接字后，执行 `node main.ts`、`npm run start`（含 TypeScript 检查）和 `node main.ts --input input/snapshot.json --output "$OUT"` 均成功。根 [`board.json`](board.json) 与密封输出逐字节一致，SHA-256 为 `d480cc01870aa41b131ba749e01a9f2a670cccbbfb5c8a01f9091f909debd3c1`。两处 [`dashboard/view-data.js`](dashboard/view-data.js) 也逐字节一致，解析后的数据与榜单一致。
- 使用官方 kit 的 `input/snapshot.json` 与 `RULES.txt` 对照测试前四项。官方 CLI `grade-local --kit . --bot /path/to/main.ts` 返回 scorer 与 reference 仅在服务端发布，完整服务端 gate 未取得结果。
- Playwright Chromium 158.0.8127.0 在离线上下文中从磁盘加载两套首页、筛选和 150/150 详情，主页各显示 40/40。两套均为 0 个外部请求、0 个页面或控制台错误、0 个资源加载失败。

## 密封 watchlist

以下按 kit `input/snapshot.json` 中的顺序列出。粗体表示 `928ed91` 的仓库榜单缺失项。Q23 已补齐全部 13 项。

armitage-by-wintermute、axis、**b14g**、bittensor-dtao、clearstar、curvance、**doppler-finance**、ember、**firelight**、galaxy-curation、gami-labs、gauntlet、hive-protocol、hyperithm、**infinifi**、k3-capital、keyrock、lagoon、**lightning-network**、lofty、**mezo-earn**、**noble**、nonce-capital、onre、**opentrade**、**plume-vaults**、r25、**reti-pooling**、rockawayx、**saturn**、steakhouse-financial、**symbiotic**、tori-finance、tulipa-capital、tydro、upshift、usdd、**valos**、veda、yuzu-money。
