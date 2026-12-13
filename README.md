# PURPLE PANIC — THE EXIT IS LYING

A cinematic first-person 3D escape-room adventure that runs in the browser. Eight floors, five puzzles per floor, a sarcastic building AI, a working smartphone, purple energy, saves, achievements and touch controls.

Built with React, TypeScript, Vite, Three.js, React Three Fiber, Drei, GSAP and Zustand. All geometry, textures, music and sound effects are generated at runtime — there are no external model, texture or audio downloads.

---

## Quick start

Requirements: Node.js 18 or newer, npm.

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5173/`.

Production build:

```bash
npm run build      # type-check + bundle into dist/
npm run preview    # serve dist/ at http://127.0.0.1:4173/
```

The build is a static site. `vite.config.ts` uses `base: './'`, so `dist/` works from a subfolder as well as a domain root.

---

## Controls

### Desktop

| Input | Action |
| --- | --- |
| W A S D | Move |
| Mouse | Look |
| Click | Capture the mouse / select |
| E | Interact, confirm |
| Left mouse | Examine the held object |
| Q | Purple energy |
| Shift | Sprint |
| Tab | Inventory |
| F | Smartphone |
| J | Journal |
| G | Drop selected item |
| Esc | Pause / close overlay |
| Space | Contextual jump (where a level uses it) |
| L | Phone flashlight (reveals shadow clues) |
| P | Photo mode / capture |
| R | Purple rewind (once per room) |

Mouse sensitivity, FOV, invert-Y, subtitles, motion reduction and volumes are in **Settings**. Control bindings are listed in **Settings → Controls**; the core layout is fixed for reliability, sensitivity and inversion are adjustable.

### Mobile

- Left thumb: virtual joystick.
- Right side: drag to look.
- Buttons: interact (large), sprint, purple, inventory, phone, journal, pause, flashlight, rewind, photo, second screen.
- Pause menu also opens photo mode, split-reality co-op, the guest album, the failure museum and the guest ledger.
- Landscape is recommended. A rotate prompt appears in portrait.
- Safe-area insets are respected; page scrolling and pinch zoom are disabled during play.

---

## The game

The package contains a purple bottle, a concert poster, a phone, a book and an undated ticket. Scanning the ticket drops you into the Purple Complex. PANIC runs the building and comments on everything you do.

| Floor | Environment | Theme |
| --- | --- | --- |
| 01 | The Impossible Hotel | Luxury lobby, room 404, elevator override |
| 02 | Concert Gone Wrong | Stage, crowd, sound console, light rig |
| 03 | The Book That Hates You | Library, floating books, archive |
| 04 | Wrong Destination | Airport terminal, luggage, departure board |
| 05 | The Fan Club | Convention, stalls, three suspects |
| 06 | Bottle Lab | Laboratory, liquids, memory vault |
| 07 | Offline | Control centre, servers, encryption |
| 08 | The Purple Dimension | Floating architecture, the core, three endings |

Each floor has five puzzles, three hidden purple artifacts, a PANIC event, a reward item and a results screen with time, score, stars, hints and collectibles.

### Puzzle types

Keypad, multiple choice, ordered sequence, grid/pattern, multi-slider calibration and a rotating symbol wheel. Every puzzle has an id, objective, clue text, three hints, success/failure feedback and a saved completion state. Solutions are derived from clues in the level, never random.

<details>
<summary>Level solutions (spoilers — for QA)</summary>

- **L1** guest register → *Mara Voss*; poster → the 1984 show; keypad → `8444`; bookshelf grid → the rune matching the poster; calibration → 40 / 40 / 84.
- **L2** console repair → correct cable order; melody → the four-note phrase from the setlist; light pattern → mirror the rig; backstage pass → Roxy's laminate; stage exit → master fader.
- **L3** missing book → page 108; pages → ordered fragments; shelf → the symbol from the bookplate; riddle → the answer named in the margin; archive → PANIC's origin entry.
- **L4** luggage tags → matching pair; coordinates → the destination on the departure board; route → three-leg path; boarding pass → the one with the wrong gate; departure system → confirm the corrected flight.
- **L5** counterfeit → the misprinted shirt; interviews → three statements; contradictions → the vendor who changes their story; poster → the missing panel; organiser pass → the lanyard in the lounge.
- **L6** liquids → colour/weight test; recipe → three-part mix; invisible writing → purple energy on the bench; state change → heat the sample; memory → the vault sequence.
- **L7** encryption → Caesar shift from the whiteboard; QR → the scanner in the phone; map → restore the three nodes; channel → the frequency in the log; control → the final authorisation.
- **L8** eight-theme wheel → floor order 1–8; memory → the bottle from floor 6; coordinates → the original experiment location; core → the authorisation code; final choice → Escape / Truth / Restart.

</details>

---

## Expansion update

This version adds the full 30-idea expansion. Every system below is implemented in code and reachable from the game.

| # | System | Where it lives |
| --- | --- | --- |
| 1 | PANIC Director 2.0 | Run stats change music tempo, ambient tint, PANIC lines and the number of watchers |
| 2 | Failure Museum | Unmarked door in the floor 5 lounge; wax figures built from saved failures |
| 3 | Diegetic save ledger | Reception desk in floor 1; tear a page to erase the failure record |
| 4 | Room 404 knows you | Your registered name on the door plate; window shows your local hour and season |
| 5 | Lying subtitles | PANIC occasionally speaks one line and shows another |
| 6 | PANIC hotline | Random incoming calls, ringtone, answer/decline, drops when you change room |
| 7 | Name ritual | Name prompt before the first run; PANIC uses it, and stops when it is angry |
| 8 | Exits that lie | Three fake exits with a warm-sign tell; they send you back to the start |
| 9 | Weeping props | Watchers in floors 3 and 8 move only when unobserved; sanity meter |
| 10 | Purple rewind | R or the mobile button returns you ten seconds, once per room |
| 11 | Dual-layer reality | Purple vision reveals a second ring of architecture in floor 8 |
| 12 | Floor 8 builds itself | Plinths and a readable record assembled from your stats and photos |
| 13 | Three-minute loop | Floor 7 resets position every three minutes; solved puzzles stay solved |
| 14 | Collapsing chase | Starts after the floor 8 core; falling debris, camera shake, chase score, timer |
| 15 | Idle room | Stand still for three minutes; a quiet room opens with a secret |
| 16 | Voice-cloned PANIC | Settings records five seconds and pitch-shifts it into PANIC's laugh |
| 17 | Blackout trial | Floor 6 writing puzzle starts dark; a sound cue reveals the options |
| 18 | Score hides the code | Floor 2 melody puzzle has a "Play house music" button that plays the answer |
| 19 | Crowd watches | Floor 2 crowd turns its heads toward you |
| 20 | Mic stealth | Optional microphone awareness; noise triggers PANIC and a HUD alert |
| 21 | Breakable glass | Mirror, bottle and flask break into shards and hide clues |
| 22 | Shadow puzzles | Flashlight reveals a shadow clue in the hotel lobby |
| 23 | Second screen | Pairing code and a remote controller tab (same browser) |
| 24 | Real-world QR | Phone camera with BarcodeDetector, plus a manual code field |
| 25 | Ghost replay | Your previous path returns as a translucent ghost |
| 26 | Photo mode | P freezes the frame, captures the canvas, saves six photos, PANIC photobombs |
| 27 | New Game+ | Results screen carries one reward object into a new run |
| 28 | Diegetic menus | Pause is a CRT panel; ledger, museum and album are physical props |
| 29 | Split-reality co-op | Second viewport shows the hidden layer; P2 aims with the arrow keys |
| 30 | Fourth-wall hauntings | Tab title changes when hidden, welcome-back line, optional notifications |

### Finding every puzzle

All 40 puzzles were already present, but some were hard to locate. The HUD now shows a live tracker with a rotating arrow, distance and room name. Every unsolved puzzle has a tall purple beacon in the world. The journal lists the exact object to look for and has a **Track objective** button. The floor 6 observation glass was moved out of the wall so it can be targeted.

## Architecture

```
src/
  game/
    types.ts          shared types (levels, puzzles, items, props)
    content.ts        item catalogue, recipes, achievements
    save.ts           IndexedDB with localStorage fallback, versioned + sanitised
    audio.ts          procedural Web Audio engine (music, SFX, ambience, panner)
    panic.ts          PANIC dialogue director with cooldowns and context
    meta.ts           cross-run profile: name, failures, photos, ghost paths, stats
    builder.ts        room/wall/solid/prop/light/interact/zone builder + colliders
    input.ts          keyboard/mouse/touch state
    levels/           level1.ts … level8.ts, index.ts
  scene/
    textures.ts       canvas-generated materials and poster art
    props.tsx         prop library (furniture, stage, crowd, NPCs, sconces, signs)
    World.tsx         world build, colliders, lights, dust, beams, floating books
    Interactables.tsx interaction targets and highlight
    Player.tsx        movement, collision, look, purple energy, targeting
    GameCanvas.tsx    gameplay canvas + menu diorama
  store/
    gameStore.ts      modes, progress, inventory, puzzles, saves, achievements
    interaction.ts    crosshair target state
  ui/
    MenuScreens.tsx   menu, level select, achievements, credits, settings
    Cinematic.tsx     opening cinematic
    GameScreens.tsx   gameplay shell, PANIC event, results
    HUD.tsx           objective, prompts, subtitles, item slots
    Panels.tsx        inventory, phone, journal, settings, pause, help
    Puzzles.tsx       six puzzle interfaces
    Dialog.tsx        NPC dialogue
    Inspect.tsx       3D object inspection
    MobileControls.tsx joystick, look zone, action buttons
    Extras.tsx        name ritual, ledger, museum, calls, album, remote, co-op, systems
    ui.css            full visual system
