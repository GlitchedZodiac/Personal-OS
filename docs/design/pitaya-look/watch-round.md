# Pitaya Look — the watch round

**Status: started 1 December 2026. Michael picked direction B, "colour
first", the same day. Fifteen boards are drawn in it, including walking and
hiking on the map. On 2 December he named the three figures he cares about
most (calories, heart rate and steps) and they were put on every workout
face, and the heart became one shared piece on all of them. Nothing is
built.**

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

## Drawn in B: fifteen boards

All at twice the size of his watch. The clocks tick in Play, and the links
between screens work there.

**Changed on 1 December from Michael's notes on the canvas**

- "some of these kind of begin to overflow - like treadmill for example":
  Home went from three tiles in a row to two, and it scrolls. The cause was
  the watch's own type rule, not only the tile width. `Theme.r3TypeSize`
  (`ios/Shared/Theme.swift`) enlarges any text drawn under 24 px to about
  12 points, so small labels shipped bigger than drawn. **Every board now
  uses 24 px as its smallest text**, which is the size the watch shows.
- "lets add noise and vibrating to Emoms to alert that the minute is almost
  up - a countdown from 5": drawn as its own board. The feature is queued in
  `docs/deferred-items.md`.
- He asked for walking and hiking with "real map surfaces like we already
  have counting elevation and some sense of 3D view", and a heart with "a
  heartbeat monitor": four boards, in the Outdoors section below.

**Changed on 2 December from Michael's notes**

- On the heart in the Rounds heart-rate chip: "this is what I also think
  should be animated". The heart now beats on Rounds, EMOM and Freestyle, as
  it already did on the outdoor boards. The watch does this today
  (`BeatingHeart`, `Components.swift`); the first drawing had it frozen. It
  stays still on the wrist-down board, as it does on the watch when the
  screen dims.
- "calorie burn should be on every screen btw somewhere - this along my
  heart and steps are what I care most about so generally without taking out
  the other useful informtion we need them to be presentwhere applicable".
  **The rule for this round: heart rate and calories are on every workout
  face. Steps are on every face where he travels on foot, on Freestyle and
  on the summary. Nothing leaves a face to make room.** Where each one sits
  is in "The three figures" below.
- He asked whether he could "zoom out and see the map around me". Answered
  and proposed, not drawn. See "Not drawn yet".
- On the heart cell of the walk face: "is there any reason why this one
  shouldn't just be the global one for zones for every surface andworkout? I
  feel like this is the more accurate and clean representation", then in
  chat: "with the moving heart rate obvioulsy". **The heart is now one piece
  on every workout face: the beating heart, the number, the moving heartbeat
  line, and the zone.** See "The heart piece" below.

**Before a workout**

| Screen | What it shows |
|---|---|
| Home | The ring with workouts this week, calories and active time beside it, then tiles two in a row with icon and name: Routines, Freestyle, Walk, Rope, Hike, Treadmill, Trail run, Weights, and a Settings row under them. Four tiles show at rest; it scrolls for the others, and the tiles fade as they pass under the clock. |
| Home, scrolled down | The same screen at the bottom of its scroll, so the last tiles and Settings can be seen without Play. |
| A routine, before it starts | Its name, rounds and length, a strip of the weight for each round (16, 20, 24 kg), the moves, a "Raise ready" chip naming which lifts go up, and Start. |

**During**

| Screen | What it shows |
|---|---|
| Rounds | The round at the top, the clock inside the ring with the weight under it, the move, its reps and which move of the round it is, the heart piece (heart rate, moving line, zone), calories beside it, and a white Done button that steps to the next move (it works in Play). |
| An EMOM minute, then a walk | The minute of the EMOM, the seconds left inside the ring, the move with reps and weight, the heart piece and calories as two cells, and a two-part bar showing where he is in the whole routine: "EMOM 20" then "Walk 20". This is the mixed-part routine he asked for. |
| EMOM, the last five seconds | The seconds become one big number counting 5 to 1, the ring turns pale coral and pulses once a second, the heart piece and calories stay where they are, and the line under the move reads "Next: Row". The watch ticks and taps the wrist each second. In Play the EMOM board reaches this after about 18 seconds. |
| Freestyle | The clock in the ring, then the heart piece (which carries the zone), calories and steps as three cells, End, and a white mic button to say what he is doing. |
| End, pause, lock | Reached by a swipe. Four big tiles: End, Pause, Lock, Repeat set. |
| Wrist down | Black. A thin ring, the clock, the weight, the move and the reps, then heart rate and calories in grey. The heart does not beat here. |

**Outdoors: walking and hiking**

