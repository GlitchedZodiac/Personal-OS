# Pitaya Look — the watch round

**Status: started 1 December 2026. Michael picked direction B, "colour
first", the same day. On 2 December he named the three figures he cares
about most (calories, heart rate and steps) and they went on every workout
face, the heart became one shared piece, and every workout tile on Home got
a face of its own; the paused and wrist-down states were drawn, and on
3 December a Resume button went on each paused face by his ruling. Later on
3 December, on his word, everything else was drawn in one batch and the
boards were joined up: 117 boards, and Play on Home walks the whole watch.
That batch is written up in [`watch-round-rest.md`](watch-round-rest.md).
Later still, on his word, "Still training?" was redrawn to ask pause or
stop, and a card for a paused walk that starts moving again was proposed:
119 boards. Sixty-nine new points wait for his ruling (items 23 to 91
below). Nothing is built.**

Michael, 1 December 2026: "lets work on the watch surface properly both
features and visual upgrades so it fits the watch face properly and then
we'll upgrade the app in one sweep". Earlier, on the watch: "too much black
and needs more vibrancy", "clean it up a bit".

- **Watch canvas (private to Michael):** https://claude.ai/artifact/D2QEESN7ZRMcagx1j6VM9D
- **Its board files, copied into the repo:** [`canvases/watch/`](canvases/watch/)
  (since 4 December; the rules are in [`canvases/README.md`](canvases/README.md)).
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

## Drawn in B: thirty-eight boards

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
- Asked which faces to draw next, he picked "Jump rope + weights". Eight
  boards, under "Jump rope" and "Weights" below. The watch code for both
  was read first; where each ability went is in "Where today's abilities
  went".
- Asked whether the watch's own jump count should show while he jumps, he
  ruled "Show it". See "The jump count on the face" below.
- Asked whether to draw the treadmill and trail run faces next: "Yes, draw
  them". Three boards, under "Treadmill and trail run" below, with the
  code read first as before.
- Asked whether to draw the paused and wrist-down states next: "Yes, draw
  them". Twelve boards, under "Paused" and "Wrist down" below. How the
  watch pauses and dims today was read from the code first.

**Changed on 3 December from Michael's answer**

- Asked whether to put a Resume button on the paused face itself: "Yes,
  add it". It is on the six paused faces as the one white button, and it
  stays on the swipe page too. Where it sits on each face, and what gives
  way to it, is under "Paused" below.
- Asked whether to keep Resume where it is drawn on each face: "Keep as
  drawn". What gives way to it on each face stands.
- Asked whether pace, steps and heart rate stay on with the wrist down on
  the map: "Keep them on". The wrist-down faces stand as drawn.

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
| End, pause, lock | Reached by a swipe. Four big tiles: End, Pause, Lock, Repeat set. In Play, a tap on Pause turns it into Resume; see "Paused" below. |
| Wrist down | Black. A thin ring, the clock, the weight, the move and the reps, then heart rate with its zone and calories in grey. The heart does not beat here. |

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

**Jump rope**

| Screen | What it shows |
|---|---|
| Rope, set it up | Intervals or Continuous, then three tiles: jump, rest, rounds. Tap one and − and + change it, five seconds a tap, or one round. Between the two buttons the watch works out the total ("20:00 total", "10:00 jumping"). Then Start. Continuous shows "No intervals. Jump until you end it." and Start. All of it works in Play. |
| A round | "Round 7 of 20" at the top, the seconds left inside the ring, the word "Jump" with "30 / 30" under it, the heart piece, calories and the watch's jump count ("~452 jumps"), and a strip of twenty marks, one for each round. In Play it runs: the jump, then the rest, then the next round, and the count climbs while he jumps. |
| The rest | The same face gone darker. The ring is soft, the word is "Rest", and the line under it names the round that is next. In the last three seconds the ring turns pale coral and pulses, and the line counts "Jump in 3". The jump count holds still. |
| No intervals | The time the rope has been turning inside the ring, "Jumping", "until you end it", the heart piece, calories and the jump count. No strip. |
| After: your own count | A keypad for the jumps he counted, the number above it, and one white key to save. In Play the keys work. |

**The jump count on the face** (his ruling, 2 December: "Show it")

- **Where it is:** the third cell beside the heart piece and calories.
  The number with "~" in front, and "jumps" under it. The "~" says it
  is the watch's guess, which is how the question was put to him
  ("marked as a guess").
- **What the number is**, read from `JumpCounter.swift`: turns of the
  rope, felt at the wrist. It counts only while a round is running, so
  it holds still at rest. The code's own list of where it goes wrong:
  trips and restarts, double unders (two turns for one jump), footwork
  that changes the wrist's rhythm, and the first and last second of a
  round.
- **It is still on trial.** The phone's trial card is unchanged, the
  watch's number is still kept apart from the count he types, and it is
  never used for a record or a total.
- **What showing it costs the trial.** The trial checks the watch
  against the number he types afterwards. Once he can see the watch's
  number while he jumps, the number he types may simply be that one,
  and the check gets weaker. Said to him on 2 December; his to weigh.
- **For the build:** today the counter hands its number over only when
  the session ends (`stop()`). Showing it live needs a way to read the
  running total during a round, about once a second. On a device with
  no motion sensor there is no number and the cell would be left out;
  that state is not drawn.
- Four digits fit the cell. That is worked out from the drawn sizes,
  not shown on a board. Past 9,999 is not drawn.

**Weights**

| Screen | What it shows |
|---|---|
| Log a set | The move, with a mic beside it. The dial: the weight as the big number, with the weights either side of it above and below, so it reads as a wheel the crown turns, 2.5 kg a click. Reps with − and +. One line that says how far he is from his best. The heart piece, calories and sets. Log set, the white button. In Play, scrolling over the weight turns the dial, and Log set counts. |
| A new best | The moment after logging a weight he has not lifted before: the number glows, a white tag reads "New best · was 42.5 kg", and Log set steps back until the tag goes. |
| Pick the move | Opened from the move's name. "My moves" first, the chosen one outlined and ticked, then "Kettlebell". Every row is full height. |

**Treadmill and trail run**

| Screen | What it shows |
|---|---|
| Treadmill | A belt drawn in depth, moving towards him, with two soft marks landing left and right as his footfalls, and "112 steps a minute" above it. Under it the same layout as a walk: distance as the big number, the time with calories under it, then pace, steps and the heart piece. No GPS dot and no climb, because it is indoors. In Play the belt moves and the numbers run. |
| A trail run, on the map | The same kind of map as a hike, hill country, with his run as the pink line and a white dot on it at each kilometre. The big number is his pace right now ("6:02", "/km now"), with the time and calories beside it. Then distance, climb, steps and the heart piece. In Play it runs, and the card below drops in when the fifth kilometre is done. |
| A kilometre done | A white card under the header for about three seconds: "Km 5", the time that kilometre took ("6:04"), and "9 s faster than average" in green with the rising arrow. The watch taps the wrist, as it does today. |

Stated plainly:

- **The belt is an animation.** It is paced by his steps a minute and his
  pace, which the watch already measures. It is not the machine's speed,
  and the watch does not know the incline.
- **Distance and pace on a treadmill are the watch's estimate** from his
  arm swing, because there is no GPS indoors. They can differ from the
  treadmill's own display. That is true today as well.
- **Both keep the pages already drawn:** the heart page one swipe over,
  and end, pause, lock. The trail run keeps the climb in 3D too.

**Paused**

| Screen | What it shows |
|---|---|
| Pause turns into Resume | The swipe page once paused. The colour is drained, the header reads "Paused · 12:40", Resume with a play mark is the white button, and End, Lock and Repeat set are quiet tiles. In Play, tap it to go back and forth. |
| Rounds, paused | "Paused · 2 of 3" at the top. The ring and the clock hold and go faint, calories go faint, the move and its reps stay, the heart piece stays bright and moving, and Resume is the white button where Done sits while running. |
| Jump rope, paused | "Paused · 7 of 20". The ring holds at the seconds left and goes faint, with "Jump" inside it under the number; Resume is the white button under the ring; calories, the jump count and the rounds strip go faint; the heart piece stays bright. |
| Weights, paused | "Paused" at the top and the colour drained. Resume is the white button at the bottom right, with Log set beside it as a quiet button, so a set can still be logged. Only calories go faint. |
| Treadmill, paused | The belt stops, the footfalls and "steps a minute" leave, distance reads "km held", pace shows dashes, and the heart piece stays bright. Resume is the white button just above the distance, over the near end of the belt. |
| A walk, paused | The map loses its colour and stops pulsing, distance reads "km held", pace shows dashes, climb and steps go faint, the heart piece stays bright, and the GPS dot stays. Resume is the white button just above the distance, over the near end of the map. |
| Trail run, paused | As the walk, with dashes as the big number and "/km held" beside them, because pace is the big number on a run. No kilometre card while paused. Resume sits in the same place as on the walk. |

Stated plainly:

- **One rule on every face.** The colour drains from berry to a warm
  grey, the top left reads "Paused" with a pause mark, and whatever has
  stopped counting goes faint. Nothing changes place, except where Resume
  needs the room (below).
