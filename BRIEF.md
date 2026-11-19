# Token Radar build brief — session 1

You are building an entry for the make.fun bounty "token-radar-01" (Build the best token launch radar) in this directory. Read RULES.txt first — it is the full task specification — then read main.ts, lib/model.ts and vendor/makefun-board.ts.

Context:
- main.ts reads input/snapshot.json (sealed DefiLlama data: 758 protocols, a 40-protocol watchlist of pre-token protocols with TVL >= $50M), scores protocols with the model in lib/model.ts, and writes out/board.json, out/data.js, the dashboard and out/dossier.json.
- Local run: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input input/snapshot.json`
- Hard constraints: Node standard library only; fully deterministic (no Date.now, no Math.random, no network); must finish well under 120 seconds; keep main.ts's output shape and the vendored buildDossier call intact.

Do these steps in order:
1. Run the starter exactly as-is, then inspect out/board.json: how many protocols are ranked, the top 10 by implied value, and how the scores are distributed.
2. Read lib/model.ts closely and write down (in your reply text) the weaknesses of the starter model: how it derives implied value, what signals it ignores, and how specific its farm steps are.
3. Improve lib/model.ts into a defensible valuation model:
   - Implied value from category-aware TVL multiples (different protocol categories deserve different multiples), TVL momentum (change_7d), protocol age (listed_at), chain diversity (chains), and log-scaled TVL so size alone does not swamp every other signal.
   - Every ranked protocol gets a short rationale naming the actual signals that drove its rank, and farm steps that are specific to that protocol's category and chains — not generic filler repeated across rows.
   - Keep the watchlist as the board's core; you may add a small number of strong off-watchlist candidates if the model justifies them, and say why in the rationale.
4. Re-run the program, verify out/board.json is produced and ranked sensibly, then run it a second time into a different output directory and diff the two board.json files to prove determinism.
5. Finish with a summary: what you changed in the model, the new top 10, and what you would improve next.

## Session 2 addendum (read this first)
Step 1 is already done: the starter was run and its outputs are in out/ (board.json, data.js, dossier.json). Do NOT re-run it yet and do NOT read input/snapshot.json in full (it is 248 KB) — inspect data with small node one-liners that print summaries (counts, top rows, ranges) instead of whole files. Work through steps 2–5 of the brief now: analyse lib/model.ts, rewrite it into the stronger model, run the program twice into two output dirs, diff board.json for determinism, and summarise. Keep tool outputs small: never print more than ~60 lines from any file or command.
