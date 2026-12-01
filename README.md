# Token Radar

Token Radar is an entry for make.fun’s **token-radar-01** competition. It ranks DeFi protocols with no detected token signal, matches them with tokenized peers, and presents the results in an offline dashboard. The leaderboard ships with 150 ranked candidates. Its Top 20 link to protocol dossiers with score breakdowns, peer comparisons, TVL history and farming checklists.

## Run locally

Use Node.js 22. From the repository root:

```sh
npm ci
npm run start
```

`npm run start` type-checks the project, reads the checked-in snapshot and regenerates `board.json`, `dossier.json` and `dashboard/data.js`. Open [dashboard/index.html](dashboard/index.html) directly from disk. The checked-in dashboard also opens before installing dependencies. Rendering and navigation between the leaderboard, details and [methodology](dashboard/methodology.html) work offline without a server. The initial dependency install needs npm registry access or a populated cache.

To refresh the source snapshot separately, run `npm run fetch-data` with `curl` available and network access. After refreshing the snapshot, review the supplemental observations and farming coverage before regenerating.

## Data sources and coverage

- [DefiLlama protocols snapshot](data/snapshot.json) contains **9,142 protocol records**, fetched on **2026-12-01 at 17:10:48 UTC** from the [protocols endpoint](https://api.llama.fi/protocols).
- [board.json](board.json) contains the top 150 of 354 ranked candidates with a valid twin. The dashboard shows the score Top 20, the TVL Top 10, and sector shares by count across the full board. Its Top 10 share is the ten largest TVLs divided by total board TVL.
- [Supplemental observations](data/detail-observations.json) preserve DefiLlama daily TVL and CoinGecko peer FDV quotes. The detail view shows each source and observation time. The 30- and 90-day changes compare the exact UTC dates with the board snapshot TVL.

## Scoring methodology

Candidates need at least $1 million in reported TVL and no token signal in their linked protocol group. The filter checks symbols, token addresses, asset tokens, CoinGecko and CoinMarketCap IDs, and positive market caps. It excludes inactive entries, centralized exchanges, staking and restaking, and known wrapped or pegged assets. Snapshot coverage can miss existing tokens. See the [ranking code](src/ranking.ts) for the full rules.

| Dimension | Nominal weight | Input |
| --- | ---: | --- |
| Scale | 25% | Reported protocol TVL in USD |
| Monetization | 25% | A recorded fees adapter provides an observed value of 1 |
| Users | 20% | Count of reported chains with positive TVL, used as a reach proxy |
| Sector | 15% | Same-category protocol count after TVL, status and category filters, including tokenized peers |
| Readiness | 15% | Whole days since DefiLlama listing, used as a maturity proxy |

Each observed input is normalized as `log1p(value) / log1p(max)` using the maximum among candidates with a valid twin. When the observed maximum is zero, the normalized value is zero. The score is 100 times the weighted sum of normalized inputs divided by the sum of observed nominal weights. Unavailable inputs, including the absence of a recorded fees adapter, are omitted from that denominator. The dossier stores the raw and normalized inputs, nominal weights, missing dimension names and total weight used. Score ties use higher TVL, then slug.

A twin needs the same DefiLlama category, at least $1 million TVL and a positive circulating market cap. The matcher minimizes absolute log TVL distance and breaks ties by slug. The valuation anchor is the candidate TVL multiplied by the twin’s circulating market cap / TVL ratio. The potential FDV range applies 1× and 3× to that anchor. The detail view separately reports the observed peer FDV / TVL ratio when available.

## Known data gaps

- **Revenue amounts are unavailable** in this snapshot. The dashboard revenue column displays an em dash. The fees adapter records data coverage and serves as a scoring proxy.
- **12 candidates lack a valid twin.** The `withoutTwin` array in [dossier.json](dossier.json) names each candidate and records its specific matching gap. They have indicative scores and no peer valuation.
- User counts, issuance schedules, and some exact-date TVL and peer FDV observations are unavailable. Missing values stay unavailable. Keep those gaps explicit when refreshing the data.

The Top 20 [farming checklists](src/farming.ts) document conditional steps, estimated gas, capital and time, verification, and risks. The hypothetical aggregate distribution uses 5–10% of observed peer FDV where available. Individual allocations and eligibility remain unverified.

## Submission

- [Dashboard overview](screenshots/dashboard-v1.png)
- [Gauntlet protocol detail](screenshots/detail-v1.png)
- [Scoring methodology](screenshots/methodology-v1.png)
- [Codex task archive index](transcripts/README.md)