| Screen | What it shows |
|---|---|
| A walk, on the map | The map tilted away from him, streets and a park, his walk as a pink line with a ring where he started and a pulsing dot where he is. Over it: "Walk", a GPS dot, distance as the big number, the time with calories under it, then pace, climb, steps, and the heart piece. |
| A hike, on the map | The same face on hill country: contour rings, forest, a river, his track in pink, and the saved trail ahead as white dashes up to a flag at the top. The time with calories under it, then pace, climb ("+312 m up"), steps and the heart piece. |
| The climb in 3D | One swipe over. His track drawn as a ribbon that rises with the height he has gained, standing on a grid, turning slowly so the depth reads. Bright where he has walked, dashed to the flag. Under it: climb so far, height now, and with a saved trail "190 m to the top" and "2.1 km to go". One line at the bottom: the heart piece laid flat, calories, steps. |
| Heart | One more swipe. A beating heart, heart rate as the big number, a heartbeat line moving at the pace of his heart, his zone with the time spent in it, calories and steps. |

Stated plainly, because the canvas is a picture:

- **The map on the boards is a drawing that stands in for Apple's map**, the
  one the watch already shows. The track, the saved trail, the GPS dot and
  the figures are the real parts.
- **Tilt.** Apple's map can be shown tilted on a watch. Whether it then
  draws real hills in 3D on a watch is not tested. Today's map is set flat
  on purpose (`LiveMapPage.swift`, `.standard(elevation: .flat)`).
- **The 3D climb needs no map.** It can be drawn from the GPS and height
  samples the watch already records, so it would work with no signal.
- **The heartbeat line is an animation paced by heart rate.** It is not a
  medical trace and must never be described as one.
- **Sound and tap in the EMOM countdown:** on a watch a tap normally comes
  with a short tone, and Silent Mode keeps the tap and drops the tone. That
  is stated from the platform, not tested on his watch.

**After**

| Screen | What it shows |
|---|---|
| The summary | "Saved", minutes in the ring split hard and easy, calories, average heart rate, steps, one line of change against last week ("+6% lifted vs last week"), the five zones as a bar that fits its card, and Done. |
| Which routine was this? | After a Freestyle: the two most likely routines, "Say a new one", and "None, keep it as Freestyle". |

**The three figures** (his rule, 2 December: calories, heart rate, steps)

| Face | Heart rate | Calories | Steps |
|---|---|---|---|
| Rounds | The heart piece | Cell. New on this face. | Not on it. His call. |
| EMOM, both states | The heart piece | Cell. New on this face. | Not on it. His call. |
| Freestyle | The heart piece | Cell | Cell. New, see below. |
| Wrist down | Grey, still. New. | Grey. New. | Not on it |
| A walk, a hike, on the map | The heart piece | Under the time | A cell |
| The climb in 3D | The heart piece, laid flat | Bottom line | Bottom line |
| Heart | The heart piece at full size | A cell | A cell |
| The summary | The average | Yes | Yes. New after a routine. |
| Home | No | This week's total | No |
| A routine before it starts; end, pause, lock; "Which routine was this?" | No | No | No |

What the watch does today, read from the code on 2 December:

- **Calories are measured in every workout** (`WorkoutRecorder.activeCalories`)
  but the routine runner does not show them (`SequenceViews.swift`). Putting
  them on Rounds and EMOM is a display change.
- **Live steps run only for walk, treadmill, run and hike.** The step counter
  starts for those kinds alone (`WorkoutRecorder.swift`,
  `WorkoutKind.countsSteps`). An earlier round chose that on purpose: "a
  kettlebell session shows effort numbers instead". So steps on Freestyle,
  and steps on the summary after a routine, need the step counter turned on
  for those kinds. Its battery cost is not measured.
- **Wrist down today** shows the round, the clock and the move, updated once
  a second. Heart rate and calories there are new. Once a second is enough
  for two numbers.
- **There is no steps icon in the adopted set.** The walk shoe stands in for
  steps on Freestyle, the climb and the summary. His to OK, or a steps icon
  gets drawn in the same style.
- Steps above 9,999 are written short ("12.4k") where the space is narrow.

**The heart piece** (his rule, 2 December: one heart display for every
surface and every workout)

The same parts in the same order everywhere: the beating heart, the
heart-rate number, the moving heartbeat line, and the zone written "Z1" to
"Z5".

| Face | How it sits |
|---|---|
| Rounds, EMOM (both states), Freestyle | A cell: heart and number on top, line and zone under. |
| A walk, a hike, on the map | The same cell, last in the row of four. |
| The climb in 3D | Laid flat on the one-line strip: heart, number, line, zone. |
| Heart | The same piece at full size: the big number, the big line, "Zone 2". |
| Wrist down | The still form: heart and number in grey. No line, no zone. |

