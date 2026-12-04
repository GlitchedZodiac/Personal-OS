# Pitaya icons — the adopted set

43 icons, solid, on a 24-point grid. Michael had them drawn with ChatGPT and
adopted them on 1 December 2026 ("it's much better") over a set drawn in the
design session. These files are the source for the port: icons are copied
from here, never redrawn from memory and never swapped for a library's.

| Folder | Icons |
|---|---|
| `Training/` (19) | kettlebell, dumbbell, barbell, cable-machine, band-training, bodyweight, pull-up-bar, jump-rope, walk, treadmill, run, hike, stairs, bike, swim, stretch, yoga, breathing, rest-day |
| `Routines/` (6) | emom, rounds, from-video, spoken, told-to-claude, on-the-watch |
| `Metrics/` (11) | calories, heart-rate, zones-trend, time, oxygen-water, temperature, body-weight, place-trail, calendar, moved-up, done |
| `Navigation/` (4) | spirit, food, today, settings |
| `Other/` (1) | any-activity, the stand-in when a new kind of workout has no icon yet |
| `Alternates/` (2) | hike-pole, loop-band. Spares, not in use |

## How they are built

- Every file is a 24 × 24 `viewBox` with `fill="currentColor"`, so an icon
  takes the colour of the place it sits in.
- Twelve files cut a detail out of a shape with a `<mask>` (the pulse line
  in the heart, the window in the calendar). Each mask has an id that starts
  `pitaya-`. When two copies of one icon land on the same page, give each
  copy its own id, or the second mask is ignored.
- The files hold drawing markup only: `svg`, `title`, `defs`, `mask`, `g`,
  `path`, `rect`, `circle`, `ellipse`. They were checked for scripts, links
  and outside references before they were used, and have none.

## How they are used

- In a tile: dragonfruit for strength, plum for cardio and easy work, coral
  for mind, body and video, ink for everything else.
- An icon leads its tile but does not replace the name.
- A new icon is drawn to the same grid and weight and added here first.
