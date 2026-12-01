# EVAL ROUND 2 FOLLOW-UP — EE 1853 spot confirmation — claude-elven-path
Evidence class: CLAUDE-PLAYED. Build: demo182, boot stamp NF_SHIP_EE:1853 (`~/eval-round2/build182`, persistence.js present). Wake-brief sha 6092e998…. Compared against my EE 1809 report (`~/eval-round2/work/REPORT.md`), which stands unamended. Fixed/closed/proposed nothing. Same hands as round 2: nova-fox-mcp `--http 18771`, real input events, one planting per boot. Scripts in this dir are the round-2 copies pointed at build182 (`p7.mjs`, `f47.mjs`, `harness.mjs`, `nfc.mjs`, `lib.mjs`); route per planting: move to tuner spot -> tune 168 -> approach (east first, then other sides on 2/3) -> walk to ring centre -> -x bore walk chunks.

## F-GAME-120-SPOT — VERDICT — HOLDS (at these four spots, with a placement caveat)
Caveat: nf_move_to does not land on identical coordinates twice, so the tuner and ring positions differ from round 2 by 0.1–1.6 blocks (table). In particular the ring x-fraction of the round-2 failing plantings (runs 28/32: ring ~0.4 east of its cell centre) was reproduced only in run 3 (ring -17.10, cell centre -17.5). Round-2's "crossing unmade" on the east approach did not occur at any spot on 1853.
dy = fox y in ring cell − ring feetY, as round 2 (poll sampling: +1 on ground; +1.1..+3 read mid-jump).

| # | Spot (round 2 run) | Tuner (1853) | Ring / feetY | Approaches | dy | Crossed | Toasts / notes | Round 2 (1809) |
|---|---|---|---|---|---|---|---|---|
| 1 | spawn (13/26/61) | (8.5, 18, 8.5) | (6.10, 10.90) f18, cell (6,10) | east | +1 | yes (Workshop arrival (8.38,15,8.8)) | "The Workshop — two crafting tables, and the work as you left it. The ring home stands before you." | crossed |
| 2 | run 32 | (13.88, 16.37, 4.12) | (12.02, 5.98) f15, cell (12,5) | east | +1 (2.97 mid-jump) | yes | same arrival line | NOT crossed ("crossing unmade") |
| 3 | run 28 | (-14.70, 18, 23.95) | (-17.10, 26.35) f16, cell (-18,26) | east | +2 (read as stood at y 18, f16) | yes | same arrival line | NOT crossed |
| 3b | run 28 (closer retune) | (-15.23, 18, 25.03) | (-17.64, 27.43) f17, cell (-18,27) | east | +1 | yes | same arrival line | NOT crossed |
| 4 | run 40 | (26.55, 16, 31.36) | (24.17, 33.79) f14, cell (24,33) | east | +1.1 | yes — see note | no stall; poll shows realm `workshop` at t=23.26 after the fox walked -x through the ring | stalled 1 block past ring, no crossing |
| 4x | run 40 (first try) | (25.1, 15, 30.7) | (22.69, 33.10) f13 | east | — | not reached | fox stopped 3.05 blocks short on terrain; superseded by #4 | — |
Note on #4: my script's chunk check missed the crossing (it checks the realm only at chunk ends and the walk continued through the Workshop's return ring back to Nova), so res-120-6.json says `crossed:false`; the 200 ms poll (poll-F-GAME-120-6.jsonl, t=23.26) shows realm `workshop`, then Nova again at t=24.79. The "unmade" toast at the end of that file is from my script's continued walk back in Nova, after the crossing.
Second approaches (north/south/west): not needed — no east approach failed, so none were run.
Evidence: res-120-1..6.json, poll-F-GAME-120-*.jsonl, trace-F-GAME-120-*.json, shots/f120-*.png.

## F-GAME-47-SPOT — VERDICT — HOLDS (legs a, b); lights leg not verdicted (Will-only); leg c not re-run
Build 1853. One boot (run 1): tune 168 at spawn (8.5,18,8.5) -> toast "A rift opens — The Workshop waits beyond it. Walk through." -> walk into ring and -x bore -> 
- (a) realm `workshop`, pos (6.44,15,9.92), toast "The Workshop — two crafting tables, and the work as you left it. The ring home stands before you.", 0 monsters. Same as 1809.
- (b) return ring standing in the Workshop at (10.90, 6.10) feetY 14, dest nova; fox stood in it (10.88,15,5.79) and walked the +x bore; landed in `nova` at (11.97,17,8.5), toast "The telling door. Leave an idea for the world — the world listens, and answers by changing." (on 1809 the landing toast was "Nova Prime! Home Base and safety…"; the telling-door toast is the one round 1 recorded as replacing the arrival line). Observation, not a verdict.
Evidence: res-47-1.json, poll-F-GAME-47-1.jsonl, trace-F-GAME-47-1.json, shots/f47-1-*.png.
