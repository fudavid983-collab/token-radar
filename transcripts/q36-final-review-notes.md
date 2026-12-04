# Q36 · Q33 修复后终审复验

**NO-GO。** Q35 已补齐主 README 在逐段对照表中列出的内容，公式和构建通过复验，Q34 的 `system_prompt.why` 修复也已验证。Q35 补写了查证范围和缺口原因，但 `instructions.status=withheld` 与 `prompt.text=Unknown…` 仍在，原构建指令和真实开场未得到证据支持。现行官方规则要求记录本人真实开场，并拒绝明确标记 withheld 的指令文件。这是独立于本次缺少真实 bundle 的提交阻塞。Q33 同步 README-EN 的要求也尚未完成。

## 1. 联网、合并与官方 kit 预检

`api.llama.fi` 返回 HTTP 404，按约定视为可达。自检目录里的 `git ls-remote origin` 退出 128，按约定改用仓库 HTTPS URL 后成功返回引用。合并前 PR #51 为 OPEN、MERGEABLE、CLEAN，目标 `main`、来源 `q35-runrecord-verify`，唯一提交 `a885441a45ea42e0ac6fcde339fdda6c8c6ecf98`，2 文件 +10/−6。使用带 head SHA 校验的合并操作后，GitHub 的合并提交与远程 main 均为 `7b68bf6abff8aa9cea9ce44749a08b5e2a30bcee`。下文均以该 SHA 为准。[PR #51](https://github.com/fudavid983-collab/token-radar/pull/51)

