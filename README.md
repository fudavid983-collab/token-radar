# token-radar

Token launch radar for make.fun token-radar-01.

## Run

Use Node 22 and have `curl` on PATH.

```sh
npm install
npm run fetch-data
npm run start
```

`fetch-data` saves the response from [DefiLlama](https://api.llama.fi/protocols) with a UTC fetch timestamp in `data/snapshot.json`. A failed request exits before replacing the snapshot. `start` reads that file and produces `board.json` (up to 150 ranked candidates), `dossier.json` (up to 30, with generic farming checklists), and the dashboard's data script. Open `dashboard/index.html` directly from disk to see the sortable top 50 without a connection.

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

Each twin minimizes absolute log TVL distance in the same category, with ties resolved by slug. The valuation anchor is the candidate's TVL times the twin's circulating market-cap-to-TVL ratio. The potential FDV bounds `fdvLow` and `fdvHigh` apply 1× and 3× to that anchor as illustrative dilution scenarios, rounded to the nearest dollar. `twin` names the protocol and `twinDetails` gives its snapshot inputs. Farming checklists are templates and eligibility and rewards are unverified.