```

### Rendering and performance

- Procedural canvas textures, shared materials, instanced crowd, no network asset fetches.
- Quality presets (Low / Medium / High) control DPR, shadows, particles and light count.
- Adaptive DPR on mobile; `powerPreference: 'high-performance'`.
- Physics is a custom AABB sweep against level colliders — no physics engine download, stable on mobile.
- Doors are visual and progression is gated by puzzle state, so a closed door can never soft-lock a run.

### Audio

- Music, ambience, footsteps, UI, puzzle and PANIC stingers are synthesised with the Web Audio API.
- Positional cues use `PannerNode`; distance and room tone change per level.
- PANIC's voice uses the browser `SpeechSynthesis` API with a low pitch/rate, plus subtitles. If speech synthesis is unavailable the line still appears as a subtitle and a synthesised vocal-ish stinger plays.
- Audio starts only after a user gesture (menu click / touch), as browsers require.

### Saves

- IndexedDB (`purple-panic` / `saves`), falling back to `localStorage`.
- Versioned payload (`SAVE_VERSION`), unknown fields dropped, invalid data ignored.
- Autosave on puzzle completion, pickup, level completion and settings changes.
- Continue restores the last floor and checkpoint.

---

## Deployment

Any static host works.

**Netlify / Vercel:** build command `npm run build`, output directory `dist`.

**GitHub Pages:** push `dist/` (or use an action). `base: './'` means no path configuration is needed.

**Self-hosted:** copy `dist/` behind any static file server. No server-side code, database or API keys.

---

## Attribution

- **Code:** original project code. Three.js (MIT), React Three Fiber (MIT), Drei (MIT), React (MIT), Zustand (MIT), Vite (MIT), TypeScript (Apache-2.0), GSAP (standard "no charge" license for this non-commercial project).
- **Fonts:** Barlow Condensed and Inter via `@fontsource`, SIL Open Font License 1.1.
- **3D models, textures, materials, level layouts:** generated procedurally in code at runtime. No third-party model or texture assets are bundled.
- **Music and sound effects:** synthesised at runtime with the Web Audio API. No sampled recordings.
- **Voice:** browser speech synthesis. No recorded voice actor files are included.
- **Key art:** the four reference images supplied by the project owner are used as menu, cinematic and level-card art in `public/art/` (`hotel.webp`, `concert.webp`, `library.webp`, `dimension.webp`). Confirm you hold the rights before publishing publicly.
- **PANIC, the Purple Complex and all writing:** original to this project.

---

## Testing report

Tested in the Freebuff preview browser (Chromium, Windows) against the dev server.

### Verified

- `npx tsc --noEmit` passes; `npm run build` completes.
- Main menu renders with the live 3D diorama; New Game, Continue, Level Select, Achievements, Settings and Credits open.
- Opening cinematic plays and can be skipped; it hands over to floor 1.
- Floor 1: movement, pointer-lock look, pickup (`key` added, `taken:l1-key` set), choice puzzle, objective advance, all five puzzles solved, exit, results screen (stars, score, reward, achievements), save persisted (Continue shows FLOOR 01).
- All eight floors load through `beginLevel(1…8)` with the correct objective text and no runtime errors.
- All six puzzle interfaces render (keypad, sequence, grid, sliders, wheel, choice).
- Level 8 final choice completes with the **Truth** ending and a results screen.
- Inventory, phone, journal, settings, pause, achievements and help overlays open and close.
- 3D object inspection renders the book model, rotates on drag and closes.
- Mobile layout at 844×390 shows joystick, look zone and seven action buttons without overlap; portrait shows the rotate prompt.
- Save survives a page reload.
- Name prompt appears before a new game and stores the name.
- HUD tracker shows room, distance and a rotating arrow; world beacons render.
- Guest ledger, failure museum, guest album, hotline, idle room and blackout trial open.
- Breakable mirror, fake exit and teleport work; stats update.
- Split-reality second viewport renders; phone LINK tab opens the pairing panel.
- Photo capture saves a JPEG to the album.
- All 40 puzzles solve through the debug API on floors 1–8; floor 8 chase starts after the core.
- Floor 7 loop timer starts; floor 8 layer-2 geometry exists.

### Not verified (be aware)

- Real touch input on a physical Android/iOS device, and iOS Safari specifically. The touch handlers use pointer events and were exercised only through the desktop browser with the mobile layout forced on.
- Listening tests for music, spatial panning and speech synthesis. The audio graph builds without console errors, but output was not auditioned.
- Full manual playthroughs of floors 2–8. Their puzzles were solved through the debug API and their interfaces rendered, but each floor was not played start-to-finish with a mouse.
- Sustained frame rate on mid-range phones. Presets and adaptive DPR exist; no profile capture was taken.
- Screen-reader and keyboard-only navigation of every menu.
- Real microphone capture, real camera QR decoding and real speech output. The code paths exist, but the test browser had no camera or microphone attached.
- The second screen across two physical devices. It uses BroadcastChannel, so it works between tabs of one browser, not across a network.
- Split-reality co-op with two human players. The second viewport and P2 camera controls work, but the puzzle logic is still shared.
- Voice cloning as full speech. Only a short pitch-shifted sample is used as PANIC's laugh; words still use speech synthesis.

### Known limitations

- No recorded voice acting; PANIC uses speech synthesis plus subtitles. The optional voice clone is a sample, not a full cloned voice.
- The second screen is same-browser only. Cross-device play needs a signalling server, which this build does not include.
- Co-op is a shared-world split view, not two separate puzzle states.
- No GLB/GLTF character rigs. NPCs are procedural figures with scripted idle/turn motion, not skeletal animation.
- Doors do not physically block movement; progression is gated by puzzle completion.
- Rapier and Howler were not used: collision is a custom AABB sweep and audio is a procedural Web Audio engine. This keeps the build dependency-light and offline-safe.
- Level art is stylised procedural geometry, not photogrammetry or hand-modelled Unreal-quality assets.

---

## Troubleshooting

- **No sound:** click or tap once. Browsers block audio until a gesture. Check Settings → Audio and the device volume.
- **Mouse look does not start:** click the game view to capture the pointer; Esc releases it.
- **Black screen after an edit:** Vite HMR can lose the WebGL context. Reload the page.
- **Old save blocks testing:** Settings → Data → Reset all progress, or clear site data.
- **Low frame rate on a phone:** Settings → Graphics → Low, and close other tabs.

---

## License

Original code and content © the project owner. Third-party libraries and fonts remain under their own licenses listed above. The supplied key art is not relicensed by this project.
"# PURPLE-PANIC" 
