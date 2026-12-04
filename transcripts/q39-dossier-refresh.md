# Q39 dossier 封面刷新

GitHub HTTPS 探测返回 200，`git ls-remote origin` 可读取 main 和 PR head。PR #55 以合并提交进入 main，新基线为 `f2ba6c050658aa6c127cc900435ecb7f7b2076d2`。分别对 `7f6146c` 和 `c500de7` 执行 `git merge-base --is-ancestor <commit> <baseline>`，均退出 0。`q39-dossier-refresh` 从该基线创建。[PR #55](https://github.com/fudavid983-collab/token-radar/pull/55) · [main 基线](https://github.com/fudavid983-collab/token-radar/commit/f2ba6c050658aa6c127cc900435ecb7f7b2076d2)

## 生成与逐字节比对

使用 Node v24.22.3，从同一基线导出两个隔离副本。每个副本执行默认入口 `node main.ts`，两次均退出 0，各生成 150 条密封榜记录和 20 条历史 dashboard 详情。默认模式只生成 checkout 数据文件，根目录 dossier 的 SHA-256 与基线相同。

| 文件 | 字节数 | 基线与两次运行的 SHA-256 |
| --- | ---: | --- |
| `board.json` | 242,429 | `0158fd01e63bcf71de594ce990388d2803c61f044f9b9f52a7f87637547acb54` |
| `dashboard/data.js` | 127,084 | `deb59322cbe931bca936d3b6fa459747b7ec0a01615dcf6266240d4d33b394b4` |

仓库的 `input/snapshot.json` 与官方 kit 快照经 `cmp` 核实逐字节一致。在每个隔离副本执行 `MAKEFUN_OUTPUT_DIR="$PWD/output" node main.ts`，启用官方密封输出模式。两次均退出 0，各生成 150 条密封榜记录。两个输出目录经 `diff -qr` 比对一致，密封输出的 `board.json` 也与 main 基线逐字节一致。

## Dossier 差异

基线 dossier 最后修改于 `a034818`。生成版从 **736,343** 增至 **804,391** 字节（+68,048）。`cover` 为 **0 → 0**，继续指向第一张图。

| 版本 | SHA-256 |
| --- | --- |
| main 基线 | `67d51414281999fd4c2f95a5d62ce44a170540a74d1ed3e54d41fc063f4009ca` |
| 两次密封生成 | `51f175ff04a0a57610124fcb3b317574f23a4d165534b214889c9170142996bd` |

只有 `images[0].base64` 和 `images[0].sha256` 变化。内嵌 `1-board.png` 从 177,559 增至 228,596 字节，SHA-256 从 `6901fb88fbd66313fc8cbd3fa5badd1b7790afc83b2e8890abdca8e3188e6eed` 变为 `2e9e1c8953162affd6e961ce109372a8235aa3d9d061e9e7f90753ff43c737a0`。在基线原始字节中只替换这两个值后，所得文件与生成版逐字节一致。榜单、评分、TVL、FDV、排名、`text`、`schema` 和其余两张内嵌图均一致。

## 截图与归档

提交目录的三张 PNG 与 Q38 提交 `7f6146c` 逐字节一致。生成 dossier 中的每张图在 Base64 解码后也与对应提交截图逐字节一致。

| 截图 | 字节数 | 尺寸 |
| --- | ---: | --- |
| `1-board.png` | 228,596 | 1440 × 810 |
| `2-detail.png` | 138,332 | 1440 × 810 |
| `3-filtered.png` | 185,587 | 1440 × 810 |

[Transcripts 索引](README.md) 与 Q38 终版一致，覆盖至 Q37（`c500de7`，PR #54）。

## 官方 kit 预检

官方 dev kit 0.1.0，level 104，build `72c21ef1fb41`，自校验通过 20 个文件。归档 SHA-256 为 `1113870a9cfaebba2a8a580c20c20547a9d2f16f99a261970ef22a29dd1e0a54`。在解包目录运行 `node cli/makefun.mjs check --kit . --repo "$repo" --commit "$sha" --transcripts "$repo/makefun-run.json"`，其中 `repo` 为基线检出路径，`sha` 为上文完整 main SHA。[官方 kit](https://make.fun/c/token-radar-01/kit)

| 结果 | 数量 | 检查项 |
| --- | ---: | --- |
| 通过 | 4 | `competition_open`、`snapshot`（80 个文件，16,205,710 字节）、`license_osi`、`entrypoint` |
| 失败 | 1 | `transcripts_present`（`makefun-run.json came alone`，对应已声明的原始会话缺口） |
| 跳过 | 3 | `prerequisites`、`strategy_note`、`committed_secret` |
| 提交时核验 | 5 | `repo_public`、`repo_owner`、`repo_created_after_open`、`commit_in_repo`、`duplicate_snapshot` |

预检退出 1，检查项及其状态与 Q38 一致。
