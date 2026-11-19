# Token Radar — session 3: rewrite lib/model.ts (prescriptive)

Work ONLY in this directory. Do everything in as few messages as possible:
(1) read lib/model.ts once, (2) write the complete new lib/model.ts in ONE write,
(3) run the verification in ONE shell call, (4) reply with the summary.
Never open RULES.txt, BRIEF.md, input/snapshot.json or out/board.json — everything you need is here and in lib/model.ts.

## What to change in lib/model.ts (keep every export, interface and function signature identical)

1. **Category multiples.** The starter multiplies every protocol's TVL by a flat 0.25. Add an exported
   `CATEGORY_MULTIPLES: Record<string, number>` and use it in `impliedValue`: the multiple for a protocol is
   the entry whose key matches its category (case-insensitive substring match, longest key wins), else
   `model.base_multiple`. The row's `model.base_multiple` must report the multiple actually used.
   Use these multiples (FDV/TVL-style, conservative):
   - 'perpetual' 0.80, 'derivative' 0.80, 'prediction' 1.00, 'dex' 0.60, 'cdp' 0.40, 'lending' 0.35,
     'rwa' 0.35, 'bridge' 0.30, 'liquid staking' 0.30, 'restaking' 0.30, 'curator' 0.30, 'allocator' 0.30,
     'insurance' 0.30, 'yield' 0.25, 'stable' 0.20. Default stays model.base_multiple (0.25).
2. **Chain reach inside maturity.** In `impliedValue`, after computing maturityMult as today, add
   `+ Math.min(Math.max(p.chains.length - 1, 0), 4) * 0.02` and cap the total at 1.10. Document it in the
   header comment as the reach term of the maturity multiplier.
3. **MODEL_VERSION** becomes 'radar-2'. Update the header comment block to state the new formula exactly:
   base = tvl x category multiple; the growth and maturity/reach terms as implemented.
4. **Farm steps — kill the filler.** In `farmSteps`, keep 6 steps and the same FarmStep shape, but:
   - Step 3 (weekly action) must vary by category via a new helper `weeklyActionFor(p, chain)`:
     lending/cdp/collateral → adjust collateral or repay and re-borrow a small amount;
     dex/yield → swap a small amount in the main pool or rebalance the liquidity position;
     bridge → bridge a small amount back, or onward to a second chain the protocol serves;
     perpetual/derivative → open and close one small hedged trade;
     staking/restaking → claim rewards and re-stake them;
     prediction → place one small position in an active market;
     default → keep the current generic weekly action text.
   - If `p.chains.length >= 3`, step 6 becomes a multi-chain step naming the second chain
     (p.chains[1]): repeat the core action there, since multi-chain activity separates real users
     from single-chain farmers. Otherwise keep the farm-log step.
   - Step 5 must name the category's own rewards surface: points or rewards page for lending/dex/yield,
     allocation or snapshot page for bridge/staking, seasons page for prediction/perps; default keeps
     the current text. Implement via a small helper `rewardsSurfaceFor(p)`.
   All step strings must stay within the gate's 20..600 characters after stepText().

## Verification (one shell call)
Run: `rm -rf out out2 && mkdir -p out out2 && MAKEFUN_OUTPUT_DIR=out node main.ts --input input/snapshot.json && MAKEFUN_OUTPUT_DIR=out2 node main.ts --input input/snapshot.json && diff -q out/board.json out2/board.json && node -e "const b=require('./out/board.json'); console.log('rows', b.length); b.slice(0,10).forEach(r=>console.log(r.rank, r.slug, r.implied_value_usd))"`
(main.ts takes --input and MAKEFUN_OUTPUT_DIR as in its header comment; if the output flag differs, check main.ts's arg parsing with one grep and adapt.)

## Summary reply
State: the category multiples now in force, the new top 10 (slug + implied value), whether the diff proved determinism, and one thing you would improve next.
