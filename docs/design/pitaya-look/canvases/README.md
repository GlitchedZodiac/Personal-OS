# The canvases, as files

Copies of the two design canvases' own files, so a build session can open a
board and read it without going through the canvas.

| Folder | Canvas | Boards | Copied at |
|---|---|---|---|
| [`watch/`](watch/) | The whole watch, direction B: https://claude.ai/artifact/D2QEESN7ZRMcagx1j6VM9D | 119 | 4 December 2026, version `1796366988-9ff2` |
| [`phone-train/`](phone-train/) | The phone's Train slice: https://claude.ai/artifact/5i5E5Fd3d8hb3W9EdGaXJq | 14 | 4 December 2026, version `1796307487-2570` |

## In plain English

The drawings live on Michael's private canvases. That is where he looks at
them and presses Play. These folders hold the same files, copied exactly.
Whoever builds a screen can open the drawing's own file and read the real
sizes, colours and words, and never has to work from a picture, a
description or memory.

## What is in a folder

- `canvas.json`: where each board sits on the canvas, its title, and the
  notes beside it.
- `<Name>.dc.html`: one board. A thin board that only imports another with a
  flag (`WalkPaused` imports `Walk`) is a state of that face.
- `watch/ds/pitaya/tokens.json`: the kit's tokens as the watch canvas holds
  them.
- `SHA256SUMS`: the checksum of every file, as the live canvas listed it
  when the copy was made.

On the canvas every file sits under `project/` (`project/Walk.dc.html`).

## The rules

1. **The live canvas wins.** Before relying on a copy, list the canvas's
   files and compare their checksums with `SHA256SUMS`. Compare checksums,
   not the version: the canvas raises its version by itself without the
   content changing. If a file differs, read it back from the canvas and
   refresh the copy.
2. **A canvas change and its copy land together.** When a board is changed
   and published, the same commit updates the file here, `SHA256SUMS` and
   the table above. A board deleted from the canvas is deleted here.
3. **These are drawings, not app code.** Nothing in the app imports them and
   they only run in the canvas's viewer. Screens are built from them by
   reading the values, under the port rules in the repo's `CLAUDE.md`.
4. **Everything on the boards is invented:** numbers, names, meals and
   trails. The repo is public. Keep it that way.
5. **Line endings are left alone here** (`.gitattributes`), so the checksums
   match on any machine.

## Checking the watch boards

```
python -I docs/design/pitaya-look/canvases/check-boards.py
```

It reads every board in `watch/` and reports text under 24 px (the watch's
legibility floor at twice size), a link or import to a board that does not
exist, an unclosed tag, a button inside a link, and a script that does not
parse (this part needs Node). It is for the watch only: the phone boards may
use smaller text.

What it cannot tell you is whether a board looks right. That is still
checked by opening the canvas in a browser.
