Build the BareDrop Claude themes v3.0.0 in this repo (baredrop-in/baredrop-claude-theme), end to end, without stopping to ask unless something is truly blocked.

## Read first
1. `design/DESIGN.md`: the full design in words. It is the spec; follow it exactly, including every line of copy, colour, timing and sound value.
2. The visual design: https://claude.ai/artifact/47HjQZsNL8xswDGzV9vGCt (if you can open it). Where it and DESIGN.md differ, DESIGN.md wins.
3. `design/art/singhasan/*.svg`: reference drawings of the four gods, the Herald and the flagship (silhouette, pose, colours).
4. The Hollowmere art in the sibling game repo: `../baredrop-arena/client/public/hollowmere/wardens/*.svg`, `../baredrop-arena/client/public/hollowmere/ghosts/*_glimpse.svg` and `*_hunt.svg` (all 24 ghosts), `../baredrop-arena/UI/hollowmere/ghosts.json` and `GHOSTS.md` (evidence matrix), and `art/STYLE.md` (art brief).
5. The plugin-authoring skill and its reference for mods (theme.set, style, sound, ui.render components, ui.place, ui.open panes, ContextMenu, toast/status/notify, $.state, commands). Check every API you use against `.claude-plugin/types/claude-code/index.d.ts`; never guess a prop.
6. The current code: `hooks/register.tsx`, `hooks/themes.ts`, `hooks/scene.ts`, `hooks/npcs.ts`, `hooks/make-colors.*`, `.claude-plugin/plugin.json`, `README.md`.

## What to build
Two new themes next to `starter`: `singhasan` (Throne of Storms) and `hollowmere` (The Drowned Manor). Every row of the component table in DESIGN.md section 4, all nine moments for each theme (sections 2 and 3), the settings and commands (section 5).

Suggested files (adjust if the API pushes you elsewhere):
- `hooks/themes.ts`: palettes, styles, sounds for all three themes.
- `hooks/scene.ts`: scene kinds `motes`, `storm`, `marsh`; hour states; moments as CSS classes with a start time so each plays once and holds its last frame; reduced motion.
- `hooks/director.ts`: session state (per-turn counts per god/evidence, stages, holder, provinces, tasks, cooldowns: one card per 20 s, errors never capped, nothing during a question).
- `hooks/map.ts`: tool → god and tool → evidence, the naming rule against the ghost matrix.
- `hooks/cast/singhasan.ts`: final god, Herald and ship drawings as SVG strings, drawn to the reference silhouettes with the craft of the Hollowmere art brief (40–120 flat-shaded shapes, 3–4 tones, no filters, no text). Look at each one rendered and iterate at least twice; nothing round, blobby or doll-like.
- `hooks/cast/hollowmere.ts`: the four wardens, the fallen warden and all 24 ghosts in both poses, copied from the game repo (backdrop SVG rules: pure vector, no data URLs, no external refs).
- `hooks/copy.ts`: every line, per theme and moment.
- `hooks/render/*.tsx`: one file per component hook; `hooks/register.tsx` only wires them.
- Pane: The Chronicle (Singhasan) and The Ghost Journal (Hollowmere), with the widget form. Journal pages and rank persist in `$.state`.
- `/baredrop-preview <moment>` plays any moment on demand, for testing and screenshots.

Draw the cast in parallel with Sonnet subagents if that is faster (one per figure group), then review their output yourself.

## Rules
- BareDrop look: sharp corners (0–2 px), painted vector, no cute or rubbery shapes, no emoji in the UI.
- Text over the backdrop always sits on an opaque enough fill (the app drops rules under 3:1).
- One bright flash per 4.2 s at most; prefers-reduced-motion makes everything still.
- The terminal gets text only and must never break.
- Keep the style under the app's limits (1,500 values, 65,536 characters per style).
- Catch a refused `sound` or `style` and set the theme again without it, as the current code does.

## Check before you finish
- Unit tests for map.ts and director.ts: god stages at 1/3/5 calls, holder ties, province order, card cooldown under a 30-call turn, naming exact match / two-match fallback / too little evidence.
- `checkColors()` reports nothing for either theme.
- Load the plugin in the Claude desktop app and run `/baredrop-preview` for all 18 moments in both themes; look at each one. Also run a real turn with Bash, Read, Edit, a subagent and a question.
- Run once in the terminal to confirm the text-only path.

## Finish
Update `README.md` (themes table, what each character does, settings, commands, a screenshot per moment in `docs/`, licence: code MIT, art © BareDrop), add both themes to the `theme` options in `plugin.json`, bump the version to 3.0.0, commit in small logical commits and push to main. Then report what was built, anything from the design you could not do and why.
