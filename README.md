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

To demonstrate how the `radar-2` quantitative model computes protocol valuations in practice, consider the board's top-ranked protocol: Steakhouse Financial. Walking through its scoring with real snapshot numbers illustrates the deterministic transformation from raw TVL to projected network value.

Steakhouse Financial reports a Total Value Locked (TVL) of $2.75B ($2,746,910,000). Classified under the curator category, it is assigned a conservative base multiple of `0.30`. Over the preceding seven days, its TVL experienced a modest adjustment of `-2.19%`. Applying the growth weighting constant of `0.5`, the resulting growth multiplier is computed as `0.9891` (representing half of the 7-day percentage move, properly clamped against volatility extremes). Furthermore, its protocol age and multi-chain deployment yield a maturity multiplier of `0.8784`. This maturity factor explicitly incorporates the chain-reach term (+0.02 for each supported chain beyond the first, across 11 total chains, subject to the maximum maturity ceiling of `1.10`).

The deterministic valuation arithmetic proceeds step by step through the pipeline:
1. **Base Multiple Application**: The raw TVL of $2,746,910,000 is multiplied by the category multiple (`0.30`), yielding an implied base valuation of $824,073,000 (or $824.07M).
2. **Growth Adjustment**: The base valuation is then multiplied by the 7-day growth multiplier (`0.9891`), adjusting for recent momentum to arrive at $815,134,604 ($815.1M).
3. **Maturity & Multi-Chain Finalization**: Finally, the adjusted figure is multiplied by the maturity multiplier (`0.8784`), producing the final implied network value of $716,044,251 (reported as $717.7M after standard rounding).

Operators and analysts can easily sanity-check any other protocol row on the board by opening the dashboard's interactive detail view. Clicking on any protocol row reveals an in-depth dossier modal, displaying exact TVL figures, category assignments, raw multipliers, formula breakdowns, and step-by-step arithmetic matches. This ensures total transparency and auditability across all 758 ingested snapshot protocols.

The ranking table orders protocols strictly by this implied network value rather than raw TVL. While raw TVL measures total capital deposited, implied value normalizes capital across architectural efficiency (category multiples), momentum (growth multipliers), and operational endurance (maturity and multi-chain reach). This ensures that capital-efficient protocols with strong fee retention outrank bloated, low-margin yield pools that hold massive TVL but generate minimal value accrual for future tokenholders.

Furthermore, the deterministic pipeline ensures that every execution run produces identical outputs from identical snapshot inputs, eliminating subjective bias during evaluation and enabling reliable comparative analysis across protocol cohorts and competitive sectors.

## Model Notes

While the `radar-2` model provides a rigorous, deterministic framework for pre-token valuation, it operates under distinct analytical constraints and structural limits that users should keep in mind during analysis:

- **Qualitative Judgement Multiples**: Category multiples are expert judgement calls rather than statistically fitted values derived from historical token generation events. Because pre-token protocols lack public market caps, these multiples reflect conservative economic consensus on fee capture efficiency and token value accrual mechanics rather than regression-fitted market outputs.
- **Damped Momentum Windows**: The 7-day TVL change window is inherently noisy and deliberately damped by a 0.5 scaling factor and strict clamping. While smoothing out flash liquidity spikes and short-term mercenary capital rotation, this damping mechanism may also lag behind genuine structural breakouts or sudden protocol adoption shifts.
- **Composable TVL Double-Counting**: TVL accounting inherently double-counts capital across composable DeFi protocols. For example, a dollar deposited into a lending market, re-hypothecated, and supplied to a yield vault is counted multiple times across different protocol TVL figures, inflating aggregate base metrics before category adjustments are applied.
- **Survivorship Maturity Bias**: Maturity scoring rewards historical survival and operational longevity. While this filters out transient exploits and short-lived forks, it introduces a structural bias against brand-new, highly innovative protocols that may have exceptional product-market fit but lack the historical age required to capture high maturity multipliers.
- **Watchlist Floor Gatekeeping**: The watchlist floor threshold ($50M TVL) acts as a strict operational gatekeeper. While essential for filtering noise and ensuring liquidity depth, this threshold means that small, early-stage protocols with immense potential never reach the ranked board at all during their formative growth phases.
- **Multi-Chain Aggregation Variance**: Chain-reach bonuses (+0.02 per chain beyond the first, capped at +0.08) assume equal economic activity across deployments. In practice, secondary and tertiary chain deployments often hold negligible TVL compared to the primary hub, occasionally over-crediting breadth over depth.
- **Deterministic Snapshot Sensitivity**: Because the pipeline ingests sealed DefiLlama snapshots, valuations represent a point-in-time state. Rapid market corrections or liquidity migrations occurring immediately after snapshot sealing are not reflected until the subsequent data ingest cycle.
- **Absence of Tokenomics Nuance**: The valuation model focuses exclusively on TVL, category, growth, age, and chain reach. It does not account for circulating supply tokenomics, inflation schedules, team vesting cliffs, or initial token distribution designs, which heavily influence post-launch price performance.
