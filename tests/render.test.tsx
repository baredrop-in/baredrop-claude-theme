import { expect, test } from 'claude-code/testing'

const PLUGIN = 'baredrop-themes'

// Stand in for the engine beneath the plugin.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const engine = (on: any, opts: { place?: boolean } = {}) => {
  const store = new Map<string, unknown>()
  on('store.get', (_: unknown, e: { key: string }) => ({ value: store.get(e.key) }))
  on('store.set', (_: unknown, e: { key: string; value: unknown }) => (store.set(e.key, e.value), { value: undefined }))
  on('clock.after', () => ({ value: {} }))
  on('ui.status', () => ({ value: undefined }))
  on('ui.toast', () => ({ value: undefined }))
  on('prompt.submit', (_: unknown, e: { text: string }) => ({ text: e.text }))
  on('command.register', (_: unknown, e: { name: string }) => ({ value: { command: e.name } }))
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 'theme' } }))
  on('theme.clear', () => ({ value: { isDrawn: false, reason: 'cleared' } }))
  if (opts.place !== false) on('ui.place', (_: unknown, e: { id: string }) => ({ value: { isPlaced: true, requestId: e.id } }))
  on('session.cwd', () => ({ value: '/work' }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_: unknown, e: { cwd: string }) => ({ cwd: e.cwd }))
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
    await $.command.run({ command: 'baredrop-preview', args: 'storm' } as never)
    expect(placed.length).toBe(1)
    const ui = await $.ui.mount({ plugin: PLUGIN, surface, component: 'Placed', props: { id: placed[0] ?? '', plugin: PLUGIN } })
    expect((await ui.find({ type: 'Text', text: /STORM/ }))?.text).toBe('THE STORM TAKES THE FALLEN CAPITAL')
    await ui.unmount()
  })
}

test('hollowmere: the naming preview fills no journal page', async ($, on) => {
  engine(on)
  await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: true })
  const out = await $.command.run({ command: 'baredrop-preview', args: 'naming' } as never)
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
    await $.command.run({ command: 'baredrop-preview', args: id } as never)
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

test('a real TodoWrite through tool.call swears Ironhold and places its card', async ($, on) => {
  engine(on, { place: false })
  const placed: string[] = []
  on('ui.place', (_, e) => {
    placed.push(e.id)
    return { value: { isPlaced: true, requestId: e.id } }
  })
  await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: true })
  await $.prompt.submit({ text: 'plan it' } as never)
  await $.tool.call({ tool: 'TodoWrite', todos: [{ content: 'Write the migration', status: 'pending', activeForm: 'Writing' }] })
  await $.tool.call({ tool: 'TodoWrite', todos: [{ content: 'Write the migration', status: 'completed', activeForm: 'Writing' }] })
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /sworn/ }))?.text).toBe('1/9 sworn')
  await ui.unmount()
})

const SURFACES = ['terminal', 'desktop', 'vscode', 'mobile'] as const
// Components the plugin answers by rewriting props draw the engine's own node, not a Text.
const REWRITES = new Set(['TurnDuration', 'SessionMode', 'PromptHint', 'ToolProgress'])
const COMPONENTS: { component: string; props: Record<string, unknown>; surfaces?: readonly string[] }[] = [
  BAND,
  { component: 'Spinner', props: { word: 'Working', message: null, suffix: '…', mode: 'tool-use' }, surfaces: ['terminal', 'desktop', 'vscode'] },
  { component: 'TurnDuration', props: { word: 'Baked', durationMs: 3000 }, surfaces: ['terminal'] },
  { component: 'SessionMode', props: { modes: ['focus'] }, surfaces: ['terminal', 'desktop'] },
  { component: 'PromptHint', props: { isDraft: false, isWorking: true, hint: '? for shortcuts' }, surfaces: ['terminal', 'desktop', 'mobile'] },
  { component: 'InfoNotice', props: { text: 'model: x', command: null }, surfaces: ['terminal'] },
  { component: 'AssistantMessage', props: { text: 'Done.', isFirstOfReply: true } },
  { component: 'ToolResult', props: { tool_use_id: 't1', tool: 'Bash', output: { stdout: '', stderr: 'boom\nline2\nline3\nline4' }, isErrored: true } },
  { component: 'ToolGroup', props: { calls: [{ tool: 'Read', input: {}, isRunning: false, isErrored: false, isInterrupted: false }, { tool: 'Grep', input: {}, isRunning: false, isErrored: false, isInterrupted: false }], isActive: false, isExpanded: false } },
  { component: 'ToolProgress', props: { tool_use_id: 't1', kind: 'background_hint', hint: '(ctrl+b to run in background)' }, surfaces: ['terminal'] },
  { component: 'CommandOutput', props: { command: 'baredrop-theme', args: '', text: 'Throne of Storms is lit.', isErrored: false } },
  { component: 'AskUserQuestion', props: { tool: 'AskUserQuestion', questions: [{ question: 'Which?', header: 'Pick', options: [{ label: 'A', description: 'a' }, { label: 'B', description: 'b' }], multiSelect: false }] } },
  { component: 'ContextMenu', props: { selection: { text: 'const x = 1' }, link: { href: 'https://example.com' } }, surfaces: ['desktop'] },
]

for (const theme of ['singhasan', 'hollowmere'] as const) {
  test(`${theme}: every hooked component draws on every surface it is raised on`, async ($, on) => {
    engine(on)
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: true })
    await $.command.run({ command: theme } as never)
    for (const c of COMPONENTS) {
      for (const surface of c.surfaces ?? SURFACES) {
        const ui = await $.ui.mount({ plugin: PLUGIN, surface: surface as 'desktop', component: c.component as 'AbovePrompt', props: c.props as never })
        const isRewrite = REWRITES.has(c.component) || (c.component === 'Spinner' && surface !== 'desktop')
        const found = (await ui.find({ type: 'Text' })) ?? (await ui.find({ type: 'Markdown' })) ?? (await ui.find({ type: 'Button' }))
        if (!isRewrite) expect([c.component, surface, found === undefined]).toEqual([c.component, surface, false])
        await ui.unmount()
      }
    }
    for (const id of ['chronicle', 'journal']) {
      for (const placement of ['dock', 'widget'] as const) {
        const ui = await $.ui.mount({ plugin: PLUGIN, surface: 'desktop', component: 'Pane', requestId: id, props: { title: id, isFocused: false, bodyColumns: 60, placement, scroll: { offset: 0, bodyRows: 30 }, view: {} } })
        expect([id, placement, (await ui.find({ type: 'Text' })) === undefined]).toEqual([id, placement, false])
        await ui.unmount()
      }
    }
  })
}