2026-12-04 18:23（北京时间），Node v24.22.3。官方 dev kit level 104、build `72c21ef1fb41`，自校验 20 个文件，下载归档 SHA-256 为 `1113870a9cfaebba2a8a580c20c20547a9d2f16f99a261970ef22a29dd1e0a54`。从解包目录运行 `node cli/makefun.mjs check --kit . --repo "$repo" --commit "$sha" --transcripts "$repo/makefun-run.json"`，其中变量为干净检出目录和上述完整 SHA。退出 1，4 通过、1 失败、3 跳过、5 项提交时核验。[官方 kit](https://make.fun/c/token-radar-01/kit)

| Gate | 结果 |
| --- | --- |
| `competition_open` | 通过，预检时在赛期内。 |
| `snapshot` | 通过，78 文件、16,129,715 字节，符合上传限制。 |
| `license_osi` | 通过，MIT。 |
| `entrypoint` | 通过，根 `main.ts`，赛题接受 node22。 |
| `transcripts_present` | 失败，`makefun-run.json came alone`。本次 CLI 在此停止会话 gate。 |
| `prerequisites` | 跳过，官方留作自查。 |
| `strategy_note` | 跳过，赛题无此要求。 |
| `committed_secret` | 跳过，未传 `--dotenv`。 |
| `repo_public` | 提交时核验。GitHub 当前为 PUBLIC。 |
| `repo_owner` | 提交时核验。所有权文件已在受审树中，账户绑定由站点判定。 |
| `repo_created_after_open` | 提交时核验。GitHub 显示创建于北京时间 2026-12-01 22:30，晚于赛题开启。 |
| `commit_in_repo` | 提交时核验。远程 main 已指向受审 SHA。 |
| `duplicate_snapshot` | 提交时核验。 |
| `transcripts_run_record` 及其余会话 gate | 本次未到达。以下规则复核和格式对照单独记录。 |

`check` 的会话输入参数是 `--transcripts`。两个 gap 分别用 `bundle --repo "$repo" --dry-run --gap "partial-export=$partial" --gap "system-prompt=$system"` 声明，两个变量各取受审 run record 对应的完整 `gaps[].why`。本地扫描 39 个来源，发现 0 份会话，退出 1，未生成归档。

- `partial-export` 覆盖原构建顶层、父、子及 worker 会话。Q27、P15/Q31、Q33 和本次的本地发现均为零。会话清单、云端可取得性和 harness 的实际导出限制仍待查证。
- `system-prompt` 对应原构建的系统提示。交付索引、Q/P 笔记及本地材料未提供原文。提示所在位置和 harness 披露限制仍待查证。受审 run record 保留 `status=gap`、`why=null`，原因放在 `gaps[].why`。

沿用 Q33 的解析对照，将 run record 与官方 kit 自带的 `kit.json` 放入仓库外目录再执行同一 check。CLI 越过 run record，随后因 `kit.json` 不是会话格式退出 1。Q33 的 `system_prompt.why` 格式错误已关闭。这次对照仅验证解析顺序。

Q35 在 `instructions.why` 和 `declared.notes` 补足交付记录的检索依据，原构建开场、启动链、五项运行事实、MCP 和附件依旧未知。kit 的 `RULES.txt` 第 254、305、332 行要求以真实本人开场和实际指令状态入档，并明确拒绝 withheld 指令。两项现有 gap 分别覆盖会话导出和系统提示，仍需要实际证据支持。此处的规则判断独立于会话 gate 的执行结果。[受审 run record](../makefun-run.json) · [提交要求](https://make.fun/api/competitions/token-radar-01/requirements)

## 2. README 方法论逐段复核

对照 PR #51 开场正文与 a885441a 提交说明。二者均含标注为 2026-12-04 03:30 军师回执的十项映射，映射一致。本次可核验的是该映射与主 README 的对应内容，单独的原稿未随复验材料提供。主 README 第 26–38 行的评分说明无差异，第 40–56 行逐项如下。[PR #51](https://github.com/fudavid983-collab/token-radar/pull/51) · [README 方法论](../README.md#valuation-methodology)

| 对照表要点 | 主 README 复核 |
| --- | --- |
| 同类 Peer 锚与三项输入 | 第 42 行给出冻结 TVL、七日有符号变动、DefiLlama 收录时长及其各自用途。 |
| 同类已发币协议的流通市值/TVL | 第 44 行保留 A、同类资格、最低 $1M TVL、最近 log TVL 与 slug 破同分。 |
| G 和 M 调整近期动量与运行历史 | 第 42、45–48 行覆盖作用、公式、输入边界、默认值及 FDV 场景。 |
| 收录覆盖、短期流动、Peer 倍数变化 | 第 50 行覆盖数据覆盖限制、真实上线日期未验证、暂时资金流和同业倍数变化。 |
| 比较估计及预测边界 | 第 50、52 行明确实际发行估值和投资回报的预测限制。 |
| 全榜同一口径 | 第 48 行明确 150 行共用因子、取整及排序，143 笔 peer 和 7 笔固定回退基数。 |
| ADOPT 保留 Peer、G、M | 第 44–48 行与合并前公式一致。 |
| ADOPT 的 M 敏感性及异常值 | 第 54 行与 Q30 回测一致，含 120 / 37 / 63 个换位、−19.84% / +18.68%，以及 365、0、1095 天规则。 |
| ADOPT 的三模型回测 | 第 52 行给出 Baseline A、Growth A×G、Full A×G×M，三组对照固定七笔回退值。 |
| ADOPT 的估值拆解及展示 | 第 52 行 Steakhouse/Api3 的 $8,192,336,959 → $8,102,487,504 → $6,468,670,846 与 Q30 一致。密封页和 dossier 保留公式及估值，完整新局限文字在主 README。历史页有单独标识。 |

主 README 对十项映射均有对应证据。Q35 只改主 README 和 run record。README-EN 的数值和公式仍一致，且文件齐全，但没有同步 Q35 新增的输入含义、局限、统一口径说明和三模型拆解。Q33 第 6 节第 3 项明确要求随主 README 补正同步 README-EN，此项仍开放。[README-EN](../README-EN.md#valuation-methodology) · [Q33 必修清单](q33-final-review-notes.md#6-必修清单按执行顺序)

## 3. 公式六处抽查

密封口径为 `A = 候选 TVL × peer 流通市值 ÷ peer TVL`，`G = 1 + clamp(g, −60, 120)/200`，`M = 0.6 + 0.4 × min(d, 1095)/1095`。缺增长取 0，日期缺失或无效取 365 天，未来日期按 0 天。Peer 与回退分别以 A 和 `TVL × 0.25` 为基数，乘 G、M 后按美元取整并设 $1 下限，金额降序、同值按 slug 升序。密封前 20 的有 peer 详情用未取整结果计算 1×、2×、3× 场景，各自取整。

| 位置 | 结果 |
| --- | --- |
| `README.md` | 密封 A/G/M、回退、排序和 FDV 规则一致。 |
| `dossier.json` | 密封页文本复核一致，能看到三因子、取整、下限和七笔回退。 |
| `dashboard/methodology.html` | 明确标记为 12 月历史评分。Peer 锚与密封定义相同，历史 FDV 场景以未调整 A 为基数，与 README 的历史段一致。G/M 适用于密封榜。 |
| `src/sealed-board.ts` | 收录日期、G/M、估值、回退、排序、场景计算与密封说明一致。 |
| `board.json` | 以榜单字段独立复算 150 行金额、顺序和现有 FDV 场景，全部一致，143 个 peer、7 笔回退。首名 Steakhouse 的 G=0.9890325、M≈0.7983562，密封 FDV 场景 $6,468,670,846 / $12,937,341,691 / $19,406,012,537。 |
| `transcripts/q30-backtest.md` | 三模型、七笔固定回退、M 压测和异常日期一致。从仓库根运行 `node scripts/q30-valuation-backtest.mjs \| cmp - transcripts/q30-backtest.md`，输出字节一致。 |

六处按各自适用口径一致，公式与数值无必修项。[密封实现](../src/sealed-board.ts) · [Q30 回测](q30-backtest.md)

## 4. 双构建与提交物

官方与仓库的 `input/snapshot.json` 经 `cmp` 相同。按 README 在两个空的仓库外目录各运行一次 `node main.ts --input input --output <目录>`，两次成功生成 150 行和 736,345 字节的 dossier。两目录 `diff -qr` 无差异，12 个文件逐字节一致。以下四个构建产物分别与受审仓库的同路径文件执行 `cmp`，全部通过。

| 文件 | SHA-256 |
| --- | --- |
| `board.json` | `0158fd01e63bcf71de594ce990388d2803c61f044f9b9f52a7f87637547acb54` |
| `dossier.json` | `340646a023d83dbf86daf6c921aca9773654a04106a9f5e9757a067e457c10e5` |
| `dashboard/view-data.js` | `d3b92c6b55fa0bbafd8772d84f4ad4f6bd5b97c255a375fdb2d6e66b57dd74cd` |
| `dashboard/story-data.js` | `48cca9fba62bd178ea952957dd000656368bae17aca83ae7a4c070f108168984` |

两个构建输出的截图均与仓库提交图逐字节相同。官方 `grade-local` 提示本赛题的 scorer 和 reference 未随 kit 发布，产物的官方评分由服务端执行。

| 提交物 | 结果 |
| --- | --- |
| `.makefun/owner.json` | 存在，钱包与参赛账户的绑定待站点核验。 |
| `makefun-run.json` | 存在，格式回归已修，原始证据缺口仍开放。 |
| `screenshots/submission/` | 三张齐全，`1-board.png`、`2-detail.png`、`3-filtered.png`，1440×810，分别为 177,559、138,332、185,587 字节。 |
| `README-EN.md` | 存在，方法论同步见剩余必修项。 |

四类指定文件无缺件。实际上传所需的原始会话及相关附件待第 5 节验收。

## 5. 剩余必修

| 必修事项 | 负责人 | 是否占 Codex 任务 |
| --- | --- | --- |
| 从真实构建会话或原 harness 取回本人开场、启动链和构建指令证据，解决 `Unknown` 和 `withheld`，同时据实核对运行事实、MCP 和上下文附件。只有证据确认无外部指令时才声明 none，实有指令则随记录上传。 | 原构建会话持有人提供证据，提交维护者更新记录。 | 取证由持有人执行。获证后的仓库更新可单派 Codex，Q36 只复验。 |
| 同步 README-EN 的 Q35 方法论补正，覆盖输入含义、估值局限、统一规则及三模型拆解。 | 文档维护者。 | 可单派 Codex，Q36 只复验。 |
| 锁定实际拟提交 SHA，在能访问原构建记录的本地机器用真实材料打包，逐项声明经证实仍成立的 gap，并以同一 SHA 和实际 bundle 运行官方 check 至退出 0。保存 SHA、bundle SHA-256、kit 版本及逐 gate 结果。 | 参赛提交人。 | 本地执行，不占本次 Codex 任务。 |
