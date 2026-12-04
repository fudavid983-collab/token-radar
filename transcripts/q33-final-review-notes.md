# Q33 · token-radar 提交前定点终审

**NO-GO。** 终审对象为 main `32b0c871e30487931b03f602f9d427b604fb0a0c`。七项密封产物按官方公开规则在本地全部通过；Q26 的封面和主估值两项已关闭。暂缓提交有独立、可复现的理由：#48 使 run record 无法通过官方解析器，且当前记录仍把构建指令标为 `withheld`、把原始开场指令记为 `Unknown`。06:56 拍板的两项 `--gap` 声明路径保留。仅凭缺少 bundle 不作本轮否决。内部打包要求另有一项无法核实，见第 5 节。

联网自检两条命令均退出 0。DefiLlama 根路径返回 HTTP 404，GitHub 返回远端引用。北京时间 12:31:29、12:31:38，main 先后合入 #46（`6851e25`）、#47（`942dfef87`），均早于 Q32 的 12:34:42 回复。#48 的文件差异不含初审报告，Q32 的“七项全失败”取自本次提供的线程摘要。12:47:42，GitHub 将可无冲突合并的 #48 合入 main。其 head 为 `4e2a6b3b`，1 个提交，仅替换 `makefun-run.json` 两行；合入后远端 main 与上述终审 SHA 一致。以下 SHA 均指参赛代码，报告 PR 的提交不作为受审候选。[受审提交](https://github.com/fudavid983-collab/token-radar/commit/32b0c871e30487931b03f602f9d427b604fb0a0c) · [PR #48](https://github.com/fudavid983-collab/token-radar/pull/48)

## 1. 官方 kit 与七个密封 gate

