# D2 评分模型复核

**评审结论为「有条件通过」。** 这套分数可以用来筛选值得进一步研究的协议。按冻结快照复算，榜上 150 项的顺序、五维输入、归一化值、有效权重与总分均吻合。把分数解释为盈利能力、真实用户规模或发币概率，则超出了输入能支持的范围。两项代理指标的权重足以改变入围名单，详情里的空投金额也容易被误读为个人回报。

复核基线为开工时远端 `main` 的 [`9f165aa`](https://github.com/fudavid983-collab/token-radar/commit/9f165aa7a243412dcaee45c614e3c73f7a2c77b1)，已含盲评 #2（PR #13，`db7a80d`）及 D1 数据扩展（PR #12）。DefiLlama 快照时间为 2026-12-01 17:10:48.815 UTC。9,142 个协议中，8,776 个被过滤，12 个通过筛选但没有合格孪生，354 个有孪生的候选参与排名，前 150 个进入榜单，前 20 个有完整详情。以下行号均指这一提交。[样本计数与时间][sample]

## 一、五维分数能复算，两项代理足以改变入围

| 维度 | 名义权重 | 原始观测及本期归一化最大值 | 可以据此判断什么 |
| --- | ---: | --- | --- |
| Scale | 25% | 快照 TVL（美元），最大 3,506,484,262.18 | 锁仓规模。以美元取对数后，刚到 100 万美元门槛已有约 62.9/100 维度分。 |
| Monetization | 25% | 有记录且有效的费用适配器取 1，否则缺失，最大 1 | 衡量费用数据接入。354 个候选中 177 个有适配器。榜上 140/150 个有适配器，全部获该维满分，与费用或收入金额无关。 |
| Users | 20% | 对已报告链去重，统计 TVL 为正的链数。无有限观测记缺失，有观测但均不为正记 0。最大 35 | 衡量覆盖链数。74/150 个协议都只有一条正 TVL 链，同得 19.34/100。vfat.io 以 35 条链得 100/100。单链上有多少用户无法区分。 |
| Sector（`category`） | 15% | 同类通过 TVL、状态及类别等基础筛选的协议数，含已发币者，最大 205 | 衡量赛道内协议数量。同一赛道共享该项分数，竞争密度本身不能证明项目质量。 |
| Readiness | 15% | 自 DefiLlama 收录到快照的整天数，最大 1,862 | 衡量收录时长。更早被收录会得更高分，字段没有记录发币准备进度。 |

原始观测和名义权重的定义见 [`src/ranking.ts` L12、48–58、92–121][inputs]。冻结最大值见 [`dossier.json` L32–47][max]。vfat.io 的原始值与得分可在 [`board.json` L60–84][vfat] 对读。

对每个非缺失维度，以 **354 个有孪生候选**的该维最大值 M 归一化，`n = ln(1 + raw) / ln(1 + M)`，观测最大值为 0 时记 0。令 W 为各非缺失维度的名义权重之和，`总分 = 100 × Σ(w × n) / W`。先四舍五入到两位小数，再依次按分数降序、TVL 降序、slug 英文序排位。五权重合计 100，公式与方法页一致。对数压缩适合比较同一快照内跨度很大的 TVL，但美元计量和当期极值会影响分差。对只有「1 或缺失」的 Monetization，取对数并未增加区分度。[计分与排序][score] · [页面公式来源][methodjs]

**敏感性复算。** 保留原快照的 354 个候选、各维最大值及并列规则。在两个独立情景中，各去掉单独一维的加权得分和权重，重新排名后才截取前 N 名。表内为仍在原名单中的协议数。

| 重算口径 | 原前 20 名留存 | 原前 150 名留存 |
| --- | ---: | ---: |
| 去掉 Monetization | 18/20 | 103/150 |
| 去掉 Users | 5/20 | 130/150 |

去掉 Monetization 后，原本缺适配器的 Wan Bridge 从第 21 升到第 7。它自己的 80.80 分不变，原有适配器的候选失去了该维满分。去掉 Users 则会更换前 20 名中的 15 个。两种情景显示名次对测量口径很敏感，尚缺独立结果数据来决定哪个权重组合更好。[Wan Bridge 的分项][wan] · [归一化与截榜][scope]

## 二、三种缺失有不同的排名后果

| 核对范围 | 冻结数据与披露 | 对结果的影响 |
| --- | --- | --- |
| 32 个显式 `null` 叶值 | 递归统计 `board.json` 全部 150 条，仅有 10 ×（`components.monetization.raw`、`.normalized`、`signals.feesAdapter`）及 1 ×（`components.readiness.raw`、`.normalized`）。方法页 L62–63 已解释这 11 行，榜单还列有 `signals.missingDimensions`。 | `weightUsed` 为 100、75、85 的分别有 139、10、1 行。Wan Bridge 缺变现，Scale 的有效权重从 25% 升到 25/75 ≈ 33.3%。ElfomoFi（第 83）缺 Readiness，以 85 为分母。总分都在同一量表，组成却不同。 |
| 11 个空官网 | `board[].url` 的 11 个空字符串另计。按 slug 与 `dossier.missingOfficialUrls`、`officialUrlChecks` 一一对齐，11 个 DefiLlama 详情端点都有取样时间、空返回值和原因。方法页 L64 列出名称。 | 当前快照与复查都没有可展示的官网，影响协议身份和操作入口的独立核验。URL 不参与五维打分。 |
| 50 行有 `tvlGrowth30d` | 第 1–50 名均以快照 TVL ÷ 2026-11-01 00:00 UTC 基准 TVL − 1 复算一致。第 51–150 名没有该键。与 `db7a80d` 逐行比较，唯一的榜单差异是第 21–50 名新增此字段。 | 增长在完成评分和截榜后才附加，扩围没有改变排名。覆盖按评分选样，不能把这 50 项当成全榜增长分布。 |

评分缺失的原始行见 [Wan Bridge][wan]、[ElfomoFi][elf]。官网核验见 [`dossier.json` L57–192][urls]。增长的计算和写入见 [`main.ts` L49–58、133–141、188–192][growth]。目前对评分缺项和空官网的披露足以追查个案，增长覆盖的披露已过期。

**20 和 50 会给出不同的「最快」。** 方法页仍写 20/150，`methodology.js` 只填计数、权重、公式等内容，不会刷新这句。首页按 20 份详情计算并标明该范围，Metric V1 以 +102.42% 居首。在已有增长值的 50 行中，第一是第 40 名 Tydro，+301.27%。页面应分别给出「榜单基准 50/150」和「详情比较 20/150」。[`dashboard/methodology.html` L61–65][gapui] · [首页取样 L53–59、112–115][story] · [Metric V1][metric] · [Tydro][tydro]

## 三、估值锚、同行倍数与空投总额

孪生须与候选同类别，通过状态、类别和至少 100 万美元 TVL 等筛选，且流通市值为正。选取 TVL 对数比绝对值最小者，同距按 slug 取先。**榜单估值锚** A = 候选 TVL × 孪生流通市值 ÷ 孪生 TVL，`fdvLow/High` 为 A 和 3A 各自取整到美元，150/150 条可复算。**空投情景**则直接用冻结的孪生 FDV × 5% 和 10%，取到美分。20/20 份详情均可复算。无孪生的 12 项单列，估值和空投金额留空。[匹配与估值][peer] · [空投输入、计算及范围][air] · [无孪生处理][scope]

| SyncSwap（第 17 名） | 复算（美元） | 页面上的用途 |
| --- | --- | --- |
| MerlinSwap 的 FDV/TVL | 1,186,420 ÷ 6,846,633.46 = **0.173285×** | 孪生表显示 **0.17×**，描述对标协议的完全稀释估值。 |
| MerlinSwap 的流通市值/TVL | 177,962.96 ÷ 6,846,633.46 = **0.025993×** | 乘以候选 TVL 6,530,056.19，得到锚 169,734.24。候选估值区间为 **169,734–509,203**。 |
| 假设全体空投总额 | 1,186,420 × 5%–10% = **59,321–118,642** | 使用孪生的 FDV 报价。该倍数假设没有提供发行概率、个人资格或钱包份额。 |

两个比率**计算已区分，展示仅部分讲清**。详情表只列 FDV/TVL，表下公式正确写出流通市值分子，但没有并列给出估值实际使用的 0.025993×。此外，本例 FDV 报价截至 11 月 29 日，TVL 和流通市值截至 12 月 1 日。读者复算时需要同时看分子、日期和用途。[SyncSwap 原值][sync] · [空投记录][syncair] · [详情表头][peerhead] · [渲染逻辑][peerui]

**5%–10% 适合展示明示假设下的全体分配情景，作为预期收益区间则依据不足。** 实现固定了 1–3× 与 5%–10%，没有用历史发行、稀释或实际分配数据校准。匹配也没有最大距离阈值。Sentora Curator 与最近的 Api3 的 TVL 仍相差约 302 倍。20 份详情中 10 份共用 Api3，因而得到完全相同的空投区间（1,769,835.90–3,539,671.80 美元）。候选的资金规模、代币设计与分配政策均未进入这一空投公式。[Sentora 与 Api3][sentora] · [冻结的 Api3 FDV][api3] · [空投公式][air]

## 四、盲评意见与 Q10、Q12 主线核对

| 原问题 | 已回应之处 | 仍需处理 |
| --- | --- | --- |
| #1 首屏难以辨认评分和 TVL 排序，收入破折号含义不清 | Q10 在榜头标明五维、0–100、缺项分母、收入不可用和权重入口，保留来源与快照时间。故事卡分别标 TVL 名次和评分名次。桌面首屏完整行由 4 增至 13。 | 各维代理的有效性仍需单独验证。 |
| #1 历史缺口、#2 对可核查性的肯定 | Q10 标注历史不可用、列出缺官网。主线纳入 #12 后又增加 30 个基准及 11 条官网复查记录。 | 方法页仍写旧覆盖数 20/150，首页故事实际只比较前 20 份详情（见第二节）。 |
| #2 质疑变现与用户代理、估值比率 | 详情五维表已有原始值、单位、权重和小字代理规则。孪生表下可找到估值公式。 | 适配器满分与链数权重照旧，两个倍数的用途尚未并列显示。 |
| #1/#2 空投金额易被看成个人回报，示例交易易被看成资格要求 | 详情次行写明全体假设总额、资格未知。清单要求核验报价。 | 金额仍用金色大字。SyncSwap 的 P0 第 2 步仍把 10 美元预览与条件提交写在同一步，实时费用与资格仍须另核。 |

盲评 #2 是两名内部模型对桌面版式的 2/2 偏好票，评审本身未据此验证真实用户偏好或评分预测力。#13 记录了五条后续建议。开工时已合入的 #12 实际改动是 D1 数据扩展，`dashboard/data.js` 和页面代码与 `db7a80d` 相同。浅色变体压缩故事卡的建议仅适用于该变体。主线榜单已在故事区之前。[盲评 #1 L14–26][blind1] · [盲评 #2 L37–64][blind2] · [榜头][home] · [分项规则][detail] · [金额及其限定][farmui] · [SyncSwap 步骤][farm] · [PR #12 差异](https://github.com/fudavid983-collab/token-radar/pull/12/files)

## 五、按优先级的改进建议

1. **P0 · 校正评分的读法。** 在维度名旁直接标出「费用适配器覆盖」「正 TVL 链数」，逐行显示有效权重。发布这两个维度各自降权或移除时的 Top 20 和 Top 150 留存数。在取得可溯源的同期费用、协议收入、活跃地址等数据后，按赛道和时间段验证代理与目标的关系，再决定是否保留 25% 和 20%。
2. **P0 · 使金额和动作的边界一眼可见。** 在金额同一行写「假设全体分发总额 · 个人资格待核实」，把 P0 的未签名预览与可选的资金提交拆开。让读者无需翻找小字就能知道金额归属及可停止的位置。
3. **P1 · 从同一份数据生成覆盖说明。** 在方法页和故事卡分别显示有基准的行数、可比较的样本数及选择条件，区分「范围外」与「已查但无有效基准」。用第 21、50、51 名和两个样本各自的增长第一名核验披露。
4. **P1 · 将估值假设放在数字旁。** 同表列出 FDV/TVL（展示）与流通市值/TVL（估值锚）、时间戳及双方 TVL 距离。给出多个合格同业的估值敏感性。用历史样本检验 1–3× 和 5%–10% 的分赛道适用性，比较距离过大或样本不足时标明置信限制。
5. **P2 · 验证跨期稳定性。** 在多期冻结快照上比较现行最大值归一化与固定参照或分位数归一化，报告名次漂移、相邻分数差和缺项组的入围率，再判断精确到 0.01 分的名次是否有解释价值。

[sample]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/dossier.json#L2-L55
[inputs]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/src/ranking.ts#L12-L121
[max]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/dossier.json#L32-L47
[vfat]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/board.json#L60-L84
[score]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/src/ranking.ts#L118-L160
[methodjs]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/dashboard/methodology.js#L9-L36
[wan]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/board.json#L1143-L1184
[scope]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/main.ts#L23-L46
[elf]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/board.json#L4525-L4566
[urls]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/dossier.json#L57-L192
[growth]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/main.ts#L49-L192
[gapui]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/dashboard/methodology.html#L61-L65
[story]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/dashboard/app.js#L53-L115
[metric]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/board.json#L1086-L1140
[tydro]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/board.json#L2230-L2284
[peer]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/src/ranking.ts#L61-L157
[air]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/main.ts#L70-L122
[sync]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/dossier.json#L90913-L90986
[syncair]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/dossier.json#L91070-L91079
[peerhead]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/dashboard/index.html#L157-L166
[peerui]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/dashboard/detail.js#L132-L141
[sentora]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/board.json#L744-L793
[api3]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/data/detail-observations.json#L586-L590
[blind1]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/blind-review-1-notes.md#L14-L26
[blind2]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/blind-review-2-notes.md#L37-L64
[home]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/dashboard/index.html#L17-L50
[detail]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/dashboard/detail.js#L118-L129
[farmui]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/dashboard/detail.js#L159-L169
[farm]: https://github.com/fudavid983-collab/token-radar/blob/9f165aa7a243412dcaee45c614e3c73f7a2c77b1/src/farming.ts#L177-L184
