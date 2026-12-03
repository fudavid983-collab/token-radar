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
