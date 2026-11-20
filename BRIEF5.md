# Token Radar — session 6: fix the stale-data false alarm in dashboard/app.js

Work ONLY in this directory. Token discipline: ONE grep, ONE edit, ONE verification shell call, summary.
Do not read any file in full. Never open RULES.txt, BRIEF*.md, lib/model.ts or input/snapshot.json.

## The bug
The detail view recomputes a row's implied value in the page and warns "the data would be stale"
when the recompute differs from the board. The recompute still uses the radar-1 maturity formula —
it omits radar-2's chain-reach term — so every multi-chain protocol falsely warns (row 1 recomputes
$652.4M against the board's $717.7M; the ratio is exactly the missing reach term).

## The fix
In lib/model.ts, impliedValue computes: maturityMult = maturity_floor + agePart + reach, where
reach = min(max(chains.length - 1, 0), 4) * 0.02, and the total maturity multiplier is capped at 1.10.
Find the page's recompute in dashboard/app.js (grep for "stale" and for "maturity" to locate it) and
make it mirror that formula exactly, using the model constants the page already reads from the data.
One edit. Do not change anything else in the file.

## Verification (one shell call)
`rm -rf out && mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input input/snapshot.json && cp tools/shoot.mjs /tmp/shoot.cjs && node /tmp/shoot.cjs out screenshots && echo SHOTS-DONE`
(tools/shoot.mjs is CommonJS; the .cjs copy is how it runs. It regenerates the three screenshots from
the fixed dashboard.) Then, in your summary, state whether the fix is in and confirm the verification
ran clean. If the grep shows the recompute already includes a reach term, say so and change nothing.
