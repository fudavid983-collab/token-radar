# Q40 · 提交前最终自查

## 联网、合并与归档

`GET https://api.llama.fi/protocols` 首次返回 HTTP 200，curl 退出 0。`git ls-remote --heads origin main q40-final-selfcheck` 退出 0，URL 兜底未触发。

PR #56（`q39-dossier-refresh → main`）于 2026-12-04 20:28:35（UTC+08）以合并提交进入 main。重新抓取远端 main，确认完整 SHA 为 `6323cd081d0fd0375ae8825ccc07a61651db67cb`。`git merge-base --is-ancestor 2718d365 FETCH_HEAD` 退出 0。由此基线创建 `q40-final-selfcheck`。[PR #56](https://github.com/fudavid983-collab/token-radar/pull/56) · [main 基线](https://github.com/fudavid983-collab/token-radar/commit/6323cd081d0fd0375ae8825ccc07a61651db67cb)

[归档索引](README.md) 新增 Q38 和 Q39，记录各自分支、PR 和完整提交 SHA。Q40 分支的变更范围为归档索引与本记录。

## 双构建逐字节比对

使用 Node v24.22.3，从新 main 导出两个独立副本，各执行一次 `node main.ts`，退出码分别为 **0、0**。每次生成 150 条密封榜记录和 20 条历史 dashboard 详情。下列文件在两次构建之间及与新 main 基线之间均经 `cmp` 核实逐字节一致。

| 文件 | 字节数 | SHA-256 |
| --- | ---: | --- |
| `board.json` | 242,429 | `0158fd01e63bcf71de594ce990388d2803c61f044f9b9f52a7f87637547acb54` |
| `dashboard/data.js` | 127,084 | `deb59322cbe931bca936d3b6fa459747b7ec0a01615dcf6266240d4d33b394b4` |

仓库 `input/snapshot.json` 与本次下载的官方 kit 快照逐字节一致。两个隔离副本还各执行一次 `MAKEFUN_OUTPUT_DIR="$PWD/output" node main.ts`，退出码均为 0。密封输出目录经 `diff -qr` 核实一致，密封 `board.json` 与新 main 基线逐字节一致。

## 提交截图

三张 PNG 分别与 Q38 提交 `7f6146cbdd172a59f7979ab4b4a28817f2adba03`、Q39 提交 `2718d3652339defda9f1d5c142f8e15d64dfa469` 的对应 Git 文件经 `cmp` 核实逐字节一致。尺寸均为 1440 × 810，每张均小于 512 KiB（524,288 字节）。[Q38 记录](q38-submission-pack.md) · [Q39 记录](q39-dossier-refresh.md)

| 文件 | 尺寸 | 字节数 | SHA-256 |
| --- | --- | ---: | --- |
| [1-board.png](../screenshots/submission/1-board.png) | 1440 × 810 | 228,596 | `2e9e1c8953162affd6e961ce109372a8235aa3d9d061e9e7f90753ff43c737a0` |
| [2-detail.png](../screenshots/submission/2-detail.png) | 1440 × 810 | 138,332 | `70ebe470185637785519ccb102437b747826364bf32e34844968fe5af0a7dfe2` |
| [3-filtered.png](../screenshots/submission/3-filtered.png) | 1440 × 810 | 185,587 | `3eccc860a4d75fd66b04f39f1026eb7c3efd5a318fc821a2b8933cd1931b7417` |

## Dossier 基线比对

两次默认构建保有的根目录 dossier、两次密封构建生成的 dossier 和新 main 基线逐字节一致，均为 804,391 字节，SHA-256 为 `51f175ff04a0a57610124fcb3b317574f23a4d165534b214889c9170142996bd`。

与 Q39 合入前的 main `f2ba6c050658aa6c127cc900435ecb7f7b2076d2` 比对，旧 dossier 为 736,343 字节。仅替换旧文件的 `images[0].base64` 和 `images[0].sha256` 两处，即得到与新文件逐字节一致的结果。`cover` 仍为 0。榜单数据、评分、TVL、FDV 和排名实质差异均为零，正文和其余两张内嵌图一致。三张内嵌图解码后的字节及其记录的 SHA-256 均与提交 PNG 一致。[Q39 合入前基线](https://github.com/fudavid983-collab/token-radar/commit/f2ba6c050658aa6c127cc900435ecb7f7b2076d2)

## 官方 kit 预检

下载官方 dev kit 0.1.0，level 104，build `72c21ef1fb41`，归档 SHA-256 为 `1113870a9cfaebba2a8a580c20c20547a9d2f16f99a261970ef22a29dd1e0a54`。kit 自校验通过 20 个文件。于解包目录以新 main 为候选执行 `node cli/makefun.mjs check --kit . --repo "$repo" --commit "$sha" --transcripts "$repo/makefun-run.json"`。[官方 kit](https://make.fun/c/token-radar-01/kit)

| 结果 | 数量 | 检查项 |
| --- | ---: | --- |
| 通过 | 4 | `competition_open`、`snapshot`（81 个文件，16,277,580 字节）、`license_osi`、`entrypoint` |
| 失败 | 1 | `transcripts_present`（`makefun-run.json came alone`，对应已声明的原始会话缺口） |
| 跳过 | 3 | `prerequisites`、`strategy_note`、`committed_secret` |
| 提交时核验 | 5 | `repo_public`、`repo_owner`、`repo_created_after_open`、`commit_in_repo`、`duplicate_snapshot` |

`check` 退出 **1**，失败项与 Q38、Q39 一致。`makefun-run.json` 与 Q38、Q39 及新 main 逐字节一致。`bundle --dry-run` 的两项 `--gap`（`partial-export`、`system-prompt`）直接取该文件的原始 `gaps[].why`，退出 **1**。本地扫描 39 个来源，找到 0 份原始会话。[运行记录](../makefun-run.json)
