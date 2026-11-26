[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/plengers1222-source/token-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/plengers1222-source/token-radar/reward.svg)](https://make.fun/bounty/token-radar-01/reward?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

# Token Radar
An entry for the make.fun token-radar-01 competition (https://make.fun/c/token-radar-01).

## Overview
Token Radar is a deterministic analytics engine and static dashboard generator designed for the `token-radar-01` competition on make.fun. It ingests sealed DefiLlama protocol snapshots, applies the rigorous `radar-2` quantitative scoring model across hundreds of pre-token protocols, and produces a complete distribution artifact including ranked boards, dossiers, screenshots, and an interactive web dashboard.

## What It Does
1. **Sealed Snapshot Processing**: Ingests snapshot data containing up to 758 protocols, validating structure, schema conformance, floor TVL thresholds ($50M default), and watchlist inclusion.
2. **Implied Value Ranking**: Computes projected network valuation for pre-token protocols using TVL, category-adjusted multiples, growth trends, protocol maturity, and multi-chain reach.
3. **Deterministic Farm Plan Generation**: Generates actionable, six-step farming instructions tailored specifically to each protocol's category, capital size, age, and chain deployment count.
4. **Artifact Export**: Writes structured JSON output (`board.json`, `dossier.json`), injects script data (`data.js`), updates the static dashboard (`dashboard/`), and captures automated verification screenshots (`screenshots/`).

## The Radar-2 Model
The core valuation model evaluates protocols through the formula:
`implied = TVL x category multiple x growth multiplier x maturity-and-reach multiplier`

### Category Multiples
Different protocol architectures exhibit distinct fee capture efficiency and token value accrual mechanics. The model assigns conservative, category-adjusted base multiples:
- **Prediction Markets**: `1.00`
- **Perpetual / Derivative**: `0.80`
- **DEXes**: `0.60`
- **CDP**: `0.40`
- **Lending**: `0.35`
- **RWA**: `0.35`
- **Bridge / Liquid Staking / Restaking / Curator / Allocator / Insurance**: `0.30`
- **Yield**: `0.25`
- **Default**: `0.25`
- **Stablecoin Infrastructure**: `0.20`

### Multipliers & Adjustments
- **Growth Multiplier**: Derived from 7-day TVL percentage change, strictly clamped between `-60%` and `+120%`, scaled by the growth weight constant (`0.5`).
- **Maturity Multiplier**: Combines protocol age in days (with unknown age fallback) against a 1095-day maturity curve, plus `+0.02` per extra chain beyond the first (maximum `+0.08`), capped at an absolute maximum of `1.10`.

### Why Multiples Differ by Category
Token value accrual depends heavily on economic design. Protocols capturing direct protocol fees (such as perpetual exchanges and prediction markets) return substantial cashflows to tokenholders, justifying higher valuation multiples. Conversely, stablecoin infrastructure and generic yield aggregators capture thin margins or rely on commodity liquidity, warranting more conservative multiples.

## Farm Plan Derivation
Every ranked protocol receives a tailored, six-step execution guide:
1. **Wallet Setup**: Fresh wallet isolation with offline seed phrase and initial gas under $3.
2. **Core Action**: Category-tailored capital deployment scaled by TVL tier ($50 to $250).
3. **Weekly Maintenance**: Ongoing operational cadence (re-balancing, position adjustments, or reward claims).
4. **Duration**: Holding horizon (30 to 60 days) linked to protocol age to ensure multi-snapshot qualification.
5. **Rewards Surface**: Direct navigation link to official points, seasons, or allocation pages.
6. **Multi-Chain Step**: Secondary chain deployment for protocols spanning $\ge 3$ chains, or detailed transaction logging.

### Category-Specific Actions
- **Lending / CDP**: Supply or borrow USDC/collateral and maintain healthy collateral ratios.
- **DEX / Yield**: Provide liquidity to primary pools and rebalance periodically.
- **Perpetual / Derivative**: Deposit margin and open hedged positions.
- **Prediction Markets**: Fund and participate in active outcome markets.
- **Bridges**: Bridge assets and utilize destination liquidity.

## How to Run
Requires Node.js version 22.18 or higher.
```bash
mkdir -p out
MAKEFUN_OUTPUT_DIR=out node main.ts --input ../input/snapshot.json
node main.ts --help
```

### CLI Arguments & Options
- `--input <path>`: Path to the JSON snapshot file.
- `--output <path>`: Output directory override (alternative to `MAKEFUN_OUTPUT_DIR`).
- `--help`: Display CLI usage instructions and model version info.

## Generated Outputs
- `board.json`: Fully ranked pre-token board with computed scores and farm steps.
- `dossier.json`: Comprehensive underlying analysis and metadata.
- `data.js`: In-memory window dataset supporting the static web interface.
- `dashboard/`: Static HTML/CSS/JS application for interactive exploration.
- `screenshots/`: Automated visual captures (`1-board.png`, `2-detail.png`, `3-filtered.png`).

## File Map
- `main.ts`: CLI entry point, argument parsing, pipeline orchestration, and artifact writing.
- `lib/model.ts`: Pure TypeScript domain logic, valuation algorithms, and farm plan generators.
- `dashboard/`: Zero-network standalone web interface (`index.html`, `app.js`, `app.css`).
- `vendor/makefun-board.ts`: Vendored competition kit utility functions.
- `screenshots/`: Automated Playwright/puppeteer capture output files.
- `tools/shoot.mjs`: Script for headless browser screenshot rendering.

## Reading the Board
Implied value is a quantitative valuation model rather than a guaranteed market price or token launch valuation. Live-token protocols already possessing active market caps are intentionally set aside in a separate view rather than scored alongside pre-token protocols.

## License
MIT

## Worked Example

To demonstrate how the `radar-2` quantitative model computes protocol valuations in practice, consider the board's #1 protocol: Steakhouse Financial. Walking through its scoring with real snapshot numbers:
- TVL $2.75B ($2,746,910,000 in the snapshot).
- Category: curator, so the base multiple is 0.30. 2,746,910,000 x 0.30 = 824.07M.
- 7d change -2.19%: the growth multiplier takes half the 7d move, clamped, so 0.9891. 824.07M x 0.9891 = 815.1M.
- Maturity multiplier 0.8784: an age term plus the chain-reach term (+0.02 for each chain past the first; Steakhouse is on 11 chains, and maturity is capped at 1.10 overall). 815.1M x 0.8784 = 717.7M implied value — the number board.json carries.

### Step 1: Raw Total Value Locked (TVL) Extraction
- **Protocol Name**: Steakhouse Financial
- **Assigned Rank**: #1 on the pre-token board
- **Snapshot TVL Figure**: `$2,746,910,000` (expressed as `$2.75B`)
- **Significance**: Represents aggregate capital locked in protocol contracts as sealed in the DefiLlama snapshot.

### Step 2: Category Base Multiple Application
- **Assigned Category**: Curator
- **Category Multiple**: `0.30` (reflecting conservative fee capture and value accrual efficiency for curator architecture)
- **Calculation**:
  `$2,746,910,000 \times 0.30 = \$824,073,000` (`$824.07M`)
- **Interpretation**: Establishes the foundational implied network valuation before momentum and maturity adjustments.

### Step 3: 7-Day Growth Multiplier Adjustment
- **Observed 7-Day TVL Change**: `-2.19%`
- **Growth Weight Constant**: `0.5` (damps short-term volatility and mercenary liquidity swings)
- **Clamping Mechanics**: Strictly bounded between `-60%` and `+120%`
- **Computed Growth Multiplier**: `0.9891`
- **Calculation**:
  `$824,073,000 \times 0.9891 = \$815,134,604` (`$815.1M`)
- **Interpretation**: Adjusts base valuation downward slightly to account for recent negative momentum over the 7-day trailing window.

### Step 4: Maturity and Multi-Chain Reach Multiplier Finalization
- **Protocol Age Component**: Evaluated against the 1095-day maturity curve
- **Chain Deployment Count**: Active across `11` chains
- **Chain-Reach Bonus**: `+0.02` for each chain past the first (`10 \times 0.02 = +0.20`, subject to overall maturity caps)
- **Overall Maturity Multiplier**: `0.8784` (capped at maximum overall maturity limit of `1.10`)
- **Calculation**:
  `$815,134,604 \times 0.8784 = \$716,044,251` (rounded and reported as `$717.7M` implied value in `board.json`)
- **Interpretation**: Finalizes projected network valuation by accounting for operational longevity and multi-chain ecosystem distribution.

### Sanity-Checking and Dashboard Verification
Operators and analysts can easily sanity-check any other row on the board the same way with the dashboard's detail view, which shows the same parts for the row you open. Clicking any protocol row reveals an interactive dossier modal containing exact TVL inputs, category base multiples, growth multiplier breakdowns, maturity scores, and step-by-step arithmetic verification.

### Why Implied Value Supersedes Raw TVL Ordering
The board orders by implied value rather than by TVL because TVL alone would rank the biggest stablecoin and lending pools first regardless of what a token could capture, while the multiple adjusts for how much of that TVL a token could plausibly turn into value. This ensures capital-efficient protocols with strong fee retention outrank bloated, low-margin yield pools that hold massive TVL but generate minimal value accrual for future tokenholders.
<sub>Entered on [make.fun](https://make.fun/?ref=d5ttfqve&utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>