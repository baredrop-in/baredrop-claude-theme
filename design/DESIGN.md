# BareDrop themes for Claude: design v1 (28 Nov 2026)

Visual design (the source of truth for look): https://claude.ai/artifact/47HjQZsNL8xswDGzV9vGCt
Pages on the canvas: Overview, Singhasan, Hollowmere, Motion/sound/settings, Art kit.
This file is the same design in words, so a build session can work without opening the canvas.

Two themes, plus the existing `starter`:

| id | Name | World |
| --- | --- | --- |
| `singhasan` | Throne of Storms | Storm sea at night, the island with the empty throne, four gods in the clouds |
| `hollowmere` | The Drowned Manor | Marsh manor at night, one lit window, fog, rain, ghosts in dark corners |

Goal: restyle every part of Claude the mod API can reach, and bring the games' characters on screen at the right moments to say, in one line, what Claude is doing. Drama frames the work and never covers it.

---

## 1. Rules for both themes

- BareDrop look: sharp, never round (corners 0–2 px), painted flat-shaded vector, nothing cute, rubbery or doll-like, less detail rather than more. Serif display (the app gives only generic `serif`), sans body.
- Every figure says something useful or stays quiet. Lines: one in-character line (≤ 90 characters), then one plain dim line of fact (tool, file, count, exit code).
- Text sits on an opaque enough fill: the app drops any style rule under 3:1.
- Motion: ease `cubic-bezier(.2,.7,.1,1)`, no bounce or overshoot. Interface 0.2 s, moments 0.6–4 s. One bright flash per 4.2 s at most.
- Reduced motion: the scene is still, moments cut to their last frame, no flashes, flicker or stride.
- Cards (placed rows) at most one per 20 s. A capped moment still plays in the backdrop and updates the band. The Storm / The Hunt and errors are never capped.
- No scare or flash while a question or permission prompt waits.

### The drama ladder

1. Ambient: backdrop, rain, fog, distant lightning, idle figures. Always on, never bright.
2. The band (`AbovePrompt`): one figure and one line for what is happening now.
3. The spinner: the figure who owns the current step, with a themed verb.
4. Event card (`$.ui.place` + `Placed`): a character steps in and explains.
5. Cinematic: the backdrop takes over for 2–4 s. Rare, skippable by any key or click.

---

## 2. Singhasan · Throne of Storms

### Cast and tool mapping

The god of a tool is counted per turn (resets at each `prompt.submit`). 1–2 calls: the god shows only in lightning (opacity .3). 3–4: shadow with lit eyes (.65). 5+: fully risen with a beam onto the island (1.0). The god with the most calls "holds the turn" (ties: the latest). The last holder stays faintly lit while idle.

| Figure | Owns | Sky colours (dark, main, light, accent) | Shape | Spinner verbs |
| --- | --- | --- | --- | --- |
| Aurex, the Golden Hand · "Everything has a price." | Write, Edit, MultiEdit, NotebookEdit | #063F33 #1FD47A #E4FFB8 #F2C14E | Seated on a coin heap, six arms fanned behind, star halo; coins fall while he works | "Aurex strikes new coin" (write), "Aurex reshapes the gold" (edit) |
| Titanor, the Iron Will · "Order is a blade held level." | Bash, BashOutput, KillShell, background runs | #4A0820 #FF3B2A #FFD0A0 #FF8A1A | Towering, fists crossed, crown of blades, eyes closed; the crown glows hotter the longer a command runs | "Titanor bends the iron", "Titanor holds the line" (background) |
| Vocaro, the Voice · "The crowd crowns kings." | WebSearch, WebFetch, every `mcp__` tool, and the reply itself | #14135E #2F86FF #CCF4FF #A67CFF | Arms thrown open, masks circling the head; one mask lights per source | "Vocaro gathers the voices" (search), "Vocaro hears a far court" (fetch/MCP), "Vocaro speaks" (responding) |
| Fidelion, the Oathkeeper · "A word kept is a wall." | TodoWrite, TaskCreate, TaskUpdate, Skill, AskUserQuestion | #6A3006 #FFC21A #FFF6CC #FF8040 | Phoenix with flaming wings, one open palm toward you | "Fidelion takes the oath" (plan), "An oath is kept" (task done) |
| The Herald | Read, Grep, Glob, LS; narrator of the band; Headlines; unknown tools ("An unnamed rite: <tool>") | bronze #B0793A, ember #FFC266 | Hooded crier holding a stone tablet | "The Herald reads the tablets", "The Herald searches the scrolls" |
| The Fleets | Agent, Task (subagents) | sail = colour of the subagent's leading god | A flagship with a lantern | — |

