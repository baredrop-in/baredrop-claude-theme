# BareDrop themes for Claude

Themes for the Claude desktop app from the BareDrop worlds. Each restyles every part of Claude a mod can reach, and brings the games' characters on screen at the right moments to say, in one line, what Claude is doing. Drama frames the work and never covers it.

| Theme | Name | World |
| --- | --- | --- |
| `singhasan` | Throne of Storms | A storm sea at night, the island with the empty throne, four gods in the clouds |
| `hollowmere` | The Drowned Manor | A marsh manor at night, one lit window, fog and rain, ghosts in dark corners |
| `starter` | Starter | A neutral blank to design from |

## Install

At the prompt of a Claude Code session:

```
/plugin install baredrop-themes --marketplace baredrop-in/baredrop-claude-theme
```

Answer `y` to add the marketplace, then pick a scope (user scope applies it everywhere). From a shell:

```
claude plugin install baredrop-themes --marketplace baredrop-in/baredrop-claude-theme
```

## The characters

### Singhasan · Throne of Storms

Each tool belongs to a god. In a turn, a god with 1–2 calls shows only in the lightning. At 3–4 calls it is a shadow with lit eyes, and at 5 or more it rises with a beam onto the island. The god with the most calls holds the turn.

| Figure | Owns | Says |
| --- | --- | --- |
| Aurex, the Golden Hand | Write, Edit, MultiEdit, NotebookEdit | "Aurex strikes new coin", "Aurex reshapes the gold" |
| Titanor, the Iron Will | Bash, background runs | "Titanor bends the iron", "Titanor holds the line" |
| Vocaro, the Voice | WebSearch, WebFetch, every MCP tool, the reply | "Vocaro gathers the voices", "Vocaro hears a far court", "Vocaro speaks" |
| Fidelion, the Oathkeeper | TodoWrite, tasks, Skill, AskUserQuestion | "Fidelion takes the oath"; stands above every question |
| The Herald | Read, Grep, Glob, LS, unknown tools; narrates the band | "The Herald reads the tablets", "The Herald searches the scrolls" |
| The Fleets | Agent and Task (subagents) | A ship per subagent, lantern lit when it returns |

Completed tasks swear the nine provinces in board order: Ironhold, Twin Rivers, Thornwood, The Salt Coast, Ashfall Steppe, The Red Dunes, Skyreach, Hollowmere, The Fallen Capital. A failed tool lets the storm crack one until the next success.

### Hollowmere · The Drowned Manor

| Figure | Part of the turn |
| --- | --- |
| Warden of the Mere | thinking, idle, beside questions, names the ghost |
| The Lantern-bearer | requesting and writing the reply |
| The Exorcist | running tools (relic tests) |
| Agent of the Claimants | subagents, one lantern each |
| A Fallen Warden | errors; rises at the next success |
| 24 ghosts | glimpses, the hunt, the naming |

Every tool leaves evidence:

| Evidence | Tools |
| --- | --- |
| Bell | Bash |
| Frost | Read |
| Ash | Grep, Glob, LS |
| Slate | Write, Edit |
| Shell | WebSearch, WebFetch |
| Motes | Agent, Task |
| Candle | TodoWrite, tasks, Skill |
| Salt | AskUserQuestion |
| Water | MCP tools and anything else |

At the end of a turn, the three most used kinds name the ghost whose evidence matches. Each first naming fills a page of the Ghost Journal, and your rank rises every three pages.

## The moments

Each moment plays in the backdrop. Most also bring an event card into the transcript, at most one card per 20 seconds. The Storm and the Hunt are never capped. A click on the bare backdrop skips a cinematic moment.

The images below are still frames of each moment's backdrop, rendered from the plugin's own scene code (`node --experimental-strip-types --import ./tools/register-loader.mjs tools/preview-scenes.mjs --docs`). The cards, band and spinner are drawn by the app around them. Play any moment in the app with `/baredrop-preview <moment>`.

| Singhasan | | |
| --- | --- | --- |
| ![The Opening](docs/moments/singhasan-opening.svg) **The Opening** · first prompt | ![A God Wakes](docs/moments/singhasan-god-wakes.svg) **A God Wakes** · a god's first call, rises on its 5th | ![Fleets Sail](docs/moments/singhasan-fleets-sail.svg) **Fleets Sail** · a subagent starts or returns |
| ![The Court](docs/moments/singhasan-court.svg) **The Court** · a question waits | ![A Province Swears](docs/moments/singhasan-province-swears.svg) **A Province Swears** · a task completes | ![The Storm](docs/moments/singhasan-storm.svg) **The Storm** · a tool fails |
| ![The Headline](docs/moments/singhasan-headline.svg) **The Headline** · compaction | ![Conspiracy](docs/moments/singhasan-conspiracy.svg) **Conspiracy** · you interrupt | ![The Ascension](docs/moments/singhasan-ascension.svg) **The Ascension** · 9+ calls, 3+ minutes or every task done |

