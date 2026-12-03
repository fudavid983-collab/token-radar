# Q30 · 密封估值三模型回测

冻结快照 2026-11-14，基线为 PR #44 合入提交 `863bcc06fd7d7e28210ea6e64921900100ac16b8`。运行 `node scripts/q30-valuation-backtest.mjs` 可复现本报告。
对同一批 150 席、40/40 必选席位、143 个 peer 映射和七笔回退金额进行横截面对照。Baseline 使用 A，Growth 使用 A × G（M = 1），Full 使用 A × G × M。七笔回退在所有对照中固定为原 radar-1 金额。按整数美元值降序、slug 升序排名。
G 采用有符号七日增幅，截断至 −60…120 个百分点。M 是 DefiLlama 收录时长的成熟度折价，生产范围为 0.6–1。此对照衡量公式带来的变化，预测准确性需要实际发行估值验证。

## 名次与前十、二十、四十

| 比较 | 换位 | 金额变化 | 总估值变化 | 相对起点 |
| --- | --- | --- | --- | --- |
| Baseline → Growth (G) | 84 | 142 | −$77,927,785 | −0.30% |
| Growth → Full (M) | 120 | 132 | −$5,895,934,585 | −22.58% |
| Baseline → Full | 116 | 143 | −$5,973,862,370 | −22.81% |

Full 的 peer 估值下调 137 席、上调 6 席；Full / Baseline 估值之比的中位数为 0.758 倍（范围 0.540–1.186 倍）。七笔回退金额逐行相同。

| 比较 | 前 N | 位置换人 | 进榜 | 出榜 |
| --- | --- | --- | --- | --- |
| Baseline → Growth (G) | 10 | 2 | 无 | 无 |
| Baseline → Growth (G) | 20 | 4 | 无 | 无 |
| Baseline → Growth (G) | 40 | 16 | Pacifica Bridge | Ring Few |
| Growth → Full (M) | 10 | 6 | Hive Protocol | K3 Capital |
| Growth → Full (M) | 20 | 9 | 无 | 无 |
| Growth → Full (M) | 40 | 26 | Manifest Trade、Ring Few、ObeliskBTC | Syntetika、wTAO、Pacifica Bridge |
| Baseline → Full | 10 | 7 | Hive Protocol | K3 Capital |
| Baseline → Full | 20 | 8 | 无 | 无 |
| Baseline → Full | 40 | 22 | Manifest Trade、ObeliskBTC | Syntetika、wTAO |

| 名次 | Baseline | Growth | Full |
| --- | --- | --- | --- |
| 1 | Steakhouse Financial | Steakhouse Financial | Steakhouse Financial |
| 2 | Gauntlet | Gauntlet | Gauntlet |
| 3 | Nonce Capital | Nonce Capital | Aegis YUSD |
| 4 | Aegis YUSD | Aegis YUSD | Nonce Capital |
| 5 | Bittensor dTAO | Bittensor dTAO | Manta CeDeFi |
| 6 | Manta CeDeFi | Liminal Basis | Liminal Basis |
| 7 | Liminal Basis | Manta CeDeFi | Bittensor dTAO |
| 8 | RockawayX | RockawayX | RockawayX |
| 9 | Hyperithm | Hyperithm | Hive Protocol |
| 10 | K3 Capital | K3 Capital | Hyperithm |
| 11 | Hive Protocol | Hive Protocol | K3 Capital |
| 12 | Clearstar | Clearstar | Clearstar |
| 13 | Galaxy Curation | Galaxy Curation | Galaxy Curation |
| 14 | Armitage by Wintermute | Armitage by Wintermute | Armitage by Wintermute |
| 15 | Noble | Keyrock | Noble |
| 16 | Keyrock | Noble | Keyrock |
| 17 | Gami Labs | Gami Labs | Gami Labs |
| 18 | Tulipa Capital | Tulipa Capital | Tulipa Capital |
| 19 | Re7 Labs | Re7 Labs | Re7 Labs |
| 20 | UltraYield Curator | UltraYield Curator | UltraYield Curator |
| 21 | Plume Vaults | August Digital | Plume Vaults |
| 22 | Y10K Capital | Plume Vaults | Apex Omni |
| 23 | Flowdesk | Y10K Capital | Chiliz Governance Staking |
| 24 | R25 | R25 | August Digital |
| 25 | Apex Omni | Apex Omni | Symbiotic |
| 26 | Chiliz Governance Staking | TxFlow Bridge | R25 |
| 27 | TxFlow Bridge | Chiliz Governance Staking | Y10K Capital |
| 28 | Waterline | Flowdesk | TxFlow Bridge |
| 29 | GMX Solana | Gamma Research | GMX Solana |
| 30 | August Digital | Waterline | Flowdesk |
| 31 | Phoenix Perp | Phoenix Perp | Phoenix Perp |
| 32 | Gamma Research | GMX Solana | Gamma Research |
| 33 | RISEx | RISEx | Waterline |
| 34 | Symbiotic | Symbiotic | RISEx |
| 35 | Hakutora | Hakutora | Hakutora |
| 36 | 9Summits | 9Summits | 9Summits |
| 37 | Syntetika | Syntetika | XRPL DEX |
| 38 | XRPL DEX | Pacifica Bridge | Manifest Trade |
| 39 | wTAO | XRPL DEX | Ring Few |
| 40 | Ring Few | wTAO | ObeliskBTC |

