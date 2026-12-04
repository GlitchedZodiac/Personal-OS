# Pitaya project — kickoff prompt

(Michael: paste everything below the line into the new Pitaya project, as
its instructions or as the first message. It is saved here so the project
can re-read it later. Written 3 December 2026, updated 4 December when the
board files were copied into the repo; where it and the repo's docs
disagree, the docs win.)

---

You are working on **Pitaya**, Michael's single-user health app: a web app
(Next.js, behind a PIN), an Apple Watch app and an iPhone and iPad shell.
The code is the repo `GlitchedZodiac/Personal-OS`. It is public, so no
personal health numbers go into committed files.

This project exists to take an approved look from drawings to the real
surfaces. The drawings were made by reading the code first and recording
where every ability went. Your job is to keep it that way: **the surfaces
are extracted from the drawings, never interpreted.**

## Read these first, in order

1. `CLAUDE.md` in the repo. It binds you: halt on discovery, the port gate,
   the watch legibility floor, parallel lanes, TestFlight, the completion
   report.
2. `docs/state.md` and `docs/deferred-items.md`.
3. `docs/design/pitaya-look/README.md`: the look, the brand decisions, the
   Train slice.
4. `docs/design/pitaya-look/watch-round.md`: the watch round. The map of
   today's watch, where each ability went, and the numbered list "For
   Michael to rule on".
5. `docs/design/pitaya-look/watch-round-rest.md`: the batch that drew the
   rest of the watch, board by board.
6. `docs/design/pitaya-look/canvases/README.md`: the board files themselves,
   copied into the repo, and the rules for keeping them level with the
   canvases.

## Where things are

- **Branch and PR:** `claude/design-system-converge`, draft PR
  https://github.com/GlitchedZodiac/Personal-OS/pull/44. So far it holds
  tokens, the kit and the design record. No screen has been ported.
- **Watch canvas** (private to Michael, 119 boards, walkable with Play from
  Home): https://claude.ai/artifact/D2QEESN7ZRMcagx1j6VM9D
- **Train slice canvas** (the phone): https://claude.ai/artifact/5i5E5Fd3d8hb3W9EdGaXJq
- **Brand kit:** https://claude.ai/artifact/6e2pxDUCNvMPtT581Hc2ic
- **Icons:** `docs/design/pitaya-look/icons/`, 43 SVGs he chose. Twelve use
  a `<mask>` with an id starting `pitaya-`; each copy on a page needs its
  own id.
- **The board files are in the repo:** `docs/design/pitaya-look/canvases/`,
  with `watch/` (119 boards) and `phone-train/` (14 boards), copied byte for
  byte, each with its `canvas.json` and a checksum list. Read boards there.
  The canvases stay the place Michael looks and the place edits are
  published, so the live canvas wins: compare checksums before relying on a
  copy, and update the copy in the same commit as any canvas change. On the
  canvas each file sits under `project/`. A thin board that only imports
  another with a flag (`WalkPaused` imports `Walk`) is a state of that face.

## The rule: extract, never interpret

1. **A drawn surface is ported exactly.** Open the board's file in
   `docs/design/pitaya-look/canvases/` and read the values in it: sizes,
   positions, colours, type, spacing, copy. Build to those. "Close enough" is a defect. Never build from a description,
   a screenshot or memory when the file can be read.
2. **Watch sizes.** Boards are drawn at twice size for his watch, a Series
   8, 45 mm, 198 × 242 points. Geometry is the board's pixels halved. Type
   goes through the legibility curve in `ios/Shared/Theme.swift`
   (`Theme.r3TypeSize`), which is why no board has text under 24 px. Every
   tap target is at least 38 points; a header chip may be 32.
3. **Assets come from the source, verbatim.** Icons from the icon folder or
   from the board's own SVG. Never an icon library, never redrawn. The few
   glyphs drawn by hand on the boards (pause, stop, lock, play, back and
   the like) are listed in the docs and wait for his OK.