- **The zone tag stays. Michael's ruling, 2 December: "Keep it".** It was
  an addition: the cell he pointed
  at had no zone. The piece replaced the "Zone 4" label on Rounds and the
  "Zone 3" inside the Freestyle ring, so the zone moved into the piece
  rather than leaving those faces. On EMOM and on the walk and hike faces
  the tag is new. "Z4" is how the watch writes the zone today
  (`ZoneChipStack`, `Components.swift`): in the header of the metrics page,
  on the jump rope face and on the effort page. The routine runner shows no
  zone today (`SequenceViews.swift`).
- **It is the same reading, not a more accurate one.** The line is drawn
  from the heart-rate number and moves in time with it. It is not a trace of
  the heartbeat and must never be described as one.
- **Wrist down.** The dimmed screen redraws once a second, so the line
  cannot move there. The piece falls back to the still number.
- **Battery.** The line now moves on every workout face. Its cost on the
  watch is not measured. The heart already beats on these faces today
  (`BeatingHeart`), so this is more drawing, not a new sensor.
- **To build it:** one shared view beside `BeatingHeart` that takes heart
  rate and zone, used by every workout face. Design only for now.

**Held to the repo's watch floor** (`CLAUDE.md`, "Watch legibility floor")

- Every tap area is at least 38 points. Two were not when first drawn and
  were fixed before this was written: the choices on "Which routine was
  this?" (31 points) and the back control on the routine screen (14 points,
  now 32, the floor for a control in the header).
- The smallest text is 24 px on the canvas, which is 12 points on the
  watch. The floor is 7. Nothing is drawn smaller, because the watch would
  enlarge it anyway and the layout would no longer hold.

**Checked** in a browser at half canvas size, which is the watch's real
size, and each new board in Play: every screen fits, nothing is cut by the
rounded corners, Home scrolls to Settings, the EMOM countdown appears, the
map tilts and the heartbeat line moves. **Not checked** on a watch, at
41 mm, in sunlight, or for battery. A slowly turning 3D drawing and a
moving line both cost battery; that is a build question, not answered here.
On 2 December the eight changed boards were checked the same way. The
beating heart was confirmed by comparing screenshots taken a fraction of a
second apart: the heart is a different size in each. Later that day the
seven boards that carry the heart piece were checked the same way, and the
moving line was confirmed by the same comparison.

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
| Trail run | Kept, a tile (added 1 December; Home scrolls to it). |
| Free session (free weights, with plate steps) | Kept, a tile named "Weights" (added 1 December). The name is his to confirm. |
| Settings link | Kept, a row at the bottom of Home (added 1 December). |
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
| EMOM: the minute, the seconds, the move, heart rate | Kept. Heart rate moved from under the seconds to the heart piece (2 December). |
| — | New: calories on the Rounds and EMOM faces (2 December). |
| — | New: the moving heartbeat line and the zone ("Z4") on the Rounds and EMOM faces, inside the heart piece (2 December). The routine runner shows no zone today. |
| EMOM: a "next" line under the move | Changed: "Next: Row" shows in the last five seconds only. Whether it should show all minute is open. |
| — | New: the five-second countdown with a tick and a tap (queued in `docs/deferred-items.md`). |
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
| Heart rate as the big number, in the zone's colour | Changed: the clock is the big number, heart rate is in the heart piece. The zone's colour on the number is not drawn. His to react to. |
| The zone he is in, as a chip with the zone's name | Changed: "Z3" inside the heart piece (2 December). **The zone's name is not shown. Open.** |
| **The log chip** ("3 logged ›") that opens what he has said, with undo | **Open. Not drawn.** |
| The banner after speaking, with Undo | Voice; not drawn. |
| A second page with the effort chart | Not drawn. |
| No pause | The drawn swipe page would add Pause to Freestyle. New; his to confirm. |
| — | New: steps (2 December). The watch does not count steps in a Freestyle today. |

**After**

| Today | In the drawing |
|---|---|
| **Review first: Save workout, or Discard (with a confirm)** | **Open. The drawing shows the screen after saving.** |
| "Saved" and Done | Kept. |
| Time, calories, average heart rate | Kept. |
| Steps, only after a walk, treadmill, run or hike, below the first screen | Changed: on the first screen (2 December). After a routine it needs the step counter on. |
| Each figure against the last run of the same routine | Changed: one line against last week, as he asked for on the phone. Open. |
| The zones bar | Kept, and it now fits its card. |
| Streak, and the sync line (syncing, synced, queued, error) | Open. Not drawn. |
| Rounds, weight lifted, distance, steps, the jump count and its edit, the voice card, record and progression cards, the EMOM minute-by-minute strip | Open. They sit below the first screen today; the scroll is not drawn. |
| Recovery (heart rate falling over a minute), "save this track?" | Not drawn. |
| — | New: "Which routine was this?" after a Freestyle. It comes after Save. |

