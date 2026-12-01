# Pitaya Look — the watch round

**Status: started 1 December 2026. Two directions are drawn for Michael to
choose between. Nothing is built.**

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
- When the wrist is down (Always-On), four screens are not dimmed: the main
  workout numbers, the set logger, the controls and the Summary.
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

## Drawn so far: two directions

Same two screens in each: Home, and a workout running.

| | A · black with colour | B · colour first |
|---|---|---|
| Background | Black, as the watch is built for | The dragonfruit-to-plum colour, edge to edge |
| Where the colour is | A bold card with the ring, and solid tiles in dragonfruit, plum and coral | Everywhere; tiles and chips are frosted panels on the colour |
| Wrist down | Stays as it is, dimmed | Would go to black with the ring and clock only (not drawn) |
| Cost | Least battery | More battery on this kind of screen, and less contrast between tiles |

Content, the same in both:

- **Home:** the ring with workouts this week, calories and active time
  beside it, then six big tiles with icon and name: Routines, Freestyle,
  Walk, Rope, Treadmill, Hike. All of it fits without scrolling.
- **A workout running:** the round at the top, the clock inside the ring
  with the weight under it, the move and reps below, and heart rate, zone
  and calories as three chips. The clock ticks in Play.

Checked in a browser at canvas size. Not checked on a watch, at 41 mm, or
with the wrist down.

## For Michael to rule on

1. **A or B.**
2. Whether the six tiles on Home are the right six, in the right order.