- **The heart piece stays bright and keeps moving.** The watch goes on
  reading heart rate while paused (`EffortPage.swift` keeps drawing its
  trace then), so it is the one live thing on the face and he can watch
  it come down.
- **Faint is still readable.** It is white at 65%, which works out at
  4.5 to 1 or better on the drained colour. Worked out from the colours,
  not measured on a watch.
- **Resume is on the paused face** (his ruling, 3 December: "Yes, add
  it"). It is the one white button there. Pausing stays on the swipe
  page, and Resume stays there too. In Play a tap on it wakes the face:
  the colour comes back and the numbers run.
- **Where it sits, and what gives way to it.** The faces differ, so the
  place does. Rounds: where Done is, so he resumes first and then marks
  the move done. Jump rope: under the ring, where "Jump" and "30 / 30"
  sit while running; "Jump" or "Rest" moves inside the ring and
  "30 / 30" leaves until he resumes. Weights: bottom right, and Log set
  moves left and stops being the white button, though it still works.
  Treadmill, walk and trail run: just above the big number, over the
  near end of the belt or the map. On the trail run that hides about the
  first kilometre and a half of the line; his place and the latest
  stretch stay in view.
- **It meets the tap floor.** 76 px tall on the canvas, which is 38
  points on the watch. On Rounds the word is drawn a little smaller
  (30 px, not 32) to fit Done's slot.
- **A stray touch can now resume.** Today Resume is a swipe away, which
  also keeps a sleeve or a bent wrist from pressing it. On the face it
  can be pressed by accident. Lock on the swipe page turns touch off
  (`enableWaterLock`, `LiveWorkoutView.swift`) and still covers that.
  Not tried on a watch.
- **A face with rounds keeps the count in the header** ("Paused · 2 of
  3"), so the round is not lost when the word takes its place.

**Wrist down**

| Screen | What it shows |
|---|---|
| Jump rope, wrist down | Black. The round at the top, a thin ring with the seconds left and "30 / 30" inside it, "Jump", the watch's jump count, then heart rate with its zone and calories in grey. |
| Weights, wrist down | Black. The move, then the weight and reps that are set, between two thin lines, then "3 sets · 960 kg today", heart rate with its zone and calories. |
| Treadmill, wrist down | Black. The belt as still thin lines, distance as the big number, the time and calories, then pace, steps and heart rate with its zone. |
| A walk, wrist down | Black. The map as thin lines (the streets, the park) with the walk so far as a thin pink line and a ring where he is, all in the same place as with the wrist up. Then distance, the time and calories, pace, steps and heart rate. |
| Trail run, wrist down | The same, with the hills as thin rings, a pale dot at each kilometre, pace as the big number and distance in the first place under it. |

Stated plainly:

- **Once a second, and nothing moves.** The heart is still, the belt is
  still, the map does not pulse, and the moving heartbeat line leaves.
  This is the limit the watch works to today with the wrist down.
- **Things stay where they were,** so his eye finds them at a glance and
  nothing jumps when he raises his wrist.
- **Left out with the wrist down:** metres climbed, steps a minute, the
  GPS dot, the rounds strip on the rope, the weights above and below on
  the dial, and every button. They come back when he raises his wrist.
- **More stays on than today on the map.** Today the watch hides the
  whole row under the distance when dimmed. Here pace, steps and heart
  rate stay, because of his three figures. Ruled 3 December: "Keep them
  on" (item 21). What that costs in battery is still not measured.
- **The first wrist-down board** (Rounds, drawn 1 December) now shows
  the zone beside the heart rate, to match these.
- **Not measured:** battery, and wear on the screen from lines that sit
  in one place. A build question.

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
| Jump rope, every state | The heart piece | Cell | Not on it. Steps do not apply to a rope; the jump count takes the third cell. |
| Weights, both states | The heart piece. New on this face. | Cell. New on this face. | Not on it. Sets take the third cell. |
| Treadmill | The heart piece | Under the time | A cell |
| A trail run, on the map; a kilometre done | The heart piece | Under the time | A cell |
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
- **Paused and wrist down** (2 December). Paused, the heart piece stays
  bright and calories and steps go faint where they were. Wrist down,
  heart rate with its zone and calories are grey and still on every face
  drawn, and steps too on the treadmill, a walk and a trail run. Rounds,
  jump rope and weights have no steps on the face, so none wrist down.

**The heart piece** (his rule, 2 December: one heart display for every
surface and every workout)

The same parts in the same order everywhere: the beating heart, the
heart-rate number, the moving heartbeat line, and the zone written "Z1" to
"Z5".

| Face | How it sits |
|---|---|
| Rounds, EMOM (both states), Freestyle, jump rope, weights | A cell: heart and number on top, line and zone under. |
| A walk, a hike, a trail run, on the map | The same cell, last in the row of four. |
| Treadmill | The same cell, last in a row of three, a little wider. |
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
  cannot move there. The piece falls back to the still number, with the
  zone beside it as plain grey text.
- **Paused.** The piece is the one part of the face that stays bright and
  moving, because heart rate is still being read.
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
moving line was confirmed by the same comparison. The eight jump rope and
weights boards were then checked in Play: the set-up adds up (40 seconds of
rest and 19 rounds gave "22:10 total", "9:30 jumping"), the round runs into
the rest and the three-second count, Continuous starts the face with no
intervals, the keypad types and saves, scrolling turns the weight dial, a
heavier set shows the new best for about three seconds, and the Rope tile
on Home opens the set-up. The three rope faces were checked again with
the jump count on them: it climbs while the round runs (452, then 462 a
few seconds on), holds at 490 through the rest, and reads 938 on the face
with no intervals. The three treadmill and trail run boards were checked in
Play the same day: the belt and the footfalls move, the treadmill's
numbers run, the trail run's card drops in when the distance passes
5.00 km and leaves about three seconds later, and the Treadmill and Trail
run tiles on Home open their faces. The twelve paused and wrist-down
boards were checked in Play the same day: each fits, the paused clocks
and counts hold while the heartbeat line goes on moving (screenshots a
moment apart show the line in a different place), a tap on Pause on the
swipe page turns
it into Resume and back, and the six faces that gained a paused state
still run as before, with nothing reported on the browser's console.
On 3 December the six paused faces were checked in Play with Resume on
them (canvas version 45): the button fits on each, and a tap on it wakes
the face. The rope's count ran 0:16, 0:13, 0:08 and its heart rate
climbed from 152 to 166; Rounds went from 12:40 to 12:44, Done came
back and stepped to the next move; the treadmill's belt, the walk's map
and the trail run's map took their colour back and their numbers ran. A
set was logged on the weights face while it was paused. The rope's rest
face and its face with no intervals are unchanged, and the browser's
console reported nothing. Not tried on a watch, so how easily a stray
touch presses Resume is not measured.

**Drawn by hand, not from the icon set:** pause, stop, lock, play, the
back arrow, plus, minus, the delete key and the down arrow beside the move.
The adopted set has none of them. They are plain shapes for now
and need his OK, or a pass in the same style as the other 43.

## Drawn on 3 December: the rest of the watch, in one batch

Michael, 3 December 2026: "since we're drawing from a design - cant you just
draw them all at once in an interactive app alongside the faces like you've
shown?"

Seventy-nine boards were added the same day, so the canvas holds 117, and
they are joined up: press Play on Home and a workout can be walked from the
routine list to the summary and back to Home. The full record is
[`watch-round-rest.md`](watch-round-rest.md): the boards row by row, how to
walk them, where every ability of today's watch went, what is new and only
proposed, what was checked and what was not, and where Play differs from a
watch.

| Row on the canvas | What it adds |
|---|---|
| After: save or discard, recover, save the track | "Finished" with Save workout and Discard, the states of a save, the minute of recovery, "Save this track?" |
| After: the summary | The summary's scroll, and what jump rope, a Freestyle, an EMOM, no signal and a streak day add to it |
| The rest of a routine | The routine list, the weight for today, the 3 · 2 · 1 count, the rest between rounds, GO |
| Moments | A new heart zone, halfway, 100 m climbed, "Still training?" (redrawn later the same day, over Rounds and over a walk, with the proposed "Walking again?"), and the proposed "You have been away" |
| Voice | The mic's four answers on Freestyle, the voice log, the weight and meal cards from Siri, and the proposed routine by voice |
| Settings, readiness, pairing and the watch face | Readiness, Settings with its sheets and the bell rack, Unpair, the three pairing screens, the widget in its four sizes |
| Outdoors: the rest | The hike menu, the three GPS states, and the proposed look-around map |
| Paused: the other faces, and Wrist down: the other faces | EMOM, Freestyle, the hike, the climb, the Heart page, the rope's rest and its face with no intervals; and paused with the wrist down |
| Awkward cases | Past 9,999 jumps, intervals with no end, no motion sensor, a three-digit weight, the kettlebell free session, a slow kilometre |

**Three boards are proposals, not today's watch:** the look-around map,
"You have been away" and a routine by voice. Smaller new things are listed
in the batch's page. All are queued in `docs/deferred-items.md`; none is
built.

**Checked in a browser:** all 79 boards were looked at, and the main paths
were walked with real taps (a routine, a walk, jump rope, a Freestyle with
voice, a hike on a saved trail, weights, the treadmill, a trail run,
Settings, pairing). What was only seen on its own board and not walked is
listed in the batch's page. Nothing has been on a watch.

**Left out on purpose:** the 41 mm watch.

## Drawn later on 3 December: "Still training?" asks pause or stop

Michael, 3 December 2026: "a final phase is an idle phase warning if I'm
still working out with the addition that it's a 'would you like to pause or
stop. sometimes I'm walking and I stop for 10-15 minutes or longer but then
pick back up and idk if I should just stop and start new or pause and then
continue"

**In plain English.** The watch already has this warning: after a quiet
spell it asks "Still training?". Until now it offered two answers, Keep
going or End workout. It is redrawn with three: Pause, Keep going and End
workout, and Pause is the bright button. For the walk that starts again
after a break a second card is proposed: when a paused walk starts moving,
the watch asks "Walking again?" and offers Resume. Two boards were added, so
the canvas holds 119.

**His question, stop or pause.** Pause. It stays one walk, with one map and
one total, and the break is left out of the time and the pace. The steps
and calories of the break still count towards his day in Apple Health; they
are just not part of the workout. End, and start a new one, when the first
walk is over or the next thing is a different kind of workout. One fault in
today's watch gets in the way of this: GPS distance keeps adding while
paused (item 31).

**Where today's abilities went.** Read from the code before drawing:
`AppModel.swift` (the idle nudge, lines 300 to 306 and 1839 to 1876),
`IdleNudgeOverlay` in `Views/SequenceViews.swift`, `Views/SettingsView.swift`
and `WatchPrefs.swift`.

| Today's watch | In the drawing |
|---|---|
| The card comes after 5, 8 or 12 minutes with no activity (8 unless he changes it; "off" turns it off), set in Settings under "Still training?" | Kept. The Settings row and its sheet are as drawn in the batch. |
| The watch checks every 30 seconds. Activity is a tap (Done, a logged set, the mic, a voice entry removed or put back), a new EMOM minute, a jump rope phase, or a heart rate of 95 or more | Kept for every kind that is not on foot. On foot it is put to him (item 87): no steps, where today it is the heart rate alone. |
| One tap on the wrist when the card appears | Kept. |
| It shows over a routine, over a free workout of any kind (walk, hike, run, treadmill, weights, the kettlebell free session) and over Freestyle | Kept. Drawn over Rounds and over a walk. The same card sits over the others. |
| "Still training?" and "No activity for a while", under a small heart | Changed. The second line gives the time: "No activity for 8 min", and on foot "No movement for 8 min". The heart drawing went, to make room for a third button (item 91). |
| Keep going, the bright button: closes the card and starts the quiet time again | Kept. Now the second button, and quiet (item 85). |
| End workout, in red words: ends at once and goes to the review, with no "are you sure" | Kept. The third button, with the stop square. |
| No Pause on the card | **New.** Pause, the bright button. The face goes to its paused look, with Resume on it. |
| The card stays up until he answers, and the workout runs on underneath | Kept as drawn. What should happen with no answer is item 89. |
| The quiet time keeps counting while the workout is paused, so a paused workout is asked too | Put to him (item 90): quiet while paused. |
| Jump rope with intervals is never asked, because each phase counts as activity | Kept (item 69). |
| Nothing notices that a paused workout has started moving again | **New, a proposal:** "Walking again?" (item 88). |

**The boards**, in the Moments row:

- **Still training? Pause, keep going or end.** Over Rounds. In Play, Pause
  gives the paused Rounds face, Keep going closes the card, and End workout
  goes to "Finished".
- **Still training? on a walk.** The same card over the walk's map.
- **New: walking again?** Over a paused walk: "Paused for 14 min", then
  Resume (bright), Stay paused and End workout.

**New, and only proposed:** Pause on the card, the time in its second line,
and "Walking again?". Not drawn, and put to him: taking out the minutes
already stood still (item 86), pausing by itself when he does not answer
(item 89), and what a paused workout is asked (item 90). All are queued in
`docs/deferred-items.md`. None is built.

**Untested, and said so.** Whether steps or GPS speed can tell "stopped"
from "walking slowly" well enough on the wrist. Apple's own Workout app has
offered auto-pause for runs and rides and not for walks, which is worth
checking before the build. Whether the watch can notice movement while a
workout is paused without waking the screen. Whether Apple Health accepts a
pause that starts in the past (item 86).

**Checked in a browser.** All three boards were looked at and every button
was tapped in Play: Pause then Resume, Keep going, End workout through to
"Finished", Stay paused, and Resume. After the first look the veil over the
face was made darker (96 %), because the face showed through the two quiet
buttons. Nothing has been on a watch.

## Where today's abilities went

Read from the watch code on 1 December 2026, screen by screen, after the
nine boards were drawn. The rule: nothing the watch can do today leaves
without Michael saying so. "Open" means the drawing does not show it yet and
it stays in the app until he rules. Rows that the 3 December batch changed
say so. The screens read for that batch (voice from Siri, Settings, the bell
rack, pairing, readiness, the widget, the hike menu, finishing) have their
tables in [`watch-round-rest.md`](watch-round-rest.md).

**Home** (today: a header, seven day ticks, one Workouts tile, three "soon"
tiles, a Settings link; the Workouts tile opens a list of eight rows)

| Today | In the drawing |
|---|---|
| Home → Workouts → a list, two taps to start | Merged: Home is the list, one tap. |
| Freestyle, Jump rope, Walk, Treadmill, Hike | Kept, a tile each. |
| Kettlebell routines and Weight Training routines, two rows | Merged into one Routines tile. The list it opens is drawn (3 December): one list, a kind icon on each row. Which of the two a routine belongs to is no longer shown. |
| Trail run | Kept, a tile (added 1 December; Home scrolls to it). |
| Free session (free weights, with plate steps) | Kept, a tile named "Weights" (added 1 December). The name is his to confirm. |
| Settings link | Kept, a row at the bottom of Home (added 1 December). |
| **Readiness chip** (ready / easy / rough) and its screen: HRV, resting heart rate, sleep | Kept (3 December): a "Ready" chip beside "Train" at the top of Home opens the readiness screen. "Recovered" is drawn; "Take it easy" and "Rough night" are the same card with other words (item 81). Where the chip sits and how it looks are his to confirm (item 1). |
| The Workouts tile's line: "✓ 3:42pm", or "due · the routine" | Open. A routine that is due today is not shown. |
| Seven day ticks and "3 of 5 this week" | Changed: the ring counts workouts this week. Which days is no longer shown. |
| Each row's small line (last run's distance, last rope protocol, counts) | Open. |
| Spirit and Sleep tiles that say "soon" | Removed in the drawing. They do nothing today. His to confirm. |
| Journal tile that says "soon" | Removed. Journal was cut by Michael on 14 November. |

**A routine before it starts**

| Today | In the drawing |
|---|---|
| Name, length, kind | Kept. |
| Every step with its reps, seconds and weight | Changed: the moves are named in one line, without reps. The routine list’s row carries the recipe ("10 swing · 5 clean and press · every :60"). Open. |
| **Tap a weight to change today's weight with the crown** | Kept (3 December): each weight on the strip is a pill that opens a weight sheet (one big number with the bell stop above and below it, "kg · crown", Done). Changed: the sheet sets one weight for a round, where today it sets one for each move (item 23). Minus and plus on the sheet are new (item 26). "set kg" for a move with no weight yet is not drawn. |
| Start, then a 3 · 2 · 1 countdown | Kept. The countdown is drawn (3 December): "Get ready", a ring and 3 · 2 · 1, before every kind of workout. |
| A one-line hint ("Tap Done after each move") | Not drawn. |
| — | New: weight per round, and "Raise ready" (both need the features queued in `docs/deferred-items.md`). |

**While a routine runs**

| Today | In the drawing |
|---|---|
| Tap-through runner: round, step, reps, move, weight, heart rate, **Done** | Kept. Done was missing from the first drawing and was added after this read. |
| **Rest between rounds**: a ring, the seconds, what is next, **Skip** | Kept (3 December): the face’s own ring fills as the rest runs, with "Rest", the time, "Round 3 next" and Skip as the white button, then "GO" for 0.6 s. Changed: white where today is mint; the last three seconds pulse pale coral; the heart piece and calories stay on. The rest keeps counting while paused, as today (item 24). |
| EMOM: the minute, the seconds, the move, heart rate | Kept. Heart rate moved from under the seconds to the heart piece (2 December). |
| — | New: calories on the Rounds and EMOM faces (2 December). |
| — | New: the moving heartbeat line and the zone ("Z4") on the Rounds and EMOM faces, inside the heart piece (2 December). The routine runner shows no zone today. |
| EMOM: a "next" line under the move | Changed: "Next: Row" shows in the last five seconds only. Whether it should show all minute is open. |
| — | New: the five-second countdown with a tick and a tap (queued in `docs/deferred-items.md`). |
| EMOM: mark a move done early, by Double Tap only | His Series 8 has no Double Tap, so he cannot reach this today. Open. |
| The flash at each minute, "halfway", and "Still training?" (keep going, or end) | Drawn (3 December). The minute’s flash is a pale coral wash on the EMOM face, seen in Play. Halfway is a white card over the top line ("Halfway", "10 down · 10 to go"), where today it is big words and a sweeping diamond (item 32). "Still training?" is a berry veil over the face with Keep going (white) and End workout. Redrawn later on 3 December to ask pause or stop: Pause (white), Keep going and End workout (items 85 to 91). |
| A heart zone change: a glow in the zone’s colour for 0.9 s, no words | Kept, changed (3 December): the glow is white, and the zone in the heart piece becomes a chip reading "Z4 ↑" (item 27). |
| A hold for time, and a set "to failure" ("MAX" where the reps go) | Not drawn (item 28). |

**End, pause, lock**

| Today | In the drawing |
|---|---|
| End, Pause or Resume, Lock | Kept. Changed on 2 December: once paused, Resume is the white button and End is a quiet tile. |
| Repeat set, in a free weights session only | Kept. Drawn on the one board; it shows only in that kind of session. |

**Freestyle**

| Today | In the drawing |
|---|---|
| End, the mic | Kept. |
| Heart rate as the big number, in the zone's colour | Changed: the clock is the big number, heart rate is in the heart piece. The zone's colour on the number is not drawn. His to react to. |
| The zone he is in, as a chip with the zone's name | Changed: "Z3" inside the heart piece (2 December). **The zone's name is not shown. Open.** |
| **The log chip** ("3 logged ›") that opens what he has said, with undo | Kept (3 December), moved: inside the ring under the clock (item 50). It opens the voice log as a page with a back link, where today it is a sheet. Undo is on the card after speaking; Remove and Put back are in the log. |
| The banner after speaking, with Undo | Kept (3 December): a white card under the header. "Listening…", "Got it…", then one of four answers: heard (with Undo), not sure ("check · new movement", with Undo), "Didn’t catch that", and "Saved · adds when online" (with Undo). Changed: an icon tells them apart, where today the colour of the text does. "Mic is off" and "Mic unavailable" are the same card with other words and are not drawn. |
| A second page with the effort chart | Kept as a page (3 December): Freestyle, Heart, Controls. The chart itself is on no drawn page, as elsewhere, and the drawn Heart page shows steps where today’s shows average and peak heart rate for this kind (item 84). |
| No pause | Changed (3 December): the controls page gives Freestyle End, Pause and Lock, and a paused Freestyle face is drawn with Resume. New; his to confirm (item 68). |
| — | New: steps (2 December). The watch does not count steps in a Freestyle today. |

**After**

| Today | In the drawing |
|---|---|
| **Review first: Save workout, or Discard (with a confirm)** | Kept (3 December): "Finished", a screen of its own, with Save workout (white) and Discard both in view, and "Discard this workout?" with Discard and Keep. Changed: today the review scrolls through every card before saving; the drawn review shows the headline figures, and the cards come after Save (item 70). |
| "Saved" and Done | Kept. |
| Time, calories, average heart rate | Kept. |
| Steps, only after a walk, treadmill, run or hike, below the first screen | Changed: on the first screen (2 December). After a routine it needs the step counter on. |
| Each figure against the last run of the same routine | Kept, moved (3 December): below the first screen, each figure with its change, in white with a plus or minus (item 66). The first screen keeps the one line against last week. |
| The zones bar | Kept, and it now fits its card. |
| Streak, and the sync line (syncing, synced, queued, error) | Kept (3 December): "syncing to Pitaya" with a spinner, "synced to Pitaya" under Done, "offline · queued to sync", a failed save as a white strip with Save shaking, and "· day 12" with three dots for the streak (dots, because the diamond is the old mark). |
| Rounds, weight lifted, distance, steps, the jump count and its edit, the voice card, record and progression cards, the EMOM minute-by-minute strip | Kept (3 December): the summary scrolls and all of them are below the first screen. Changed: every card that exists shows, where today at most two do (item 59), and "PR" reads "New best". Not drawn: the "drop a bell" wording, "Add jump count" before any count, the summary with no data. |
| Recovery (heart rate falling over a minute), "save this track?" | Kept (3 December). Recovery: a draining ring, the live heart, a falling line, then "−28 · in 1:00 · quick", with Skip. Save this track: up to two suggestions with how well they match, "New trail…", Skip, then "Track saved". A hike on a saved trail is not asked, as today. |
| — | New: "Which routine was this?" after a Freestyle. It comes after Save and recovery. Because of it a Freestyle summary now waits for Done, where today it leaves by itself after 1.5 s (item 58). |

**Outdoors: walk and hike** (read before drawing, from `LiveMapPage.swift`,
`TrailPage.swift` and `BeatingHeart` in `Components.swift`; today an outdoor
workout has five pages: metrics, live map, trail stats, effort, controls)

| Today | In the drawing |
|---|---|
| Apple's map, flat, north up, sized so the whole route stays in view | Changed: tilted. Whether the whole route stays in view when tilted, and north up or heading up, are open. |
| The route as a glowing line, a ring at the start, a pulsing dot at his position | Kept. |
| The saved trail as a faint dashed line | Kept, as white dashes, with a flag at the top. |
| Black fades at the top and bottom of the map | Changed: berry. |
| Header: the kind, or "PAUSED"; a GPS pill reading GPS, SEARCHING or NO GPS | Kept, and all drawn: paused (2 December), "Searching" (no fix yet, and lost on the way) and "No GPS" (3 December). The map stays up in each. There is no weak-signal state today and none is drawn (item 38). |
| Distance as the big number | Kept. |
| Calories beside the distance | Kept, under the time (2 December). Also on the heart page. |
| Four figures in a row: pace now, climb, steps, heart rate | Kept: all four, on both faces (2 December). |
| The climb figure flashes at every 100 m gained | Kept (3 December): the number turns pale coral with a small pop, drawn at about half a second so it can be seen. |
| Wrist down or offline: contour lines, the route, distance and pace | Drawn: the walk and the trail run on 2 December, the hike and the climb in 3D on 3 December. |
| Trail stats page: a small box with three contour lines and the live track, and "ACQUIRING" before the first fix | Changed: the 3D climb replaces the box. The acquiring state is not drawn. Open. |
| Trail stats: distance and climb as the two big numbers | Climb is the big number on the 3D page; distance is on the map face. |
| Trail stats: **average pace** | **Open. The drawn faces show one pace and do not say whether it is now or average.** |
| Trail stats: heart rate, calories, steps | Kept: one line under the 3D climb (2 December). Also on the map face and the heart page. |
| Trail stats: the zone 2 card ("1:24 in zone 2 · 63% of the hike") | Kept, on the heart page. |
| Trail stats header: a zone chip | Kept: the zone is in the heart piece on the map face and the climb (2 December). Also on the heart page. |
| The heart beats at his heart rate, glows from zone 3, changes colour in zone 5, and freezes when the screen dims | Beating kept, and still with the wrist down (drawn). The glow from zone 3 and the colour change in zone 5 are not drawn. Open. |
| The metrics page and the effort page | Not redrawn; they stay as they are. Whether the heart page replaces the effort page is his call. |
| A smaller layout for 41 mm | Not drawn. Left out of the 3 December batch on purpose. |
| Hike opens a menu: an open hike, or one of his saved trails | Kept (3 December): "Open hike" as the white button, then the saved trails; "no saved trails yet" is drawn too. A saved trail skips "Save this track?" at the end, as today. |
| The map cannot be touched: no pan, no zoom, no tap | Changed, a proposal (3 December): a tap on the walk’s map opens "look around" (items 6 and 36). The face itself still does not pan or zoom. |
| — | New: the time on the map face; the heartbeat line; height now; "to the top" and "to go" with a saved trail; the 3D climb. All queued. |

**Jump rope** (read before drawing, from `JumpRopeViews.swift`,
`JumpCounter.swift`, the rope engine in `AppModel.swift` and the rope card
in `SummaryView.swift`; today a rope session has three pages: the face,
effort, controls)

| Today | In the drawing |
|---|---|
| Set-up: Intervals or Continuous | Kept. |
| Set-up: three rows (work, rest, rounds), each with its own − and + | Changed: three tiles and one pair of − and + that acts on the tile he tapped. It fits one screen with Start in view; today it scrolls. It costs one more tap to change rest or rounds. His to react to. |
| Five seconds a tap; work from 10 seconds to 10 minutes, rest from 0, up to 99 rounds, and 0 rounds meaning no end | Kept, same limits. No end reads "open", and the total reads "until you end". |
| The line "20:00 total · 10:00 jumping" | Kept, between − and +. |
| "WORK" as the name of the jumping time | Changed: "jump", the word the face uses. His to confirm. |
| The set-up is remembered between sessions | Kept. Nothing to draw. |
| Start, then a 3 · 2 · 1 countdown | Kept. The countdown is drawn (3 December). |
| Face header: "ROPE · 30/30" and a zone chip | Changed: the header carries the round, "30 / 30" is under the word, and the zone is in the heart piece. |
| JUMP or REST as a word, pink for work and mint for rest | The word is kept. Changed: instead of two colours the whole face goes darker at rest and the ring goes soft. There is no mint in this direction. His to react to. |
| The round, "7 / 20", or "round 7" when there is no end | Kept. With no end set (3 December) the header reads "Round 7" with no "of", the line reads "30 / 30 until you end it", and the strip of rounds leaves. |
| The seconds left as the big number | Kept, inside the ring. Changed: minutes and seconds ("0:30", "1:30"), where today it is seconds only (":30", ":90"). Item 43. |
| A bar that fills through the round or the rest | Kept, as the ring. |
| — | New: the strip of rounds, one mark each. |
| Heart rate and calories | Kept: the heart piece and a calories cell. |
| A tap on the wrist at 3, 2 and 1 before the rope starts again | Kept. New with it: the ring pulses and the line reads "Jump in 3". |
| Each round is marked in Apple Health, and the session ends itself after the last round | Kept. In Play the face goes on to "Finished" by itself when the rounds run out. |
| Continuous: "JUMPING" and the time the rope has turned | Kept. The ring there sweeps once a minute, as decoration. |
| PAUSED, in grey | Drawn: paused in a round (2 December), in a rest and with no intervals (3 December). See "Paused and wrist down". |
| Wrist down: the same face, greyed | Drawn: a round (2 December), a rest and no intervals (3 December). |
| The effort page; end, pause, lock | The Heart page and the controls page stand for them (3 December: Rope, Heart, Controls). Today’s effort page shows average and peak heart rate for this kind; the drawn Heart page does not (item 84). |
| **The watch's own jump count**, from wrist motion, on trial: sent to the phone beside his count and never shown on the watch | **Changed, his ruling of 2 December ("Show it"):** on the face while he jumps, in a third cell, marked "~" as the watch's guess. Still on trial, still kept apart from his own count, still never used for a record. See "The jump count on the face". |
| — | Drawn 3 December: past 9,999 jumps the count reads "~10.1k" (item 41); with no motion sensor the cell is left out with no message, as today (item 45). |
| After: "Add jump count" on the summary opens a keypad whose keys are 31 points tall | Kept, with keys at the 38-point floor. The save key lights only when there is a number, and five digits is the most, both as today. |
| After: the rope card (jump time, jumps), rounds as the fourth figure, the rope records | Kept (3 December), on the summary after jump rope: jump time, jumps, "Change jump count" (which opens the pad), rounds, the rope record. "Add jump count" before any count is not drawn. |

**Weights** (read before drawing, from `SetLoggerPage.swift`,
`LiveWorkoutView.swift` and `logSet` in `AppModel.swift`; today a free
weights session is the kettlebell free session with plate steps, has four
pages (metrics, the set logger, effort, controls) and opens on the logger)

| Today | In the drawing |
|---|---|
| The move's name as a chip that opens the picker | Kept, as a full-width row so long names fit. |
| The picker: My moves, Kettlebell, More, with the chosen one ticked | Kept. "More" is below the fold on the board. Rows are at the 38-point floor; today they are under it. |
| The mic, to say the set | Kept, beside the move. |
| The chip that opens what he has said, and the flash of what was heard | Voice. The card and the log are drawn for Freestyle (3 December) and are the same pieces here; no weights board shows them (item 47). |
| The weight, turned with the crown, with a click at each stop | Kept. Changed: drawn as a wheel with the weights either side showing. The label "KG · CROWN" is gone; the wheel and "kg" stand for it. Whether that still says "turn the crown" is his to judge. |
| Plate steps of 2.5 kg up to 200 kg in a weights session; his bell rack in a kettlebell free session | Kept. Drawn on 3 December: a three-digit weight ("197.5"; from 100 kg the number steps down to 42 px) and the kettlebell free session with his bells on the wheel. That session has no way in today except the "Log a Set" shortcut, and none is drawn (item 44). |
| Reps with − and +, from 1 to 99 | Kept. |
| Log set, the main button | Kept, the one white button. |
| The line under the button: "4 kg shy of your best", "set 4 · 3,120 kg today", "new best — 32 kg" | Kept, the same three states, moved up under the dial. |
| A new best: a banner "PR · Swing 32 kg — was 28" that slides up for 2.6 seconds with sparks and a tap on the wrist; Log set steps back while it shows; a tap dismisses it | Kept as a white tag in the line's place, "New best · was 42.5 kg", with the number glowing and Log set stepping back. The move's name and the sparks are not on it, and "PR" is written "New best". His to react to. |
| The metrics page: the session clock, heart rate, the zone bar, calories, sets | Heart rate, the zone, calories and sets are now on the logger. **The session clock and the zone bar are not.** The metrics page is not redrawn and stays as it is. Whether it is still needed is his call, item 12 below. |
| "KB SESSION" as the header, also in a weights session | Changed: "Weights", with the dumbbell. |
| The effort page; end, pause, lock, repeat set | The Heart page and the controls page stand for them (Weights, Heart, Controls). Repeat set shows on the controls page in a weights session only. |
| Wrist down | Drawn on 2 December. See "Paused and wrist down". |
| — | New on the logger: the heart piece, calories and sets (his rule of 2 December). |

**Treadmill** (read before drawing, from `HomeView.swift`, `MetricsPage`
in `LiveWorkoutView.swift`, `EffortPage.swift` and `WorkoutRecorder.swift`;
today a treadmill session starts on one tap and has three pages (metrics,
effort, controls). It has no face of its own: its metrics page is the one
every kind shares)

| Today | In the drawing |
|---|---|
| One tap on the row starts it, after a 3 · 2 · 1 countdown | Kept: the Treadmill tile opens the face, after the count (drawn 3 December). |
| The row's small line, "indoor · distance & HR" | Not on the tile. Home's small lines are open, as before. |
| Header "TREADMILL" and a zone chip | Kept: the name, with the treadmill icon. The zone is in the heart piece. |
| The session clock as the biggest number | Changed: distance is the big number, as on a walk, and the clock sits beside it. His to react to. |
| Heart rate with the beating heart, and the five-zone bar under it | Heart rate kept, in the heart piece. **The five-zone bar is not on the face.** It is on the effort page today as bands behind the chart. Open. |
| Calories, distance, steps | Kept, all three. |
| "PAUSED" in the header | Drawn on 2 December. |
| The effort page: heart rate, the ten-minute chart, calories, calories an hour, steps, steps a minute | Not redrawn. The drawn heart page stands for it, as outdoors. Steps a minute moved up to the face. **Calories an hour and the chart are on neither drawn page. Open.** |
| End, pause, lock | Kept: the drawn board. |
| Wrist down | Drawn on 2 December. See "Paused and wrist down". |
| Pace is worked out for every kind (`paceNowSecPerKm`), but a treadmill session shows it nowhere | New on the face: pace, in a cell. |
| — | New: the moving belt and the footfalls. An animation; see "Stated plainly" under the boards. |

**Trail run** (read before drawing, from `HomeView.swift`,
`LiveMapPage.swift`, `TrailPage.swift`, `SplitBannerOverlay` in
`MomentOverlays.swift` and `checkSplit` in `WorkoutRecorder.swift`; today
a trail run has the same five pages as a walk, with "RUN" in the header,
so everything under "Outdoors: walk and hike" above holds for it too)

| Today | In the drawing |
|---|---|
| One tap on the row starts it | Kept: the Trail run tile opens the face. |
| The row's small line: the last run ("5.2 km · Tue"), or "GPS · HR live" | Not on the tile. Open, as before. |
| Header "RUN" | Changed: "Trail run", the name on the tile. |
| Distance as the big number on the map | Changed: his pace right now is the big number, and distance moves to the first cell. This is what sets a run apart from a walk. His to react to. |
| Pace now, climb, steps, heart rate in a row | Kept: pace is the big number; climb, steps and the heart piece are cells. |
| Calories beside the distance | Kept, under the time. |
| No saved trail on a run (only a hike can start from one) | Kept: no dashed line and no flag. |
| The kilometre banner: "KM 5", the time, "9 s faster than your average" in mint or "slower" in grey, for 2.2 seconds, with a tap on the wrist; not shown when the wrist is down | Kept, as a white card. "your" is dropped so the line fits at the size the watch shows (item 39). A slower kilometre is drawn (3 December): grey, no arrow, "24 s slower than average". A walk and a hike have the banner today too and would get the same card. |
| A pace of ten minutes a kilometre or more | Drawn 3 December: the big number steps down from 64 to 50 px (item 40). |
| Average pace, on the trail stats page | The card compares with it. **The figure itself is still on no drawn face. Open, as before.** |
| The zone 2 card, the effort page, trail stats | As for a walk and a hike: the heart page and the climb in 3D stand for them. |
| — | New: a white dot on the line at each kilometre. The watch records how long each kilometre took but not where it ended; the build needs the place too. |

Found while reading, and not part of this round: Settings has an
"Auto-pause" switch marked "outdoor only". It is saved
(`WatchPrefs.autoPause`), and no code under `ios/` reads it, so an outdoor
workout does not pause itself today. Queued in `docs/deferred-items.md`.

**Paused and wrist down** (read before drawing, from `ControlsPage` in
`LiveWorkoutView.swift`, `JumpRopeViews.swift`, `SequenceViews.swift`,
`FreestyleRunView.swift`, `SetLoggerPage.swift`, `LiveMapPage.swift`,
`EffortPage.swift`, `MomentOverlays.swift`, `Components.swift`, and the
pause code in `WorkoutRecorder.swift` and `AppModel.swift`)

Paused:

| Today | In the drawing |
|---|---|
| Pause and Resume on the swipe page; Resume shows a play mark and taps the wrist | Kept. Changed: once paused, Resume is the white button and End is a quiet tile. |
| No Resume on any workout face; it is one swipe away | New on 3 December, by his ruling ("Yes, add it"): a white Resume button on every paused face. The swipe page keeps its own. A stray touch can now resume; Lock still turns touch off. |
| Jump rope: the ring and the number go grey and the word reads "PAUSED" in place of JUMP or REST | Changed: "Paused" moves to the header with the round ("Paused · 7 of 20"). The ring and the number go faint. The word still says which part is held; since 3 December it sits inside the ring under the number, and Resume takes its place under the ring. The "30 / 30" line leaves while paused. |
| Jump rope with no intervals: a pause ends the "longest unbroken jump" | Kept. Nothing to draw. That face paused is drawn (3 December), and so is a pause in a rest. |
| The map: "PAUSED" in grey in the header, "KM · HELD", pace as dashes | Kept: "Paused" in the header, "km held", dashes (shorter ones, so they fit at the big size). New: the map loses its colour. |
| While paused the watch keeps adding GPS distance and can still flash 100 m climbed | Not drawn: the face says the distance is held. A fault in today’s watch (item 31). |
| The trail page: nothing reacts when paused | New (3 December): the climb in 3D paused, to the paused rule. The hike’s map paused is drawn as the walk’s. |
| The effort page: "PAUSED", everything at 62%, the trace goes on, dotted | Changed (3 December): on the paused Heart page the heart, the number and the line stay bright and moving, the rest goes faint, and Resume joins the bottom row. Today all of it dims to 62% and the line goes dotted (item 33). |
| The metrics page and Freestyle: a "PAUSED" chip in the header | Rounds and the treadmill take the header rule. Freestyle paused is drawn (3 December): End, a white Resume, and the mic gone quiet but still working (item 53). |
| A routine (rounds, an EMOM, a circuit): nothing on the face changes, so Done still works while paused (`advanceCircuitStep` has no check for it). The engine holds the minute | New: the face says Paused and the ring goes faint. Changed on 3 December: Resume takes Done's place while paused, so a move is marked done after resuming. Ruled 3 December: "Keep as drawn" (item 22). Double Tap presses Done today; what it presses while paused is a build question. EMOM paused is drawn (3 December): Resume joins the bottom row. |
| Weights, the set logger: nothing changes | New: "Paused" and the drained colour. A set can still be logged, as today. Changed on 3 December: Resume is the white button and Log set is a quiet one beside it. |
| Pace reads nothing and calories an hour reads 0 while paused | Pace is kept as dashes. Calories an hour is on no drawn face. Open, as before. |
| Auto-pause | The switch does nothing today (queued, see above). Not drawn. |

Wrist down:

| Today | In the drawing |
|---|---|
| EMOM: a thin ring, the session clock in place of the countdown, the round and the bare move name; the "next" line and heart rate leave; the halfway line and the minute's flash are skipped | Drawn on 1 December as "Wrist down" (Rounds), with heart rate and calories added, and the zone on 2 December. EMOM's own wrist-down is drawn (3 December). Changed: the seconds left in the minute stay, where today the session clock takes their place (item 30). |
| Jump rope: the ring and the word go grey and the number dims; the header, heart rate and calories stay lit | Changed: the whole face goes to black and thin lines, and all of it stays, in grey. New there: the jump count. The rounds strip leaves. |
| Weights: nothing changes, the lit face stays | New: a black face with the move, the weight and reps, sets and volume, heart rate and calories. The dial, the stepper, the mic and Log set are not on it. |
| Treadmill (the metrics page): nothing changes | New: a black face, as in the table above. |
| The map: contour lines replace the map; the route in deep pink with a ring at the start and at his place; the GPS pill hides; distance in grey with pace beside it; the row of four figures hides | Kept: lines for the map, the route, both rings, no GPS dot. Changed: the route stays tilted and in place instead of being redrawn flat, and steps, heart rate and calories stay on where today the row leaves. Ruled 3 December: "Keep them on" (item 21). Climb leaves, as today. |
| The heart: a still outline. The zone chip becomes an outline | Kept still. Drawn filled grey, as on the 1 December board; the zone is plain grey text. |
| The effort page: "42 MIN" in place of the ticking clock, hairlines for the zone bands, no figures | Drawn (3 December): the heart as a still outline, the number in grey, one thin still line, the zone as grey text. Changed: calories and steps stay on. "42 MIN" has no place: the drawn Heart page carries no session clock. |
| A zone change, a kilometre and a record are held back when dimmed, and a zone change replays on wrist raise | Kept. Nothing to draw. |
| Freestyle: the heart-rate number goes grey, the zone chip becomes an outline, End and the mic stay | Changed (3 December) to the wrist-down rule: black, a thin ring with the clock and the count of what was logged, then heart, calories and steps as grey text. End and the mic leave, where today they stay. |
| — | New (3 December): the hike and the climb in 3D with the wrist down, and Rounds paused with the wrist down (no Resume on it: a touch wakes the screen first). |

## Not drawn yet

Almost everything that stood on this list was drawn on 3 December. What is
left is in [`watch-round-rest.md`](watch-round-rest.md) under "Not drawn".
The larger pieces:

- The same screens at 41 mm (left out on purpose).
- The Heart page for the kinds with no steps: average and peak heart rate
  (item 84). The ten-minute effort chart and calories an hour are still on
  no page.
- What was heard, and the log, on the weights face (item 47).
- A hold for time and a set "to failure" in a routine (item 28).
- A way in to the kettlebell free session (item 44).
- The look-around map on a hike and a trail run. It is drawn for a walk.
- Home: each tile's small line, and the line that says a routine is due.
- Boards that are the same card with other words: two of the three
  readiness verdicts, four of the five pairing errors, "Mic is off".

## For Michael to rule on

1. **Home.** Drawn on 1 December with all eight kinds and Settings, two in **Taken 4 December on his go to build ("I already approved the surfaces"): as drawn** (where a recommendation is given, as recommended).
   a row, scrolling. His to confirm: the order of the tiles, and the name
   "Weights". The readiness check has had a way in since 3 December: a
   "Ready" chip beside "Train". Where it sits and how it looks are his.
2. Deeper berry panels, as drawn, or the frosted white he first saw. **Taken 4 December on his go to build ("I already approved the surfaces"): as drawn** (where a recommendation is given, as recommended).
3. The "soon" tiles for Spirit and Sleep: gone, as drawn? **Taken 4 December on his go to build ("I already approved the surfaces"): as drawn** (where a recommendation is given, as recommended).
4. Freestyle: the clock as the big number, as drawn, or heart rate as today. **Taken 4 December on his go to build ("I already approved the surfaces"): as drawn** (where a recommendation is given, as recommended).
5. Steps on the kettlebell faces (Rounds and EMOM)? Today the watch leaves **Taken 4 December on his go to build ("I already approved the surfaces"): as drawn** (where a recommendation is given, as recommended).
   them out on purpose. They are drawn on Freestyle and the summary.
6. The look-around map: draw it? **Drawn on 3 December as a proposal**,
   for a walk. Whether it is what he meant is item 36.
7. Jump rope and weights faces next? **Done 2 December: he picked them.**
8. The walk shoe as the sign for steps, or a steps icon of its own. **Taken 4 December on his go to build ("I already approved the surfaces"): as drawn** (where a recommendation is given, as recommended).
9. The zone tag ("Z1" to "Z5") inside the heart piece: keep it, or drop it.
   **Ruled 2 December: "Keep it".** The zone stays in the piece on every
   workout face.
10. Jump rope: show the watch's own jump count on the face while he jumps,
    marked as a guess? Today it is on trial and stays off the watch.
    **Ruled 2 December: "Show it".** It is on the three rope faces as
    "~452 jumps".
11. Jump rope set-up: three tiles and one pair of − and +, as drawn, or a
    row each as today, which scrolls. **Taken 4 December on his go to build ("I already approved the surfaces"): as drawn** (where a recommendation is given, as recommended).
12. Weights: is the session clock wanted on the logger, and is the metrics
    page still needed now that heart, calories and sets are on the logger? **Taken 4 December on his go to build ("I already approved the surfaces"): as drawn** (where a recommendation is given, as recommended).
13. Treadmill and trail run faces next? **Done 2 December: "Yes, draw
    them".**
14. Jump rope: the pad for his own count starts empty, as drawn, or
    starts from the watch's number? Recommended: empty, so the trial
    still has his count to check the watch against. **Taken 4 December on his go to build ("I already approved the surfaces"): as drawn** (where a recommendation is given, as recommended).
15. Jump rope: "~" in front of the number as the mark for the watch's
    guess. His to confirm, or another mark. **Taken 4 December on his go to build ("I already approved the surfaces"): as drawn** (where a recommendation is given, as recommended).
16. Trail run: his pace as the big number, as drawn, or distance as on a
    walk. **Taken 4 December on his go to build ("I already approved the surfaces"): as drawn** (where a recommendation is given, as recommended).
17. Treadmill: distance as the big number, as drawn, or the clock as
    today. And the moving belt: wanted, or too much. **Taken 4 December on his go to build ("I already approved the surfaces"): as drawn** (where a recommendation is given, as recommended).
18. Trail run: the white dot on the line at each kilometre. Keep it? **Taken 4 December on his go to build ("I already approved the surfaces"): as drawn** (where a recommendation is given, as recommended).
19. Paused and wrist-down states next? **Done 2 December: "Yes, draw
    them".**
20. Paused: a Resume button on the paused face itself, or on the swipe
    page only, as today. **Ruled 3 December: "Yes, add it".** It is on
    the six paused faces.
21. Wrist down on the treadmill and the map: pace, steps and heart rate
    stay on, as drawn, or barer, as today. **Ruled 3 December: "Keep them
    on".**
22. Resume on the paused face: what gives way to it. Rounds loses Done
    until he resumes, weights' Log set goes quiet, the rope's "30 / 30"
    leaves, and on the map the near end is covered. As drawn, or another
    place for it on any of them. **Ruled 3 December: "Keep as drawn".**

**Added on 3 December with the batch: items 23 to 84.** Each carries a
recommendation, and where one says "as drawn" a yes is all it needs. The
ones marked **His call** are about how he trains or how it should feel:
23, 28, 32, 36, 44, 48, 68, 70, 73, 74, 75, 78 and 82. Four are faults in
today's watch (31, 46, 62, 63); they are queued for the watch lane and need
only his yes to fix.

**4 December: he accepted the recommendation on every item from 23 to 91
that is not his call**, including the four faults. Each is marked "Ruled".
Still open: his calls 23, 28, 32, 36, 44, 48, 68, 70, 73, 74, 75, 78, 82,
85, 86, 88 and 89, and the older items 1 to 5, 8, 11, 12 and 14 to 18.

*A routine*

23. **His call.** One weight for a round, or one for each move? Drawn: one
    weight for a round, set from the routine page. Today each move has its
    own. Recommended: by round on the watch; a weight for each move stays
    with the routine as built in the app. **Ruled 4 December: one per
    round, as drawn.** His words: he always dictates what he did during or
    after the workout, so the watch setting only needs to be simple; the
    voice log carries the detail.
24. Should a rest stop counting while the workout is paused? Today it runs
    on and ends by itself, and the drawing does the same. Recommended: it
    stops. **Ruled 4 December: as recommended.**
25. Show the next round's weight on the rest ("Round 3 next · 24 kg")? Not
    in today's watch and not drawn. Recommended: yes; the rest is when he
    changes bells. **Ruled 4 December: as recommended.**
26. Minus and plus on the weight sheet, or the crown only, as today.
    Recommended: both. **Ruled 4 December: as recommended.**
27. The glow at a zone change is white, with the zone named in the heart
    piece. Today it takes the zone's colour, and two of those are pinks
    that vanish on this background. Recommended: white. **Ruled 4 December: as recommended.**
28. **His call.** Do his routines have a hold for time, or a set "to
    failure"? Today a timed hold shows no timer and "MAX" stands where the
    reps go. Neither is drawn; if he uses them they need a face.
    **Ruled 4 December: neither.** No new faces; today's behaviour stays.
29. Not in today's watch and not drawn, only if he wants them: a way to
    skip the 3 · 2 · 1, and adding time to a rest. **Ruled 4 December: as recommended.**

*Paused, wrist down, moments*

30. EMOM with the wrist down: the seconds left in the minute, as drawn, or
    the total time, as today. Recommended: the seconds left. **Ruled 4 December: as recommended.**
31. Paused outdoors, the face says "km held", but today's watch keeps
    adding GPS distance and can still flash 100 m climbed. A fault.
    Recommended: the watch holds both while paused. **Ruled 4 December: as recommended.**
32. **His call.** Halfway through an EMOM is a white card over the top line
    for two seconds, in place of today's big words across the face. Does
    it feel right? **Ruled 4 December: the white card, as drawn.**
33. The Heart page, paused: the heart, the number and the line stay
    bright, where today they dim and the line goes dotted. Recommended: as
    drawn; it is the paused rule. **Ruled 4 December: as recommended.**
34. A hike with the wrist down: the climb figure leaves the map and lives
    on the climb page, as on a walk. Recommended: as drawn. It fits as a
    fourth figure if he wants it kept. **Ruled 4 December: as recommended.**
35. On the Heart page with the wrist down the big heart is an outline, as
    today; the small hearts on the other wrist-down faces are filled grey.
    His eye. **Ruled 4 December: as drawn** (all non-call items accepted as recommended).

*Outdoors*

36. **His call.** The look-around map: is a tap on the map the right way
    in, and is this what he meant? Recommended for the watch: tap to open,
    the crown zooms, a finger drags, "Back to me" stays, and the minus and
    plus buttons go (they are there for Play). **Ruled 4 December: tap to open, as recommended.** The crown zooms, a finger drags, "Back to me" stays, and the minus and plus buttons go.
37. With location not allowed, the walk says "No GPS" and never says how to
    fix it. Recommended: one line the first time, "Allow location on
    iPhone". Not drawn. **Ruled 4 December: as recommended.**
38. There is no weak-signal state: the label keeps saying GPS while the
    line quietly stops growing. Recommended: add "Weak" later. Not drawn. **Ruled 4 December: as recommended.**
39. The kilometre card says "24 s slower than average", without "your", so
    it fits one line. Recommended: keep it short, as on the "faster" card. **Ruled 4 December: as recommended.**
40. From a pace of ten minutes a kilometre the big pace number steps down
    from 64 to 50 px. Recommended: accept; the other way is a smaller
    clock and calories beside it. **Ruled 4 December: as recommended.**

*Jump rope and weights*

41. Past 9,999 jumps the count reads "~10.1k", as steps do. Recommended:
    keep. The other way is "~10,131" in a wider cell. **Ruled 4 December: as recommended.**
42. Past 999 calories the flame moves beside "kcal" so the number keeps
    its size. Drawn on jump rope only. Recommended: yes, and on every face
    with a calories cell. **Ruled 4 December: as recommended.**
43. The rope's clock reads "0:30" and "1:30"; today's watch reads ":30" and
    ":90". Drawn that way since 2 December and put to him now.
    Recommended: minutes and seconds. **Ruled 4 December: as recommended.**
44. **His call.** The kettlebell free session, with his own bells on the
    wheel, has no way in today except a Siri shortcut. Recommended: a row
    at the top of the routine list. Its header, "Kettlebell", is his to
    confirm. **Ruled 4 December: yes, a row named "Kettlebell" at the top of the routine list.** Not drawn yet: draw it and get his OK before the build. His follow-up the same day: no bell wheel there; a free session should just track heart rate. Then, asked whether that makes it Freestyle: **"Fold into Freestyle".** So no Kettlebell row is drawn or built, and the free session with the bell wheel goes; he starts Freestyle and his dictation says it was kettlebell work. For the build: the Siri shortcut that opens the free session today should start Freestyle instead.
45. With no motion data the jump count is left off with no word. Should
    the set-up screen say why, in one line? Recommended: yes. For the
    build: a refused motion permission is not checked today, so the count
    would read "~0" all session. **Ruled 4 December: as recommended.**

*Voice*

46. On the weight and meal cards "Edit" does not edit, and a reading
    confirmed with "Log it" never leaves the watch. Faults. Recommended:
    fix both before the port; until then the honest label is "Cancel". **Ruled 4 December: as recommended.**
47. The weights face has the same mic, card and log as Freestyle and no
    board shows them. Recommended: one more board, "Weights, what it
    heard". **Ruled 4 December: as recommended.**
48. **His call.** "A routine by voice" is drawn as: say it, read it back,
    Start. Is that what he meant, or starting a saved routine by name, or
    naming a Freestyle afterwards? Recommended: keep this card for a
    routine that is not saved, and let the list handle the saved ones. **Ruled 4 December: as drawn.** The card is for a routine that is not saved; saved routines start from the list.
49. Not in today's watch and not drawn: a mic on Home, his words appearing
    while he speaks, a confirm card before a spoken set is logged.
    Recommended: none; logging at once with Undo is faster mid-set. **Ruled 4 December: as recommended.**
50. The count of what was logged sits inside the ring under the clock;
    today it is a chip in the header. Recommended: keep it in the ring; the
    header has no room beside "Paused". **Ruled 4 December: as recommended.**
51. A spoken set heavier than his best gets no mark today. Recommended:
    add "new best" to the card later, as its own piece of work. **Ruled 4 December: as recommended.**
52. The mic is 76 px; today's is about 108. Recommended: keep 76, so End
    stays wide. **Ruled 4 December: as recommended.**
53. Logging by voice while paused: drawn as possible, with the mic gone
    quiet so Resume is the one white button. Recommended: as drawn. **Ruled 4 December: as recommended.**
54. Tags and titles are in sentence case ("Check", "Voice log") where today
    they are capitals. Recommended: as drawn; it matches the look. **Ruled 4 December: as recommended.**

*Finishing*

55. End never asks "are you sure". Recommended: keep. The next screen
    offers Discard, and Lock covers a stray touch. **Ruled 4 December: as recommended.**
56. A session under four minutes with nothing logged disappears with no
    word (jump rope: under 20 seconds). Recommended: keep; it saves him
    from junk entries. **Ruled 4 December: as recommended.**
57. "Saved" shows the instant he taps Save, with or without signal.
    Recommended: keep; the line under it says which ("syncing", "synced",
    "offline · queued to sync"). **Ruled 4 December: as recommended.**
58. A Freestyle summary leaves by itself after a second and a half today.
    With "Which routine was this?" drawn there, it waits for Done like
    every other kind. Recommended: as drawn. **Ruled 4 December: as recommended.**
59. Today at most two cards show on the summary (a record, then the
    next-bell verdict, then recovery, then zones). Drawn: all that exist,
    and he scrolls. Recommended: as drawn. **Ruled 4 December: as recommended.**
60. Records show only after saving, so a record can no longer change when
    the save lands. Recommended: as drawn. **Ruled 4 December: as recommended.**
61. The recovery minute starts at End, and its screen shows only if he
    saves inside that minute. Recommended: keep; later than that the
    summary's card has it. **Ruled 4 December: as recommended.**
62. Discard removes Pitaya's copy and leaves the workout in Apple Health. A
    fault. Recommended: Discard removes both. **Ruled 4 December: as recommended.**
63. The "next bell" verdict of one routine can show on the next routine's
    summary. A fault. Recommended: fix. **Ruled 4 December: as recommended.**
64. The minute-by-minute strip after an EMOM only fills in after "move
    done early", which needs Double Tap, and its mark for a record in a
    round can never show. Recommended: drop the mark; the strip waits on
    the "done early" point, which is already open. **Ruled 4 December: as recommended.**
65. After jump rope with no intervals the summary says "jump time" twice.
    Recommended: the fourth figure becomes his longest unbroken jump. **Ruled 4 December: as recommended.**
66. The change beside each figure is one colour, up or down. Recommended:
    as drawn, white with a plus or a minus, no judgement. **Ruled 4 December: as recommended.**
67. The summary's zone bar uses the look's one white ramp, where today it
    has colours of its own. Recommended: as drawn. **Ruled 4 December: as recommended.**
68. **His call.** Freestyle gets End, Pause and Lock, and a paused face.
    Today it has End and nothing else. Recommended: yes. **Ruled 4 December: yes, as drawn.**
69. Jump rope never asks "Still training?"; a walk asks whenever his heart
    rate stays under 95. Recommended: keep for the rope; for walks, his
    call (now item 87). **Ruled 4 December: as recommended.**
70. **His call.** Before saving, today's watch already scrolls through
    every card. Drawn: "Finished" shows the headline figures and the two
    buttons, and the cards come after Save. Recommended: as drawn. **Ruled 4 December: as drawn.**
71. The recovery card says "after the last set" after a walk too.
    Recommended: "after you stopped" for anything that is not lifting. **Ruled 4 December: as recommended.**
72. If saving a track fails, the watch goes back to the summary and says
    nothing. Recommended: one line, "couldn't save the track". **Ruled 4 December: as recommended.**
73. **His call.** "You have been away": the words ("5 days", "Here is one
    to start with.", "Not now") are a first draft. His tone. **Ruled 4 December: the words are decided when the reminder is built, last.**

*Settings, pairing, the watch face*

74. **His call.** Two rows in Settings do nothing today: Auto-pause, and
    kg or lb. Drawn as they are. Recommended: take both out until they
    work. **Taken 4 December on his go to build ("I already approved the surfaces"):** kg or lb comes out until it works. Auto-pause stays, because item 89 makes it work on foot.
75. **His call.** The widget's "days" number is his food-log streak, and
    it sits beside training numbers. Recommended: make it training days,
    or say "food" on it. **Taken 4 December on his go to build ("I already approved the surfaces"):** the number becomes training days.
76. The PIN pad has no way back to the welcome screen. Recommended: add
    one. **Ruled 4 December: as recommended.**
77. Three of the five pairing errors are too long for one line at a
    readable size. Recommended: shorter words ("No connection", "Server
    hiccup, try again"). The wording is his. **Ruled 4 December: shorter words, as recommended.** The exact wording comes to him with the build.
78. **His call.** On "Unpair this watch?", which button is the bright one.
    Drawn: Keep bright, Unpair quiet. The same on "Discard this workout?",
    drawn with Keep bright. **Taken 4 December on his go to build ("I already approved the surfaces"): as drawn**, Keep bright.
79. "Start reps at → routine default" really means 10; it reads no
    routine. Recommended: make it read the routine, or call it "10". **Ruled 4 December: as recommended.**
80. The bell rack's bars are about 10 points wide to tap. Kept as today.
    Recommended: the crown picks the bell and a tap anywhere on the rack
    flips it. **Ruled 4 December: as recommended.**
81. Colours for "Take it easy" and "Rough night": today amber and red.
    Recommended: coral for both; the words tell them apart. **Ruled 4 December: as recommended.**
82. **His call.** The welcome line on an unpaired watch. Today: "Your
    training, on your wrist." The brand kit's line is "Serving God's
    Kingdom With Mind, Body & Spirit". And on readiness, "A verdict, never
    a coach", which explains the screen (recommended: keep). **Taken 4 December on his go to build ("I already approved the surfaces"): as drawn**, today's line ("Your training, on your wrist.") and "A verdict, never a coach".
83. The PIN shows in clear as he types. Kept as today; say if it should
    hide. **Ruled 4 December: as recommended.**

*The Heart page*

84. For kettlebell, Freestyle and jump rope today's effort page shows
    average and peak heart rate where the other kinds show steps. The
    drawn Heart page has steps only, and it now stands for the effort page
    of every kind. Recommended: draw that version, with average and peak
    in place of steps. **Ruled 4 December: as recommended.**

*"Still training?" (added later on 3 December; his calls are 85, 86, 88
and 89)*

85. **His call.** Which button is the bright one on "Still training?".
    Drawn: Pause. Today: Keep going. Recommended: Pause. It loses nothing,
    and Resume is one tap away. **Taken 4 December on his go to build ("I already approved the surfaces"): as recommended.**
86. **His call.** Should Pause, taken from this card, also take out the
    minutes he had already stood still, so the walk's time and pace stop
    at the moment he stopped? Recommended: yes. Untested: whether Apple
    Health accepts a pause that starts in the past. If it does not,
    Pitaya's own record can still leave the minutes out. **Taken 4 December on his go to build ("I already approved the surfaces"): as recommended.**
87. On foot (walk, hike, trail run, treadmill), what counts as stopped.
    Today: no taps and a heart rate under 95 for the quiet time, so a slow
    walk is asked while he is still walking, and standing with a high
    heart rate is not noticed. Recommended: on foot, stopped means no
    steps; every other kind as today. This settles the walk half of
    item 69. **Ruled 4 December: as recommended.**
88. **His call.** "Walking again?" on a paused walk, a proposal: wanted?
    Recommended: yes, on foot only, with a tap on the wrist, asked once
    for each pause. The watch never resumes by itself. **Taken 4 December on his go to build ("I already approved the surfaces"): as recommended.**
89. **His call.** If he does not answer "Still training?": today the card
    stays up and the workout runs on. Recommended: on foot, the watch
    pauses by itself after two more minutes, from the moment he stopped,
    which is what the Auto-pause switch in Settings promises and does not
    do (item 74). Every other kind stays as today. **Taken 4 December on his go to build ("I already approved the surfaces"): as recommended.**
90. A paused workout should not be asked "Still training?"; today its
    quiet time runs on through a pause. Recommended: quiet while paused,
    and after a long pause (30 minutes) one card, "Still paused", with
    Resume and End workout, so a forgotten pause does not sit all day.
    Not drawn. **Ruled 4 December: as recommended.**
91. The words. The title stays "Still training?" on a walk too, as today.
    The second line now gives the time ("No activity for 8 min", "No
    movement for 8 min") where today it says "No activity for a while".
    The heart drawing above the title went, to fit the third button. His
    to confirm. **Ruled 4 December: as drawn.**