## 最大涨跌

| 比较 | 口径 | 最大上涨 | 最大下跌 |
| --- | --- | --- | --- |
| Baseline → Growth (G) | 金额 | Gauntlet +$132,465,006（#2 → #2） | Steakhouse Financial −$89,849,455（#1 → #1） |
| Baseline → Growth (G) | 比例 | Monolith Market +60.00%（#114 → #111） | Anemoy Capital −30.00%（#76 → #93） |
| Baseline → Growth (G) | 名次 | Shift DeFi +21（#94 → #73） | Anemoy Capital −17（#76 → #93） |
| Growth → Full (M) | 金额 | 无 | Steakhouse Financial −$1,633,816,658（#1 → #1） |
| Growth → Full (M) | 比例 | 无 | CommunityV3 −39.05%（#114 → #118） |
| Growth → Full (M) | 名次 | Lofty +10（#53 → #43） | Pacifica Bridge −11（#38 → #49） |
| Baseline → Full | 金额 | Manifest Trade +$5,147,499（#53 → #38） | Steakhouse Financial −$1,723,666,113（#1 → #1） |
| Baseline → Full | 比例 | Manifest Trade +18.63%（#53 → #38） | Flowdesk −46.00%（#23 → #30） |
| Baseline → Full | 名次 | Manifest Trade +15（#53 → #38） | Anemoy Capital −13（#76 → #89） |

## 各赛道变化

席位固定。名次变动以 Baseline → Full 计数。金额贡献按 Baseline → Growth（G）→ Full（M）的顺序归因。每行百分比都以该赛道 Baseline 总额为分母。

| 赛道 | 席位 | 换位 | Baseline | Growth | Full | G 贡献 | M 贡献 | 合计变化 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Basis Trading | 5 | 5 | $3,180,029,667 | $3,276,655,901 | $2,728,216,509 | +$96,626,234（+3.04%） | −$548,439,392（−17.25%） | −$451,813,158（−14.21%） |
| Bridge | 12 | 9 | $308,269,003 | $299,595,861 | $223,196,848 | −$8,673,142（−2.81%） | −$76,399,013（−24.78%） | −$85,072,155（−27.60%） |
| Canonical Bridge | 5 | 4 | $100,471,533 | $96,192,336 | $74,768,405 | −$4,279,197（−4.26%） | −$21,423,931（−21.32%） | −$25,703,128（−25.58%） |
| CDP | 7 | 5 | $24,893,819 | $25,012,890 | $20,306,295 | +$119,071（+0.48%） | −$4,706,595（−18.91%） | −$4,587,524（−18.43%） |
| CeDeFi | 1 | 1 | $18,026,773 | $18,026,773 | $18,026,773 | $0（0.00%） | $0（0.00%） | $0（0.00%） |
| Chain | 3 | 2 | $930,161,978 | $890,249,645 | $783,455,479 | −$39,912,333（−4.29%） | −$106,794,166（−11.48%） | −$146,706,499（−15.77%） |
| Collateral Markets | 1 | 1 | $55,106,874 | $55,106,874 | $55,106,874 | $0（0.00%） | $0（0.00%） | $0（0.00%） |
| Derivatives | 6 | 4 | $329,198,555 | $324,745,911 | $248,555,939 | −$4,452,644（−1.35%） | −$76,189,972（−23.14%） | −$80,642,616（−24.50%） |
| Dexs | 18 | 15 | $1,364,006,255 | $1,330,348,054 | $854,509,268 | −$33,658,201（−2.47%） | −$475,838,786（−34.89%） | −$509,496,987（−37.35%） |
| Dual-Token Stablecoin | 2 | 2 | $1,449,531 | $1,353,311 | $1,149,161 | −$96,220（−6.64%） | −$204,150（−14.08%） | −$300,370（−20.72%） |
| Governance Incentives | 1 | 1 | $8,409,672 | $8,409,672 | $8,409,672 | $0（0.00%） | $0（0.00%） | $0（0.00%） |
| Insurance | 1 | 1 | $8,614,139 | $8,614,139 | $8,614,139 | $0（0.00%） | $0（0.00%） | $0（0.00%） |
| Lending | 13 | 13 | $73,221,824 | $71,552,596 | $57,673,252 | −$1,669,228（−2.28%） | −$13,879,344（−18.96%） | −$15,548,572（−21.23%） |
| Leveraged Farming | 1 | 0 | $4,972,544 | $4,286,497 | $4,004,645 | −$686,047（−13.80%） | −$281,852（−5.67%） | −$967,899（−19.46%） |
| Liquidity Manager | 2 | 2 | $936,304 | $892,169 | $805,287 | −$44,135（−4.71%） | −$86,882（−9.28%） | −$131,017（−13.99%） |
| Onchain Capital Allocator | 14 | 12 | $26,505,898 | $26,411,388 | $21,910,498 | −$94,510（−0.36%） | −$4,500,890（−16.98%） | −$4,595,400（−17.34%） |
| Payments | 1 | 1 | $30,474,847 | $28,929,086 | $21,214,663 | −$1,545,761（−5.07%） | −$7,714,423（−25.31%） | −$9,260,184（−30.39%） |
| Restaking | 1 | 1 | $31,820,423 | $31,820,423 | $31,820,423 | $0（0.00%） | $0（0.00%） | $0（0.00%） |
| Risk Curators | 27 | 13 | $19,210,921,223 | $19,129,473,488 | $14,660,049,945 | −$81,447,735（−0.42%） | −$4,469,423,543（−23.27%） | −$4,550,871,278（−23.69%） |
| RWA | 11 | 10 | $313,045,557 | $312,433,954 | $247,864,252 | −$611,603（−0.20%） | −$64,569,702（−20.63%） | −$65,181,305（−20.82%） |
| Stablecoin Wrapper | 1 | 1 | $26,135,135 | $26,135,135 | $26,135,135 | $0（0.00%） | $0（0.00%） | $0（0.00%） |
| Staking Pool | 1 | 1 | $12,982,496 | $12,982,496 | $12,982,496 | $0（0.00%） | $0（0.00%） | $0（0.00%） |
| Yield | 11 | 9 | $101,200,448 | $104,728,283 | $82,204,818 | +$3,527,835（+3.49%） | −$22,523,465（−22.26%） | −$18,995,630（−18.77%） |
| Yield Aggregator | 5 | 3 | $25,199,795 | $24,169,626 | $21,211,147 | −$1,030,169（−4.09%） | −$2,958,479（−11.74%） | −$3,988,648（−15.83%） |

