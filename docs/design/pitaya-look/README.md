# Pitaya Look — the design round, slice 1: Train

**Status: the look is approved (1 December 2026) and the icon set is adopted. Next, in Michael's order: the watch (features and look), then the app in one sweep. Nothing is built from any of it yet.**

**The watch round has its own page: [`watch-round.md`](watch-round.md).** Since 3 December the whole watch is drawn and can be walked on the canvas (119 boards); that batch is in [`watch-round-rest.md`](watch-round-rest.md).

**The board files are in the repo: [`canvases/`](canvases/).** Since 4 December both canvases' own files are copied there byte for byte, the watch (119 boards) and the phone's Train slice (14 boards), so a build reads the drawing's file and not a picture of it. The canvases stay where Michael looks and where edits are published; the folder's README says how the two are kept level. It waits on his rulings.

## Where the look stands — 1 December 2026

**Decided, in the brand kit** (https://claude.ai/artifact/6e2pxDUCNvMPtT581Hc2ic):
fonts (Space Grotesk and Inter), colour (dragonfruit with plum and coral),
the dragonfruit as the only mark, 43 solid icons, charts (rings, glowing
draggable lines), quiet motion with pop for three moments, a voice with no
slogans, Day first, and 25 identity choices (poster numbers, big buttons,
crisp floating cards, one bold card and the ring on every screen).

**Drawn, on the canvas** (https://claude.ai/artifact/5i5E5Fd3d8hb3W9EdGaXJq):

| Board | What it settles |
|---|---|
| Train (Day, Night, and while a workout runs) | The pattern for every screen: bold card with the ring, a row of what happened, three tiles. |
| All records · Jump rope | Detail pages one tap down. |
| Routines · a routine's own page | The phone as a library of routines made by voice, through Claude or from a video. |
| The session | One whole session: what he did, his body, one line of improvement. |
| Live from the watch | The phone mirrors a workout; it no longer runs one. |
| The three moments | Where the app is allowed to pop. |
| Icon library | The 43 icons. |

**Ruled by Michael along the way:** Journal is cut; the phone's own live
workout is removed in favour of the mirror; the by-hand routine builder is
removed; pop wins for the three moments; lines, not bars; the look is
approved as the pattern.

**Queued as features** (`docs/deferred-items.md`): routines made of mixed
parts, matching a Freestyle to a routine, the live mirror, Claude choosing
icons, the "you've been away" nudge, sound and haptics.

### Recommendations before the sweep

1. **Draw the other tabs before porting them.** Only Train is drawn. Today,
   Food, Body, Spirit and Settings, and the MCP v2 screens (day ledger and
   targets, corrections and undo, the exercise library, added fields) have
   no drawing in this look, and the repo's rule is that an undrawn screen is
   not invented. One short round per tab, reusing Train's parts.
2. **Ship the first sweep in Day only.** Night is drawn for Train alone and
   the Night values of plum and coral are provisional. Today a phone in dark
   mode opens Night by default and unconverted screens are unreadable in
   places. Make Day the default (his pick) and hold Night back until it is
   drawn everywhere.
3. **Keep the look and the features in separate releases.** The reface can
   ship on what the app already does, plus the removals he ruled. Mixed
   routines, the mirror and matching need new data and a watch build; tying
   them to the reface makes one change too big to check.
4. **Port in the plan's order:** values first (`app/globals.css`, then the
   kit in `components/ui`), then screens, with the design gate ratcheting
   down. The icons come from `icons/` in this folder.
5. **Three small things to settle while porting:** which lifts are the
   "main" twelve on All records; whether a save gets a tick or a chime; and
   that oxygen and temperature are shown as the day's reading, because that
   is what is stored.

The round is designed in the session, on a Design canvas. The brief is
[`../pitaya-look-design-prompt.md`](../pitaya-look-design-prompt.md).

- **Canvas (private to Michael):** https://claude.ai/artifact/5i5E5Fd3d8hb3W9EdGaXJq
- **Drawn from:** the original Train screen in `pitaya-app.dc.html`, on the
  tokens and type scale in `pitaya-tokens.md` → "The standard". Icons are
  the app's own, from `components/pitaya-icons.tsx`. Every number on the
  canvas is invented.

## Second pass — five highlights (2026-11-13)

Michael's reaction to the first pass: too many sections he never looks at,
too much text, too many tables. He asked for highlights with drill-downs,
and for the five things Train must show, chosen from how he actually uses it.

What his logs show (read through the connector, no numbers kept here):

- Most sessions arrive from the watch as Freestyle, or from Claude. The
  phone's own "Start live workout" is rarely the way in.
- Every session carries calories and heart rate. Tonnage is missing on
  about half, so it cannot be the headline number.
- Records have recently moved together, a whole bell size up.
- No week is planned in the app. Rope is mostly rounds inside circuits.
  Named trails are occasional.

**Train is now one phone screen with five tiles.** Each tile is a tap into
detail:

| Tile | Shows | Tap opens |
|---|---|---|
| This week | Calories burned, sessions and active time, a seven-day strip of hard and easy training | The week: its sessions and its plan (**not drawn yet**), then all activities |
| Last session | What it was, minutes, calories, a zone bar, average heart rate | That session's page (exists today) |
| Your bell | The weight he is on now, how many lifts moved up | All records (drawn) |
| Walking | Distance and steps this week | Steps & calories history (exists today) |
| 8 weeks | Weekly burn as eight bars, one line of verdict | Trends (**not drawn yet**): volume, by movement, jump rope, trails, effort |

One small **Start** button in the header replaces the two large buttons and
opens the Routines sheet.

## Brand kit — Michael's decisions (2026-11-14)

The round turned into a brand kit, built together. Michael asked where the
blue came from; the honest answer was "nobody decided it", so the brand got
written down. He picks on a choices page; the kit records what he picked.

- **Brand kit (private to Michael):** https://claude.ai/artifact/6e2pxDUCNvMPtT581Hc2ic
- **Choices page (private to Michael):** https://claude.ai/artifact/DkwFYyWeMBJvwVVwgVo2eV

| Part | Decision | What it changes in the app when ported |
|---|---|---|
| Fonts | Space Grotesk for titles and numbers, Inter for the rest | Replaces Familjen Grotesk and Instrument Sans everywhere, the watch included |
| Default look | Day first | Appearance defaults to Day, not System; this also settles look-plan D17 |
| Logo | The dragonfruit, alone | The diamond bullet goes (record banner, kickers, the tokens doc's "mark") |
| Glow | Strong, under lines and rings | Reverses the brief's "no glow" for charts |
| Under a line | A fade | Reverses the brief's "no gradients" for charts only |
| Motion | Quiet, with pop for a record, a save, a target reached | Settles look-plan D1 |
| Tagline | Serving God's Kingdom With Mind, Body & Spirit | Replaces "It's just you. Prove it." |
| Voice | No slogans, alerts or cheerleading on screens; numbers and trends | "Yesterday's you lifted less.", "Best week yet" and clever empty states are cut |
| On track / off track | Coloured | Reverses the Body round's "never red, never HIGH"; `lib/delta.ts` and the Body screen need a pass |

**Round 2 (same day):** the palette is dragonfruit with **plum and coral**,
its neighbours on the colour wheel; green marks on track and coral off
track; the old blue is retired. Icons are **solid**, and the kettlebell is
redrawn with a round bell and a wide handle.

**Round 3 (same day): identity and feel, decided.** Michael asked for it,
pointing at how the Process Lounge design system got its character: not from
fonts and colour but from choices like big or small numbers, highlights or
detail, words or pictures, and how things move and respond. He answered all
25 questions. The brand kit lists them; in short:

| Group | His picks |
|---|---|
| Scale | Poster numbers (54 px or more) · big full-width buttons (48 px) · large solid icons that lead |
| How much, how it is said | Highlights over detail · pictures before words · exact numbers · an icon as the label |
| Shape and surface | Crisp corners (about 6 px) · floating shadow cards, no outline · one bold dragonfruit card per screen · the two-tone ring with the number inside as the signature |
| Motion | A press shrinks · numbers count up · lines draw themselves · a tapped tile opens into its screen |
| Touch | Detail opens in a bottom sheet · swipes for time, refresh and back · press and hold to peek |
| Sound and feel | A soft tick on saves, a chime for the three moments · light haptics |
| Getting around | Icons-only tab bar · the mic becomes the bar's centre button (the floating dock goes) |
| States | On / off track colours the number itself · loading shimmers · an empty screen says one plain line |

What this changes at port time, beyond the table above: the radius and
shadow tokens (soft 12–24 px corners and hairline cards become crisp
floating cards), the bottom nav (labels go, the voice dock moves into it),
and three things that do not exist in the app yet: sound, haptics and the
tile-to-screen transition. Each needs its own ticket; none is started.

## Fourth and fifth pass — round 3 applied to Train (2026-11-14)

**Fourth pass (rejected).** Train was redrawn taking the picks literally:
icons with no words, one number per tile, the week's calories as the poster
number. Michael's reaction: "why does train have calories? or is this the
home page? train should have workouts so far - calories burned", "it did
get TOO Simplistic", "less modern than I thought it would", "looks offset",
and "remove the journaling we're not doing that".

**Fifth pass (on the canvas now).**

| Part | Shows | Tap opens |
|---|---|---|
| The bold card | A ring with the number of workouts this week inside it, split strength / easy. Beside it: calories burned and active time. Under it: the draggable line of calories by day, and a full-width Start button | Start → the Routines sheet |
| Workouts so far | One card per workout this week, newest first: kind, day, minutes, calories, its heart-rate line. Swipes sideways | That session (exists today) · "All" → all activities |
| Your bell | The bell he is on, a small ring of lifts moved up | All records (drawn) |
| Walking | Distance this week, thin bars by day | Steps & calories history (exists today) |
| 8 weeks | The trend, coloured green when on track | Trends (**not drawn yet**) |

Lessons taken from the rejection:

- A screen leads with what it is about. Train's poster number is workouts;
  calories burned is the second line.
- "An icon as the label" does not mean no words. Each tile keeps a name of
  one or two words and a second number, or it cannot be read.
- "Modern" is depth and glow, not emptiness: the bold card deepens from
  dragonfruit to plum, charts run edge to edge in their cards.

**Journal is cut.** Michael, 2026-11-14: "we're not doing that." The tab bar
is Spirit, Food, the mic, Today, Settings. Read as the Journal tab leaving
the app, not only this screen; he was told so and has not objected. The app
is untouched: see `docs/deferred-items.md`.

Checked in a browser, Day and Night, at rest. Not checked: dragging the line
on the new board, and the swipe on the workouts row.

**Later the same day, from his comments on the canvas:**

- **Quiet or pop is closed.** "pop definitely wins here", on board B (pop,
  three moments only). Board B is marked chosen, A not chosen. Both boards
  still carry the old look, the retired diamond and the cut line
  "Yesterday's you lifted less."; they are redrawn with the other boards.
- **Jump rope: "again line graphs".** The eight-week bars are now a smooth,
  draggable line (tested), and the page moved to the new fonts, floating
  crisp cards and the four-tab bar. Its two session tables remain; whether
  he wants those as lines is asked, not answered.
- All records and the three moments followed the same day (below). Every
  board in the "Where the taps lead" row is now in the new look. Night is
  drawn for Train only.

### All records and the three moments, in the new look (2026-11-14)

On his "Yes, do those".

**All records.** Where the old board's parts went:

| Old board | Now |
|---|---|
| Kicker "52 movements · heaviest ever" | A "52 lifts" marker in the header. |
| Sort: Recent · A–Z · Heaviest | Kept, as one crisp control. Not live on the canvas. |
| "This week · 2 moved", two rows | Two tiles: the new weight, the gain, the lift and the day. Each opens its session. |
| "Earlier" rows: name, "was 16 kg · Nov 4", the weight | Rows: name, date, and the weight **before → now** as two pills. "First record" is kept. Each opens its session. |
| "11 of 52 shown. The list keeps going." | Kept. |
| — | **New**, the bold card: a ring of how many main lifts have moved up a bell, his top bell, how many moved this week, and a draggable line of the average bell across his lifts over eight weeks (tested). |

Two questions the new card raises for the port, neither answered: which
lifts count as the "main" twelve, and whether an average bell is the right
single line (it needs each record's date, which the records already carry).

**The three moments.** Redrawn from the chosen board: the diamond is gone,
"Yesterday's you lifted less." is gone, the target ring carries its number
inside it, and each caption says what is heard. My reading of his sound
pick, for him to correct: a chime for a record and for a target reached, a
soft tick for a save. Replay works (checked).

**Housekeeping worth knowing.** Taking a board out of the canvas index does
not remove it: the canvas shows any board file it finds. The old phone live
board and the not-chosen quiet moments board were still visible in a corner
until their files were deleted from the canvas. Both remain in the canvas's
version history.

## Routines and the session — his direction (2026-11-14)

Michael, in the session: routines must become "ultra flexible", built from
parts that "mix and mingle", made "via claude" and repeatable. His examples:
a 20-minute EMOM that cycles four moves followed by a 20-minute walk, as one
routine; three rounds of several kettlebell moves that get progressively
harder; a video he gives Claude to follow. "None of this will actually
happen on the phone": workouts run on the watch, "the phone is a repository".
He wants to point a Freestyle back at a routine afterwards, or set one up by
speaking to the watch. And: "I look at a whole session and I can click into
it to view the list of workouts I did in that session + all that data back
on my phone and one small thing telling me my improvement over last week."

**Drawn from that, two boards:**

| Board | Shows |
|---|---|
| Routines · the library | A ring of how many of the week's workouts followed a routine, the Freestyles still unmatched, and one button to match them. Then each routine as a card: its length, how often and when it was last done, how it was made (spoken, told to Claude, from a video), and a **strip of its parts** in proportion (EMOM then walk · three rounds getting heavier · twelve moves from a video). A "New routine" row offers the three ways in. |
| The session | What it was and when, the routine it followed (with Change, which is also where a Freestyle gets matched). A bold card: minutes inside the ring split hard / easy, calories, average heart rate, **one line of improvement over last week**, and the heart-rate line across the session with its rounds marked under it (draggable, tested). Then "What you did": each move with its load round by round. Then six body tiles: top heart rate, minutes in hard zones, recovery, weight lifted, oxygen, temperature. |

Train's big button now reads **Routines** and opens the library, because
nothing starts on the phone. The workout cards on Train open the session.

**What the app cannot do yet** (queued as a feature in
`docs/deferred-items.md`; none of it is design work):

- A routine is one kind with one flat list of steps. It cannot hold two
  parts, or a weight that changes by round.
- A saved workout has no link to the routine it followed, so there is
  nothing to match a Freestyle to.
- Oxygen and wrist temperature are stored per day, not per workout. The
  board says so: "Oxygen, today" and "Outside" (the weather's temperature).

**Where the old Routines sheet went:**

| Old sheet | Now |
|---|---|
| A sheet over Train | A page of its own, the library. |
| A row per routine: name and a line of moves | A card per routine with the strip of its parts. The full list of moves is one tap in, on the routine's own page (drawn). |
| "On watch" pill on every row | One "3 on your watch" marker in the header. |
| "+ Build new routine" | "New routine": say it, chat, or send a video. The by-hand form is **ruled out by Michael**, 2026-11-14 ("No, Claude and voice"). |
| "Tap one to start it live here", the "Guided clock" pill, the Live session board | **Not carried over.** *Needs a ruling:* the board is kept on the canvas, labelled, until he says. |

**Where the by-hand builder page went** (`/health/workouts/routines`, read
from the code before his ruling was recorded):

| The page can | Now |
|---|---|
| List the saved routines | Kept: the library. |
| Build a routine by hand: name, kind, minutes, rounds, rest, and steps picked from the movement list | **Ruled out by Michael**, 2026-11-14 ("No, Claude and voice"). A routine is made by saying it, telling Claude, or sending a video. |
| Edit a routine by hand | **Ruled out** with the form. Claude edits it. |
| Archive a routine | **Kept, moved** to the routine's own page, one tap in from the library (drawn). Claude has no way to archive a routine today, so without this the ability would vanish. |
| "Raise" and "deload" suggestions with a one-tap Apply | **Kept, moved**: a routine that is ready shows "Raise ready" on its card in the library; Apply is on the routine's own page (drawn; pressing it in Play shows the raised state). |

**The routine's own page (drawn 2026-11-14, on his "Draw it").** One tap in
from the library:

- a ring of its length, split into its parts;
- how often it was done, when last, and the calories it burns each time;
- the raise suggestion: what changes, why, and an Apply button;
- the parts in order, each move with its load round by round;
- a draggable line of the weight lifted each time he did it (tested);
- "Change it with Claude", which is how a routine is edited now;
- "Archive this routine".

Not drawn: the confirm step for Archive, a routine with no runs yet, a
routine made of two different parts (EMOM then a walk), a deload
suggestion, Night.

### Now on your watch — the live mirror (2026-11-14)

His question: "can it sync to the watch activity live or do I choose one or
the other?" Read from the code: today it is one or the other. The phone's
live sheet is its own stopwatch and set counter with no heart rate; the
watch records and sends the workout when it ends; nothing mirrors between
them, and the iPhone app is a shell around the web UI. Running both would
save two workouts. He was offered a mirror instead of a choice and said
"Draw it".

**Drawn, two boards:**

- **Train · while a workout runs on the watch.** The bold card's button
  becomes "On your watch now · 12:40" with a live dot. Nothing else moves.
- **Live from the watch.** The clock inside the ring (round done, round
  under way), the move he is on as the poster line with reps and load, a
  five-step marker and the next move, live heart rate, zone and calories,
  the last minutes of heart rate, and the three rounds as tiles. One plain
  line says the phone only shows it. The clock ticks in Play (checked).

**Where the old phone live sheet went:**

| Old phone live sheet | In the mirror |
|---|---|
| Running clock | Kept, from the watch, inside the ring. |
| Routine name, "movement 1 of 4" | Kept: name, round, move, the five-step marker, the next move. |
| Current move, load, reps | Kept, as the poster line. |
| Log a set / take one back | **Ruled out on the phone** by Michael, 2026-11-14. The watch records. |
| Rest timer, tap to skip | Skipping is **ruled out on the phone**. The mirror's rest state is **not drawn yet**. |
| Previous / next movement | **Ruled out on the phone.** |
| End and save, "Saving…" | **Ruled out on the phone.** It ends on the watch. |
| Guided EMOM clock with beeps | The phone's own clock and beeps are **ruled out**. The mirror's EMOM state (the minute counting down) is **not drawn yet**. |
| — | New: live heart rate, zone, calories and the recent heart-rate line. |

**Ruling, 2026-11-14.** Asked "Remove the phone's own live workout in favour
of this mirror?", with the four things it can do that the mirror cannot
listed first, Michael answered **"Yes, remove it"**. The old board is off
the canvas.

Order for the port: the live sheet leaves with the reface; the mirror comes
later, as a feature. In between the phone shows no live workout at all.
That fits "none of this will actually happen on the phone", but the port's
report must say it. Workouts already saved from the phone's live sheet stay.

Not drawn yet: the rest state, the EMOM state, a Freestyle with no routine,
the connection dropping, Night.

For the build (queued in `docs/deferred-items.md`): Apple lets a watch
workout mirror to its iPhone app while it runs. That is stated from Apple's
platform, not tested in this app. Because the iPhone app is a web shell, the
live data has to be bridged into the web UI or shown natively.

## The look is approved; the icon library comes first (2026-11-14)

Asked "Is this look approved as the pattern for the rest of the app?",
Michael answered **"Yes"**, with a condition: "create a small library of
icons for the app first to decide". He did not like the walk icon (the
footprints). He asked for treadmill, hike, jumping rope, dumbbells,
machines, barbells and tendon rehab ("a band maybe?"), "and others". And
he wants flexibility: "a way for the MCP to create an icon if a new thing
doesn't exist yet", within limits set by "a library of 30-40 icons that
the app can use and claude matches to". He floated downloading one.

**Drawn: the Icon library board**, at the top of the canvas. 47 drawings in
one solid style on the 24-point grid:

- **Lettered, for him to pick:** Walk (A figure · B shoe · C footprints),
  Hike (A mountains · B pack and pole), Treadmill (A the machine · B someone
  on it), Jump rope (A the rope · B someone jumping), Machines (A weight
  stack · B cable and seat), Tendon rehab (A loop band · B band with
  handles · C care).
- **One drawing each:** dumbbell, barbell, kettlebell, bodyweight, pull-up
  bar, run, bike, swim, stairs, stretch, yoga, breathing, rest day; how a
  routine is built (timed, rounds, from a video, spoken, told to Claude, on
  the watch); the numbers (calories, heart rate, zones, time, oxygen,
  temperature, body weight, place, calendar, moved up, done); the four tabs;
  and "any activity", the one used when nothing fits.

My own read: the two machine drawings are the weakest.

**How it would work in the app** (a feature, queued in
`docs/deferred-items.md`):

- Every icon has a name. A movement, a routine or a kind of workout stores
  one name.
- When Claude creates something it picks the closest name from the list.
- When nothing fits it uses "any activity" and notes what was missing, so a
  proper icon gets drawn.
- Claude drawing a brand-new icon itself is possible later, inside rules
  (same grid, solid, one colour, a size limit, cleaned before it is stored,
  and shown to him before it appears). It is the riskier half: quality
  varies, and the repo is public, so stored drawings must be cleaned.

**A rule this touches, for his ruling.** `CLAUDE.md` says designed screens
use only Pitaya's own icons, never a library's. That rule was written after
generic library icons shipped by mistake. Downloading a set would change
it. Recommended: keep our own set and add to it on request; it keeps one
look and no licence to track. His call.

Once he has picked: the chosen icons and the crisp corner and shadow values
go into the brand kit, then Settings is drawn.

**Outcome, 1 December 2026.** Michael had ChatGPT draw its own versions and
chose them: "it's much better - use the ones chat gpt made for our icons".
The 43 files are in [`icons/`](icons/) and in the brand kit, and every board
on the canvas now uses them. The 47 drawings above are retired (they remain
in the canvas's version history). The set also settles the lettered rows:
walk is a shoe, hike is mountains, the treadmill is the machine, jump rope
is the rope, machines is a cable machine, and tendon rehab is band training.
The rule question is settled the same way: these were drawn for Pitaya, not
taken from a general library, so `CLAUDE.md`'s port gate stands as written.
The corner and shadow values are in the kit. Settings waits: he moved the
watch ahead of it.

## Third pass — the chart language (2026-11-14)

Michael's reaction to the five tiles: right content, but the bars "look
old". He asked for modern, tappable or draggable line graphs and sent two
reference screenshots (dark analytics dashboards: rings with a number in the
middle, smooth glowing lines with a marker and value tag, thin rounded bars,
a pink-and-blue pair).

The reference set the chart forms, not the brand. Pitaya's colours stay.

| Tile | Chart now |
|---|---|
| This week | A two-tone ring (hard / easy) with the week's calories inside, and a smooth line of the week's days with a marker and a value tag. **Draggable.** |
| Last session | A smooth heart-rate line. |
| Your bell | A small progress ring: lifts moved up, of all lifts. |
| Walking | Seven thin rounded bars. |
| 8 weeks | A smooth line with a marker and a value tag. **Draggable.** |

Train · highlights is drawn in Day and Night from one file (a `night`
switch), so the two cannot drift apart.

**Three choices that depart from the original brief, for his ruling:**

1. A soft glow under lines and rings. The brief said no glow; his references
   show it. Kept restrained.
2. A second colour, the palette's slate blue, for easy days and walking. The
   brief said one accent.
3. No colour fades: the fill under a line is a flat tint. The brief said no
   gradients, and this keeps to it.

For the port: the draggable lines need a pure function from a pointer
position to the nearest point, with unit tests, and a keyboard path (the
canvas uses a native range input for both). The pages the taps open still
use the old bar charts and follow once this style is approved.

## Where everything on today's Train went (second pass)

Read from the code (`app/(tabs)/health/workouts/page.tsx` and the components
it mounts). Nothing is dropped without a ruling; most things moved one tap
down.

| Today | In the design |
|---|---|
| Header kicker and title | Kept. The kicker is trimmed to "Week N". |
| Header pill: tonnage lifted | **Moved** to Trends. The week's headline is calories burned. |
| Start live workout · Routines (two buttons) | **Merged** into one Start button → Routines sheet. *Needs a ruling.* |
| Start picker sheet | **Merged** into the Routines sheet. |
| Live session, "Saving…", the guided EMOM clock | Kept, behind Start. The last two are not drawn yet. |
| This week · planned | **Moved**: planned days appear as outlines in the week strip only when a plan exists; rows and their actions live on the week page. |
| Overview: sessions, active time, kcal | Kept, in the This-week tile. |
| Overview: outdoor km, rope time | **Moved**: distance to the Walking tile, rope time to Trends → Jump rope. |
| View activities → | **Moved**: the This-week tile opens it. |
| Steps & calories history → | **Moved**: the Walking tile opens it. |
| Record banner | **Replaced** by the Your-bell tile. The banner itself returns as the moment a record is set (see A / B). |
| Today's session card | **Replaced** by the Last-session tile; the movement rows are on the session's page. |
| Volume · 8 weeks, By movement · 8 weeks | **Moved** to Trends. Train keeps eight bars. |
| Jump rope section | **Moved** to its own page, reached from Trends. |
| PR wall | **Moved** to All records. |
| Trails card | **Moved** to Trends. |
| Trails: "● Record" (only shows a message) | **Proposed drop.** *Needs a ruling.* |
| Effort · time in zones | The latest session's zones are on the Last-session tile; the rest moved to Trends. |
| Empty states | To be redrawn for the five tiles. |

Changed by the fifth pass:

| Today | In the design |
|---|---|
| Today's session card | Now the "Workouts so far" row: every workout of the week, not only the last. |
| Start live workout · Routines | **Start live workout is ruled out** by Michael, 2026-11-14, with the phone's live session, its "Saving…" state and its EMOM clock. The bold card's button is **Routines** → the library. While a workout runs on the watch it reads "On your watch now" → the mirror. |
| The voice dock (floating mic) | **Moved** into the tab bar as its centre button (round 3). |
| Tab labels | **Removed** (round 3: icons only). Each tab keeps its accessible name. |
| Journal tab | **Ruled out by Michael** 2026-11-14. |
| Week picker | **New**: a "Week N" control with back / forward in the header (round 3: swipe through time). Tapping it opens a calendar sheet: a month, a dot on each day trained, tap a week to pick it (Michael, 2026-11-14: "clicking should let me do a calendar sorting no?"). Whether it should also switch the page to a month or a custom range is asked, not answered. No week page is drawn yet. |

## For Michael to rule on

1. **Drop "● Record"** on Trails. It does nothing but say recording lives on the watch.
2. The five recommendations under "Where the look stands", above.

Settled since the first list: the look is approved as the pattern for the
rest of the app (2026-11-14, icons first); the five highlights stand; quiet motion with
pop for three moments (brand kit); the phone's own live workout is removed
in favour of the mirror of the watch (2026-11-14); the by-hand routine
builder is removed, routines are made through Claude, voice or a video
(2026-11-14).

## Also on the canvas

- **Where the taps lead:** All records, Jump rope, the Routines sheet, the
  live session.
- **A · quiet / B · pop:** three moments drawn two ways. Press Play, then Replay.
- **First version:** the long Train page in Night, its states and its empty
  week, kept at the bottom for comparison.

## Departures from the original Train design

- The first pass kept the original's structure. The second pass does not: it
  keeps the original's language (cards, the raspberry accent, the bar ramp,
  the pill button) and changes what the screen is for.
- Type sits on the seven-step scale with the 12 px floor (look-plan D12);
  labels use the darker grey (D14); cards are a hairline plus a 1 px shadow.

## New glyphs drawn for this round

Check, chevron (right, down, left), info "?", plus, minus, and the trend
marks (rising, steady, falling). Same grammar as the app's icons.

## Not drawn yet

The week page and the Trends page; Night and the empty state for the new
Train; Night for the other pages and sheets; the guided EMOM clock; the
"Saving…" state; loading and error states; the wide desktop column; the
handoff spec. Motion was checked for rendering, not for feel.
