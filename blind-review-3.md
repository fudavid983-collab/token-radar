# Q24 中期盲评 #3 · 主线与变体 C

**推荐主线 `315af75`。** 两版用官方输入生成的密封榜单都收齐 40 个必选协议。选择主线的理由是评委拿到的三张图、估值榜和详情能互相核对，仓库访客打开首页也能查到同一份榜单。C 的报刊式首页更善于讲清 TVL 集中度和趋势，但这组内容主要在历史评分页；其正式交付仍沿用改版前的三张图。以下只比较这两个固定提交。盲票将按出场顺序单独记录。

## 基线

2026-12-03（北京时间）核对远端。main 已依次合入 watchlist 修订 #33（`2bf3c8d`）、交付记录 #34（`d5e1a45`）、dossier 与三张截图刷新 #35（`315af75`）。建本 PR 前仅 #25（C，`963ef96`）与 #10（B，`d92a160`）开放。B 不参评。沿用的 `q24-blind-review-3` 原头 `cfab31b` 已有计数笔记，基于 #34，无 PR。#35 的四个改动仅涉及三张提交截图和根 dossier，榜单、生成器与官方输入均与 #34 相同。[主线](https://github.com/fudavid983-collab/token-radar/commit/315af75224363ff90e468ad1b9671d15a9750dc2) · [C](https://github.com/fudavid983-collab/token-radar/commit/963ef9677c21649477bbed98810799b6743fb917) · [前次计数原件](https://github.com/fudavid983-collab/token-radar/blob/cfab31bb30d6a672369f2e68e094112d97f12e7b/blind-review-3.md)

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

## 官方 gate 的判定对象

七项均以密封运行写入的 `/output` 为准。已知两版的 `board_file`、`sorted_by_value`、`coverage`、`farm_steps` 均有同版榜单的既有本地验证；本轮以定向抽样复核。页面包、图片及 dossier 需随各自锁定版本再核。原始 transcripts 和 run record 属于另行提交的要求；#34 的交付记录能帮助定位改动，正式验收仍需要可解析的会话材料与提交回执。[七项 gate 与评审规则](https://make.fun/api/competitions/token-radar-01?submissions=summary) · [现行提交要求](https://make.fun/api/competitions/token-radar-01/requirements) · [交付记录](transcripts/README.md)