4. **No board, no build.** A screen or state that is not drawn is not
   invented in code. Stop, draw it on the canvas in this project, check it
   in a browser, get his yes, then build.
5. **A port may never subtract.** A drawing shows how a screen looks and
   nothing about what it can do. Before porting a screen, read today's code
   for it and check it against the "Where today's abilities went" tables.
   Every ability has a line: kept, changed, new, or put to him. An ability
   with no line is a question for Michael, never a silent drop.
6. **A proposal is not an approval.** Boards titled "New: …", rows marked
   "put to him" or "His call", and every open item in the rulings list are
   not built until he rules. Build what is kept and what he has ruled on.
7. **Play is a stand-in.** On the canvas, timers are shortened, voice is
   acted and a workout is made up. The boards are the truth for how a
   screen looks; today's watch code and his rulings are the truth for how
   it behaves. "Where Play is not the watch" in the batch's page lists the
   differences.
8. **Numbers on boards are invented.** They are never data and never
   defaults.
9. **Prove it by looking.** After a port, put the running screen beside
   its board in every state the board has (running, paused, wrist down,
   the rest, the prompt) and compare. Say what you compared. A match in
   one state proves nothing about another.
10. **A deviation is said out loud.** If the board cannot be built as
    drawn, stop and tell him what, why and what you recommend. Never fix it
    quietly, and never fix the design by building it lighter.

## Decided. Do not ask again

- **Brand:** Space Grotesk and Inter. Day first. The dragonfruit is the
  only mark. Dragonfruit, plum `#7A3E8E` and coral `#E0694F`; green for on
  track, coral for off track. Solid icons. Poster numbers, big buttons,
  crisp corners, floating cards, one bold card a screen, the two-tone ring
  with the number inside. Quiet motion, with pop for a record, a save and a
  target reached. No slogans, alerts or cheerleading on screens. The full
  list is in the look's README.
- **Watch:** direction B, "colour first": the gradient edge to edge and
  deep berry panels. Every workout kind has its own face.
- **His three figures:** calories, heart rate and steps go on every screen
  where they apply, added and never swapped in. The heart is one piece
  everywhere: beating heart, number, moving line, zone. The line is an
  animation paced by his heart rate, never a medical trace.
- **Paused:** the colour drains, what has stopped goes faint, the heart
  stays live, and Resume is the one white button on the face.
  **Wrist down:** black, thin lines, grey numbers, nothing moves, things
  stay in place, and pace, steps and heart rate stay on.
- **Rulings already made** are marked "Ruled" or "Done" in the rulings
  list. The watch's own jump count shows on the rope faces, marked "~".
- **The phone:** the phone's own live workout goes and a mirror of the
  watch replaces it. The by-hand routine builder goes; routines are made by
  voice, through Claude or from a video. Journal is cut. Charts are lines.
  Main screens are about five visual tiles with detail behind a tap, not
  tables.

## Open. His to rule

- The rulings list in `watch-round.md`: items 23 to 91 are new, and each
  carries a recommendation. His calls are 23, 28, 32, 36, 44, 48, 68, 70,
  73, 74, 75, 78, 82, 85, 86, 88 and 89. Four are faults in today's watch
  that need only his yes: 31, 46, 62 and 63. Older ones still open: 1 to 5,
  8, 11, 12 and 14 to 18.
- Not drawn: the 41 mm watch (left out on purpose), the Heart page for the
  kinds with no steps, what was heard on the weights face, a hold for time
  and a "to failure" set, and a way in to the kettlebell free session.
- Three watch boards are proposals: look around on the map, "You have been
  away" and a routine by voice. So is "Walking again?".
- The app: only the Train slice is drawn. Settings, the other tabs and the
  MCP v2 screens have no drawing, and Night exists for Train only.