重新下载 dev kit，CLI level 97、build `f0cdd009fc96`，归档 SHA-256 为 `479a734c3c1f00c3cf3c4bbce91f24b5d4feefd460fbc827e5cc2eca4147ca55`，kit 自校验 20 个文件。P15 的 build 为 `bcab7a20b8d4`，受审 SHA 为 `787fae09`。本次在干净检出、写报告前运行下列命令。先设 `repo`、`kit` 为候选检出和解包 kit 的绝对路径。[官方 kit](https://make.fun/c/token-radar-01/kit) · [提交要求](https://make.fun/api/competitions/token-radar-01/requirements) · [P15 实测](q31-preflight-gap.md)

```sh
candidate=32b0c871e30487931b03f602f9d427b604fb0a0c
cd "$kit"
node cli/makefun.mjs check --kit . --repo "$repo" --commit "$candidate" \
  --transcripts "$repo/makefun-run.json"
```

**官方提交资格预检：退出 1。** 北京时间 12:49:13，Node v24.22.3。原始摘要为 `4 passed, 1 failed, 3 skipped, 5 checked at submission`。

| 状态 | 本次 check 的结果 |
|---|---|
| 通过 4 | `competition_open`、`snapshot`（77 个文件，16,109,964 字节）、`license_osi`（MIT）、`entrypoint`（根 `main.ts`，node22） |
| 失败 1 | `transcripts_present`，原文为 `makefun-run.json came alone`。只传 run record 时，CLI 在解析其他会话检查前返回。 |
| 跳过 3 | `prerequisites` 为自查，赛题不要求 `strategy_note`，本次未传 `--dotenv` 因而跳过 `committed_secret`。 |
| 提交时核验 5 | `repo_public`、`repo_owner`、`repo_created_after_open`、`commit_in_repo`、`duplicate_snapshot`。GitHub 显示公开、2026-12-01 创建，main 含候选，P15 的 `.makefun/owner.json` 在树中；参赛账户、签名和去重仍由站点核验。 |

**七个产物 gate：本地 7/7；服务端七项均待判。** 按 `RULES.txt` 第 27–36 行，从官方 `input/snapshot.json` 在空目录生成密封输出。Node v22.23.5 与 v24.22.3 的输出逐字节相同，根榜及 dossier 与输出相同。官方 `grade-local --kit . --bot "$repo/main.ts"` 退出 1，明确表示本赛题的 scorer 和 reference 仅在服务端。下表给出本地逐项结论及实测值。

| 官方 gate | 本地 | 该 SHA 的密封输出证据 |
|---|---|---|
| `dashboard_files` | 通过 | 6 个普通文件，307,625 字节，含 index、CSS、JS；名称、文件数、总量合规。检查 HTML 属性、内嵌样式及脚本、CSS 和 JS 模块引用，未见规则禁止的外链。 |
| `board_file` | 通过 | UTF-8 JSON，242,429 字节，150 个唯一合法 slug 都在官方 758 项中。名称、正整数排名、美元估值范围及步骤数组合规。SHA-256 为 `0158fd01e63bcf71de594ce990388d2803c61f044f9b9f52a7f87637547acb54`。 |
| `sorted_by_value` | 通过 | 排名恰为 1–150，150 个不同整数美元值从 6,468,670,846 严格降至 40,141。 |
| `coverage` | 通过 | 官方 watchlist 40/40，另有 110 个快照内协议。 |
| `farm_steps` | 通过 | 共 482 条，每行 3–5 条，trim 后每条 141–408 字符，落在 3–12 条及 20–600 字符的限制内。 |
| `screenshots` | 通过 | 三张规则命名的完整 PNG 均可解码，1440×810；榜单、详情、筛选分别为 177,559、138,332、185,587 字节，均 ≤512 KiB。 |
| `dossier_matches` | 通过 | 用 kit 原版 `starter/vendor/makefun-board.ts` 的 `buildDossier(out, {text_max_bytes: 65536})` 独立重建，与密封和根 dossier 逐字节一致。736,345 字节（≤1.5 MiB），SHA-256 为 `340646a023d83dbf86daf6c921aca9773654a04106a9f5e9757a067e457c10e5`。 |

从 P15 的 `787fae09` 到当前 SHA，`main.ts`、`src/`、`input/`、`vendor/`、`board.json`、`dashboard/`、`screenshots/submission/`、`dossier.json` 的 Git 差异为空。Q32 的待合清单已过时；“七项全失败”没有逐项证据，也无法由资格预检的一项失败推出。真实复现的是资格预检仍红。#48 另引入了下一节的记录格式错误。

## 2. Transcripts 与 --gap 裁决

本次按仓库记录的原文向 `bundle --dry-run` 传入两个 gap。39 个本地发现来源扫描结束时为 0 份，该命令退出 1，未生成 bundle。云端原始记录的可取得性仍未知。以下“阻塞”包含依据规则可单独确定的问题；第 1 节的常规 check 只实报了一项失败。[当前记录](../makefun-run.json) · [官方 kit，RULES.txt 第 248–258、305–332 行](https://make.fun/c/token-radar-01/kit)

| 字段 | 本次裁决与正式验收 |
|---|---|
| `gaps[].kind=partial-export` | 可作预检声明。正式可接受的缺口是原 harness 客观只能部分导出，须说明哪些部分、原因，并交出全部可取得的真实记录。现有“本地找到 0 份、清单未知”尚未证明原平台的导出限制。至少须有一个实际会话可解析。 |
| `system_prompt`、`gaps[].kind=system-prompt` | 可作预检声明，**当前 JSON 格式阻塞**。第 9–10 行 `status="gap"` 时必须 `why=null`，原因保留在第 23–24 行对应的 `gaps[].why`。正式使用此 gap 还须确认原 harness 不展示或不允许披露，且日志未包含该提示；若已入日志则用 `in-session`，若获准另附原文则用 `uploaded` 并附文件。当前位置未知仅支持待核。 |
| `instructions.status=withheld` | **正式阻塞。** 此状态可以记录预检事实，但站点规则从 11 月 18 日起拒绝 withheld。实际用过的指令文件须随包并标 `collected`；只有能证实未使用、且与日志相符时才可标 `none`。两者的 `instructions.why` 均为 null。 |
| `prompt.text/origin/via` | **正式内容阻塞。** 当前开场文本和启动来源都是 `Unknown` 占位。需本人的逐字开场指令与真实来源；typed 对应顶层会话首条用户消息，via 为 null；其他来源写明启动方式，转交任务补父链。 |
| `declared.harness/harness_version/model/provider/reasoning_effort` | null 本身能通过字段结构检查。五项须各自得到每个顶层会话的记录支持，或作与所有相应会话一致的真实声明。可按官方规则从明确型号识别 provider；当前五项都未举证，不能把 Q33 的配置填给原构建。 |
| `mcp_servers=[]` | 条件可接受。复核原会话调用和所列服务器；确无服务器可留空，有则按名称及 transport 补连接信息。仅对确有使用、在进程内且无 URL 或启动命令的服务器逐个声明 `in-process-mcp:<name>`。 |
| `context=[]` | 数组为空不会单独触发 schema 错误。凡应另附的指令文件、系统提示、父聊天，须实际附载，清单逐件给出 name、sha256、bytes、role、kind。当前未知不能充当“均未使用”的证据。 |

**#48 回归的独立复现。** 单独传 run record 先得到 `came alone`。用 kit 自带的 `kit.json` 作为固定的非会话对照文件，两次只改变 run record 的版本。此实验只检查解析顺序，无上传。两次在新候选上执行同一官方 CLI，均退出 1。

```sh
cd "$kit"
for rev in 942dfef87 "$candidate"; do
  probe=$(mktemp -d)
  git -C "$repo" show "${rev}:makefun-run.json" > "$probe/makefun-run.json"
  cp kit.json "$probe/"
  node cli/makefun.mjs check --kit . --repo "$repo" --commit "$candidate" \
    --transcripts "$probe" --json
done
```

旧 main 会继续解析第二个文件，并报告 `kit.json` 不是受支持的会话格式。新 main 先报 `makefun-run.json: not a run record: system_prompt.why: a gap system prompt has no why: null`。规则位于本次 `cli/makefun.mjs` 第 27965–27970 行。#48 增加的原因文字已有正确存放位置；只需纠正字段，不必撤销整条 PR。

**正式 bundle 与 check。** 拟上传的 `transcripts.tar.gz` 应含 kit 生成的 `manifest.json`（含 `run`）、构建该条目的实际顶层会话及可取得的子会话、worker、启动它的父聊天链，以及上表要求的上下文附件。可用原 harness 日志或从其记录导出的合规文件，保留原顺序、时间戳、工具调用与结果；自行导出的会话须有真实 provider usage，至少覆盖 50% 助手消息。开场、运行事实、MCP、附件和 gap 均须与证据一致。松散上传时，唯一一份 `makefun-run.json` 随会话与附件一起交。赛题 `handed_over_places=none`，仅凭手工转交记录无付费名次。构建证据还须支撑至少 5 个含文本或思考的助手回合、至少一个文件经 2 个助手消息写改、至少 30% 计入行可追溯，且 `main.ts` 至少有一行由会话编写。[规则和门槛](https://make.fun/api/competitions/token-radar-01/requirements)

在原构建记录可访问的机器上，给 `bundle` 传真实的 `--session`（每份可重复）、所需的 `--parent-session`、`--context`、`--prompt-file` 等参数，或用对应 harness 的原生发现/云端提取选项。用 `--gap 'partial-export=实际限制'`、`--gap 'system-prompt=实际限制'` 仅声明仍成立的缺口，`--out` 指定仓库外的归档。下列命令核验最终选定的已推送 SHA 和实际拟上传文件；两处变量分别设为该完整 SHA、该归档的绝对路径。

```sh
cd "$kit"
node cli/makefun.mjs check --kit . --repo "$repo" --commit "$actual_sha" \
  --transcripts "$absolute_bundle"
```

验收时记录 kit build、候选 SHA、bundle SHA-256、逐项输出和退出码；正式本地 check 退出 0，可执行的会话项通过，官方允许的 note/skip 有解释。签名及站点专属项留待实际提交。仓库中的 `declared.notes` 明说 `942dfef87` 是 Q32 历史基线；最终预检的 SHA 由命令和结果在仓库外绑定。

## 3. Q26(b) 封面与密封首页

**已修复。** Q26 在 `2bf7598` 看到的旧三卡布局可由其笔记定位。Q27 刷新过套图，当前提交图最后更新于 Q30 `22ada1e`；Q31/P15 之后仍与密封首页一致。以该 SHA 重建密封输出，从 dossier 的 `images[cover]` 取出评委将看到的图片，再抓当前密封首页。以下在装有 Playwright、Chromium 和 jq 的环境复现。[Q26 旧证据](../final-review-notes.md) · [打包入口](../src/dossier.ts) · [提交封面](../screenshots/submission/1-board.png)

```sh
out=$(mktemp -d)
node "$repo/main.ts" --input "$kit/input" --output "$out"
cmp "$repo/dossier.json" "$out/dossier.json"
jq -r '.images[.cover].base64' "$out/dossier.json" | base64 -d > "$out/cover.png"
python -m http.server 8765 --bind 127.0.0.1 --directory "$out"
```

使用同一 `out`，在另一个终端执行：

```sh
python - "$out/fresh.png" <<'PY'
import shutil, sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 1440, "height": 810}, device_scale_factor=1)
    page.goto("http://127.0.0.1:8765/dashboard/index.html")
    page.locator("#sealed-rows tr").first.wait_for()
    page.evaluate("document.fonts.ready")
    page.screenshot(path=sys.argv[1], animations="disabled")
    browser.close()
PY
cmp "$out/cover.png" "$repo/screenshots/submission/1-board.png"
cmp "$out/cover.png" "$out/fresh.png"
```

Chromium 156.0.8078.79，`cover=0`，图名 `1-board.png`。上述三份 PNG 同为 177,559 字节，SHA-256 为 `6901fb88fbd66313fc8cbd3fa5badd1b7790afc83b2e8890abdca8e3188e6eed`，RGB 差异 0 / 1,166,400 像素。页面可辨认独立 TVL 集中度（60.5%）、五张 30 日趋势卡、两张故事卡，首行 Steakhouse Financial 为 $6,468,670,846。无需重拍。

## 4. Q30 公式六处一致性与 Q26(c)

**六处一致，Q26(c) 已解决。** Q29 提出方案，Q30 将有符号七日增幅与收录时长直接乘入 143 笔 peer 主估值。市场锚 `A = 候选 TVL × peer 流通市值 ÷ peer TVL`；`G = 1 + clamp(g, −60, 120)/200`，g 单位为百分点、缺失取 0；`M = 0.6 + 0.4 × min(d, 1095)/1095`，d 为完整收录天数，负值取 0，缺失或无效取 365。peer 行取 `max(1, round(A×G×M))`，7 笔无 peer 回退沿用 `TVL×0.25` 作为乘 G、M 的基数。美元取整后降序，同值按 slug 升序。[Q29 决策](q29-item5-decision.md) · [Q30 回测](q30-backtest.md)

| 核对位置 | 受审证据 |
|---|---|
| ① 两份 README | `README.md` 第 40–52 行、`README-EN.md` 第 54–66 行估值段落一致；区分密封估值、历史评分及雷达采用的增长绝对值。 |
| ② 生产代码 | `src/sealed-board.ts` 第 46–61、90–119 行实现 G、M、回退、整美元排序与三档独立取整。 |
| ③ 榜单与页面数据 | 从官方快照的候选和 peer 原始字段逐行复算，150/150 金额和次序一致；根 `board.json` 与 `dashboard/view-data.js` 解封后内容一致。143 个 peer 金额均较旧锚改变，7 个回退金额保持，116 席换位。 |
| ④ 密封方法说明与详情 | `dashboard/index.html` 的密封公式、`dashboard/app.js` 及 `dashboard/protocol-detail.js` 的详情和前 20 的 1×/2×/3× 均以未取整调整值计算。Steakhouse 对标 Api3，G = 0.9890325、M ≈ 0.7983562，三档为 $6,468,670,846 / $12,937,341,691 / $19,406,012,537。`dashboard/methodology.html` 单列历史样本。 |
| ⑤ 提交套图 | `screenshots/submission/` 的榜单、详情显示上述首名和估值，详情显示 G、M；筛选图的 August Digital #24、$57,971,208 与 Flowdesk #30、$45,052,756 也与榜单相符。 |
| ⑥ 评委 dossier | `dossier.json` 的 text 保留密封页公式，三张内嵌图逐字节匹配提交图。整榜数据文件受 65,536 字节文本摘录上限裁切，完整数据可从密封页面及根榜复算。 |

在候选根目录运行 `set -o pipefail; node scripts/q30-valuation-backtest.mjs | cmp - transcripts/q30-backtest.md`，退出 0。剩余限制为 DefiLlama 收录日只能近似真实无币运行时长，peer 行中 1 行缺增长、6 行缺收录日，实际发行估值尚无样本外验证。已披露这些限制，本项无必修。[密封实现](../src/sealed-board.ts) · [README 方法论](../README.md#valuation-methodology) · [回测脚本](../scripts/q30-valuation-backtest.mjs)

## 5. README 与军师草稿逐段比对

**无法核实。** 待对照的是 `README.md` 的 “Scoring and peer valuation”（第 26–38 行）和“Valuation Methodology”（第 40–52 行）。检查 P15 `dca100a`、Q31 `7785341`、Q32 `4e2a6b3b` 的改动，以及本 SHA 相关文档、工作区附件目录。P15 交付 owner claim、run record、预检记录；Q31 留下估值盲评；Q32 仅改 run record。Q15 清单记有两份 README 及页面方法论的自查。未取得可识别版本的军师草稿，也未找到逐段映射或差异处理记录。现有证据无法证明该比对已完成，也无法断言草稿与 README 有出入。此项属于 07:48 拍板的内部打包验收。[历史自查](../SUBMISSION-CHECKLIST.md) · [Q31 盲评](q31-blind-review-4-notes.md)

## 6. 必修清单（按执行顺序）

1. **纠正 `makefun-run.json` 的 system-prompt gap 字段。** 保留 `gaps[].why`，将 `status=gap` 对应的 `system_prompt.why` 置 null。验收：第 2 节解析对照能越过 run record，且不再报 `system_prompt.why` 格式错误。
2. **按原始证据核实 `makefun-run.json` 与拟上传材料。** 取得可用的真实父、子和构建会话、本人开场及实际指令；逐项处理 withheld、五项运行事实、MCP、context。每个保留的 gap 对应可说明的原 harness 限制，有原文或附件的字段与实际材料相符。验收：可逐项追到会话或有依据的声明，`Unknown` 开场及 `instructions.withheld` 均已解决；不编造缺失值。
3. **完成打包时的军师原稿核对。** 取得有出处和版本的草稿，在打包记录留下“原稿段落 → `README.md` 对应段 → 结论/处理”；有差异时补正 `README.md` 并同步 `README-EN.md`。验收：待核方法段落全部覆盖，未决差异为 0；如原稿仍不可得，本项继续记“无法核实”。
4. **锁定实际提交 SHA，验收实际上传件。** 生成仓库外的 `transcripts.tar.gz`，按第 2 节命令运行官方 check；记录 SHA、bundle 摘要和结果。验收：命令退出 0，`transcripts_present`、`transcripts_run_record` 等适用项通过，允许跳过和提交时专验项分列；用同一 SHA 的密封输出复核第 1 节七项。实际签名时使用同一上传件。
