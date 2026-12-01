# Pitaya Look — the watch round

**Status: started 1 December 2026. Michael picked direction B, "colour
first", the same day. Nine screens are drawn in it. Nothing is built.**

Michael, 1 December 2026: "lets work on the watch surface properly both
features and visual upgrades so it fits the watch face properly and then
we'll upgrade the app in one sweep". Earlier, on the watch: "too much black
and needs more vibrancy", "clean it up a bit".

- **Watch canvas (private to Michael):** https://claude.ai/artifact/D2QEESN7ZRMcagx1j6VM9D
- **Drawn for:** his watch, a Series 8, 45 mm, 198 × 242 points
  (`docs/state.md` names the model), at twice size. Every number is invented.
- **Uses:** the brand kit and the adopted icons in [`icons/`](icons/).

## The watch today, read from the code

**How it looks**

- Black behind every screen, dark grey cards, pink accents.
- The old fonts (Familjen Grotesk, Instrument Sans), its own older icons and
  the diamond mark, all of which the approved look replaces.
- Home is four tiles, and three of them say "soon": Spirit, Sleep, Journal.
  Journal has since been cut.

**What it can do**

- Start a routine, a Freestyle, jump rope, a walk, the treadmill, a trail
  run, a hike on a saved trail, or a free weights session.
- Run a routine: EMOM has its own clock; straight sets, tabata and circuits
  share one tap-through runner.
- Record heart rate, zones, calories, steps, cadence, climb and GPS, then
  show a summary, heart-rate recovery, and "save this track?".
- Log a set, a weight or food by voice. (Weight and food wait in a queue on
  the watch: the server has nowhere to receive them yet.)
- Four complications for the watch face: streak, Zone 2 minutes, a line of
  text, and "due today".

**What it cannot do, against what he asked for**

- Oxygen and temperature: nothing on the watch reads them. The iPhone reads
  the day's values.
- A routine made of different parts (EMOM, then a walk), or a weight that
  rises round by round.
- Make a routine by speaking to the watch.
- Say which routine a Freestyle was.
- Show the workout live on the phone.

**Where it does not fit, from the code** (not yet checked on a wrist)

- Layouts are sized for 45 mm with one exception for 41 mm, in two files.
  There is no handling for the larger watches.
- Tap targets under the 38-point floor: the PIN keys and jump-count keys
  (31 points), the weight pills, the exercise picker, the Settings link on
  Home, the bell-rack slots.
- Text under the 7-point floor in three places on the Summary.
- A bug: the Summary's zones bar is drawn 204 points wide, wider than its
  card on any watch, and is cut off.
- When the wrist is down (Always-On), these screens are not dimmed: the
  tap-through routine runner, the main workout numbers, the controls, the
  Summary, Recovery and "save this track?". The EMOM runner, Freestyle,
  jump rope, the map and the effort page are.
- A "Double Tap" lesson teaches a gesture his Series 8 does not have.

## Proposed scope

**The look: every screen redrawn to the kit, at his real size**

1. Home and the workout picker, as one screen of big tiles. No "soon" tiles.
2. A routine before it starts: its parts, today's weights.
3. During a workout: a routine (rounds, an EMOM minute, a timed part such as
   a walk), Freestyle, outdoors, jump rope.
4. Logging a set, and the weight dial.
5. End, pause, lock.
6. After: the summary, recovery, save the track.
7. Voice: the mic, the log, the confirm cards.
8. Settings and pairing.
9. The four complications.
10. The moments (zone change, split, record) and the wrist-down state.

**Features to draw in.** Each is a build of its own and several need the
server first; all are queued in `docs/deferred-items.md`.

- A routine of mixed parts, run part by part on the watch.
- "Which routine was this?" at the end of a Freestyle.
- Making a routine by speaking to the watch.
- The "you've been away" reminder that offers a routine to start.
- The phone following along live (nothing to draw on the watch).

**Fixes that go in whatever direction he picks:** the tap targets, the text
floor, the zones bar, the wrist-down state on four screens, and removing the
Double Tap lesson for his model.

**Not possible as asked:** temperature and oxygen during a workout. Apple
measures wrist temperature only during sleep and gives oxygen as occasional
readings, so the session page shows the day's values.

## The direction: B, colour first

Two directions were drawn on Home and a running workout. Michael,
1 December 2026: **"B, colour first"**.

