# Q15 提交物自查与缺口清单

核查基线为合入后的 `main`（`ba30154`）。PR #18（Q14）先合入，合并提交为 `068bfe1`。PR #17（P1）随后合入，合并提交为 `ba30154`。两次合并均无冲突。与合入前的 `ee3efcc` 逐字节比较，`board.json` 一致。已核对 150 条榜单、20 份详情、100 条 farming 步骤，以及 Q14 截图、英文 README 和 Q10–Q13 归档。

核查采用 Q15 指定的六项要求、仓库内的[盲审与提交方案](BLIND-REVIEW-PACK.md)和 make.fun 的[公开赛题](https://make.fun/bounty/token-radar-01)及[完整规则](https://make.fun/api/competitions/token-radar-01?submissions=summary)。可核对的军师方案内容以仓库材料和本次指令为限。

## Q15 六项核查

| 项目 | 结论 | 证据 |
| --- | --- | --- |
| ① 首屏、详情、方法论三张截图齐全且为最新版 | **未通过** | [Q14 首页数据故事](screenshots/data-stories-v2.png)、[Q10 详情](screenshots/detail-q10.png)、[Q10 方法论](screenshots/methodology-q10.png)均为 1920×1080。首页图对应 `bda9d56`，Q14 后首页源码沿用该版本。详情与方法论截图来自 `62a6f37`，相应页面此后经 `f75df95` 更新，方法论文字又在本 PR 更新。 |
| ② 两份 README 内容和数字一致 | **通过** | [README.md](README.md) 与 [README-EN.md](README-EN.md) 正文一致，页尾互链。核对 [board.json](board.json)、[dossier.json](dossier.json)、[快照](data/snapshot.json)及 [TVL 观察](data/detail-observations.json)，确认 9,142 条源记录、354 条匹配排名、150 条榜单、20 份详情和 12 个未匹配候选。Tydro 为 50 条榜单增长样本首位（301.27%），Metric V1 为 20 个详情样本首位（102.42%）。 |
| ③ 归档覆盖 Q1.5–Q14，链接可核实 | **未通过** | [归档索引](transcripts/README.md)已补齐 Q14，关联 PR #18、`bda9d56` 和截图。GitHub PR 与分支引用已核对，仓库截图路径存在。Q6、Q8、Q9 的 Codex 私有任务链接沿用归档记录，本次无法独立确认可达性。其余 11 个阶段标为 `Unavailable`，Q1.5 的任务归属仍待证实。仓库仅有任务索引及交付证据，缺原始会话。 |
| ④ 方法论完整 | **通过** | [方法论](dashboard/methodology.html)及[渲染源码](dashboard/methodology.js)列出 25/25/20/15/15 权重、对数归一化与有效权重分母、来源和快照时间 `2026-12-01 17:10:48.815 UTC`、排除规则、同赛道最近 TVL 对标、估值计算和缺失口径。补充 DefiLlama 日 TVL、CoinGecko FDV 和增长计算文字。离线渲染验证榜单基准 50/150 与详情比较 20/150。 |
| ⑤ `node main.ts` 从快照一键复现 | **通过** | Node 22.23.5 执行 [main.ts](main.ts)，读取 [snapshot.json](data/snapshot.json) 与 [detail-observations.json](data/detail-observations.json)，生成的 [board.json](board.json) 与 `ba30154` 逐字节一致。 |
| ⑥ 已知数据缺口披露 | **通过** | 直接扫描 [board.json](board.json)，确认 11 个空官网 URL、32 个显式 JSON `null`、50 个 `tvlGrowth30d` 键（其余 100 行无此键）。详情独立覆盖 20/150。已在[两份 README](README.md)和[方法论](dashboard/methodology.html)披露。32 处及 11 个空 URL 的字段口径也可追溯至 [Q10 字段审计](transcripts/q10-board-field-audit.tsv)，其中 TVL 缺键数量为当时的历史记录。 |

## make.fun 提交门槛

| 项目 | 结论 | 证据及待补缺口 |
| --- | --- | --- |
| 公开仓库、创建日期、根目录入口 | **通过** | [仓库元数据](https://api.github.com/repos/fudavid983-collab/token-radar)显示仓库公开，创建于 2026-12-01 14:30:29 UTC，晚于比赛开放时间 2026-11-14 10:00 UTC。根目录有 [main.ts](main.ts)，Node 22.23.5 已验证。 |
| OSI 许可证 | **未通过** | `ba30154` 根目录无许可证文件，GitHub 仓库许可证元数据为空。需由仓库所有者选择许可证。 |
| 官方密封输入、输出路径和 dossier | **未通过** | [src/data.ts](src/data.ts)读取仓库快照，[main.ts](main.ts)写回仓库路径，缺官方 `/input/snapshot.json` → `/output` 接口、dashboard 和 screenshots 复制步骤及 `vendor/makefun-board.ts` 的 `buildDossier`。现有 [dossier.json](dossier.json) 为项目内部详情，基线 1,954,560 字节，超过官方 1.5 MiB 上限。 |
| 官方榜单结构、全 watchlist 和估值排序 | **未通过** | [board.json](board.json)的 150 行达到 100 行最低要求。当前行缺 `implied_value_usd` 和 `farm_steps`，排名来自综合评分而非单一估值，官方 40 个 watchlist slug 及密封快照成员资格尚未逐条验证。现有估值依赖候选 TVL 和单一对标，官方评审还考察快照七日增长和运行时长。官方规则明确将 USDT0 排除在 watchlist 之外，当前 Q14 数据故事仍将其列为最大未检测到代币信号的协议，分类口径需要复核。证据见 [排名代码](src/ranking.ts)和[首页源码](dashboard/app.js)。 |
| 离线 dashboard 及官方视图覆盖 | **未通过** | 本地离线抽查通过。官方 gate 禁止 HTML 属性中的外部 URL，[首页](dashboard/index.html)和[方法论](dashboard/methodology.html)均含 DefiLlama 外链。[首页源码](dashboard/app.js)显示得分 Top 20，支持排序和赛道 Top 5 钻取。榜单全量筛选与全量详情、逐行 farming 仍有缺口，当前仅 20 份详情及 100 条步骤。基线 `dashboard/data.js` 为 143,907 字节，也会超出官方 dossier 的 65,536 字节源码展示预算。 |
| 官方截图包 | **未通过** | 赛题要求首屏、详情和筛选视图。官方 gate 接收 3–4 张 PNG/JPEG，每张不超过 512 KiB，长边最多 1440 像素、短边至少 800 像素。当前 [screenshots/](screenshots/) 有 13 张 1920×1080 归档图，未核实有独立筛选视图截图。官方尺寸要求与 Q15 内部的 1920×1080 要求需分别满足。 |
| 原始 transcripts 与提交门槛 | **未通过** | [归档](transcripts/README.md)仅有交付证据和部分任务页地址。官方 transcript gate 要求可解析的原始记录或导出，现有索引无法证明覆盖率或通过 gate。本次无官方 gate 运行结果。 |

## 验证记录

- Node 22.23.5 下 `node main.ts` 和 `npm run start` 均退出 0，各生成 150 条榜单和 20 份详情。两次运行后分别用 `cmp` 对比 `ba30154` 的榜单，均逐字节一致。榜单 SHA-256 为 `4c9c5ec42bae79e784622b45b28a66eea57b3177cbd44cf0439c245f33d447e5`。生成的 `dossier.json` 和 `dashboard/data.js` 也与基线一致。
- Playwright 无头 Chromium 156.0.8078.79，离线浏览器上下文从磁盘响应同源文件。验证首页的 150 条榜单计数、Top 20 表格与 Q14 数据故事，方法论的五个权重、快照时间及两个覆盖样本，以及 Gauntlet、SyncSwap、Metric V1 各自的得分明细和五条 farming 步骤。外部请求 0，页面错误 0，同源资源错误 0。
