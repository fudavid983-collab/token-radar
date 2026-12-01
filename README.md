# token-radar

Token launch radar for make.fun token-radar-01.

## Run

Use Node 22 and have `curl` on PATH.

```sh
npm install
npm run fetch-data
npm run start
```

`fetch-data` saves the response from [DefiLlama](https://api.llama.fi/protocols) with a UTC fetch timestamp in `data/snapshot.json`. A failed request exits before replacing the snapshot. `start` reads that file and produces `board.json` (up to 150 ranked candidates), `dossier.json` (audit and up to 20 protocol details), and the dashboard's data script. Open `dashboard/index.html` directly from disk for the offline dashboard. Run `node main.ts` to regenerate the board and bundled dashboard data from the saved snapshot.

## Method

Candidates have TVL ≥ $1 million and no token signal in the snapshot. The filter checks symbol, token address, asset token, CoinGecko and CoinMarketCap IDs, and positive market cap for each protocol and its linked group, including parents and siblings. Empty and placeholder metadata do not count as evidence. The filter removes centralized exchanges, wrapping and staking categories (including restaking), known wrapper names and wrapped or pegged asset descriptions, and entries flagged as deprecated, rugged or dead. The snapshot can miss existing tokens. The board includes eligible candidates that have a same-category twin with at least $1 million TVL and a positive market cap.

| Dimension | Weight | Snapshot observation |
| --- | ---: | --- |
| Scale | 25 | USD TVL |
| Monetization | 25 | Fees adapter recorded in `dimensions.fees`, a proxy for observable fee activity |
| Users | 20 | Count of reported chains with positive TVL, a proxy for reach |
| Sector | 15 | Count of live protocols passing the TVL, status and exclusion filters in the same category |
| Token readiness | 15 | Whole days since DefiLlama listing, a proxy for maturity |

The snapshot has no revenue totals, user counts, or issuance schedule. Each available value uses `log1p(value) / log1p(max)` across eligible candidates with a twin. A dimension with all observed values zero contributes zero. The score is 100 times the sum of weighted normalized values divided by the sum of available weights. `components` shows raw and normalized values and nominal weights, missing values are `null`, and `signals.missingDimensions` names them. `weightUsed` records the available weight before rescaling. Rank ties use higher TVL, then slug. `chain` comes from the snapshot's chain label or sole reported chain when available.

Each twin minimizes absolute log TVL distance in the same category, with ties resolved by slug. The valuation anchor is the candidate's TVL times the twin's circulating market-cap-to-TVL ratio. The potential FDV bounds `fdvLow` and `fdvHigh` apply 1× and 3× to that anchor as illustrative dilution scenarios, rounded to the nearest dollar. `twin` names the protocol and `twinDetails` gives its snapshot inputs.

## Dashboard metrics

The KPI cards and sector chart cover the entries in `board.json`. Total TVL sums the reported protocol TVLs. The TVL chart sorts the entire board by TVL, and the Top 10 share divides those ten protocols’ TVL by board TVL. The leaderboard starts with the twenty highest Q2 scores and can be sorted within that group. Select a protocol name to open its offline detail view. Protocol and farming URLs use fragments so they work directly from disk. Sector share counts board entries by category. Total potential FDV sums the lower and upper scenario bounds separately. The snapshot has no revenue amounts, so the revenue column displays an em dash.

## Protocol details and dossier

- `dossier.json` records the scoring definitions and normalization maxima, the filter exclusions and board cutoff, the 12 candidates without a valid peer, and the Top 20 entries. Core fields in `entries` match `board.json`. Candidates without a peer have an indicative score using the same maxima and observed-weight normalization, with their specific valuation gap recorded.
- `data/detail-observations.json` freezes the DefiLlama daily TVL observations and CoinGecko peer FDV quotes used in the details. Historical TVL change compares each saved observation at midnight UTC, 30 or 90 calendar days before the board snapshot, with the board snapshot TVL. Missing exact dates stay unavailable. Peer FDV and TVL can have different observation times, both shown in the dashboard. The displayed peer FDV/TVL ratio uses those two values. The board's valuation continues to use circulating market cap/TVL. Same-category matching uses the data provider's category and can pair projects with different business models.
- Farming checklists in `src/farming.ts` cover the saved Top 20 and are conditional on live product access and published terms. Each step lists gas, capital and estimated active time, verification, and risk. Airdrop scenarios use 5–10% of the observed peer FDV for a hypothetical aggregate distribution. Individual allocations and token eligibility are unverified.
- After updating the board snapshot, refresh the supplemental observations and review the Top 20 coverage in `src/farming.ts`. The generator leaves mismatched observations unavailable until they are refreshed.
