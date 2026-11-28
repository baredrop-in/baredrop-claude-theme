import type { EngineInterface, PluginOptions, Register, ThemeSetArgs } from 'claude-code'

import { NPC, type Npc } from './npcs.js'
import { buildScene, type Burst, type Density } from './scene.js'
import { THEMES, isThemeId, type ThemeId } from './themes.js'

const SCENE = 'baredrop'
const RUNES = 'ᚠ ᚢ ᚦ ᚨ ᚱ ᚲ ᚷ ᚹ ᚺ ᚾ ᛁ ᛃ ᛇ ᛈ ᛉ ᛊ'

type Config = {
  enabled: boolean
  theme: ThemeId
  particles: Density | 'off'
  npcs: boolean
  clickSparks: boolean
  sound: boolean
}

// Module state. A reload starts it over, which is fine: it only mirrors the
// session (agents out, the last failed tool, the last click).
let cfg: Config = readConfig({})
let isOn = true
let agents = 0
let fallen: string | null = null
let burst: Burst | undefined
let burstId = 0

function readConfig(o: PluginOptions): Config {
  const particles = o.particles

  return {
    enabled: o.enabled !== false,
    theme: isThemeId(o.theme) ? o.theme : 'dark-myth',
    particles: particles === 'off' || particles === 'sparse' || particles === 'dense' ? particles : 'normal',
    npcs: o.npcs !== false,
    clickSparks: o.clickSparks !== false,
    sound: o.sound !== false,
  }
}

function hasScene(): boolean {
  return cfg.particles !== 'off' || cfg.clickSparks
}

function look(): ThemeSetArgs {
  const t = THEMES[cfg.theme]
  const [a, b, c] = t.ground

  return {
    colors: t.colors,
    overrideColorScheme: 'dark',
    backdrop: hasScene()
      ? { scene: SCENE, glass: { blur: 8, tint: t.scene.sky[0], opacity: 0.72 } }
      : { gradient: { angle: 180, stops: [{ at: 0, color: a }, { at: 0.7, color: b }, { at: 1, color: c }] } },
    style: t.style,
    ...(cfg.sound ? { sound: t.sound } : {}),
  }
}

// Sends the look and says, in words, whether anything draws it.
async function applyTheme($: EngineInterface): Promise<string> {
  const t = THEMES[cfg.theme]
  const unpainted = t.problems.find(line => line.startsWith("Desktop won't paint"))

  if (unpainted !== undefined) {
    $.ui.toast(unpainted)
  }

  try {
    const set = await $.theme.set(look())

    if (!set.isDrawn) {
      $.ui.status(set.reason)

      return `${t.label} sent, but nothing here draws themes: ${set.reason}`
    }

    return `${t.label} is lit.`
  } catch (error) {
    // An older build without sound, style or a scene: colors alone.
    $.ui.log(String(error))
    const set = await $.theme.set({ colors: t.colors, overrideColorScheme: 'dark' })

    return `${t.label}: the full look was refused (${String(error)}), so colors only, ${set.isDrawn ? 'drawn' : `not drawn: ${set.reason}`}.`
  }
}

async function switchTheme($: EngineInterface, id: ThemeId): Promise<string> {
  cfg = { ...cfg, theme: id }
  isOn = true
  $.ui.invalidate('ui.render')

  return applyTheme($)
}