| | A · black with colour (not chosen) | B · colour first (chosen) |
|---|---|---|
| Background | Black, as the watch is built for | The dragonfruit-to-plum colour, edge to edge |
| Where the colour is | A bold card with the ring, and solid tiles | Everywhere; tiles and chips are panels on the colour |
| Wrist down | Stays as it is, dimmed | Goes to black: a thin ring, the clock and the move |
| Cost | Least battery | More battery on this kind of screen |

A's boards are deleted from the canvas.

**One change made after his pick, and told to him.** B was first drawn with
frosted white panels. White labels on frosted white measured about 4 to 1,
under the 4.5 to 1 needed for text this size, so the panels are now a deeper
berry (a dark plum at 30%). The colour still runs edge to edge; the tiles
read as darker shapes on it instead of lighter ones. He can ask for the
frosted version back.

**What B is made of**

- The same two-tone ring as the phone, white and pale coral, with a glow.
- One white button per screen for the main action (Start, End, Done), with
  dragonfruit text.
- Space Grotesk for numbers and names, Inter for labels.
- The adopted icons from [`icons/`](icons/).

## Drawn in B: nine screens

All at twice the size of his watch. The clocks tick in Play, and the links
between screens work there.

**Before a workout**

| Screen | What it shows |
|---|---|
| Home | The ring with workouts this week, calories and active time beside it, then six tiles with icon and name: Routines, Freestyle, Walk, Rope, Treadmill, Hike. Fits without scrolling. |
| A routine, before it starts | Its name, rounds and length, a strip of the weight for each round (16, 20, 24 kg), the moves, a "Raise ready" chip naming which lifts go up, and Start. |

**During**

| Screen | What it shows |
|---|---|
| Rounds | The round at the top, the clock inside the ring with the weight under it, the move, its reps and which move of the round it is, heart rate with the zone, and a white Done button that steps to the next move (it works in Play). |
| An EMOM minute, then a walk | The minute of the EMOM, the seconds left inside the ring with heart rate under it, the move with reps and weight, and a two-part bar showing where he is in the whole routine: "EMOM 20" then "Walk 20". This is the mixed-part routine he asked for. |
| Freestyle | The clock in the ring with the zone, heart rate and calories, End, and a white mic button to say what he is doing. |
| End, pause, lock | Reached by a swipe. Four big tiles: End, Pause, Lock, Repeat set. |
| Wrist down | Black. A thin ring, the clock, the weight, the move and the reps. Nothing else. |

**After**

| Screen | What it shows |
|---|---|
| The summary | "Saved", minutes in the ring split hard and easy, calories, average heart rate, one line of change against last week ("+6% lifted vs last week"), the five zones as a bar that fits its card, and Done. |
| Which routine was this? | After a Freestyle: the two most likely routines, "Say a new one", and "None, keep it as Freestyle". |

**Held to the repo's watch floor** (`CLAUDE.md`, "Watch legibility floor")

- Every tap area is at least 38 points. Two were not when first drawn and
  were fixed before this was written: the choices on "Which routine was
  this?" (31 points) and the back control on the routine screen (14 points,
  now 32, the floor for a control in the header).
- The smallest text is 8.5 points, the word under the ring on Home; labels
  are 10 points and up. The floor is 7.

**Checked** in a browser at half canvas size, which is the watch's real
size: every screen fits, nothing is cut by the rounded corners. **Not
checked** on a watch, at 41 mm, in sunlight, or for battery.

**Drawn by hand, not from the icon set:** pause, stop, lock, play and the
back arrow. The adopted set has none of them. They are plain shapes for now
and need his OK, or a pass in the same style as the other 43.

## Where today's abilities went

Read from the watch code on 1 December 2026, screen by screen, after the
nine boards were drawn. The rule: nothing the watch can do today leaves
without Michael saying so. "Open" means the drawing does not show it yet and
it stays in the app until he rules.

**Home** (today: a header, seven day ticks, one Workouts tile, three "soon"
tiles, a Settings link; the Workouts tile opens a list of eight rows)

| Today | In the drawing |
|---|---|
| Home → Workouts → a list, two taps to start | Merged: Home is the list, one tap. |
| Freestyle, Jump rope, Walk, Treadmill, Hike | Kept, a tile each. |
| Kettlebell routines and Weight Training routines, two rows | Merged into one Routines tile. The list it opens is not drawn. |
| **Trail run** | **Open. No tile.** |
| **Free session** (free weights, with plate steps) | **Open. No tile.** |
| **Settings** link | **Open. Not on the drawn Home.** |
| **Readiness chip** (ready / easy / rough) and its screen: HRV, resting heart rate, sleep | **Open. Not on the drawn Home.** |
| The Workouts tile's line: "✓ 3:42pm", or "due · the routine" | Open. A routine that is due today is not shown. |
| Seven day ticks and "3 of 5 this week" | Changed: the ring counts workouts this week. Which days is no longer shown. |
| Each row's small line (last run's distance, last rope protocol, counts) | Open. |
| Spirit and Sleep tiles that say "soon" | Removed in the drawing. They do nothing today. His to confirm. |
| Journal tile that says "soon" | Removed. Journal was cut by Michael on 14 November. |

