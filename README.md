# BareDrop themes for Claude

Dark-myth themes for the Claude desktop app, taken from the BareDrop worlds. Each theme restyles the whole app and adds a moving backdrop, torch-lit message frames, and warden NPCs that show what Claude is doing.

| Theme | Look |
| --- | --- |
| `dark-myth` | The Arena: night and stone, a hearth glow below, embers rising, bronze edges |
| `hollowmere` | The drowned province: one lantern in the dark, pale-violet motes of the dead |
| `singhasan-storm` | The storm over the throne: slate-blue night, bronze, slow rain |

## What you get

- **A moving backdrop** per theme (embers, motes or rain), with a flare of sparks where you click the bare background. It holds still if your system asks for reduced motion.
- **Torch-lit message frames:** your messages sit in bronze frames whose glow varies from one message to the next. Headings are set in serif.
- **Warden NPCs** from Hollowmere:
  - The strip above the prompt shows the Warden of the Mere when idle and the Lantern-bearer while Claude works.
  - It shows the Agents of Singhasan while subagents run, and a fallen warden when a tool fails.
  - On desktop, the spinner shows the Warden while thinking and the Exorcist while tools run.
  - The Warden stands beside questions.
- **Quiet ambience** and soft cues. The app plays them after you press the speaker in the session's title bar.

## Install

At the prompt of a Claude Code session:

```
/plugin install baredrop-themes --marketplace baredrop-in/baredrop-claude-theme
```

Answer `y` to add the marketplace, then pick a scope (user scope applies it everywhere).

From a shell:

```
claude plugin install baredrop-themes --marketplace baredrop-in/baredrop-claude-theme
```

## Use

- `/baredrop-theme` lights the theme and says whether the app is drawing it.
- `/dark-myth`, `/hollowmere` or `/singhasan-storm` switches theme for this session (same as `/baredrop-theme <name>`).
- `/baredrop-theme off` clears it.

Defaults live in the plugin's settings (the config menu, under `baredrop-themes`):
- **Theme**
- **Background particles:** off, sparse, normal or dense
- **Warden NPCs**
- **Sparks on click**
- **Ambience**
- **On/off** for the whole look

## Where it draws

The full look draws in the Claude desktop app, and partly in the mobile app. The terminal and editors draw no theme, but the NPC strip still shows there as text. Permission prompts, code blocks and the message box keep the app's own look.

## License

Code is MIT. The warden artwork in `hooks/npcs.ts` is © BareDrop. It is included so the theme works, and may not be reused outside this plugin.
