# Q38 提交打包记录

PR #54 以合并提交进入 main，打包基线为 `fb5c867c067f10a03da8a54917fa8bdfa7614631`。Git 祖先检查确认基线包含 Q37 的 `c500de7372154f238053cad53f9492c3f7d562a9`。[PR #54](https://github.com/fudavid983-collab/token-radar/pull/54) · [main 基线](https://github.com/fudavid983-collab/token-radar/commit/fb5c867c067f10a03da8a54917fa8bdfa7614631)

## 提交截图

三张图均以同一基线构建的密封 dashboard 为准。Playwright 使用 Chromium 156.0.8078.79、1440 × 810 视口和 1× 像素比例。离线上下文从本地文件提供页面资源，外部请求和页面错误均为 0。三张 PNG 均可完整解码，长边 1440 px、短边 810 px，每张低于 512 KiB。

| 文件 | 像素 | 旧 → 新（字节） | 截图基线 | 重截结果 |
| --- | --- | ---: | --- | --- |
| [1-board.png](../screenshots/submission/1-board.png) | 1440 × 810 | 177,559 → 228,596 | `fb5c867c067f10a03da8a54917fa8bdfa7614631` | 已替换。旧图是首页首屏。新图在同一首页滚至榜单底部并展开估值与评分说明，完整显示 P16 增加的模型局限、三种模型对照及 Steakhouse／Api3 估值拆解。 |
| [2-detail.png](../screenshots/submission/2-detail.png) | 1440 × 810 | 138,332 → 138,332 | `fb5c867c067f10a03da8a54917fa8bdfa7614631` | 保留。重截 Steakhouse Financial 的密封详情与旧 PNG 逐字节一致。验证了雷达、Api3 对标和估值。 |
| [3-filtered.png](../screenshots/submission/3-filtered.png) | 1440 × 810 | 185,587 → 185,587 | `fb5c867c067f10a03da8a54917fa8bdfa7614631` | 保留。重截 Risk Curators、按 TVL 排序的 27 条结果与旧 PNG 逐字节一致。 |

首页说明位于 [dashboard/index.html](../dashboard/index.html) 的 `#sealed-list details`。榜单与筛选走 [dashboard/app.js](../dashboard/app.js) 的 `renderSealedBoard` / `showRows`。详情走同文件的 `showDetail` 和 [dashboard/protocol-detail.js](../dashboard/protocol-detail.js) 的 `drawRadar` / `renderPeer`。仓库直开的详情页还显示两个历史导航入口。提交截图匹配生成后的密封视图，生成步骤按 [src/dossier.ts](../src/dossier.ts) 移除这些入口。[P16 提交](https://github.com/fudavid983-collab/token-radar/commit/a0348187ed6abd97d0bfe7b9a84916fe7976899b)

## Transcripts 终版

[归档索引](README.md) 从 Q23 补齐至 Q37，并纳入 P15、P16。每行的分支和完整提交由公开 Git 分支与 PR head 引用交叉核验。未核实的 Codex 会话页沿用“未公开、不可核实”。

[makefun-run.json](../makefun-run.json) 与基线逐字节一致。实查 `system_prompt.status=gap`、`system_prompt.why=null`、`instructions.status=withheld`，`declared` 的 `harness`、`harness_version`、`model`、`provider`、`reasoning_effort` 均为 null。两项 gap 为 `partial-export` 和 `system-prompt`。以记录中的两条原始理由运行官方 `bundle --dry-run`，39 个本地发现来源共找到 0 份会话，退出 1。Q35–Q37 的交付差异也没有新增可解析的原始会话。云端原始会话可取得性及原 harness 的导出限制仍未核实。

## 官方 kit 预检与构建

使用官方 dev kit `0.1.0`、level **104**、build `72c21ef1fb41`。下载归档 SHA-256 为 `1113870a9cfaebba2a8a580c20c20547a9d2f16f99a261970ef22a29dd1e0a54`，kit 自校验 20 个文件。用 Node v24.22.3 执行 `check --kit . --repo <checkout> --commit fb5c867c067f10a03da8a54917fa8bdfa7614631 --transcripts <checkout>/makefun-run.json`。[官方 kit](https://make.fun/c/token-radar-01/kit)

| 结果 | 数量 | 检查项 |
| --- | ---: | --- |
| 通过 | 4 | `competition_open`、`snapshot`、`license_osi`、`entrypoint` |
| 失败 | 1 | `transcripts_present`，原文 `makefun-run.json came alone`，对应已声明的原始会话缺口。预检退出 1。 |
| 跳过 | 3 | `prerequisites`、`strategy_note`、`committed_secret` |
| 提交时核验 | 5 | `repo_public`、`repo_owner`、`repo_created_after_open`、`commit_in_repo`、`duplicate_snapshot` |

在基线的隔离副本连续两次执行 `node main.ts`，均退出 0，各生成 150 条密封榜记录。两个产物与基线 `board.json` 及彼此逐字节一致，SHA-256 为 `0158fd01e63bcf71de594ce990388d2803c61f044f9b9f52a7f87637547acb54`。

重截后逐字节核对工作树的 `board.json`、`dossier.json`、`dashboard/data.js`，三者均与基线一致。另用官方快照在隔离目录构建打包版，生成的三张图与提交目录及生成 dossier 的内嵌图逐字节一致，生成 dossier 为 804,391 字节。仓库根目录的基线 dossier 仍带旧封面，更新封面体现在隔离构建产物中。服务端验证未取得。
