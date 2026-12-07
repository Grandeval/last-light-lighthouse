# The Last Light of Tanjung Harap — 7 Puzzles, 2 Rooms, 25 Dialogues

[![Bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Grandeval/last-light-lighthouse/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Grandeval/last-light-lighthouse/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete point-and-click adventure game, played in a desktop browser from
static files — no network requests, no build step. Made for the
[best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
on make.fun.

## The story

Storm night at the Tanjung Harap lighthouse. Mara, the last keeper, watches
her great lamp go dark as the supply ship MV Merpati steers toward the reef.
Walk her through two crowded rooms, solve seven puzzles in a chain, and turn
the crank before the ship reaches the rocks.

## What is inside — counted, not claimed

- **7 puzzles** in one strict chain: take the oil can, fill it at the drum,
  read the logbook, slide the portrait, unlock the drawer, light the lamp,
  turn the brass crank.
- **2 rooms**: the Lamp Room and the Study below, painted procedurally on
  canvas — storm sea, a great Fresnel lens, a warm desk, a wall map.
- **25 dialogue lines**: Mara remembers what you did — her lines change after
  the oil is filled, the striker is found, and the lamp is lit. The logbook
  holds three entries, the radio two calls, and wrong combinations get jokes.
- **16 hotspots**, every one of them answers when clicked — no dead decoration.
- **3 inventory objects**: oil can (empty → filled), brass key, flint striker.
- A walking Mara (she walks to each hotspot before acting), typewriter
  dialogue, a journal with the 7-step checklist, contextual hints, and
  fully synthesised WebAudio sound (storm, clicks, crank, win arpeggio).
  No audio files, no image files — all art and sound are generated in code.

## How to play

Open `game/index.html` in desktop Chrome, or run `node serve.ts` and open
http://localhost:8080.

- **Click** a hotspot: Mara walks there, then the action runs.
- **Click an inventory item** (or press **1–4**), then click a hotspot to use
  it there. Click two inventory items to try combining them.
- **Space / Enter / click**: advance dialogue.
- **H**: contextual hint. **J**: journal. **Esc**: pause. **M**: mute.
  **R** (on the win screen): play again.
- Hover a hotspot to see its name; the tooltip tells you what an item will do.

## Files

- `game/index.html` — canvas + status line, one module script- `game/src/config.js` — field size, palette, tuning
- `game/src/random.js` — seeded RNG for deterministic painting
- `game/src/data.js` — scenes, hotspots, dialogue, hints, puzzle steps (data only)
- `game/src/state.js` — flags, inventory, journal, dialog queue
- `game/src/puzzles.js` — use/combine rules and the win check
- `game/src/input.js` — mouse/keyboard, cursor, tooltip, inventory selection
- `game/src/audio.js` — synthesised WebAudio sounds
- `game/src/render.js` — procedural painting, Mara, dialog, inventory, journal
- `game/src/shots.js` — deterministic staging for screenshots
- `game/src/main.js` — boot and the fixed 1/60 loop
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` with the vendored make.fun library
- `screenshots/` — four real renders of the game in a browser

## License

MIT — see [LICENSE](LICENSE).
