# Q10 internal blind review #1

Two internal models (GPT-6.1 Terra and GPT-6.2 Astra) reviewed the anonymized A/B files independently. The source labels and intended entry were withheld, and the order was reversed for each pair. Branding inside the screenshots stayed visible. The three-second answers describe initial visual impressions. Each model also received the same supplementary SyncSwap checklist to assess whether any steps were actionable. There were no human reviewers or aggregate win-rate calculations.

## Before the revisions

The offline Chromium capture of the opening view was byte-identical to the Q7 image. The public Dune image is a concept reference for visual hierarchy and the legibility of ranking criteria. It ranks DEX trading volume, which serves a different audience and task.

| Pair | First reference | Second reference |
| --- | --- | --- |
| 1 | [Rendered baseline](screenshots/home-v2.png) | [Previous Q7 image](screenshots/home-v2.png), byte-identical |
| 2 | [Rendered baseline](screenshots/home-v2.png) | [Dune public DEX Metrics image](https://cdn.prod.website-files.com/62fca6954348cf2e3c918eee/6655dc671d1e3d365c38cc5a_Dune_Visualize.png), published on [Dune's home page](https://dune.com/home) |

| Pair / reviewer | What stood out first? | Is the ranking credible? | Would you follow farming steps? |
| --- | --- | --- | --- |
| 1 / Terra | Tie. Dark analytics dashboard, summary metrics, then the leaderboard. | Provisional. DefiLlama, timestamp and the methodology link help. The “Q2 score” and missing revenue are difficult to interpret in place, and the TVL narrative can be confused with score rank. Mixed-language missing-history text also interrupts scanning. | Neither home provides steps. Use the checklist for research and read-only previews. Live fees, pool and campaign terms need independent verification before a transaction. |
| 1 / Astra | Tie. “Tokenless Protocols,” total TVL and top-ten TVL share appear before the table. | Useful for shortlisting. Source and timestamp are visible, and the USDT0 story distinguishes TVL rank from score rank. The score weights and impact of missing revenue take further investigation. | Neither home provides steps. The supplementary read-only checks are concrete. |
| 2 / Terra | The Dune reference reads as DEX volume and market share. Token Radar reads as a tokenless analytics dashboard. | Dune makes the ordering and time windows easier to verify visually. Token Radar is more relevant for candidate discovery, but the composite score needs an in-view explanation. Dune's source/query and freshness would still need checking. | Neither home provides steps. The checklist supports research, but its prominent hypothetical distribution figure can be mistaken for a personal reward. |
| 2 / Astra | Token Radar immediately names the target category. Dune prioritizes 24-hour and seven-day volume, the table and market-share charts. | Prefers Token Radar for candidate discovery. Dune's volumes beside the protocol names make its ordering easier to check. | Neither home provides a procedure. Use the checklist to verify the network, route and token contract. Check live costs and campaign terms before swapping, depositing or bridging. The distinction between hypothetical total distribution and personal reward was easy to miss. |

## Changes and remaining findings

- Put the leaderboard above the data stories, tightened the desktop rows, and kept the 30-day trends. The 1920×1080 viewport now contains 13 complete leaderboard rows versus four at baseline.
- Made the methodology link prominent and linked score weights from the leaderboard. Explained the score scale, treatment of missing inputs, frozen snapshot and KPI denominators where readers see the results.
- Made missing chart history explicit in English, retained the source data gaps, and disclosed 30-day baseline coverage and official website gaps in the methodology. Linked the dossier and farming route through protocol selection.
- The farming review supports read-only checks. Transaction readiness and the visual prominence of the hypothetical total distribution remain open findings outside the requested first-screen changes.

## Screenshot comparisons

Each Token Radar image is a 1920×1080 viewport capture. Click an image to inspect full resolution.

| View | Previous | Q10 |
| --- | --- | --- |
| Home | [![Previous home](screenshots/home-v2.png)](screenshots/home-v2.png) | [![Q10 home](screenshots/home-q10.png)](screenshots/home-q10.png) |
| Gauntlet detail | [![Previous detail](screenshots/detail-v1.png)](screenshots/detail-v1.png) | [![Q10 detail](screenshots/detail-q10.png)](screenshots/detail-q10.png) |
| Methodology | [![Previous methodology](screenshots/methodology-v1.png)](screenshots/methodology-v1.png) | [![Q10 methodology](screenshots/methodology-q10.png)](screenshots/methodology-q10.png) |
| SyncSwap farming | [![Previous farming checklist](screenshots/farming-v1.png)](screenshots/farming-v1.png) | [![Q10 farming checklist](screenshots/farming-q10.png)](screenshots/farming-q10.png) |
