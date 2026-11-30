# BareDrop themes for Claude

Themes for the Claude desktop app from the BareDrop worlds. Each restyles every part of Claude a mod can reach, and brings the games' characters on screen at the right moments to say, in one line, what Claude is doing. Drama frames the work and never covers it.

See the themes at **[baredrop.in/claude-themes](https://baredrop.in/claude-themes)**.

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

Then start a new session: the plugin loads when a session starts. Send `/baredrop-theme` to confirm it is lit. Pick a theme with `/singhasan` or `/hollowmere`, or set the default in the plugin's settings.

## How it works

Every tool Claude calls is an event the theme listens to.

1. **The call is mapped.**
   - In Singhasan, each tool belongs to a god or the Herald: an edit is Aurex, a shell command Titanor, a web search Vocaro, a task update Fidelion, a file read the Herald.
   - In Hollowmere, each tool leaves one kind of evidence: a shell command rings the Bell, a file read leaves Frost.
2. **The turn keeps count.** Counts reset when you send a new prompt.
   - A god with 1–2 calls this turn shows only in the lightning. At 3–4 it is a shadow with lit eyes, and at 5 or more it rises with a beam onto the island.
   - The god with the most calls holds the turn (ties go to the latest).
   - In Hollowmere the evidence words in the band light up as they are found, and the status line says how many ghosts still fit.
3. **Something happens, and the director picks a moment.** A first call of a kind, a subagent sailing, a question, a completed task, an error, a compaction, an interrupt or the end of a turn each has its own moment (see [The moments](#the-moments)).
4. **The moment plays up the drama ladder**, never covering your work:

   | Rung | Where | When |
   | --- | --- | --- |
   | Ambient | the backdrop: rain, fog, distant lightning, idle figures | always, never bright |
   | The band | above the prompt: one figure and one line | what is happening now |
   | The spinner | the figure who owns the current step, with a themed verb | while Claude works |
   | Event card | a character steps into the transcript and explains | at most one per 20 s; errors always |
   | Cinematic | the backdrop takes over for 2–4 s | rare; a click skips it |

5. **At the end of the turn**, Singhasan crowns the holder: a big turn ends in the Ascension, any other with "Aurex held the turn". Hollowmere names the ghost from the three most used kinds of evidence and writes its page in the Ghost Journal.

**Guards:**
- Nothing scary or bright plays while a question or permission prompt waits.
- At most one bright flash every 4.2 s.
- Reduced motion (your system setting) makes the whole scene still.
- `drama` set to `quiet` keeps only the band, the spinner, errors and questions; `off` keeps the look with no moments.

## The characters

### Singhasan · Throne of Storms

Each tool belongs to a god. In a turn, a god with 1–2 calls shows only in the lightning. At 3–4 calls it is a shadow with lit eyes, and at 5 or more it rises with a beam onto the island. The god with the most calls holds the turn.

| Figure | Owns | Says |
| --- | --- | --- |
| Aurex, the Golden Hand | Write, Edit, MultiEdit, NotebookEdit | "Aurex strikes new coin", "Aurex reshapes the gold" |
| Titanor, the Iron Will | Bash, background runs | "Titanor bends the iron", "Titanor holds the line" |
| Vocaro, the Voice | WebSearch, WebFetch, every MCP tool, the reply | "Vocaro gathers the voices", "Vocaro hears a far court", "Vocaro speaks" |
| Fidelion, the Oathkeeper | TodoWrite, tasks, the desktop app's task list, Skill, AskUserQuestion | "Fidelion takes the oath"; stands above every question |
| The Herald | Read, Grep, Glob, LS, unknown tools; narrates the band | "The Herald reads the tablets", "The Herald searches the scrolls" |
| The Fleets | Agent and Task (subagents) | A ship per subagent, lantern lit when it returns |

Completed tasks swear the nine provinces in board order (a todo item or task marked done, or a step ticked off in the desktop app's task list): Ironhold, Twin Rivers, Thornwood, The Salt Coast, Ashfall Steppe, The Red Dunes, Skyreach, Hollowmere, The Fallen Capital. A failed tool lets the storm crack one until the next success.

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
| Candle | TodoWrite, tasks, the desktop app's task list, Skill |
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

- **Colours:** every token and the git colours.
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

## Updating

```
claude plugin marketplace update baredrop-claude-theme
claude plugin update baredrop-themes@baredrop-claude-theme
```

Then start a new session. `plugin update` only installs a newer **version**: if `plugin.json` kept the same version number, it reports "already at the latest version" and keeps the old files. In that case reinstall:

```
claude plugin uninstall baredrop-themes@baredrop-claude-theme
claude plugin install baredrop-themes@baredrop-claude-theme
```

When you change the plugin yourself, bump `version` in `.claude-plugin/plugin.json` before pushing so everyone's `plugin update` picks it up.

## Troubleshooting

| You see | Do this |
| --- | --- |
| No theme at all | Start a new session; the plugin loads only at session start. Then run `/baredrop-theme`: it says whether the app is drawing the theme, and why not if it isn't. |
| `/baredrop-theme` is not a command | The plugin isn't loaded in this session. Check `claude plugin list` shows `baredrop-themes` as enabled, then start a new session. |
| "sent, but nothing here draws themes" | The surface you are on draws no themes, such as the terminal or an editor. The full look is for the Claude desktop app. |
| Colours but no characters | Turn on `characters` in the settings. Also check `drama` isn't `off`, and that the theme is `singhasan` or `hollowmere`; `starter` has no cast. |
| No sound | Press the speaker in the session's title bar; the desktop app plays theme sound only after that. Check `sound` is on. |
| Too much going on | Set `drama` to `quiet` and `particles` to `sparse` or `off`, and turn `clickSparks` off. In Hollowmere, set `scares` to `glimpses` or `off`. |
| Old behaviour after an update | See [Updating](#updating): reinstall if the version number didn't change. |
| To test a moment | `/baredrop-preview <moment>` plays any of the 18 on demand. |

## Known limits

- **Not themeable by design:** permission prompts, code blocks and the message box keep the app's own look.
- **Terminal:** it draws no backdrop, card art or styles. It gets text only (glyphs, verbs, the band as text).
- **Tool rows:** there is no coloured left edge, because the app has no one-sided border; a coloured `▌` glyph stands in for it.
- **Sound:** only the app's own cue slots exist (send, tool, done, ask, error, compact, click). A god's or evidence's note plays by swapping the tool cue. Moments with no slot are silent: the fleet's rope creak, the province horn, the conspiracy glide, the agents' footsteps and the snuffed lantern's breath.
- **Notifications:** the app tells a theme nothing about window focus. A long turn's notification is held back briefly and dropped if you come back before it fires, rather than sent only when the window is unfocused.
- **Skipping a cinematic:** a click on the bare backdrop skips it; a key press can't, as no key event reaches a theme.
- **Spinner:** on desktop the figure-and-verb spinner replaces the app's line, so its elapsed time and token count don't show. The terminal keeps them.
- **Under the logo:** the theme's line rides on the first existing notice, because a theme can't add a notice of its own.
- **Code theme:** the theme doesn't set a code highlighting theme.

## Developing

- `claude plugin validate .` and `claude plugin test .` validate the plugin and run its tests: the naming rule, god stages, holder ties, province order, card cooldowns, `checkColors`, and every card on terminal and desktop.
- `tsc -p .` type-checks it, once Claude Code has laid its types in `.claude-plugin/types/`.
- `node tools/build-cast.mjs <path to baredrop-arena/client/public/hollowmere>` re-copies the Hollowmere art.
- `node tools/build-singhasan.mjs` re-embeds `art/singhasan/*.svg`.
- The design lives in `design/DESIGN.md`.

## Licence

Code is MIT. The artwork is © BareDrop, all rights reserved: `art/`, `design/art/`, `hooks/cast/` and `docs/moments/`. It is included so the themes work and may not be reused outside this plugin.