| Hollowmere | | |
| --- | --- | --- |
| ![Camp](docs/moments/hollowmere-camp.svg) **Camp** · first prompt | ![Evidence Found](docs/moments/hollowmere-evidence-found.svg) **Evidence Found** · a new kind of evidence | ![Glimpse](docs/moments/hollowmere-glimpse.svg) **Glimpse** · a tool runs past 8 s |
| ![The Agents Go In](docs/moments/hollowmere-agents-go-in.svg) **The Agents Go In** · a subagent starts or returns | ![The Salt Line](docs/moments/hollowmere-salt-line.svg) **The Salt Line** · a question waits | ![The Hunt](docs/moments/hollowmere-hunt.svg) **The Hunt** · a tool fails |
| ![The Lantern Gutters](docs/moments/hollowmere-lantern-gutters.svg) **The Lantern Gutters** · compaction | ![The Lantern Snuffed](docs/moments/hollowmere-lantern-snuffed.svg) **The Lantern Snuffed** · you interrupt | ![The Naming](docs/moments/hollowmere-naming.svg) **The Naming** · 3+ evidence kinds |

## What it restyles

- **Colours:** every token, git colours and the code theme.
- **Backdrop:** a moving scene with glass, and sparks where you click.
- **Sound:** ambience and cues.
- **Message styles:** user and assistant messages, headings, tool rows.
- **Transcript rows:**
  - The reply's first block gets a diamond in the holder god's colour, or a small lantern mark.
  - Tool rows carry the owner's glyph and colour: `⚔ Titanor · Bash`, `◉ Bell · Bash`.
  - Errors show in the wound colour, three lines until expanded.
  - Grouped reads and searches become one line: "⌁ The Herald read 5 tablets", "✳ Frost on 5 mirrors".
  - The background-run hint and the theme's command output are restyled.
  - Agent rows are themed.
- **Around the prompt:**
  - The spinner shows the figure who owns the current step with a themed verb.
  - The turn-duration word becomes Decreed, Sworn, Forged, Proclaimed or Won (Singhasan), or Bound, Warded or Laid to rest (Hollowmere).
  - The footer adds the hour, and the hint line gets a tail.
  - The band above the prompt shows one figure, one line, the nine provinces or nine evidence words, and the lantern's oil.
- **Questions:** Fidelion or the Warden stands above the dialog.
- **Right-click rows:** they only fill the prompt and never send:
  - Singhasan: "Ask the Herald to explain this", "Have Titanor run this", "Have Aurex refine this", "Send Vocaro to read this page".
  - Hollowmere: "Hold the lantern to this", "Ring the bell on this", "Lay salt around this", "Listen at this shell".
- **Panes:** the Chronicle and the Ghost Journal, each with a widget form.
- **Toasts, status line and a notification for long turns.**

Permission prompts, code blocks and the message box keep the app's own look by design. The terminal gets text only, with the glyphs above.

## Settings

In the plugin's config menu, under `baredrop-themes`:

| Setting | Values | Default |
| --- | --- | --- |
| `enabled` | on / off | on |
| `theme` | singhasan, hollowmere, starter | singhasan |
| `particles` | off, sparse, normal, dense | normal |
| `characters` | on / off (reads the old `npcs` too) | on |
| `drama` | off, quiet (band and spinner, plus the Storm/Hunt and the Court/Salt Line), cinematic | cinematic |
| `scares` | off, glimpses, full (Hollowmere only) | full |
| `clickSparks` | on / off | on |
| `sound` | on / off (the desktop app plays it after you press the speaker in the title bar) | on |

## Commands

| Command | What it does |
| --- | --- |
| `/baredrop-theme [singhasan\|hollowmere\|starter\|off]` | Light a theme, or turn it off |
| `/singhasan`, `/hollowmere` | Switch theme |
| `/baredrop-chronicle` | Open the Chronicle |
| `/baredrop-journal` | Open the Ghost Journal |
| `/baredrop-drama [off\|quiet\|cinematic]` | Set how much drama |
| `/baredrop-preview <moment>` | Play any moment now (for testing and screenshots) |

## Developing

- `claude plugin validate .` and `claude plugin test .` validate the plugin and run its tests: the naming rule, god stages, holder ties, province order, card cooldowns, `checkColors`, and every card on terminal and desktop.
- `tsc -p .` type-checks it, once Claude Code has laid its types in `.claude-plugin/types/`.
- `node tools/build-cast.mjs <path to baredrop-arena/UI/hollowmere/art>` re-copies the Hollowmere art.
- `node tools/build-singhasan.mjs` re-embeds `art/singhasan/*.svg`.
- The design lives in `design/DESIGN.md`.

## Licence

Code is MIT. The artwork is © BareDrop, all rights reserved: `art/`, `design/art/`, `hooks/cast/` and `docs/moments/`. It is included so the themes work and may not be reused outside this plugin.
