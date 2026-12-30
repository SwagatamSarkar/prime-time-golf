# Balance report (first run, Dec 22, 2026)

> **Dec 30, 2026 (0.29.1):** the women's Majors rivals are now 0.7 of a stroke a round better, matching the gap the scripted player showed between the tours (`tools/golferbalance.mjs`, 240 rounds a golfer, Standard). The report below is older.

From `tools/balance.mjs` at v0.20.0 (8 rounds per course and difficulty, six holes each). Nothing was tuned. Two scripted players:
- **caddie:** follows the in-game caddie exactly, with a perfect timed tap.
- **human:** the caddie's advice with errors (timed tap spread 0.25 of the bar, power off by about 4%, putts 8%). **This is an invented stand-in, not a measured player**, so read its numbers as direction only.

Scores are strokes against par over six holes (a pick-up counts as par + 4). With 8 rounds a cell has a spread of about plus or minus 1 stroke, so small gaps mean nothing.

## Findings
1. **Pro is broken for the caddie's putting.** On Pro the caddie player finishes +16 to +23 over par and picks up on 4 to 6 of 6 holes, while the Pro rivals average about 0. A traced hole shows why: from 1.0 m the caddie suggests 17% power and the ball rolls 5.2 m past the cup. The greens are faster on Pro (green speed 0.72) and the caddie's putt power does not allow for it. This is advice only (the sim is fine), but anyone using the caddie on Pro will three- and four-putt. Decision needed: fix the caddie's putt power for Pro (it lives in `sim.js`, so it changes the balance baseline, not the fingerprints of shots), or leave it.
2. **The caddie beats all seven rivals on Standard on 6 of 10 courses** (best rival is +0.07 to +0.64 over par; the caddie is -2.5 to +0.1 there). It finishes 3rd on Palm Cove and 6th to 7th on Sea Cliffs, Liberty Heights and Kingsbridge Old Town. A player with perfect timing and the caddie wins the Majors season; a human-like player is last or second to last everywhere. Whether the rivals are too weak depends on how good a real player is, which only your hand play can say.
3. **The rivals never beat par on Standard** (best +0.07 on the easiest courses) but do on Pro (down to -0.7). The top rival is far weaker than a good player on most courses.
4. **The two city courses and Sea Cliffs are the hardest** for the caddie on Standard: +2.1 to +3.1, against about -2.5 to +0.9 on the others. Per hole:
   - Liberty Heights hole 5 (par 4, 320 m) averages +2.5.
   - Kingsbridge Old Town hole 5 (par 4, 310 m) averages +3.1.
   - Sea Cliffs hole 2 (par 3, 150 m) averages +2.9.
   - Cedar Ridge hole 4 (par 3, 125 m) averages +2.6.
   These look like forced carries or tight targets the caddie handles badly. Whether a person finds them hard or unfair needs a look.
5. **Easy holes:** the first holes on most courses are short par 4s (285 to 310 m) that average 0.6 to 1.1 under par for the caddie; they are drivable. Alpine Meadows is the easiest course (about -2.5).
6. **Easy and Standard** differ little for the caddie (it is already near its limit), but for the human player Easy is clearly kinder on most courses (for example Desert +1.5 against +3.1).

## What I did not do
No tuning. Changing a course, a rival or the caddie changes `tools/fingerprints.baseline.json` or this baseline; each needs your decision and a note in the commit.
