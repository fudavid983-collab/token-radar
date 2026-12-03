# Q27 提交预检

## 基线检查

Q26 终审对应的 `main` 为 `2bf7598a741546d5fcb6ddc019f9c5d3eaed2f9b`。PR #41 合入后，`main` 为 `41f73fbbbc3a6d602ebeb2942de4cb89686e2302`，该次合入仅新增终审笔记。基线检查使用该合并提交和 Node 22.23.5。

[官方 kit](https://make.fun/c/token-radar-01/kit) 的归档 SHA-256 为 `c837dfa8c19f74f2e8802658e279badbf1be619f785c68204e4761fb45f055e6`。基线命令在 kit 根目录运行。由于没有实际上传包，本次命令未带 `--transcripts`。

```sh
node cli/makefun.mjs check --kit . --repo <repo> --commit 41f73fbbbc3a6d602ebeb2942de4cb89686e2302
```

退出码为 1。赛题开放期、仓库快照限制、MIT 许可、Node 22 入口共四项通过。`transcripts_present` 失败，依赖会话的检查未运行。[官方 CLI 基线输出](q27-kit-check-baseline.txt)

## 实际上传包清单

| 项目 | 当前证据 |
| --- | --- |
| Harness 原始日志、平台原生导出及相关子会话 | 官方 `bundle --repo <repo> --codex-cloud` 搜索本地及 Codex Cloud 后找到 0 个相关会话，退出码为 1。仓库仅有交付笔记、索引及 TSV。 |
| Run record | 缺实际 bundle 内的 `manifest.run` 或 loose upload 的 `makefun-run.json`。 |
| 系统提示与指令状态 | 待从原始会话、指令文件和生成的 run record 核实。 |
| 父会话 | 待从原始会话确认哪些是继续会话或转交会话，并核对父链。 |
| 实际 bundle 文件、字节数及 SHA-256 | 待实际包。 |

取得材料后，从 kit 根目录用 `node cli/makefun.mjs check --kit . --repo <repo> --commit <实际提交 SHA> --transcripts <实际 bundle>`，记录完整输出、退出码、bundle 文件清单及 SHA-256。另记录实际提交 SHA。原始会话及 bundle 本体通过赛题上传渠道交付。

## 仓库归属和签名

GitHub 仓库公开，owner 和当前 GitHub 连接均为 `fudavid983-collab`。基线提交没有 `.makefun/owner.json`。是否可省略 claim 文件取决于实际 make.fun 参赛账户关联的 GitHub 登录，仍待核实。已关联该 owner 时可省略，否则需在提交版本中提供实际账户所关联的钱包地址作为归属证明。

官方要求显示奖励已锁在 Solana escrow。提交时必须由参赛账户关联的钱包签署绑定本次仓库、完整提交 SHA 和上传包 SHA-256 的 entry message。签名有效期为 10 分钟。实际参赛账户的钱包关联和签名能力待确认。[官方提交要求](https://make.fun/api/competitions/token-radar-01/requirements)
