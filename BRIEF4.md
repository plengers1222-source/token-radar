# Token Radar — session 5: rewrite dashboard/app.js in ONE write, plus tools/shoot.mjs

Work ONLY in this directory. Token discipline is critical (a free-tier rate limit kills long sessions):
- Read dashboard/app.js ONCE and dashboard/index.html once. Do not read any other file in full;
  grep for class names in dashboard/app.css if you need them.
- Then write the COMPLETE new dashboard/app.js in ONE single write call — no incremental edits.
- Then write tools/shoot.mjs in one write call.
- Then run the verification in ONE shell call. Then the summary. Target: 5 messages total.
Never open RULES.txt, BRIEF*.md, lib/model.ts, input/snapshot.json or out/board.json.

## What the new app.js must do (keep the starter's overall structure, DOM ids and CSS classes working)

The data (window.RADAR in data.js) is model version radar-2. Each row now also carries base_multiple
(the category multiple actually used). Board rows in board.json carry farm_steps produced by the new
model; the page derives the same plan client-side and MUST match it:

1. **Farm plan derivation, synced with the current lib/model.ts:**
   - Step 1: fresh-wallet step (unchanged). Step 2: the category action (unchanged starter logic).
     Step 4: hold step from age (unchanged). 
   - Step 3 weekly action BY CATEGORY: lending/cdp/collateral → adjust collateral, or repay and
     re-borrow a small amount; dex/yield/leveraged farm → swap a small amount in the main pool or
     rebalance the liquidity position; bridge → bridge a small amount back, or onward to a second
     chain the protocol serves; perpetual/derivative → open and close one small hedged trade;
     staking/restaking → claim rewards and re-stake them; prediction → place one small position in
     an active market; default → a deposit, borrow, swap or vote as in the starter.
   - Step 5 names the rewards surface BY CATEGORY: points or rewards page for lending/dex/yield;
     allocation or snapshot page for bridge/staking/restaking; seasons page for
     prediction/perpetual/derivative; otherwise the starter's points-or-rewards wording. Always:
     claim only from the link the protocol itself publishes, never pay to claim.
   - Step 6: if the protocol has >= 3 chains, a multi-chain step naming chains[1] (repeat the core
     action there; multi-chain activity separates real users from single-chain farmers); otherwise
     the starter's farm-log step.
   To confirm the exact current wording in lib/model.ts, you may run ONE grep:
   `grep -n "weeklyActionFor\|rewardsSurfaceFor" -A 12 lib/model.ts | head -50` — do that instead of
   reading the file.
2. **Model statement:** wherever the page states the model, describe radar-2: implied = TVL x category
   multiple x growth multiplier x maturity-and-reach multiplier; category multiples: perpetual and
   derivative 0.80, prediction 1.00, dex 0.60, cdp 0.40, lending 0.35, rwa 0.35, bridge, liquid staking,
   restaking, curator, allocator and insurance 0.30, yield 0.25, stable 0.20, default 0.25; reach term
   +0.02 per extra chain (max +0.08), maturity multiplier capped at 1.10. Read the version label from
   the data (model_version), never hard-code it.
3. **Detail view:** show the arithmetic for the selected protocol: TVL, category multiple
   (row.base_multiple), 7d change %, growth multiplier, maturity multiplier, implied value.
4. **Filters:** category filter, chain filter, name search, and sort by implied value / TVL / 7d
   change — add whichever the starter lacks, keep what it has working.
5. **Formatting:** money as $ with thousands separators, B/M suffixes for large values; 7d change
   signed, green when positive, red when negative; ranks 1-3 visually distinct (a CSS class is fine —
   if you add classes, also append the needed rules to dashboard/app.css in ONE edit at the end of
   that file).

## tools/shoot.mjs (write, do not run)
Node script using playwright from ~/workspace/tools/shots: serve a given out/ directory with a tiny
static server, open the dashboard at viewport 1440x1100, save screenshots/1-board.png as loaded,
click the first board row and save screenshots/2-detail.png, then type "lend" into the page's
search/filter control and save screenshots/3-filtered.png. out dir and screenshots dir from argv.
Selectors must match the DOM your app.js actually builds.

## Verification (one shell call)
`rm -rf out && mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input input/snapshot.json && ls -la out/dashboard && node -e "const s=require('fs').readFileSync('./out/data.js','utf8'); const j=JSON.parse(s.replace(/^window\.RADAR=/,'').replace(/;\s*$/,'')); console.log('rows',j.rows.length,'version',j.model_version)"`

## Summary reply
What changed in app.js per the five points above, the verification output, and one next improvement.