## Steakhouse Financial 归因

Api3 锚对应的 **Baseline $8,192,336,959 → Growth $8,102,487,504 → Full $6,468,670,846**，三次均为第 1。七日变化 -2.1935%，收录 543 天，G = 0.9890325，M = 0.7983562。

| 阶段 | 金额变化 | 占 Baseline 估值 | 占总跌幅 |
| --- | --- | --- | --- |
| G | −$89,849,455 | −1.10% | +5.21% |
| M（施加到 Growth） | −$1,633,816,658 | −19.94% | +94.79% |
| 合计 | −$1,723,666,113 | −21.04% | 100.00% |

以上在整数美元值上逐步相减，G × M 的交互项计入第二步。

## M 稳健性与时长异常值

M = 1 对照即 Growth。将各 peer 席 M 统一乘 0.8 或 1.2，向上扰动封顶 1。向下压力测试允许暂时低于生产下限 0.6。七笔回退保持原值。

| 测试（相对 Full） | 换位 | 前 10 / 20 / 40 位置换人 | 全榜估值变化 | Steakhouse 估值（名次） |
| --- | --- | --- | --- | --- |
| M = 1（Growth） | 120 | 6 / 9 / 26 | +29.17% | $8,102,487,504（#1） |
| M × 0.8 | 37 | 0 / 0 / 9 | −19.84% | $5,174,936,676（#1） |
| min(1, M × 1.2) | 63 | 2 / 2 / 9 | +18.68% | $7,762,405,015（#1） |

| 对 Steakhouse 注入的时长用例 | 收录日 | 整天数 | M | Full 估值 |
| --- | --- | --- | --- | --- |
| 收录日缺失 | 缺失 | 缺失 | 0.733333 | $5,941,824,170 |
| 收录日无法解析 | invalid | 缺失 | 0.733333 | $5,941,824,170 |
| 收录日晚于快照 | 2026-11-15 | 0 | 0.600000 | $4,861,492,502 |
| 收录日等于快照日 | 2026-11-14 | 0 | 0.600000 | $4,861,492,502 |
| 低于上限一天 | 2023-11-16 | 1094 | 0.999635 | $8,099,527,691 |
| 达到上限 | 2023-11-15 | 1095 | 1.000000 | $8,102,487,504 |
| 极早收录日 | 2000-01-01 | 9814 | 1.000000 | $8,102,487,504 |

每个异常日期均通过生产榜单生成路径实测。缺失和无法解析的日期用 365 天，未来日期按 0 天，1,095 天及更老的记录达到 1 的上限。M 取固定公式，禁止为了维持原有估值或名次上调。

[Q29 决策](q29-item5-decision.md) · [方法论](../README.md#valuation-methodology) · [复算脚本](../scripts/q30-valuation-backtest.mjs)
