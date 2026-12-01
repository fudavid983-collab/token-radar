type Checklist = [
  action: string, cost: string, verification: string, risk: string
]

const plans: Record<string, [Checklist, Checklist, Checklist, Checklist, Checklist]> = {
  gauntlet: [
    ['From Gauntlet’s site, identify a public curated lending vault and record its chain, asset and contract.', 'No gas or funds · 10 min', 'Match the curator and contract on the host vault page.', 'Lookalike vaults and unsupported chains.'],
    ['If eligible, supply a small amount of the documented asset to that vault.', 'Approval and deposit gas · test principal · 5 min', 'Check your shares and the deposit receipt on the chain explorer.', 'Contract and underlying lending-market losses.'],
    ['Inspect the vault’s individual market caps and collateral exposure.', 'No gas or extra funds · 10 min', 'Read allocations and caps on the host market dashboard.', 'A diversified label can conceal correlated collateral.'],
    ['Redeem part of your shares into the original asset.', 'Redeem gas · remaining shares stay deployed · 5 min plus available liquidity', 'Check the redeem event and wallet balance.', 'Utilization can limit immediate redemption.'],
    ['Compare share-price changes against a same-asset uncurated lending market.', 'No extra funds or gas · 15 min', 'Compare dated vault and benchmark observations.', 'A short sample can exaggerate excess yield.']
  ],
  'vfat.io': [
    ['Open the official yield app and compare two Sickle-compatible pools for a chain you already use.', 'No gas or funds · 10 min', 'Check pool and deposit-token addresses in the pool details.', 'Quoted rewards can expire or be illiquid.'],
    ['Use the deposit preview, then open a small Sickle position if the route and minimum output are acceptable.', 'Approval and entry gas · test LP principal · 5 min', 'Find the Sickle position in the dashboard and inspect the entry receipt.', 'Zap slippage, LP loss and approval risk.'],
    ['Inspect pending rewards and compare their value with the compound quote.', 'No gas or extra funds · 5 min', 'Check pending tokens and route preview in the position.', 'Reward prices can be stale.'],
    ['If economical and supported, compound once from the position screen.', 'Compound gas · original principal stays deployed · 5 min', 'Compare position liquidity before and after the compound receipt.', 'Conversion fees can exceed earned rewards.'],
    ['Preview an exit, then unwind a small position into a supported withdrawal asset.', 'Exit gas · principal released on success · 5 min', 'Confirm wallet proceeds and reduced position balance.', 'Exit can route through thin pools.']
  ],
  veda: [
    ['Choose a public Veda-powered vault linked by its distributor and read its asset policy.', 'No gas or funds · 10 min', 'Match distributor docs and the deployed vault address.', 'Different distributors have different eligibility and contracts.'],
    ['Deposit the supported asset in a small amount if the distributor currently accepts it.', 'Approval and deposit gas · test principal · 5 min', 'Verify vault shares in the distributor app and explorer.', 'Contract, strategy and share-price risks.'],
    ['Record share-price and underlying strategy allocations for the chosen product.', 'No gas or extra funds · 10 min', 'Use the distributor vault page and onchain share conversion.', 'Reported APY can lag realized performance.'],
    ['If exposed, preview the withdrawal path and inspect the redemption asset and timing.', 'No gas or extra funds · 5 min', 'Read the redemption preview and product terms.', 'Queues and fees can delay or reduce proceeds.'],
    ['Test the published redemption flow with a fraction of the position.', 'Request and possible claim gas · shares may remain locked · active time 10 min plus queue', 'Check the request status and eventual wallet receipt.', 'Redemption terms can change with vault liquidity.']
  ],
  'steakhouse-financial': [
    ['Find a Steakhouse-curated Morpho vault from the official site and verify its underlying loan asset.', 'No gas or funds · 10 min', 'Match the curator on Morpho and the deployed vault address.', 'Vaults with similar names can use different risk policies.'],
    ['Supply a small amount to the verified vault using the host interface.', 'Approval and supply gas · test principal · 5 min', 'Check the Morpho position and minted vault shares.', 'Borrower bad debt can reduce share value.'],
    ['Check which collateral markets receive the largest allocations.', 'No gas or extra funds · 10 min', 'Review allocations and collateral oracles on Morpho.', 'Concentrated collateral and oracle failures.'],
    ['Track one dated share-price reading alongside the displayed net APY.', 'No gas or extra funds · 5 min', 'Compare the vault analytics with the explorer share conversion.', 'Current APY can include transient incentives.'],
    ['Preview and execute a small redemption only if liquidity is available.', 'Withdrawal gas · unreleased balance remains deployed · 5 min', 'Confirm assets received and post-redemption shares.', 'Withdrawable liquidity can shrink before execution.']
  ],
  upshift: [
    ['Compare deposit assets and redemption windows on the Upshift vault page.', 'No gas or funds · 10 min', 'Check the selected network and exact asset in the vault terms.', 'Cross-chain strategies add operational exposure.'],
    ['Supply a test amount to an open vault whose redemption window you can tolerate.', 'Approval and deposit gas · test principal · 5 min', 'Confirm receipt shares and the vault entry in the app.', 'Liquidity and strategy losses.'],
    ['Review the vault’s cross-chain allocations and any reported yield sources.', 'No gas or extra funds · 10 min', 'Check the vault strategy breakdown and linked disclosures.', 'Cross-chain positions may be hard to unwind.'],
    ['Record the redemption quote and any applicable cutoff or delay.', 'No gas or extra funds · 5 min', 'Check the app withdrawal screen and vault terms.', 'A quote can change before settlement.'],
    ['Submit a small withdrawal and monitor it through any required claim.', 'Withdrawal and possible claim gas · requested funds may be locked · active time 10 min plus settlement', 'Watch withdrawal status and verify the payout transaction.', 'Settlement timing can vary.']
  ],
  lagoon: [
    ['Select a public Lagoon vault after checking its curator and settlement terms.', 'No gas or funds · 10 min', 'Match the curator, vault contract and asset in the app.', 'Manager discretion and illiquid holdings.'],
    ['Submit a small ERC-7540 deposit request if the vault is open.', 'Approval and request gas · funds pending settlement · 5 min', 'Find the pending request in the vault app and explorer.', 'Funds may be committed while the request waits.'],
    ['After settlement, follow the app’s share claim flow if required.', 'Possible claim gas · original funds remain invested · 5 min plus settlement', 'Confirm claimable or received shares in the vault app.', 'Settlement NAV can differ from the preview.'],
    ['Review the withdrawal epoch and compare available liquidity with the desired redemption.', 'No gas or extra funds · 10 min', 'Check the vault’s request and settlement information.', 'A vault can have a long redemption cycle.'],
    ['Request a partial redemption and claim assets when the app marks them available.', 'Request and possible claim gas · requested shares pending · active time 10 min plus queue', 'Confirm both request and final wallet proceeds.', 'Redemption settlement price and timing can vary.']
  ],
  'steer-protocol': [
    ['Pick a Steer liquidity vault only after checking its underlying DEX, pair and range policy.', 'No gas or funds · 10 min', 'Match the DEX pool and vault address in the official app.', 'Volatile pairs and narrow ranges can amplify loss.'],
    ['Deposit a small balanced amount of the required assets if the strategy accepts it.', 'Approvals and deposit gas · test LP principal · 5 min', 'Verify share balance and the underlying pool in the position view.', 'Slippage and impermanent loss.'],
    ['Review range placement and fee accrual after a price move.', 'No gas or extra funds · 10 min', 'Look at range information and reported fee activity in the vault.', 'An out-of-range position can stop earning fees.'],
    ['Compare the position value with holding both assets using the same prices.', 'No gas or extra funds · 10 min', 'Record the pool quote and wallet-denominated value.', 'Gross fees can mask LP underperformance.'],
    ['Remove a small amount after checking the token mix and minimum received.', 'Withdrawal gas · remaining LP stays deployed · 5 min', 'Check both token transfers in the explorer.', 'Exit mix can differ substantially from entry mix.']
  ],
  clearstar: [
    ['Locate a Clearstar strategy via its official links and identify the host protocol.', 'No gas or funds · 10 min', 'Verify the named curator and contract on the host page.', 'A similarly named product may have a different curator.'],
    ['If the linked vault is public, test a small deposit of its specified asset.', 'Approval and deposit gas · test principal · 5 min', 'Confirm the share mint on the host explorer.', 'Host contracts and strategy adapters can both fail.'],
    ['Trace the largest allocation to its underlying market or adapter.', 'No gas or extra funds · 15 min', 'Compare the host allocation page with the market contract.', 'Interconnected adapters can concentrate exposure.'],
    ['Check whether redemptions are synchronous and preview the amount available.', 'No gas or extra funds · 5 min', 'Use the host withdrawal view.', 'Available liquidity may be less than account value.'],
    ['Try a small redemption using the host protocol’s documented route.', 'Withdrawal or claim gas · remaining balance deployed · 5 min plus any queue', 'Reconcile received assets with the vault share burn.', 'Queued redemption and share-price loss.']
  ],
  're7-labs': [
    ['Find a public Re7 vault via the official site and read which product entity curates it.', 'No gas or funds · 10 min', 'Match Re7 and the contract on the host protocol.', 'Private or unrelated Re7 strategies can have different terms.'],
    ['If eligible, deposit a test amount in a base asset you already hold.', 'Approval and deposit gas · test principal · 5 min', 'Verify the vault share balance and deposit event.', 'Underlying borrowing or strategy losses.'],
    ['Inspect exposure limits and whether yield depends on token incentives.', 'No gas or extra funds · 10 min', 'Check the allocation view and incentive disclosures.', 'Incentive APR may vanish before exit.'],
    ['Check the largest allocation’s utilization before planning a withdrawal.', 'No gas or extra funds · 5 min', 'Read utilization on the underlying market page.', 'A fully utilized market may delay proceeds.'],
    ['Withdraw a small amount when the host preview shows usable liquidity.', 'Withdrawal gas · remaining shares deployed · 5 min', 'Review payout and post-withdraw shares in the host app.', 'Usable liquidity may change before inclusion.']
  ],
  'native-credit-pool': [
    ['Open Native Credit Pool from Native’s official site and read the selected supply pool’s borrower model.', 'No gas or funds · 10 min', 'Match chain, loan asset and pool address in the app.', 'Market-maker credit and collateral risk.'],
    ['Supply a small amount of the pool’s supported asset if deposits are open.', 'Approval and supply gas · test principal · 5 min', 'Check supplied balance and transaction receipt.', 'Supplied assets may be lent out and become illiquid.'],
    ['Record utilization and compare supply APY with any separate incentive rates.', 'No gas or extra funds · 5 min', 'Check the supply dashboard and pool parameters.', 'Variable APR changes as borrowing demand changes.'],
    ['Preview withdrawing part of your supply without adding borrowing exposure.', 'No gas or extra funds · 5 min', 'Read available liquidity and any cooldown in the withdrawal view.', 'Displayed account value may exceed the withdrawable amount.'],
    ['Execute a partial withdrawal within available pool liquidity.', 'Withdraw gas · remaining supply stays deployed · 5 min plus any delay', 'Verify underlying asset proceeds and reduced supply balance.', 'Credit impairment can reduce redemptions.']
  ],
  'k3-capital': [
    ['Identify a publicly accessible k3-curated lending vault from its official links.', 'No gas or funds · 10 min', 'Verify curator attribution and vault address with the host.', 'Institutional strategies may have access restrictions.'],
    ['Supply a small amount once you have checked the vault’s deposit cap.', 'Approval and supply gas · test principal · 5 min', 'Verify vault shares and available capacity in the app.', 'Caps can fill and the supply may revert.'],
    ['Read collateral concentration and loan-to-value limits in the top market.', 'No gas or extra funds · 10 min', 'Check the host lending market parameters.', 'High collateral correlation increases liquidation pressure.'],
    ['Compare host net yield with the same asset in a simple supply market.', 'No gas or extra funds · 10 min', 'Capture both net rates at the same time.', 'Comparable rates may exclude rewards or fees.'],
    ['Redeem part of the test supply after checking exit liquidity.', 'Redeem gas · unredeemed position stays deployed · 5 min', 'Reconcile the explorer asset transfer with vault shares burned.', 'Low liquidity or a paused market may block exit.']
  ],
  rockawayx: [
    ['Choose a public RockawayX-curated product and check whether it is lending or a market-neutral strategy.', 'No gas or funds · 10 min', 'Confirm the classification and curator on the linked platform.', 'Market-neutral exposure can still lose money.'],
    ['For a public lending vault, test a small same-chain deposit of the supported asset.', 'Approval and deposit gas · test principal · 5 min', 'Verify the host vault position and chain receipt.', 'Cross-chain products may impose different exit mechanics.'],
    ['Inspect the largest underlying lending market and collateral exposure.', 'No gas or extra funds · 10 min', 'Read the allocation panel and market details.', 'An illiquid collateral asset can leave bad debt.'],
    ['Check whether the advertised yield includes separate incentives or fees.', 'No gas or extra funds · 5 min', 'Compare the host quote and official fee disclosure.', 'Temporary rewards can dominate quoted APY.'],
    ['Test a partial exit into the same asset deposited.', 'Redeem gas · unredeemed position stays deployed · 5 min plus any queue', 'Confirm the wallet transfer and host position update.', 'A withdrawal can be delayed by utilization.']
  ],
  hyperithm: [
    ['Find a Hyperithm-attributed public vault via the host’s curator directory and check official attribution.', 'No gas or funds · 15 min', 'Match the address with the host and official materials.', 'Institutional services may lack a public deposit path.'],
    ['If a public vault is open, test a small deposit after reading the mandate.', 'Approval and deposit gas · test principal · 5 min', 'Confirm the vault share transfer on the correct chain.', 'A strategy mandate may allow exposures you did not expect.'],
    ['Check whether the product uses offchain venues, leverage or derivatives.', 'No gas or extra funds · 10 min', 'Read the strategy disclosures and any published allocation report.', 'Offchain counterparty and leverage risks.'],
    ['Record redemption timing and any performance fee before committing further funds.', 'No gas or extra funds · 5 min', 'Read the host terms and withdrawal preview.', 'Quoted yield may be before fees.'],
    ['Test the documented redemption flow for a small share amount.', 'Request or redemption gas · requested capital may wait · active time 10 min plus settlement', 'Verify the request and eventual proceeds using the host and explorer.', 'Redemption can be gated or delayed.']
  ],
  'sentora-curator': [
    ['Identify a Sentora-curated public vault and the network it settles on.', 'No gas or funds · 10 min', 'Confirm the product’s curator and address on the host.', 'Different chains can use different assets and contracts.'],
    ['Use the host’s deposit flow to test the documented base asset.', 'Approval and deposit gas · test principal · 5 min', 'Check host shares and the deposit event.', 'Contract, credit and strategy risk.'],
    ['Inspect the vault risk disclosures for allocation constraints and manager permissions.', 'No gas or extra funds · 10 min', 'Check the vault docs and any visible role or cap settings.', 'Manager permissions can affect strategy and withdrawals.'],
    ['Compare current utilization with the requested withdrawal size.', 'No gas or extra funds · 5 min', 'Check the host withdrawal view and liquid balance.', 'Utilization can rise between preview and execution.'],
    ['Redeem a small share amount and reconcile gross versus received assets.', 'Redeem gas · remaining funds deployed · 5 min plus any queue', 'Inspect the redemption receipt and wallet balance.', 'Fees and NAV movement can reduce proceeds.']
  ],
  'ultrayield-curator': [
    ['Select a public UltraYield vault and identify its strategy and underlying assets.', 'No gas or funds · 10 min', 'Match its curator and contract on the official app.', 'Similar yield labels can hide different risk exposures.'],
    ['Make a small deposit only if the stated asset and exit path suit you.', 'Approval and deposit gas · test principal · 5 min', 'Verify position shares and the deposit receipt.', 'Strategy losses can outweigh yield.'],
    ['Check the strategy breakdown for exposure to external lending or LP venues.', 'No gas or extra funds · 10 min', 'Use the vault detail page and linked underlying markets.', 'Adapter and external venue risk can compound.'],
    ['Record management fees and the value of a share at a dated observation.', 'No gas or extra funds · 5 min', 'Compare fee terms with the vault conversion quote.', 'App APR may lag net realized returns.'],
    ['Request or execute a partial withdrawal using its stated exit mechanism.', 'Withdrawal and possible claim gas · requested assets may remain pending · active time 10 min plus settlement', 'Check receipt, claim status and eventual payout.', 'Liquidity terms can delay exits.']
  ],
  'ipor-fusion': [
    ['Verify IPOR token and incentive disclosures, then identify a public Fusion vault from the official app.', 'No gas or funds · 10 min', 'Check the product, token scope and vault address in official material.', 'Product-level snapshot classification can miss an ecosystem token.'],
    ['Choose a vault with understandable exposures and test a small deposit.', 'Approval and deposit gas · test principal · 5 min', 'Find the Fusion share balance and deposit event.', 'Nested strategies can amplify contract exposure.'],
    ['Identify the main lending or execution adapters and whether the vault uses leverage.', 'No gas or extra funds · 10 min', 'Review the vault strategy and linked adapter information.', 'Leveraged strategies add liquidation and unwind risk.'],
    ['Inspect the quoted withdrawal liquidity and applicable fees.', 'No gas or extra funds · 5 min', 'Check the Fusion withdrawal preview and fee terms.', 'Liquidity may be tied up in the underlying adapters.'],
    ['Test a small withdrawal from the same vault and reconcile NAV movement.', 'Withdrawal gas · unredeemed shares stay deployed · 5 min plus any delay', 'Verify underlying asset transfers and the remaining share balance.', 'A withdrawal may be affected by deleveraging costs.']
  ],
  syncswap: [
    ['Check the official SyncSwap app for supported chains, pool contracts and current incentive rules.', 'No gas or funds · 10 min', 'Match the selected pool and token addresses in official docs.', 'Incentive eligibility and chain support can change.'],
    ['Preview and execute one small swap with an acceptable minimum output.', 'Swap and possible approval gas · swap notional used · 5 min', 'Confirm the output token and swap event in the explorer.', 'Price impact, MEV and malicious token lookalikes.'],
    ['Choose a pool and compare its fee tier and token composition with your intended exposure.', 'No gas or extra funds · 10 min', 'Check pool details and deposit preview.', 'Fees may not cover impermanent loss.'],
    ['If comfortable with LP exposure, add small liquidity and verify receipt ownership.', 'Approvals and add-liquidity gas · test LP principal · 5 min', 'Check position balance in SyncSwap and the explorer.', 'Thin liquidity and volatile tokens increase exit risk.'],
    ['Remove part of the liquidity after checking both minimum outputs.', 'Remove-liquidity gas · remaining LP stays deployed · 5 min', 'Confirm received tokens and decreased position balance.', 'Pool composition may shift while the position is open.']
  ],
  'tulipa-capital': [
    ['Find a disclosed Tulipa-curated vault and check if it is accessible to retail wallets.', 'No gas or funds · 10 min', 'Match curator and eligibility terms on the host platform.', 'An institutional mandate can restrict access.'],
    ['If eligible, test a small deposit into a strategy whose base asset you already hold.', 'Approval and deposit gas · test principal · 5 min', 'Confirm host shares and the deposit log.', 'Vaults may allocate into illiquid markets.'],
    ['Review how the strategy manages liquidity and which markets supply most yield.', 'No gas or extra funds · 10 min', 'Check the vault allocation report and host risk disclosures.', 'Reported yield may depend on one concentrated market.'],
    ['Compare the withdrawal window with your cash needs using the vault’s posted terms.', 'No gas or extra funds · 5 min', 'Check the current exit preview and any notice requirements.', 'Notice periods may prevent a fast exit.'],
    ['Withdraw or request redemption for a fraction of shares under the posted terms.', 'Request or redeem gas · requested shares may be locked · active time 10 min plus settlement', 'Track the request and verify final proceeds in the wallet.', 'Settlement and liquidity risk.']
  ],
  'cian-yield-layer': [
    ['Open the official CIAN Yield Layer vault and verify its network and deposit asset.', 'No gas or funds · 10 min', 'Compare the vault address to the official vault page and explorer.', 'A link for one chain may not work on another.'],
    ['Preview a small deposit and confirm the minimum shares before entering.', 'Approval and deposit gas · test principal · 5 min', 'Check the minted shares and vault balance.', 'Yield sources can expose shares to multiple protocols.'],
    ['Review the disclosed yield sources for lending, staking or leverage exposure.', 'No gas or extra funds · 10 min', 'Check the strategy screen and underlying product disclosures.', 'Depegs, funding costs and liquidation can reduce returns.'],
    ['Read the withdrawal route and the asset it returns.', 'No gas or extra funds · 5 min', 'Check the vault withdrawal preview and any queue terms.', 'Withdrawal can return a different asset or require a wait.'],
    ['Test a partial withdrawal or request and track it through any claim stage.', 'Withdrawal and possible claim gas · requested capital may wait · active time 10 min plus settlement', 'Reconcile the payout asset and burned shares on the explorer.', 'Delayed exits and strategy repricing.']
  ],
  'metric-v1': [
    ['Open Metric’s official app and locate a V1 market with documented chain and token contracts.', 'No gas or funds · 10 min', 'Confirm the product version and token addresses in official material.', 'V1 and newer deployments may have different contracts or eligibility.'],
    ['Preview a small trade and execute only if the quote identifies a V1 route and acceptable minimum output.', 'Approval and swap gas · swap notional used · 5 min', 'Verify the router and received asset in the explorer receipt.', 'Thin liquidity, price impact and route substitution.'],
    ['Compare the quoted V1 route’s price impact at two small order sizes without signing.', 'No gas or extra funds · 5 min', 'Compare route previews for the same pair and direction.', 'A quote can expire before execution.'],
    ['Record execution price, fees and venue from the completed swap.', 'No gas or extra funds · 5 min', 'Reconcile input and output transfers in the explorer.', 'Transfer fees can make actual execution worse than expected.'],
    ['If the V1 docs expose public LP entry and exit, preview both before considering a small position.', 'No gas or funds for preview · 10 min', 'Match the LP and redemption contracts with the V1 documentation.', 'A market may have limited exits or no public LP flow.']
  ]
}

export function farmingSteps(slug: string) {
  const plan = plans[slug]
  return plan?.map(([action, cost, verification, risk], index) => ({
    tier: index < 2 ? 'P0' : index < 4 ? 'P1' : 'P2',
    action, cost, verification, risk
  })) ?? null
}
