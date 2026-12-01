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

Candidates have TVL ≥ $1 million and no token signal in the snapshot (symbol, address, asset token, listing ID, or positive market cap), including any linked parent or sibling with a token signal. The data can miss tokens. The filter removes centralized exchanges, wrapping and staking categories, protocol descriptions that identify common wrapped or pegged assets, and entries flagged as deprecated, rugged or dead. A candidate must have a same-category twin with at least $1 million TVL and a positive market cap.

| Dimension | Weight | Snapshot observation |
| --- | ---: | --- |
| Scale | 25 | USD TVL |
| Monetization | 25 | Presence of a fees adapter when recorded |
| Users | 20 | Number of reported chains with positive TVL |
| Category | 15 | Count of live protocols passing the TVL and category filters in the same category |
| Token readiness | 15 | Whole days since DefiLlama listing |

The snapshot has no revenue totals, user counts, or issuance schedule. Each available value uses `log1p(value) / log1p(max)` across eligible candidates with a twin. A dimension with all observed values zero contributes zero. Missing values are omitted and the remaining weights are rescaled to 100. `weightUsed` records the sum before rescaling. Rank ties use higher TVL, then slug.

Each twin minimizes absolute log TVL distance in the same category. The valuation anchor is the candidate's TVL times the twin's circulating market-cap-to-TVL ratio. The potential FDV range applies 1× and 3× to that anchor as illustrative dilution scenarios because the endpoint provides no FDV or supply figures. The range is a model estimate. Farming checklists are templates and eligibility and rewards are unverified.
