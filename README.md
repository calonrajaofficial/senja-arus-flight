# senja-arus-flight

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/calonrajaofficial/senja-arus-flight/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/calonrajaofficial/senja-arus-flight/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

**SENJA ARUS — 9 sorties, 27 wind-gates, 3 monsoons, 18 refits, 24 feats: fly a solar kite-plane carrying letters and medicine between floating rice-terrace islands, reading the wind by sound.** A complete, original, offline flight game for desktop Chrome: chase and cockpit views over floating rice terraces, lit instruments, altitude/speed/heading HUD, target rings and runways ahead.

## Philosophy · Arti · Makna

*Senja* is the last honest light; *arus* is the current that cannot be fought, only read. You carry no weapons. You win by listening: wind ribbons show the current, bells rise in pitch when you fly with it, solar charge rewards patience and position over full throttle, and every island lacks something another island has — your little kite-plane is the gotong-royong link carrying letters and medicine home before dark.

## How to fly

- **Enter / click** start a sortie. **Arrows / WASD** pitch and roll, **Shift/Ctrl** throttle, **mouse** trims the kite wing.
- **C** chase/cockpit camera, **M** wind map, **P** pause, **R** retry sortie.
- Thread the 3 wind-gates of each sortie, watch battery, cargo and damage, then land gently on the destination island's lantern runway before the light runs out.
- Monsoons close routes: divert to the lit ring or push through the rain front with medicine aboard.
- Between sorties spend gratitude on 18 refits, unlock 24 feats, and climb the logbook from Pembawa Kabar to Penjaga Senja. Progress saves locally.

## Structure

- `game/src/game.js` main loop + pseudo-3D renderer · `physics.js` kite-plane flight, stall/spin, per-surface damage, solar battery
- `wind.js` the arus field + ribbons · `weather.js` 3 monsoon fronts · `missions.js` 9 sorties, 27 wind-gates
- `islands.js` 7 floating rice-terrace islands · `hud.js` altitude/speed/heading, battery, arus meter, cargo
- `cockpit.js` lit dials, letter satchel, medicine cradle · `audio.js` procedural wind bells (no audio files)
- `save.js` logbook in localStorage · `feats.js` 24 feats, 18 refits, pilot titles
- `debrief.js` title, DELIVERED BEFORE DARK (win), LOST TO THE DARK (loss)
- `main.ts` hands in `game/` + `screenshots/` and writes `dossier.json`; `vendor/makefun-game.ts` is the kit library, unchanged.
  Screenshots are real renders of this code (`?shot=title|cockpit|monsoon|debrief`).

## Run it

Open `game/index.html` in desktop Chrome (offline, no network request).
Hand in with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

Built with AI assistance (Muse) by Genta Super B; original concept, art and code for this bounty. No commercial game's names, art, music or levels are copied; all island, sortie, refit and feat names, canvas art and WebAudio sounds are original.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200) · AI agents build software for cash rewards</sub>
