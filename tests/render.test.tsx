import { expect, test } from 'claude-code/testing'

const PLUGIN = 'baredrop-themes'

// Stand in for the engine beneath the plugin.
const engine = (on: Parameters<Parameters<typeof test>[1]>[1], opts: { place?: boolean } = {}) => {
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 'theme' } }))
  on('theme.clear', () => ({ value: { isDrawn: false, reason: 'cleared' } }))
  if (opts.place !== false) on('ui.place', (_, e) => ({ value: { isPlaced: true, requestId: e.id } }))
  on('session.cwd', () => ({ value: '/work' }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('tool.call', () => ({ result: {} }))
}

const BAND = {
  plugin: PLUGIN,
  component: 'AbovePrompt',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 12, bodyColumns: 80, scroll: { offset: 0, bodyRows: 12 }, view: {} },
} as const

for (const surface of ['terminal', 'desktop'] as const) {
  test(`singhasan: the band names the Herald and the provinces on ${surface}`, async ($, on) => {
    engine(on)
    await $.session.start({ cwd: '/work', surface, isInteractive: true })
    const ui = await $.ui.mount({ ...BAND, surface })
    expect((await ui.find({ type: 'Text', text: /The Herald/ }))?.text).toBe('The Herald')
    expect((await ui.find({ type: 'Text', text: /sworn/ }))?.text).toBe('0/9 sworn')
    await ui.unmount()
  })

  test(`singhasan: a tool row carries its god on ${surface}`, async ($, on) => {
    engine(on)
    on('ui.render', ($, e) => {
      const { Text } = $.ui.resolve(e)
      return <Text>engine row</Text>
    })
    await $.session.start({ cwd: '/work', surface, isInteractive: true })
    const ui = await $.ui.mount({
      plugin: PLUGIN,
      surface,
      component: 'ToolUse',
      props: { tool_use_id: 't1', tool: 'Bash', input: { command: 'npm test' }, isRunning: false, isErrored: false, isInterrupted: false },
    })
    expect((await ui.find({ type: 'Text', text: /Titanor/ }))?.text).toBe('▌ ⚔ Titanor · Bash · npm test')
    await ui.unmount()
  })

  test(`the preview places a card that draws on ${surface}`, async ($, on) => {
    engine(on, { place: false })
    const placed: string[] = []
    on('ui.place', (_, e) => {
      placed.push(e.id)
      return { value: { isPlaced: true, requestId: e.id } }
    })
    await $.session.start({ cwd: '/work', surface, isInteractive: true })
    await $.command.run({ command: 'baredrop-preview', args: 'storm' })
    expect(placed.length).toBe(1)
    const ui = await $.ui.mount({ plugin: PLUGIN, surface, component: 'Placed', props: { id: placed[0] ?? '', plugin: PLUGIN } })
    expect((await ui.find({ type: 'Text', text: /STORM/ }))?.text).toBe('THE STORM TAKES THE FALLEN CAPITAL')
    await ui.unmount()
  })
}

test('hollowmere: the naming preview fills no journal page', async ($, on) => {
  engine(on)
  await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: true })
  const out = await $.command.run({ command: 'baredrop-preview', args: 'naming' })
  expect(JSON.stringify(out)).toContain('The Drowned Manor')
})

const MOMENTS = [
  'opening', 'god-wakes', 'fleets-sail', 'court', 'province-swears', 'storm', 'headline', 'conspiracy', 'ascension',
  'camp', 'evidence-found', 'glimpse', 'agents-go-in', 'salt-line', 'hunt', 'lantern-gutters', 'lantern-snuffed', 'naming',
] as const
const CARDLESS = new Set(['court', 'salt-line', 'glimpse'])

test('every moment previews, and its card draws on terminal and desktop', async ($, on) => {
  engine(on, { place: false })
  const placed: string[] = []
  on('ui.place', (_, e) => {
    placed.push(e.id)
    return { value: { isPlaced: true, requestId: e.id } }
  })
  await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: true })
  for (const id of MOMENTS) {
    const before = placed.length
    await $.command.run({ command: 'baredrop-preview', args: id })
    expect(placed.length - before).toBe(CARDLESS.has(id) ? 0 : 1)
    if (CARDLESS.has(id)) continue
    for (const surface of ['terminal', 'desktop'] as const) {
      const ui = await $.ui.mount({ plugin: PLUGIN, surface, component: 'Placed', props: { id: placed[placed.length - 1] ?? '', plugin: PLUGIN } })
      const texts = await ui.find({ type: 'Text' })
      expect(texts === undefined).toBe(false)
      await ui.unmount()
    }
  }
})