**Outdoors: walk and hike** (read before drawing, from `LiveMapPage.swift`,
`TrailPage.swift` and `BeatingHeart` in `Components.swift`; today an outdoor
workout has five pages: metrics, live map, trail stats, effort, controls)

| Today | In the drawing |
|---|---|
| Apple's map, flat, north up, sized so the whole route stays in view | Changed: tilted. Whether the whole route stays in view when tilted, and north up or heading up, are open. |
| The route as a glowing line, a ring at the start, a pulsing dot at his position | Kept. |
| The saved trail as a faint dashed line | Kept, as white dashes, with a flag at the top. |
| Black fades at the top and bottom of the map | Changed: berry. |
| Header: the kind, or "PAUSED"; a GPS pill reading GPS, SEARCHING or NO GPS | Kind and GPS dot kept. **The paused, searching and no-signal states are not drawn. Open.** |
| Distance as the big number | Kept. |
| Calories beside the distance | Kept, under the time (2 December). Also on the heart page. |
| Four figures in a row: pace now, climb, steps, heart rate | Kept: all four, on both faces (2 December). |
| The climb figure flashes at every 100 m gained | A moment; not drawn. |
| Wrist down or offline: contour lines, the route, distance and pace | **Not drawn. Open.** |
| Trail stats page: a small box with three contour lines and the live track, and "ACQUIRING" before the first fix | Changed: the 3D climb replaces the box. The acquiring state is not drawn. Open. |
| Trail stats: distance and climb as the two big numbers | Climb is the big number on the 3D page; distance is on the map face. |
| Trail stats: **average pace** | **Open. The drawn faces show one pace and do not say whether it is now or average.** |
| Trail stats: heart rate, calories, steps | Kept: one line under the 3D climb (2 December). Also on the map face and the heart page. |
| Trail stats: the zone 2 card ("1:24 in zone 2 · 63% of the hike") | Kept, on the heart page. |
| Trail stats header: a zone chip | Kept: the zone is in the heart piece on the map face and the climb (2 December). Also on the heart page. |
| The heart beats at his heart rate, glows from zone 3, changes colour in zone 5, and freezes when the screen dims | Beating kept. The zone states and the dimmed state are not drawn. Open. |
| The metrics page and the effort page | Not redrawn; they stay as they are. Whether the heart page replaces the effort page is his call. |
| A smaller layout for 41 mm | Not drawn. |
| — | New: the time on the map face; the heartbeat line; height now; "to the top" and "to go" with a saved trail; the 3D climb. All queued. |

## Not drawn yet

- The rest between rounds, and the 3 · 2 · 1 countdown.
- The routine list behind the Routines tile.
- **A face of its own for each kind** (his ask, 1 December: "something to
  determine the difference"). Next: jump rope (the count and the rounds) and
  weights (logging a set, and the weight dial). Treadmill and trail run
  after them. The beating heart with its line travels across all of them.
- **The look-around map** (his ask, 1 December: "zoom out and see the map
  around me"). Proposed: tap the map and it opens full screen, the crown
  zooms, a drag moves it, one button brings it back to him. The workout
  keeps recording. Today the map is locked on purpose (`LiveMapPage.swift`,
  `interactionModes: []`) and the crown turns the workout's pages, which is
  why it needs a full-screen mode of its own. Whether the wider map loads
  with no signal is not tested. Waiting on his yes.
- Outdoors: paused, searching and no signal; wrist down; the hike menu.
- Voice: the mic, the log, the confirm cards, and making a routine by voice.
- Save or discard, the rest of the summary, recovery, "save this track?".
- The readiness screen.
- Settings (with the bell rack) and pairing.
- The four complications.
- The moments: a zone change, a split, a record, halfway, "Still training?".
- The "you've been away" reminder.
- The same screens at 41 mm.

## For Michael to rule on

1. **Home.** Drawn on 1 December with all eight kinds and Settings, two in
   a row, scrolling. His to confirm: the order of the tiles, and the name
   "Weights". The readiness check still has no way in.
2. Deeper berry panels, as drawn, or the frosted white he first saw.
3. The "soon" tiles for Spirit and Sleep: gone, as drawn?
4. Freestyle: the clock as the big number, as drawn, or heart rate as today.
5. Steps on the kettlebell faces (Rounds and EMOM)? Today the watch leaves
   them out on purpose. They are drawn on Freestyle and the summary.
6. The look-around map: draw it?
7. Jump rope and weights faces next?
8. The walk shoe as the sign for steps, or a steps icon of its own.
9. The zone tag ("Z1" to "Z5") inside the heart piece: keep it, or drop it.
   **Ruled 2 December: "Keep it".** The zone stays in the piece on every
   workout face.