**A routine before it starts**

| Today | In the drawing |
|---|---|
| Name, length, kind | Kept. |
| Every step with its reps, seconds and weight | Changed: the moves are named in one line, without reps. Open. |
| **Tap a weight to change today's weight with the crown** | **Open. The weight strip is drawn; changing a weight is not.** |
| Start, then a 3 · 2 · 1 countdown | Start kept. The countdown is not drawn. |
| A one-line hint ("Tap Done after each move") | Not drawn. |
| — | New: weight per round, and "Raise ready" (both need the features queued in `docs/deferred-items.md`). |

**While a routine runs**

| Today | In the drawing |
|---|---|
| Tap-through runner: round, step, reps, move, weight, heart rate, **Done** | Kept. Done was missing from the first drawing and was added after this read. |
| **Rest between rounds**: a ring, the seconds, what is next, **Skip** | Open. Not drawn. |
| EMOM: the minute, the seconds, the move, heart rate | Kept. |
| EMOM: a "next" line under the move | Open. Not drawn. |
| EMOM: mark a move done early, by Double Tap only | His Series 8 has no Double Tap, so he cannot reach this today. Open. |
| The flash at each minute, "halfway", and "Still training?" (keep going, or end) | Moments; not drawn. |

**End, pause, lock**

| Today | In the drawing |
|---|---|
| End, Pause or Resume, Lock | Kept. |
| Repeat set, in a free weights session only | Kept. Drawn on the one board; it shows only in that kind of session. |

**Freestyle**

| Today | In the drawing |
|---|---|
| End, the mic | Kept. |
| Heart rate as the big number, in the zone's colour | Changed: the clock is the big number, heart rate is a chip. His to react to. |
| **The log chip** ("3 logged ›") that opens what he has said, with undo | **Open. Not drawn.** |
| The banner after speaking, with Undo | Voice; not drawn. |
| A second page with the effort chart | Not drawn. |
| No pause | The drawn swipe page would add Pause to Freestyle. New; his to confirm. |

**After**

| Today | In the drawing |
|---|---|
| **Review first: Save workout, or Discard (with a confirm)** | **Open. The drawing shows the screen after saving.** |
| "Saved" and Done | Kept. |
| Time, calories, average heart rate | Kept. |
| Each figure against the last run of the same routine | Changed: one line against last week, as he asked for on the phone. Open. |
| The zones bar | Kept, and it now fits its card. |
| Streak, and the sync line (syncing, synced, queued, error) | Open. Not drawn. |
| Rounds, weight lifted, distance, steps, the jump count and its edit, the voice card, record and progression cards, the EMOM minute-by-minute strip | Open. They sit below the first screen today; the scroll is not drawn. |
| Recovery (heart rate falling over a minute), "save this track?" | Not drawn. |
| — | New: "Which routine was this?" after a Freestyle. It comes after Save. |

## Not drawn yet

- The rest between rounds, and the 3 · 2 · 1 countdown.
- The routine list behind the Routines tile.
- Logging a set, and the weight dial.
- Outdoors: the map, a saved trail, pace and climb; the hike menu.
- Jump rope and its setup.
- Voice: the mic, the log, the confirm cards, and making a routine by voice.
- Save or discard, the rest of the summary, recovery, "save this track?".
- The readiness screen.
- Settings (with the bell rack) and pairing.
- The four complications.
- The moments: a zone change, a split, a record, halfway, "Still training?".
- The "you've been away" reminder.
- The same screens at 41 mm.

## For Michael to rule on

1. **Home.** The watch starts eight kinds of workout and the drawing has six
   tiles. Trail run and Free weights have no tile, and Settings and the
   readiness check have no way in. Proposed: Home scrolls, with a third row
   under the six.
2. Deeper berry panels, as drawn, or the frosted white he first saw.
3. The "soon" tiles for Spirit and Sleep: gone, as drawn?
4. Freestyle: the clock as the big number, as drawn, or heart rate as today.
