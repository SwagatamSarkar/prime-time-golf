# v0.16 to v0.20 (and the Step 7 tooling): hand-play checklist

For Sego. Play the production build on a laptop and, if you can, a real phone (`npm run build && npm run preview`, not the dev server, for anything about frame rate). Everything below was only checked in an emulator or on software GL.

Result key: yes / no / unsure, plus a note.

| # | What to look for | Result |
| --- | --- | --- |
| 1 | **Splash:** the opening flight is vivid (not washed out or greyed over). The title is easy to read. | |
| 2 | **Backdrops** on every course: do the far hills, mountains, mesas and coast look like places, or like blobs? Which are worst? (A scenery pass is planned.) | |
| 3 | **City courses** (Liberty Heights, Kingsbridge Old Town): the skyline and old town read well at a distance; the low belt of land hides their feet. | |
| 4 | **Screen finish and rim light** (desktop, Standard tier): the bloom, contrast and vignette look good, not harsh. Frame rate with and without `?post=0`: ___ fps. | |
| 5 | **Auto quality:** on a slow machine it steps down; does it ever step back up and stay there? | |
| 6 | **Phone:** every button reachable, no overlaps, the swing button feels right, the safe-area insets clear the notch. 844x390 and portrait. | |
| 7 | **Timed tap:** is the window fair on Easy, Standard and Pro? | |
| 8 | **Settings:** yards, left-handed golfer, colour-blind palette (ideally with someone who is colour blind), reduced motion. | |
| 9 | **Rain and mist:** the look and the rain sound. | |
| 10 | **Hole in one, a won tournament, a finished season:** the cards and the unlocks. | |
| 11 | **Majors season rivals:** too strong, too weak, or right? (`tools/balance.mjs` is a first look from scripted players only.) | |
| 12 | **Bug report:** Help, Copy bug report, then `pbpaste \| node tools/replay.mjs -` gives MATCH. | |

**Still owed:** your hand play of v0.16.0 to v0.20.0, a clearer sky than the overcast photographs, and the splash's brief pause every 26 s when it builds the next hole.
