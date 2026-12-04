# Token Radar blind review pack

See [Q10 internal review #1](blind-review-1-notes.md) for the A/B findings and screenshot comparisons.

## Screenshots

- [dashboard-v1.png](screenshots/dashboard-v1.png) shows the original leaderboard overview with summary metrics and TVL and sector charts.
- [data-stories-v1.png](screenshots/data-stories-v1.png) shows the data story cards and sector heatmap.
- [detail-v1.png](screenshots/detail-v1.png) shows how Gauntlet's score, tokenized peer and TVL history support its ranking.
- [farming-v1.png](screenshots/farming-v1.png) shows SyncSwap's farming checklist, including costs, verification steps and risks.
- [home-v2.png](screenshots/home-v2.png) shows the revised opening view with leaderboard coverage and 30-day TVL trends.
- [methodology-v1.png](screenshots/methodology-v1.png) shows the snapshot provenance, scoring inputs, eligibility rules and peer valuation method.

## Review method

Use multiple internal models to compare screenshots of equivalent views in pairs. Label the images A and B, vary their order, and withhold which entry is Token Radar. Have each model answer the same questions independently and record its preference and reasoning. Use model reviewers only.

## Reviewer questions

1. What did you see in the first three seconds?
2. Do you trust the ranking? Why or why not?
3. Would you follow the farming steps? Why or why not?

## Win-rate threshold

Divide the number of Token Radar wins by the number of completed comparisons. If the win rate is below 80%, limit revisions to visual clarity and ranking credibility. Keep the feature set fixed.

## Q11 internal blind review #2

Two independent reviewers compared the Q10 opening view with the light variant in opposite orders. Each inspected the archived home image, the live desktop rendering and the SyncSwap farming checklist. Both selected the Q10 main view for its earlier leaderboard and visible scoring rules. Each would use the checklist for unsigned checks and would pause before moving funds.

| Main wins | Light variant wins | Ties | Main win rate | Threshold |
| ---: | ---: | ---: | ---: | ---: |
| 2 | 0 | 0 | 2/2 (100%) | 80% |

The Dune homepage was shown after votes were locked for visual hierarchy only. The notes include the three answers from each reviewer, the source revisions and rendering checks, and five prioritized follow-ups. [Q11 blind review #2 notes](blind-review-2-notes.md)

## Q31 internal blind review #4 and public competitors

**Adopt B for the sealed valuation board.** Two independent GPT-6.2 Astra reviewers saw the same 150 protocols and dashboard design in opposite orders. Each chose B for all three questions. It directly uses TVL, seven-day growth and listing age on all 150 rows. A uses all three on the seven fallback rows.

| Question | Reviewer 1 | Reviewer 2 | B win rate |
| --- | --- | --- | ---: |
| Fit to the official valuation requirement | B | B | 2/2 (100%) |
| Credibility of the explanation | B | B | 2/2 (100%) |
| Credibility of the ranking | B | B | 2/2 (100%) |
| **Total** | **3 B** | **3 B** | **6/6 (100%)** |

The adoption threshold was 80% (at least five of six votes). Both reviewers flagged the 233.86× TVL gap behind the leading valuation. Public development entries show held-out valuation checks and costs alongside the ranking. Their provisional standings give context for competition. The notes record the verified main SHA, the blind labels, each ballot and the public sources. [Q31 review notes](transcripts/q31-blind-review-4-notes.md)