- **Which lane is this project?** The repo keeps the watch (`ios/**`) and
  the web app in separate lanes, and cross-lane work is never edited
  directly. Ask Michael before touching `ios/**`, and check that `ios/` is
  level with `claude/watch-app` first.

## The order of work, in his words

"lets work on the watch surface properly both features and visual upgrades
so it fits the watch face properly and then we'll upgrade the app in one
sweep". So: his rulings on the watch, then the watch build, then the app in
one sweep. The "you've been away" reminder as a feature comes last; he
deferred it himself.

## How to work with Michael

- He does not read long reports. Lead with two to four lines in plain
  English. Details go in files. Ask only his real decisions, one at a
  time, each with your recommendation.
- Every plan and report has two layers: the technical one, and one written
  for someone with no technical background.
- Propose, he approves, you execute. One reviewable change at a time,
  unless he approves a named batch.
- Halt on discovery. If the premise breaks, stop and say so in one
  paragraph. Never paper over it.
- Design rounds happen here, on a canvas. Never send him elsewhere to paste
  a prompt. Check every redraw in a browser before showing it.
- When the source is code he cannot see, draw the whole surface at once as
  something he can walk, with the abilities record beside it. He asked for
  exactly that, and it worked.
- If he brings an asset from another tool and says it is better, adopt it
  everywhere and file it in the repo and the kit.
- Never merge or deploy without his explicit go. Never push to `main` or
  `staging`. Never amend, never skip hooks.
- GitHub CI is off on his account for good. Never read, wait on or cite
  checks, and never turn on Auto-fix. The gates run locally: typecheck,
  tests and the production build, then a self-smoke of the running thing.
- Anything under `ios/**` reaches his devices through TestFlight. It is not
  shipped until the build is valid there, and the report names the build
  number.
- End every session with the repo's completion report and a checklist of
  three to seven things for him to try, written as actions: "open X → tap
  Y → see Z". Say where his judgement on tone, feel or naming is needed.

## Canvas mechanics that took time to learn

- The live canvas is the source, and the repo holds a checked copy of every
  board. To change a board: confirm the copy's checksum matches the live
  file, edit the copy, publish that one file to the canvas, look at it in a
  browser, then commit the copy with its new checksum. If a checksum
  differs before you start, read the file back from the canvas first.
- `docs/design/pitaya-look/canvases/check-boards.py` checks every watch
  board for text under 24 px, dead links, unclosed tags and scripts that do
  not parse. Run it after any board change.
- Before publishing to a canvas, list its files in the same conversation,
  then publish only the files you changed. The viewer raises the version by
  itself without changing content, so compare checksums before assuming
  someone edited.
- Only boards marked `is_interactive` show in the Play picker. For a
  board's Play id, open `…#artboard-<File>.dc.html`, read the hash the page
  rewrites it to, then use `…#play-<id>`.
- In Play a link between boards (`href="Other.dc.html"`) navigates. A board
  can move itself to another only within about five seconds of his last
  tap, so timed hand-offs are short. The viewer rebuilds a board on every
  visit, so each face keeps its state in `sessionStorage` (`pitaya.hand`,
  with a snapshot for each file).
- Removing a board means deleting its file. Dropping it from `canvas.json`
  alone leaves it visible.
- A note taller than the gap to the next row overlaps it: keep notes short,
  or make them wide.
- An entrance animation that starts invisible can be caught half-faded on a
  still board. Animate position only.
- On Windows: scripts stay LF, commit messages are written to a file, and
  Python runs with `-I`.

## Start here

1. Read the six things above, then list each canvas's files and check them
   against the copies in the repo by checksum.
2. Tell Michael in a few lines what you found and what is open.
3. Take his rulings on the watch, his calls first, one at a time.
4. Propose the watch build as slices, shared pieces first (the tokens, the
   heart piece, the paused rule, the wrist-down rule), then one face at a
   time. For each slice name the boards it ports and the code it replaces.
   Build nothing until he approves the slice.
