# Token Radar — session 4: polish the dashboard, sync it with model radar-2

Work ONLY in this directory. Keep messages few and tool outputs small (never print more than ~60 lines).
Order: (1) read dashboard/app.js and dashboard/index.html, skim dashboard/app.css;
(2) make the edits below; (3) one small edit in lib/model.ts; (4) verify in ONE shell call;
(5) write tools/shoot.mjs as specified; (6) summary reply.
Never open RULES.txt, BRIEF.md, BRIEF2.md, input/snapshot.json or out/board.json.

## Background
lib/model.ts is now model version radar-2: category multiples (CATEGORY_MULTIPLES), a chain-reach term in
the maturity multiplier, and farm steps whose weekly action varies by category, whose step 6 becomes a
multi-chain step for protocols on >= 3 chains, and whose step 5 names a category-specific rewards surface.
The dashboard still describes and derives the OLD radar-1 model. Fix that, then polish.

## Edits to dashboard/app.js
1. **Sync the farm plan derivation** with lib/model.ts exactly: the same category weekly actions
   (lending/cdp: adjust collateral or repay and re-borrow; dex/yield: swap or rebalance; bridge: bridge
   back or onward to a second served chain; perpetual/derivative: open and close one small hedged trade;
   staking/restaking: claim and re-stake rewards; prediction: one small position in an active market),
   the same rewards-surface wording in step 5, and the same multi-chain step 6 naming the second chain
   when the protocol has >= 3 chains. The page's plan for any row must read the same as board.json's
   farm_steps for that row (same actions, same order; the page formats them as action/cost/time).
2. **State the real model.** Wherever the page states the model (model/sandbox section), describe radar-2:
   implied = TVL x category multiple x growth multiplier x maturity-and-reach multiplier; list the
   category multiples (perpetual/derivative 0.80, prediction 1.00, dex 0.60, cdp 0.40, lending 0.35,
   rwa 0.35, bridge/liquid staking/restaking/curator/allocator/insurance 0.30, yield 0.25, stable 0.20,
   default 0.25) and the reach term (+0.02 per extra chain, max +0.08, maturity capped at 1.10).
   The model version label must read radar-2 (it comes from data.js — do not hard-code a stale one).
3. **Detail view breakdown.** In the row detail, show the model arithmetic for that protocol: TVL, the
   category multiple used (data.js rows will carry it as base_multiple after the model.ts edit below),
   growth %, growth multiplier, maturity multiplier, and the resulting implied value.
4. **Filters.** Keep the existing filter working; make sure a reader can filter by category and by chain
   and search by name, and sort by implied value, TVL, or 7d change. Add only what is missing.
5. **Formatting.** Money as $ with thousands separators and B/M suffixes where the starter shows raw
   numbers; 7d change signed and coloured (green up, red down); top-3 ranks visually distinct.

## One edit in lib/model.ts
Add `base_multiple: number` to the RadarRow interface and set it in radarRow() from row.model.base_multiple.
Nothing else in model.ts changes; board.json must stay byte-identical (verify by diff against out/board.json
from the previous run before you overwrite out/).

## Verification (one shell call)
Run: `cp out/board.json /tmp/board-prev.json && rm -rf out out2 && mkdir -p out out2 && MAKEFUN_OUTPUT_DIR=out node main.ts --input input/snapshot.json && MAKEFUN_OUTPUT_DIR=out2 node main.ts --input input/snapshot.json && diff -q out/board.json out2/board.json && diff -q out/board.json /tmp/board-prev.json && node -e "const d=require('./out/data.js'.replace('window.RADAR=','')) " 2>/dev/null; node -e "const s=require('fs').readFileSync('./out/data.js','utf8'); const j=JSON.parse(s.replace(/^window\.RADAR=/,'').replace(/;\s*$/,'')); console.log('rows',j.rows.length,'version',j.model_version,'row1 multiple',j.rows[0].base_multiple)"`
If the data.js one-liner fails, fix the check, not the data. Report both diffs' results in your summary.

## tools/shoot.mjs (write it, do not run it)
A Node script using playwright (installed outside this repo) that: serves this repo's out/ directory over
a local static server, opens the dashboard at a 1440x1100 viewport, and writes three PNGs into
screenshots/: 1-board.png (the board as loaded), 2-detail.png (after clicking the first row),
3-filtered.png (after typing "lend" into the search/filter the page offers — use the page's own controls;
if the control differs, adapt the selector to the page you built). Keep selectors tied to the DOM you
actually shipped. The script takes the out dir and screenshots dir from argv.

## Summary reply
What you changed in app.js (farm sync, model text, detail breakdown, filters, formatting), the two diff
results, the data.js check output, and one thing you would improve next.