Thinking (Spinner mode `thinking`): the holder god, dim, line "The gods confer". Requesting: the Herald, "The Herald sets out".

Reference drawings: `design/art/singhasan/*.svg` (aurex, titanor, vocaro, fidelion, herald, ship). They fix silhouette, pose and colour. Draw the final figures at that silhouette with the Hollowmere art brief's craft (40–120 flat-shaded shapes, 3–4 tones, violet-free, sky colours above), no filters, no text. Gods are original Indian-temple-inspired figures, not enlarged humans; never the old Greek statues or the old stone arena.

### Palette (makeColors inputs, dark only)

surfaces #07090D #0D1016 #131720 #1A1F2A · text #E9ECF4 #C9CED8 #A3ACBD · heading #FFC266 · roles accent #FFC266, danger #FF7A6B, success #7FD6A6, warning #FF8A2A, pro #CFCBFF · user-message edges #B0793A #C9863F #8E5A2A #B0793A · glow #FF8A2A · tool #C9CED8 · git added #7FD6A6 removed #FF7A6B modified #FFC266.

### Style

- Heading: serif, bold, letterSpacing 1, #FFC266. Text: lineHeight 24.
- UserMessage ×4: radius 2, border 1, padding 16/12, bg surface-2, the four edges above, glow #FF8A2A at alpha 2a/44/18/3a.
- AssistantMessage: bg #0D1016, radius 2, padding 12/8. ToolUse: bg #0D1016, radius 2, padding 8, monospace, #C9CED8.

### Backdrop (scene kind `storm`)