export const register: Register = (on, options) => {
  cfg = readConfig(options)
  isOn = cfg.enabled

  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'baredrop-theme',
      description: 'Light the BareDrop theme: dark-myth, hollowmere, singhasan-storm, or off',
    })
    await $.command.register({ name: 'dark-myth', description: 'BareDrop theme: the Arena, embers over a hearth' })
    await $.command.register({ name: 'hollowmere', description: 'BareDrop theme: one lantern, pale-violet ghost motes' })
    await $.command.register({ name: 'singhasan-storm', description: 'BareDrop theme: slate-blue night, bronze, slow rain' })

    if (isOn) {
      await applyTheme($)
    }

    return next(e)
  })

  // /baredrop-theme [dark-myth | hollowmere | singhasan-storm | off]
  on('command.run', { command: 'baredrop-theme' }, async ($, e) => {
    const arg = String(e.args ?? '').trim()

    if (arg === 'off') {
      isOn = false
      await $.theme.clear()

      return { text: 'BareDrop theme off. Run /baredrop-theme to light it again.' }
    }

    if (arg !== '' && !isThemeId(arg)) {
      return { text: `No theme called "${arg}". Try dark-myth, hollowmere or singhasan-storm.` }
    }

    return { text: await switchTheme($, isThemeId(arg) ? arg : cfg.theme) }
  })

  // One command per theme, so /hollowmere works on its own.
  on('command.run', { command: 'dark-myth' }, async $ => ({ text: await switchTheme($, 'dark-myth') }))
  on('command.run', { command: 'hollowmere' }, async $ => ({ text: await switchTheme($, 'hollowmere') }))
  on('command.run', { command: 'singhasan-storm' }, async $ => ({ text: await switchTheme($, 'singhasan-storm') }))

  // ── The backdrop: the theme's particles, and a flare where you click ──
  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || !hasScene() || e.props.scene !== SCENE) {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={buildScene(THEMES[cfg.theme].scene, cfg.particles, burst)} alt="A moving dark-myth backdrop" />
  })

  on('ui.pointer', ($, e, next) => {
    if (isOn && cfg.clickSparks && hasScene()) {
      burst = { id: ++burstId, x: e.x, y: e.y }
      $.ui.invalidate('ui.render')
    }

    return next(e)
  })

  if (!cfg.npcs) {
    return
  }

  // ── What the wardens react to ──
  on('tool.call', async ($, e, next) => {
    const tool = String(e.tool)
    const isAgent = tool === 'Agent' || tool === 'Task'

    if (isAgent) {
      agents += 1
      $.ui.invalidate('ui.render')
    }
    const result = await next(e)

    if (isAgent) {
      agents = Math.max(0, agents - 1)
    }
    fallen = (result as { isError?: boolean }).isError === true ? tool : null
    $.ui.invalidate('ui.render')

    return result
  })

  on('prompt.submit', ($, e, next) => {
    fallen = null

    return next(e)
  })

  // ── The wardens' strip above the prompt: one figure for what is happening ──
  on('ui.render', { component: 'AbovePrompt' }, ($, e, next) => {
    if (!isOn || e.props.hasSurvey) {
      return next(e)
    }

    const t = THEMES[cfg.theme]
    let npc: Npc = 'mere'
    let title = 'Warden of the Mere'
    let line = 'The hall is quiet. Speak, and the lantern answers.'

    if (fallen !== null) {
      npc = 'fallen'
      title = 'A warden has fallen'
      line = `${fallen} failed. Speak again to raise the lantern.`
    } else if (agents > 0) {
      npc = 'agent'
      title = 'Agents of Singhasan'
      line = `${agents} ${agents === 1 ? 'rider is' : 'riders are'} abroad on your errand.`
    } else if (e.props.isWorking) {
      npc = 'villager'
      title = 'The Lantern-bearer'
      line = 'Searching the dark. The lantern burns.'
    }

    if (e.surface === 'desktop') {
      const { Box, Text, Svg } = $.ui.resolve(e)

      return (
        <Box flexDirection="row" alignItems="center" gap={1} borderStyle="round" borderColor={t.edge} paddingX={1}>
          <Svg source={NPC[npc]} alt={title} height={npc === 'fallen' ? 56 : 84} />
          <Box flexDirection="column">
            <Text color={t.accent} weight="bold">
              {title}
            </Text>
            <Text dimColor>{line}</Text>
            <Text color={t.edge}>{RUNES}</Text>
          </Box>
        </Box>
      )
    }

    const { Box, Text } = $.ui.resolve(e)

    return (
      <Box flexDirection="row" gap={1} borderStyle="round" borderColor={t.edge} paddingX={1}>
        <Text color={t.edge}>⚔</Text>
        <Box flexDirection="column">
          <Text color={t.accent} bold>
            {title}
          </Text>
          <Text dimColor>{line}</Text>
        </Box>
      </Box>
    )
  })

  // ── Thinking and working: the figure that fits what the turn is doing ──
  on('ui.render', { component: 'Spinner' }, ($, e, next) => {
    if (!isOn || e.surface !== 'desktop') {
      return next(e)
    }

    const { Box, Text, Svg } = $.ui.resolve(e)
    const mode = e.props.mode
    const isTool = mode === 'tool-use' || mode === 'tool-input'
    const npc: Npc = mode === 'thinking' ? 'mere' : isTool ? 'exorcist' : 'villager'
    const says =
      mode === 'thinking'
        ? 'The Warden ponders'
        : isTool
          ? 'The Exorcist works the rite'
          : mode === 'requesting'
            ? 'The Lantern-bearer sets out'
            : 'The Lantern-bearer speaks'
    const text = e.props.message ?? e.props.word

    return (
      <Box flexDirection="row" alignItems="center" gap={1}>
        <Svg source={NPC[npc]} alt={says} height={44} />
        <Text color={THEMES[cfg.theme].accent}>{`${says} · ${text}${e.props.suffix}`}</Text>
      </Box>
    )
  })

  // ── Questions: the Warden stands beside the dialog ──
  on('ui.render', { component: 'AskUserQuestion' }, async ($, e, next) => {
    if (!isOn || e.surface !== 'desktop') {
      return next(e)
    }

    const { Box, Text, Svg } = $.ui.resolve(e)

    return (
      <Box flexDirection="column" gap={1}>
        <Box flexDirection="row" alignItems="center" gap={1}>
          <Svg source={NPC.mere} alt="The Warden of the Mere" height={72} />
          <Text color={THEMES[cfg.theme].accent} weight="bold">
            The Warden asks, and waits for your word.
          </Text>
        </Box>
        {await next(e)}
      </Box>
    )
  })
}
