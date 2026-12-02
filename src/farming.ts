type Checklist = [
  action: string, cost: string, verification: string, risk: string, optionalAction?: string
]

const unknown = '未公开/待核实'
const read = (capital = '$0 additional') => `Gas $0 · Capital ${capital} · Time ${unknown} (read-only)`
const tx = (capital: string, calls: string) =>
  `Gas ${unknown} (${calls}; check wallet quote) · Capital ${capital} · Time ${unknown}`

export const farmingTiers = {
  P0: { label: '必做 · Essential', description: 'Identify the exact product and check the unsigned preview. Signing is optional.' },
  P1: { label: '加分 · Bonus', description: 'Check the exposures, activity or rewards specific to the position.' },
  P2: { label: '进阶 · Advanced', description: 'Test exit mechanics or an optional advanced route within the same risk budget.' }
} as const

const plans: Record<string, { guide: string, steps: [Checklist, Checklist, Checklist, Checklist, Checklist] }> = {
  gauntlet: {
    guide: 'https://app.morpho.org/base/vault/0xeE8F4eC5672F09119b96Ab6fB59C27E1b7e44b61/gauntlet-usdc-prime',
    steps: [
      ['Open Gauntlet USDC Prime on Base in Morpho. Check the linked contract and vault version before selecting Deposit.', read(), 'Match the address and Gauntlet curator on the Morpho vault page.', 'Prime vaults on different chains or versions can allocate to different markets.'],
      ['In Deposit, preview 10 USDC. Check Base, the spender and the share quote.', tx('10 USDC example', 'approval + deposit'), 'Check Your Position and the vault share mint in the Base explorer.', 'Underlying lending bad debt and contract failures can impair shares.', 'Approve and deposit only if Base, the spender and the share quote all match.'],
      ['Open Exposure and inspect the top two markets by allocated USDC. Read the collateral and utilization of each.', read(), 'Match allocation rows to their individual Morpho market pages.', 'Several markets may ultimately rely on the same collateral or oracle.'],
      ['Compare Prime’s available liquidity to the 10 USDC example position in Withdraw. Record the actual withdrawable amount.', read(), 'Use the Morpho withdrawal preview alongside the vault liquidity figure.', 'A vault can have enough assets on paper while loans remain outstanding.'],
      ['If liquid, enter 5 USDC in Withdraw. Compare the share burn to the original share mint.', tx('up to 5 USDC withdrawn from the example position', 'withdrawal'), 'Match the USDC transfer and reduced share balance on Base.', 'Liquidity can change before inclusion and cause a revert.']
    ]
  },
  'vfat.io': {
    guide: 'https://vfat.io/docs/yield',
    steps: [
      ['In Yield, select Base and filter for WETH/USDC. Choose an active pool with a Sickle deposit preview and inspect its underlying DEX and range.', read(), 'Match the pool contract in the preview to that DEX’s pool details.', 'Two rows with the same token symbols can have different fees and ranges.'],
      ['Open that row’s Deposit action and preview a 10 USDC single-token zap if offered.', tx('10 USDC example', 'approval + zap; first deposit may deploy Sickle'), 'Open Positions and verify the LP position under your Sickle address.', 'The zap can incur swap slippage and exposure to impermanent loss.', 'Submit the zap with automatic settings disabled if you choose to open the first position.'],
      ['Open the Sickle position History. Compare pending rewards with the simulated output of Compound before signing.', read(), 'Match claimed and pending rewards to the position and underlying pool.', 'Quoted reward prices can be stale for illiquid tokens.'],
      ['Use the position’s Compound action only if the preview shows net proceeds after route costs and gas. Compound the pending rewards into the same position.', tx('$0 additional principal', 'compound'), 'Check the increased liquidity and the conversion swaps in History.', 'Gas and price impact can exceed the reward value.'],
      ['Use the position’s Exit preview for 100% of the example position. Confirm the output asset and only submit if it matches the intended exit.', tx('original LP stays deployed until exit', 'exit'), 'Check the Sickle history and final output token transfer to your wallet.', 'A single-asset exit adds conversion and slippage risk.']
    ]
  },
  veda: {
    guide: 'https://help.ether.fi/en/articles/517109-how-liquid-works',
    steps: [
      ['Open ether.fi Liquid → ETH Yield, the Veda-powered product. Read the accepted-assets selector and verify the Ethereum vault.', read(), 'Match LiquidETH in ether.fi’s product docs and in the asset preview.', 'Ether.fi Stake and Liquid ETH Yield have distinct shares and redemption paths.'],
      ['In ETH Yield, open Deposit and preview $10 worth of ETH if offered. Compare the input to quoted LiquidETH shares.', tx('$10 of ETH example', 'deposit'), 'Check LiquidETH in the ether.fi position view and its mint on the Ethereum explorer.', 'ETH price and the strategy’s share price can both move.', 'Submit the deposit only if the quote matches your intended input and shares.'],
      ['Identify which Liquid ETH Yield strategy allocations carry staking or restaking exposure. Record the displayed share conversion at entry.', read(), 'Use the ETH Yield strategy view and the share conversion shown in ether.fi.', 'Slashing or an underlying LST discount can affect the vault.'],
      ['Open ETH Yield’s Withdraw flow and preview 25% of the shares. Record the payout asset and applicable queue terms.', read(), 'Check the ether.fi withdrawal preview and Liquid withdrawal help page.', 'Share amounts and payout amounts use different units and exchange rates.'],
      ['If the preview accepts the amount, submit the 25% withdrawal and follow its status to payout.', tx('25% of example shares pending', 'request; possible claim'), 'Check its ether.fi withdrawal status and verify the payout asset on the explorer.', 'Redemption can take longer when the vault has to free underlying liquidity.']
    ]
  },
  'steakhouse-financial': {
    guide: 'https://app.morpho.org/curator/steakhouse-financial',
    steps: [
      ['From Steakhouse’s Morpho curator page, select Steakhouse High Yield USDC Edition. Read the collateral list before using Deposit.', read(), 'Match the full vault name, network and address in Steakhouse’s curator listing.', 'Prime and High Yield editions have different mandates.'],
      ['In Deposit, preview 10 USDC on the vault’s displayed network. Check the expected shares.', tx('10 USDC example', 'approval + deposit'), 'Check the Morpho position’s share balance and the matching mint event.', 'Borrower bad debt can pass through to vault depositors.', 'Proceed only if the preview accepts the amount and shows the expected shares.'],
      ['Open the largest collateral market in Exposure. Record its oracle and liquidation loan-to-value alongside vault exposure.', read(), 'Cross-check the market parameters on its Morpho page.', 'A common oracle or collateral issuer can concentrate liquidation risk.'],
      ['Compare the share conversion with the displayed Net APY and note any rewards included in the headline rate.', read(), 'Use the vault APY breakdown and compare dated share conversion values.', 'Temporary incentives can inflate annualized returns.'],
      ['Preview withdrawing 5 USDC from High Yield, then compare its liquid USDC with the amount deployed in its largest market before submitting.', tx('5 USDC example withdrawal', 'withdrawal'), 'Check the share burn and USDC received in the transaction receipt.', 'Heavy utilization in the largest market can limit exit size.']
    ]
  },
  upshift: {
    guide: 'https://app.upshift.finance/vaults/ethereum/upshift-usdc',
    steps: [
      ['Open the Ethereum Upshift USDC vault. Read the August OTC borrower strategy and verify the deposit and redemption assets.', read(), 'Match the Upshift USDC vault page and its listed receipt token.', 'Overcollateralized OTC loans still carry collateral and borrower risk.'],
      ['Select Deposit for USDC and preview 10 USDC. Check the receipt-token quote and availability.', tx('10 USDC example', 'approval + deposit'), 'Check the vault position and upUSDC issuance on the Ethereum explorer.', 'Pauses or limits can change between preview and execution.', 'Sign only if the vault is available and the receipt-token quote matches your intended deposit.'],
      ['Check whether the vault quote includes any separate reward and compare it with the base lending return disclosed for the August allocation.', read(), 'Reconcile the vault’s strategy disclosure with the rewards and fee panel when shown.', 'Headline yield can change as loans roll off.'],
      ['Open Withdraw and enter 5 USDC worth of shares without submitting. Check the expected payout currency and whether the app shows a queue.', read(), 'Check the Upshift redemption quote and terms for the selected vault.', 'Processing and payout timing depend on the vault’s liquidity.'],
      ['Submit the 5-USDC-equivalent request if supported. Check pending and claimable balances, then use Claim if the app requires it.', tx('requested shares pending payout', 'request + possible claim'), 'Match the Upshift status to the final USDC wallet transfer.', 'A queued request ties up capital and may settle later than expected.']
    ]
  },
  lagoon: {
    guide: 'https://docs.lagoon.finance/vault/deposit-and-withdraw-flows',
    steps: [
      ['In the Lagoon vault directory, filter for Base and USDC. Choose a public vault that displays its curator and settlement policy.', read(), 'Match the wrapped vault’s address, underlying asset and curator on the Lagoon page.', 'Each curator can apply different access, pricing and liquidity policies.'],
      ['Open the vault’s Deposit request flow and preview 10 USDC if accepted. Check the controller wallet.', tx('10 USDC example in pending deposit', 'approval + requestDeposit'), 'Check Pending in the app or pendingDepositRequest for your controller on the explorer.', 'The request may remain pending until the curator settles it.', 'If you submit the request, record its hash and controller wallet.'],
      ['Wait for the request to become claimable. Use Claim for the resulting shares if prompted.', tx('existing 10 USDC example remains deployed', 'share claim if required'), 'Confirm claimableDepositRequest clears and shares arrive in the controller wallet.', 'Share issuance uses the settlement NAV, which may differ from the preview.'],
      ['Compare requested USDC to shares received using the settlement conversion. Check the next redeem settlement terms.', read(), 'Read the Lagoon request/claim history and share conversion at settlement.', 'An old NAV can overstate the amount available at the next epoch.'],
      ['Use Withdraw to request redemption of 25% of shares. Claim the settled assets when the app shows them as available.', tx('25% of example shares awaiting settlement', 'requestRedeem + claim'), 'Check pendingRedeemRequest, claimable status and finally the USDC transfer.', 'Settlement timing and NAV can both change before funds arrive.']
    ]
  },
  'steer-protocol': {
    guide: 'https://docs.steer.finance/flagship-apps/smart-pools/how-to-invest/',
    steps: [
      ['In Smart Pools, enable Verified Vaults. On Base, look up WETH/USDC and choose a pool only if its DEX and active range are visible.', read(), 'Match the underlying AMM pool address and strategy page.', 'Verified vault status does not guarantee that a range will stay active.'],
      ['Open Deposit on that Smart Pool. Preview $10 total split at the displayed ratio and check the minimum shares.', tx('$10 total example in two pool tokens', 'token approvals + deposit'), 'Check Steer’s position and LP token mint.', 'A ratio change can leave unused tokens or cause the deposit to revert.', 'Submit the deposit only if the token split and minimum shares match your intended position.'],
      ['In the pool detail, note the active price bands and compare them against the current tick after a price move.', read(), 'Cross-check range and price on the underlying DEX pool.', 'Liquidity outside its range can stop earning fees.'],
      ['Open Steer Points if available and compare the connected address with the LP holder. Check the rules for the exact pool.', read(), 'Read the Steer Points view; pool eligibility or credit that is absent is 未公开/待核实.', 'Points can change, expire or carry no airdrop entitlement.'],
      ['Use Withdraw for 25% of the LP shares and check both minimum token outputs before confirming.', tx('25% of LP shares removed', 'withdrawal'), 'Reconcile both token transfers and remaining shares in the explorer.', 'The exit token mix can differ substantially from the original split.']
    ]
  },
  clearstar: {
    guide: 'https://app.morpho.org/curator/clearstar',
    steps: [
      ['Find Clearstar cbAssets Vault in Morpho on Base. Check the loan asset field before connecting.', read(), 'Compare the curator listing’s vault address and USDC denomination.', 'Collateral names in the vault title can be mistaken for the deposit asset.'],
      ['Open Deposit and preview 10 USDC in cbAssets Vault. Check the remaining cap.', tx('10 USDC example', 'approval + deposit'), 'Check Morpho Your Position and the Base mint event.', 'A capped or paused vault may revert.', 'Approve only the quoted amount if the cap has room.'],
      ['In Exposure, group cbAsset collateral by issuer rather than by market. Open the top nonzero market to inspect its oracle and cap.', read(), 'Use the vault’s exposure rows and each Morpho linked market page.', 'Several collateral tokens may share issuer or redemption risk.'],
      ['Compare the vault’s liquid USDC to liquidity of its top cbAsset market and preview a full exit without signing.', read(), 'Use available liquidity and the Withdraw preview on Morpho.', 'Collateral liquidity during a depeg can deteriorate faster than the vault dashboard updates.'],
      ['If still liquid, withdraw the example position with Max. Confirm that USDC comes directly from the vault rather than a swap.', tx('full example position released on success', 'withdrawal'), 'Verify USDC transfer and remaining shares on Base.', 'Position values and liquidity can change while the transaction is pending.']
    ]
  },
  're7-labs': {
    guide: 'https://app.morpho.org/opmainnet/vault/0x3d63934715b6D4c4DFbBC1a00Fe2A2145079DD76/re7-weth',
    steps: [
      ['Open Re7 WETH on OP Mainnet. In Morpho, confirm that the loan asset is WETH and read the LST/LRT collateral list.', read(), 'Match the Re7 Labs curator, WETH address and vault version.', 'Native ETH and WETH use distinct balances and approval flows.'],
      ['Under Deposit, preview $10 worth of WETH already on OP Mainnet.', tx('$10 WETH example', 'approval + deposit'), 'Match WETH spent to the share mint on the Optimism explorer.', 'Re7 lending exposure adds vault and credit risk to ETH volatility.', 'Confirm the deposit only if the app accepts that amount.'],
      ['Open the WETH markets with LST or LRT collateral and record which have a nonzero allocation and their LLTV.', read(), 'Use Morpho Exposure and each linked market’s collateral parameters.', 'A restaking collateral discount can create liquidation losses for WETH lenders.'],
      ['Compare the net WETH lending yield excluding separable rewards with the vault’s stated staking benchmark.', read(), 'Check the Net APY breakdown and the benchmark described in the Re7 vault overview.', 'Incentive APY and staking APR may use different conventions.'],
      ['Preview redeeming half the position and withdraw only if WETH liquidity covers the amount.', tx('half of the example WETH position', 'withdrawal'), 'Check the WETH transfer, then verify remaining Morpho shares.', 'An exit returns WETH according to the quote and can be constrained by borrower utilization.']
    ]
  },
  'native-credit-pool': {
    guide: 'https://docs.native.org/native-dev/user-guide/add-liquidity',
    steps: [
      ['Open Native V1 Credit Pool. Under Base Tokens look for a USDC supply row on your current supported network. Stop at review if unavailable.', read(), 'Match the USDC contract and Credit Pool network in the Native app.', 'Base Tokens is an asset classification, and bridged USDC variants can differ.'],
      ['Choose Supply on that USDC row and preview 10 USDC in the single-sided pool. Check the spender.', tx('10 USDC example', 'approval + supply'), 'Verify Your supplied in Credit Pool and the supply transaction on that chain.', 'The deposit funds market-maker credit and carries utilization and contract risk.', 'Approve and supply only if the spender and pool match the preview.'],
      ['Compare Total borrowed with Total supplied for the same USDC row. Open the borrow interface only to see whether the wallet has borrowing access.', read(), 'Check Native’s Credit Pool balances and borrower eligibility; unavailable retail eligibility is 未公开/待核实.', 'Borrowing access can be restricted to eligible market makers.'],
      ['For an eligible account, preview a 5 USDC borrow and compare interest and collateral terms before considering any borrow-and-resupply loop. Leave the preview unsigned.', read(), 'Use the borrow quote, then check Your borrowed remains unchanged.', 'Looping compounds interest, collateral and liquidation exposure.'],
      ['Return to Supply and preview Withdraw for 5 USDC. Submit only if the app displays enough available liquidity.', tx('5 USDC example withdrawal', 'withdrawal'), 'Match the lower Your supplied balance to the USDC wallet transfer.', 'Market-maker borrowing can absorb withdrawal liquidity.']
    ]
  },
  'k3-capital': {
    guide: 'https://app.morpho.org/curator/k3-capital',
    steps: [
      ['Choose K3 cbMaxxxing USDC in Morpho’s K3 curator directory. Check the Base network and identify the cbAsset markets.', read(), 'Match the curator, network and displayed loan asset in the directory.', 'The strategy can concentrate in collateral from the same issuer.'],
      ['Preview 10 USDC in Deposit. Read the remaining vault capacity.', tx('10 USDC example', 'approval + deposit'), 'Verify the K3 vault shares under Your Position on Base.', 'A cap or a vault pause can cause the supply to revert.', 'Sign the example supply only if there is enough capacity.'],
      ['Inspect the top two cbAsset markets in Exposure. Compare absolute and relative caps where the vault publishes them.', read(), 'Use the Morpho market and curator configuration views.', 'Several separate caps can still permit large aggregate exposure to cbAssets.'],
      ['Calculate how much of the vault is immediately liquid from the displayed liquidity and total deposits. Preview Max in Withdraw without signing.', read(), 'Reconcile your available balance against the vault’s Morpho liquidity.', 'A large reported TVL does not imply unlimited withdrawal capacity.'],
      ['Withdraw 5 USDC if the liquidity check passes and compare the realized asset amount with the preview.', tx('5 USDC example withdrawal', 'withdrawal'), 'Use Base explorer to reconcile the USDC transfer and the exact shares burned.', 'Rounding and rate updates can change the shares used for a fixed-asset withdrawal.']
    ]
  },
  rockawayx: {
    guide: 'https://app.morpho.org/curator/rockawayx',
    steps: [
      ['In RockawayX’s Morpho list, open RockawayX USPC ecosystem vault on Ethereum and confirm the deposit field shows USDC.', read(), 'Match the USPC ecosystem vault name and USDC loan asset in Morpho.', 'USPC ecosystem collateral exposure differs from simply holding USDC.'],
      ['Use Deposit to preview 10 USDC if open. Review the USPC exposure.', tx('10 USDC example', 'approval + deposit'), 'Check the position and USDC transfer paired with the share mint.', 'An ecosystem collateral shock can spill into the vault.', 'Approve the deposit only after reviewing the exposure and quote.'],
      ['Open the largest USPC-related allocation and read the market’s collateral redemption terms and oracle if linked.', read(), 'Compare the allocation and market page against the issuer’s linked terms; absent terms are 未公开/待核实.', 'Limited underlying redemption can leave bad debt after liquidation.'],
      ['Compare available liquidity of the USPC ecosystem vault against RockawayX USDC Yield. Record both with their respective mandates.', read(), 'Compare the two Morpho pages on the same date, checking chain and asset.', 'A shared curator does not imply shared liquidity.'],
      ['Preview a 50% share redemption from the USPC ecosystem position. Submit only if the quote returns USDC at acceptable terms.', tx('half the example shares redeemed', 'withdrawal'), 'Check the USDC payout and share burn on the Ethereum explorer.', 'Exiting during collateral stress can be limited by pool utilization.']
    ]
  },
  hyperithm: {
    guide: 'https://app.morpho.org/curator/hyperithm',
    steps: [
      ['From Hyperithm’s Morpho directory, select Monad and Hyperithm USDC Apex. Open Exposure to locate any aHYPER-backed USDC market.', read(), 'Match the Monad vault and check the linked market’s oracle, collateral and allocation.', 'The same Apex name can appear on several networks with different allocations.'],
      ['In Deposit, check whether the vault accepts the wallet’s USDC contract on Monad and preview 10 USDC if accepted.', tx('10 USDC example', 'approval + deposit'), 'Check the Monad share mint and Morpho position.', 'Collateral volatility and low market depth can impair liquidation proceeds.', 'Submit only if the vault accepts that USDC contract.'],
      ['Inspect the aHYPER market’s utilization and liquidation threshold when a nonzero allocation is shown. Record it alongside the vault’s exposure.', read(), 'Match the linked market to the vault’s actual allocation rather than total market supply.', 'A high utilization rate can block immediate withdrawals or drive rates up.'],
      ['Open the APY breakdown and separate borrowing yield from rewards. Compare with the previous share conversion if available.', read(), 'Use Morpho vault metrics; unavailable historical conversion is 未公开/待核实.', 'A temporary reward can dominate the displayed return.'],
      ['Preview a 5 USDC withdrawal and submit only if quoted liquidity covers it without relying on a market other than the selected Apex vault.', tx('5 USDC example withdrawal', 'withdrawal'), 'Reconcile the USDC receipt and remaining shares on Monad.', 'Liquidity in another Apex deployment cannot fund this withdrawal.']
    ]
  },
  'sentora-curator': {
    guide: 'https://app.morpho.org/curator/sentora',
    steps: [
      ['In Sentora’s Morpho listing choose Ethereum’s Sentora x Spark RLUSD. Check the deposit asset and available capacity.', read(), 'Match the curator attribution and RLUSD token address on the vault page.', 'RLUSD introduces separate issuer, freeze and depeg risk.'],
      ['Open Deposit and preview 10 RLUSD only if capacity remains.', tx('10 RLUSD example if open', 'approval + deposit'), 'For a completed supply, verify the RLUSD spend and shares in Your Position.', 'A full cap can prevent entry between preview and submission.', 'Submit only if the vault has sufficient capacity.'],
      ['In Exposure, distinguish idle RLUSD from Spark or other allocated markets, then inspect the largest collateral position.', read(), 'Read the Morpho vault exposure and the underlying market or adapter page.', 'Available vault liquidity depends on adapter and market liquidity.'],
      ['Open Withdraw and compare quoted RLUSD to the balance deployable now. Check whether any displayed incentives use a different asset.', read(), 'Check Morpho liquidity and labeled reward tokens; absent rewards are 未公开/待核实.', 'Reward balances may be illiquid and have separate claim conditions.'],
      ['Try a 5 RLUSD partial withdrawal if liquid and check the returned token contract.', tx('5 RLUSD example withdrawal', 'withdrawal'), 'Verify the wallet’s RLUSD balance and vault share burn on Ethereum.', 'Receiving RLUSD leaves exposure to the issuer and secondary-market liquidity.']
    ]
  },
  'ultrayield-curator': {
    guide: 'https://ultrayield.app/vaults/ultrayield-usd',
    steps: [
      ['Open UltraYield USD. Read the NAV reserve policy and confirm USDC in the deposit selector before connecting.', read(), 'Use the vault’s asset list and written operating-expense disclosure.', 'Some strategy gains may be held in a reserve before appearing in share NAV.'],
      ['Select Deposit with USDC and preview 10 USDC. Check the quoted minimum and access requirements.', tx('10 USDC example if accepted', 'approval + deposit'), 'Verify the app position and share mint on its displayed network.', 'Vault fees and underlying positions can reduce net returns.', 'Submit only if the vault accepts the amount and your wallet has access.'],
      ['Record the share conversion and compare later with the net APY. Check the reserve disclosure before interpreting a flat conversion as no yield.', read(), 'Compare dated app conversion quotes and the UltraYield USD NAV policy.', 'The reserve and operating expenses can delay or absorb reported gains.'],
      ['Open the withdrawal screen and check if 25% of the shares is withdrawable now or requires a later claim.', read(), 'Read the withdrawal panel and the posted terms for UltraYield USD specifically.', 'Different UltraYield vaults can have different exit mechanics.'],
      ['If eligible, submit the 25% withdrawal and claim only when the product marks it ready.', tx('25% of example shares pending if queued', 'withdrawal + possible claim'), 'Verify final USDC credited versus shares debited.', 'Redemption NAV can decline before settlement.']
    ]
  },
  'ipor-fusion': {
    guide: 'https://ipor.io/',
    steps: [
      ['Open Fusion and select Ethereum’s IPOR USDC Lending Optimizer if listed. Confirm the vault’s USDC asset and strategy before connecting.', read(), 'Match the published Fusion vault and chain in the IPOR app.', 'Fusion strategies are distinct from the ecosystem’s IPOR token.'],
      ['In Deposit, preview 10 USDC and check the resulting Plasma Vault shares.', tx('10 USDC example', 'approval + deposit'), 'Check share balance and the Plasma Vault deposit receipt.', 'A share depends on multiple underlying vault and lending contracts.', 'Approve only the amount entered.'],
      ['Open strategy allocations and trace the largest lending allocation to its Fuse and execution venue.', read(), 'Match the app allocation to the strategy’s disclosed Fuse and onchain market.', 'A malfunctioning Fuse or underlying market can affect both NAV and exits.'],
      ['Inspect the strategy for outstanding debt or repeated collateral cycles. Compare its borrow cost and net yield without opening your own borrow.', read(), 'Use the position breakdown; unpublished debt or strategy exposure is 未公开/待核实.', 'If used, looping adds financing, unwind and liquidation risk.'],
      ['Enter 5 USDC in Withdraw, check which liquidity source covers the quote and submit only if the amount is available.', tx('5 USDC example withdrawal', 'withdrawal'), 'Check USDC received and share changes in the Fusion position and explorer.', 'Adapter liquidity and deleveraging costs can affect the exit.']
    ]
  },
  syncswap: {
    guide: 'https://syncswap.xyz/',
    steps: [
      ['In SyncSwap select zkSync Era. Open Swap and check the ETH → USDC route and token contract before signing.', read(), 'Compare the quote route and output token to the same network’s Pool and explorer listings.', 'Bridged and native USDC may appear under similar symbols.'],
      ['In Swap, preview a $10 ETH → USDC quote. Check the route and minimum received.', tx('$10 ETH swap example', 'swap'), 'Verify the SyncSwap router receipt and received USDC on zkSync Era.', 'Price impact, slippage and router exposure can reduce the net output.', 'Submit only if the route and minimum received match your intent. Keep separate ETH for gas.'],
      ['In Pool, choose the zkSync Era ETH/USDC Classic pool if active. Preview Add Liquidity with $10 total at the ratio quoted by the app.', tx('$10 total LP example', 'approval + add liquidity if submitted'), 'Check Portfolio or the pool LP mint on the explorer if submitted.', 'Two-sided liquidity adds impermanent loss and pool contract risk.'],
      ['Compare Portfolio liquidity and recent pool fees with simply holding the same token amounts. Check any campaign rules for this exact pool.', read(), 'Use Portfolio and official campaign details; absent eligibility is 未公开/待核实.', 'Fees can fail to offset divergence losses, and points confer no guaranteed airdrop.'],
      ['If testing another supported network, use Bridge to preview $10 of ETH from zkSync Era to Linea. Submit only if both the bridge quote and destination ETH/USDC pool are available.', tx('$10 ETH example in transit until delivered', 'source gas + bridge fee; possible destination gas'), 'Track the bridge transfer and destination receipt before opening Linea Pool.', 'Bridge finality, fees and destination token variants can make cross-chain LP impractical.']
    ]
  },
  'tulipa-capital': {
    guide: 'https://app.lagoon.finance/vault/1/0xce0b790ae0d8cf91e01f3fb69025e14569b574f3',
    steps: [
      ['Open Tulipa USDC on Lagoon Ethereum. Read the mandate for tokenized real-world assets, private deals and structured yield.', read(), 'Match the Tulipa curator, USDC and contract shown on the Lagoon vault page.', 'Private assets and RWA issuers can restrict transfers or redemptions.'],
      ['If the vault permits your wallet, preview a 10 USDC Deposit request. Check how pending requests are handled.', tx('10 USDC example queued if accepted', 'approval + deposit request'), 'Match the pending request to your wallet in Lagoon, then check share credit at settlement.', 'Eligibility limits and forward NAV pricing can affect the entry.', 'Sign the request only if you accept the pending deposit terms.'],
      ['In the vault disclosures, trace one named RWA or private credit allocation to its issuer, redemption terms and valuation date.', read(), 'Use the Lagoon vault disclosures; granular holdings or issuer confirmation not shown are 未公开/待核实.', 'Lagged marks can obscure credit losses or the size of liquid reserves.'],
      ['Check the intended payout date against the vault’s terms and the last settlement history. Keep a 25% redemption preview unsigned.', read(), 'Compare Lagoon request history, NAV and the stated settlement policy.', 'Historical settlement time can differ from future realizations of private assets.'],
      ['Request redemption of 25% of settled shares only if the expected wait is acceptable, then claim the settled USDC.', tx('25% of settled shares pending until claim', 'request + claim'), 'Match request, settlement and final USDC transfer in Lagoon and the explorer.', 'Underlying RWA liquidity and offchain counterparties can delay redemption.']
    ]
  },
  'cian-yield-layer': {
    guide: 'https://docs.cian.app/yieldlayer/for-builders-developer-documentation/yield-layer-contracts',
    steps: [
      ['Open the Ethereum Yield Layer vault from the dossier. Match its address to CIAN’s deployment list and inspect the asset selector.', read(), 'Confirm Ethereum and the full vault address against the CIAN docs.', 'Yield Layer deployments can accept different tokens across networks.'],
      ['In Deposit, choose an accepted asset you already hold and preview $10 worth. Check the minimum shares and input contract.', tx('$10 accepted-asset example', 'approval if required + deposit'), 'Check the CIAN share balance and the mint from the listed vault contract.', 'Routing or strategy debt can affect the value of vault shares.', 'Confirm only if the preview shows the expected minimum shares and input contract.'],
      ['Inspect the vault strategy for staking-token exposure and leveraged lending. Compare the payout asset with the original deposit token.', read(), 'Use the strategy and position pages; unpublished leverage is 未公开/待核实.', 'A staking-token depeg can combine with liquidation or financing risk.'],
      ['Check whether the connected position has a Points view and whether this deployment is listed in its rules.', read(), 'Use CIAN’s published points information; absent wallet credit or eligibility is 未公开/待核实.', 'Points can change and do not guarantee a token allocation.'],
      ['Preview withdrawing 25% of shares, confirm the payout token and finish any request or claim shown in the vault app.', tx('25% of example shares pending if queued', 'withdrawal + possible claim'), 'Reconcile the share burn and final token transfer on Ethereum.', 'A leveraged strategy may have to unwind before releasing assets.']
    ]
  },
  'metric-v1': {
    guide: 'https://www.metric.xyz/',
    steps: [
      ['Open Metric from the dossier and inspect the Base market list. Use a verified USDC/USDT V1 route only if the app identifies both tokens and the deployment.', read(), 'Match the router and token addresses in the UI and official deployment material; missing V1 attribution is 未公开/待核实.', 'A quote may route to another version or use a different stablecoin contract.'],
      ['In Swap, preview 10 USDC → USDT on that V1 route. Check the venue and minimum received.', tx('10 USDC example swap', 'approval + swap if verified'), 'On Base explorer, check the swap recipient, actual USDT amount and V1 router.', 'Thin liquidity, stablecoin depeg or extensions can worsen execution.', 'Submit only when the venue and minimum received can both be verified.'],
      ['Preview 5 and 10 USDC through the same V1 pool without signing. Compare the effective output per USDC and pool fees.', read(), 'Compare the two quotes at the same time and confirm the pool address stays constant.', 'Changes in external pricing or route selection can make the quotes incomparable.'],
      ['If Metric exposes V1 liquidity controls for that pool, preview Add Liquidity with $10 total at the quoted ratio. Check that an exit quote is also offered.', read(), 'Use the pool details and V1 LP receipt preview; absent public controls are 未公开/待核实.', 'Market-specific extensions or low reserves can limit exits.'],
      ['If trying another supported chain, preview the official bridge with $10 of the accepted input and verify the destination V1 pool first. Keep the bridge unsigned if V1 attribution is unresolved.', tx('$10 in transit only if submitted', 'source gas + bridge fee if submitted'), 'Match the destination token and V1 pool, then verify both bridge receipts if submitted.', 'A bridged token can arrive where the intended V1 liquidity is absent.']
    ]
  }
}

const stepTiers = ['P0', 'P0', 'P1', 'P1', 'P2'] as const

export function farmingPlan(slug: string) {
  const plan = plans[slug]
  if (!plan) return null
  return {
    guide: plan.guide,
    steps: plan.steps.map(([action, cost, verification, risk, optionalAction], index) => ({
      tier: stepTiers[index], action, cost, verification, risk, optionalAction
    }))
  }
}