Layers back to front: sky gradient by hour → far cloud → four gods by stage (positions left to right: Aurex, Titanor, Vocaro, Fidelion; holder larger and centred-forward) → near cloud → storm sea with swell lines → island with throne spire (#FFC266 tip) → fleet lanterns → rain/embers → moment overlay → click flare.
Lightning inside the clouds every 8–14 s (lights the nearest god for 0.3 s). Glass: blur 8, tint #07090D, opacity .72.
Hour: dusk (#1A1630→#4A2A3A) from the first prompt, night (#090D1A→#141B33) after 10 minutes of work, dawn (#3A3A52→#B08A6A) at the Ascension.
Click: spark flare in the holder god's colour.

### Nine moments

| Moment | Trigger | Backdrop | Card (figure · kicker · line · fact) | Sound |
| --- | --- | --- | --- | --- |
| The Opening | first `prompt.submit` of the session | Crane down through cloud; fleet lanterns light one by one. 3.2 s | Herald · THE COURT IS IN SESSION · "Four gods watch the island. Speak, claimant." · cwd | send: drone swell + two drum hits |
| A God Wakes | first call of a god's kind this session; "rises" again on the 5th call in a turn | The god parts the cloud; beam on the island. 2.5 s | the god · <GOD> WAKES · <EPITHET> · god line · first call's tool + target | tool cue swapped to the god's note (Aurex bell C5, Titanor saw A2, Vocaro triangle E5, Fidelion bell G4) |
| Fleets Sail | Agent/Task start and end | Ship leaves the island; returns with lantern lit, sinks on error. 2 s | ship · A FLEET SAILS · "To <where>: <description>" · "returns when its lantern is lit"; on return "The fleet returns" | rope creak + triangle C4 |
| The Court | AskUserQuestion shown | Black bars slide in, colour drains to 30%, 3-beat ring. Bars lift on answer | No card: Fidelion stands above the question, "Your word decides this. Choose, and it is sworn." | ask: heartbeat 60 Hz ×2 |
| A Province Swears | a task becomes completed | Column of light on the next province (board order: Ironhold, Twin Rivers, Thornwood, The Salt Coast, Ashfall Steppe, The Red Dunes, Skyreach, Hollowmere, The Fallen Capital). 1.8 s | Fidelion · <PROVINCE> SWEARS · n OF 9 · "The nth oath is kept." · task title. Card on the 1st, every 3rd and the 9th | horn saw C3+G3 |
| The Storm | a tool errors / turn ends in error | Bolt on the island, an outer province cracks and dims until the next success. 2.2 s | Herald (wound colour) · THE STORM TAKES <PROVINCE> · "A rite has failed. The sea takes a province." · tool, exit code, first error line | error: thunder |
| The Headline | compaction | Lightning on the Rift, the Herald raises a tablet. 2.4 s | Herald · HEADLINE · THE CHRONICLE IS CONDENSED · "The old pages are bound into one." | compact: far thunder + horn B2 |
| Conspiracy | interrupt (`isInterrupted`) | A shadow crosses the island, lights flicker once. 1.5 s | Herald · CONSPIRACY · "The rite was cut short at your word." · last tool that ran | saw glide −12 st |
| The Ascension | turn done with ≥ 9 tool calls or ≥ 3 min, or every task completed | Every light dies but the holder's; the holder descends to the throne; dawn. 4 s | holder · <GOD> ASCENDS · THE TURN IS WON · god line · duration, tool calls, tasks, files changed | done (big): gong C3 + held E-G-C |

A normal turn end (no Ascension): the Herald names the holder in the band ("Aurex held the turn") and TurnDuration uses a verb.

---

## 3. Hollowmere · The Drowned Manor

### Cast (the game's own art, `baredrop-arena/client/public/hollowmere`)

| Figure | File | Part of the turn | Trim |
| --- | --- | --- | --- |
| Warden of the Mere | wardens/mere_front.svg | thinking, idle, beside questions, names the ghost | deep teal #2E8A8A |
| The Lantern-bearer | wardens/villager_front.svg | requesting and writing the reply | undyed wool #D8D2C0 |
| The Exorcist | wardens/exorcist_front.svg | running tools (relic tests) | rust #B0593A |
| Agent of the Claimants | wardens/agent_front.svg | subagents, one lantern each | brass #B0793A |
| A Fallen Warden | wardens/fallen.svg | errors; rises as a spirit at the next success | wound #FF7A6B |
| 24 ghosts | ghosts/<id>_glimpse.svg, <id>_hunt.svg | glimpses, the hunt, the naming | violet ghost-light |

Copy these SVGs into the plugin (the existing `hooks/npcs.ts` holds some already). They are © BareDrop; keep the README licence line.

### The nine evidences (tool → evidence)

| Evidence | Colour | Tools | Line |
| --- | --- | --- | --- |
| Bell | #D8C9A0 | Bash, BashOutput, KillShell | "The bell rang." |
| Frost | #9FC4D9 | Read, NotebookRead | "Frost on the mirror." |
| Ash | #9A8676 | Grep, Glob, LS | "Ash sifted." |
| Slate | #D8D2C0 | Write, Edit, MultiEdit, NotebookEdit | "Chalk on the slate." |
| Shell | #9FB4B0 | WebSearch, WebFetch | "Voices in the shell." |
| Motes | #CFCBFF | Agent, Task | "Motes drift off." |
| Candle | #FFC266 | TodoWrite, TaskCreate, TaskUpdate, Skill | "A candle lit." |
| Salt | #E6ECEA | AskUserQuestion | "A salt line." |
| Water | #4F8F8F | every `mcp__` tool and anything else | "Black water stirs." |

### The naming rule

At turn end: count evidence per call; take the three most used (ties: most recent). Name the ghost whose three evidences match exactly (matrix in `baredrop-arena/UI/hollowmere/ghosts.json` / GHOSTS.md, columns Bell Frost Ash Slate Shell Motes Candle Salt Water). No exact match: the ghost sharing two, earliest batch first. Fewer than three kinds: no naming ("Too little evidence to name the dead."). First naming of a ghost fills its journal page; rank rises every 3 pages. Pages and rank live in `$.state` so they persist.
Glimpses during a turn draw from ghosts still consistent with the evidence so far.

### Palette

surfaces #06090B #0B1114 #10181C #162024 · text #E6ECEA #BFC9C6 #93A09C · heading #CFCBFF · roles accent #CFCBFF (focus ring #FFC266), danger #FF7A6B, success #7FD6A6, warning #FFC266, pro #9FC4D9 · edges #2E6B6B #3F5A4A #2E8A8A #5A6577 · glow #CFCBFF · tool #9FB4B0 · git added #7FD6A6 removed #FF7A6B modified #9FC4D9.

### Style

Heading serif bold letterSpacing 1 #CFCBFF; Text lineHeight 24; UserMessage ×4 radius 2, border 1, padding 16/12, bg surface-2, edges above, glow #CFCBFF at alpha 18/2e/12/26; AssistantMessage bg #0B1114 radius 2 padding 12/8; ToolUse bg #0B1114 radius 2 padding 8 monospace #9FB4B0.

### Backdrop (scene kind `marsh`)

Layers: sky (#04070A→#0B1417→#121D1D) → far treeline → manor silhouette (gabled, one tower) → lit window #FFC266 with soft glow → fog bands (#9FB4B0 at 5–8%) → marsh water → reeds (#3F5A4A) → camp fire / lanterns → rain → moment overlay → click ripple + one firefly.
Hour: camp (before any tool), inside (after the first tool), dawn (Dawn naming). Glass: blur 8, tint #06090B, opacity .74.
Glimpse rule (from the game): only in a dark corner or far edge, never near the lit window, never behind conversation text, half a second, at most one per 45 s, only while a tool has run > 8 s.

### Nine moments

| Moment | Trigger | Backdrop | Card | Sound |
| --- | --- | --- | --- | --- |
| Camp | first `prompt.submit` | Camp fire flares, wardens gather at the kit table, window lights. 3 s | Warden · WE MAKE CAMP BEFORE THE HOUSE · "Tell me what haunts you, and we go in." · cwd | send: crackle + sine D2 |
| Evidence Found | first call of an evidence kind this session | The relic flares in the evidence colour at the window. 1.6 s | Exorcist · EVIDENCE · <LINE IN CAPS> · in-character line · tool + target | tool note of the evidence |
| Glimpse | timer while a tool runs > 8 s | A ghost in a dark corner for 0.5 s | none | none, or sine F#5 gain .02 |
| The Agents Go In | Agent/Task start/end | A lantern per agent moves from camp to a dark window; lights the room on return, goes out on error. 2 s | Agent · n AGENTS SEARCH <ROOM> · "We take a lantern each and split the rooms." · descriptions | two footstep taps |
| The Salt Line | AskUserQuestion | Every window dark but one, rain softens | No card: the Warden above the question, "Cross the salt or turn back. It is yours to say." | ask: heartbeat 55 Hz ×2 |
| The Hunt | a tool errors | Scares full: lights flicker 3×, window dies, the ghost strides in from the right edge in its hunt pose (1.2 s). Glimpses: flicker only. Off: card only | Fallen Warden (wound) · THE HUNT · A WARDEN HAS FALLEN · "The rite failed. Raise the lantern again." · tool, exit code, first error line | error: saw glide −12 + brown hit |
| The Lantern Gutters | compaction | The oil bar empties, light dims, refills from a spare flask. 2.4 s | Lantern-bearer · THE LANTERN GUTTERED · A SPARE FLASK · "The old pages are bound; the flame burns again." | compact: glass clink + swell |
| The Lantern Snuffed | interrupt | The window light pinches out; smoke rises. 1.2 s | Warden · YOU STOPPED THE RITE · "Snuffed at your word. Nothing more was done." | breath out |
| The Naming | turn done with ≥ 3 evidence kinds; Dawn variant at ≥ 3 min or all tasks done | Journal opens over the house, the ghost's glimpse sketches in, sigil burns; Dawn: sky greys, ghost goes to ground. 3–4 s | Warden · NAMED AND BOUND · <GHOST> · "<E1>, <E2> and <E3>. It is <Ghost>. Bound." · duration, counts, journal n of 24 | done: bell G4-B4-D5; Dawn adds held chord |

Phone: no hunt stride (glimpses only).

---

## 4. Every component (both themes)

| Part | Surfaces | Singhasan | Hollowmere |
| --- | --- | --- | --- |
| colors (all tokens, git, code theme) | D M T V | palette above | palette above |
| backdrop scene + glass + click | D M | storm | marsh |
| sound ambience | D | pink drone .18 + brown swell; thunder scatter .03/s | pink rain .14 + sine D2 .06; drip bell scatter .2/s C6 .02 |
| sound cues | D | see moments; click triangle C5…C6 | see moments; click sine A4…A5 |
| style Text, Heading, UserMessage ×4, AssistantMessage, ToolUse | D M | above | above |
| AssistantMessage render (first block) | D M | bullet → diamond in holder colour | bullet → small lantern mark |
| ToolUse render | D M T V | left edge + glyph in the god's colour; "⚔ Bash · cmd" | left edge + glyph in the evidence colour; "◉ Bell · cmd" |
| ToolResult | D M T V | errors in #FF9A8E, 3 lines until expanded | same, prefixed "the rite failed" |
| ToolGroup | D M T V | "⌁ The Herald read 5 tablets, searched 2 scrolls" | "✳ Frost on 5 mirrors, ash sifted twice" |
| ToolProgress | T | "Titanor holds the line in the background" | "The Exorcist keeps watch in the background" |
| CommandOutput | D M T V | theme commands print on a tablet (bronze border) | on a journal slip (teal border) |
| Spinner | D T V | god of the step + verb (figure 44 px on desktop) | warden of the step + verb |
| TurnDuration | T | Decreed / Sworn / Forged / Proclaimed / Won in <t> | Bound / Named / Warded / Laid to rest in <t> |
| InfoNotice | T | "⚔ Throne of Storms · /baredrop-theme" | "◈ The Drowned Manor · /baredrop-theme" |
| SessionMode | D T | adds dusk / night / dawn | adds camp / inside / dawn |
| PromptHint tail | D M T | "· the court is in session" / working "· <God> works" | "· the lantern burns" / working "· the <Warden> works" |
| AbovePrompt | D M T V | Herald (70 px) + line + 9 province diamonds (sworn filled #FFC21A, cracked #FF7A6B) | Warden (76 px) + line + 9 evidence words lit in colour + lantern oil bar |
| AbovePromptList | D M T V | theme band last; never hide another plugin's row | same |
| AgentRow | D M T V | "⛵ fleet · <description> · n rites" text, sail colour | "◈ agent · <description> · <room> · lantern lit/out" |
| AskUserQuestion | D M T V | wrap: Fidelion 72 px + line above the engine node | wrap: Warden 72 px + line above |
| ContextMenu | D | Ask the Herald to explain this · Have Titanor run this (code block) · Have Aurex refine this · Send Vocaro to read this page (https link) | Hold the lantern to this · Ring the bell on this · Lay salt around this (review for risks) · Listen at this shell |
| Placed | D M T V | event cards | event cards |
| Pane + widget | D M T V | The Chronicle: per turn god counts, provinces sworn/cracked; widget: 4 god pips + "2/9" | The Ghost Journal: bone page, ghost art, evidence, first bound, times bound, n/24, rank; widget: latest ghost + "10/24" |
| toast / status / notify | D M T | "Throne of Storms is lit." · status "⚔ Aurex holds the turn · 2/9 sworn" · notify "Aurex ascends — your task is done" | "The Drowned Manor is lit." · "New page in the journal: <ghost>" · status "◈ Bell · Frost · Slate — 3 ghosts fit" · notify "<Ghost> is bound — your task is done" |

Context-menu rows only `$.prompt.fill` a plain request; they never send. Notify only when the window is unfocused and the turn ran ≥ 60 s.
Not themeable by design: permission prompts, code blocks, the message box.
Terminal: text only, with the glyphs above; nothing may break there.
Phone: backdrop at half the particles, band without art, cards with a 48 px figure.

---

## 5. Settings and commands

userConfig: `enabled` (true), `theme` (singhasan | hollowmere | starter; default singhasan), `particles` (off | sparse | normal | dense; normal), `characters` (true; replaces `npcs`, read the old key too), `drama` (off | quiet | cinematic; cinematic — quiet keeps band and spinner and only the Storm/Hunt and Court/Salt), `scares` (off | glimpses | full; full; Hollowmere only), `clickSparks` (true), `sound` (true).

Commands: `/baredrop-theme [singhasan|hollowmere|starter|off]`, `/singhasan`, `/hollowmere`, `/baredrop-chronicle`, `/baredrop-journal`, `/baredrop-drama [off|quiet|cinematic]`, `/baredrop-preview <moment>` (plays any moment on demand).

## 6. Done means

Every component row works in the desktop app · every moment plays from `/baredrop-preview` · `checkColors()` reports nothing for either theme · no text under 3:1 · reduced motion is still · a turn of 30 tool calls shows no more than one card per 20 s · the terminal shows text only and nothing breaks · README updated with a screenshot of each moment, code MIT, art © BareDrop · version 3.0.0.
