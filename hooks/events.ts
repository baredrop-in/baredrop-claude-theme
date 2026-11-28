// Session events and commands: what happened, handed to the director, and the
// moments it returns played through `live.play`.

import type { EngineInterface, On } from 'claude-code'

import { ghostById } from './map.js'
import { GOD, hollowmereTurnWord, singhasanTurnWord } from './copy.js'
import {
  HOLLOWMERE_MOMENTS,
  SINGHASAN_MOMENTS,
  allTasksDone,
  isMomentId,
  maybeGlimpse,
  onCompact,
  onPrompt,
  onQuestion,
  onToolEnd,
  onToolStart,
  onTurnEnd,
  turnHolder,
  type Drama,
  type Moment,
  type MomentData,
  type MomentId,
} from './director.js'
import { applyTheme, armBigDone, hasCast, live, loadJournal, play, previews, realm, resetDirector } from './live.js'
import { CHRONICLE, JOURNAL } from './render/pane.js'
import { isThemeId, THEMES, type ThemeId } from './themes.js'

const COMMANDS = [
  { name: 'baredrop-theme', description: 'Light a BareDrop theme: singhasan, hollowmere, starter, or off' },
  { name: 'singhasan', description: 'BareDrop theme: Throne of Storms' },
  { name: 'hollowmere', description: 'BareDrop theme: The Drowned Manor' },
  { name: 'baredrop-chronicle', description: 'Open the Chronicle: the gods of each turn and the provinces sworn' },
  { name: 'baredrop-journal', description: 'Open the Ghost Journal: every ghost named and bound' },
  { name: 'baredrop-drama', description: 'How much drama: off, quiet or cinematic' },
  { name: 'baredrop-preview', description: 'Play a theme moment now, for testing: /baredrop-preview <moment>' },
] as const

/** Switches theme for this session and sets it. */
export async function switchTheme($: EngineInterface, id: ThemeId): Promise<string> {
  live.cfg = { ...live.cfg, theme: id }
  live.isOn = true
  resetDirector()
  live.noticeRow = null
  $.ui.invalidate('ui.render')
  return applyTheme($)
}

const SAMPLE: Partial<Record<MomentId, MomentData>> = {
  opening: { cwd: '~/baredrop' },
  'god-wakes': { god: 'titanor', tool: 'Bash', target: 'npm test' },
  'fleets-sail': { description: 'survey the failing tests', god: 'titanor' },
  'province-swears': { province: 2, n: 3, title: 'Write the migration' },
  storm: { province: 8, tool: 'Bash', exitCode: '1', errorLine: 'Error: tests failed' },
  conspiracy: { tool: 'Edit' },
  ascension: { god: 'aurex', durationMs: 214_000, calls: 14, tasks: 3, files: 5 },
  camp: { cwd: '~/baredrop' },
  'evidence-found': { evidence: 'frost', tool: 'Read', target: 'src/index.ts' },
  glimpse: { ghost: 'palewick' },
  'agents-go-in': { agents: 2, room: 'the cellar', descriptions: ['survey the tests', 'read the docs'] },
  hunt: { ghost: 'mirefast', tool: 'Bash', exitCode: '1', errorLine: 'Error: tests failed' },
  'lantern-snuffed': { tool: 'Edit' },
  naming: { ghost: 'latchling', evidences: ['frost', 'ash', 'slate'], durationMs: 95_000, calls: 11, journal: 1 },
}

/** Plays any moment now (for testing and screenshots), switching theme if it belongs to the other. */
export async function preview($: EngineInterface, id: MomentId): Promise<string> {
  const owner: ThemeId = (SINGHASAN_MOMENTS as readonly string[]).includes(id) ? 'singhasan' : 'hollowmere'
  if (live.cfg.theme !== owner || !live.isOn) await switchTheme($, owner)
  const now = Date.now()
  live.dir.seq += 1
  const m: Moment = { id, seq: live.dir.seq, at: now, data: SAMPLE[id] ?? {}, card: true, muted: false }
  live.dir.moments = [...live.dir.moments, m].slice(-8)
  previews.add(m.seq)
  if (id === 'court' || id === 'salt-line') live.previewQuestionUntil = now + 4_000
  await play($, [m])
  return `Playing ${id} in ${THEMES[owner].label}.`
}

const errorInfo = (result: unknown): { exitCode?: string; errorLine?: string } => {
  const r = result as { text?: string; deny?: string; result?: { exitCode?: number; stderr?: string } } | undefined
  const text = r?.deny ?? r?.text ?? r?.result?.stderr ?? ''
  const exit = r?.result?.exitCode
  return {
    exitCode: exit === undefined ? undefined : String(exit),
    errorLine: text
      .split('\n')
      .find(l => l.trim() !== '')
      ?.slice(0, 120),
  }
}

export function wireEvents(on: On) {
  on('session.start', async ($, e, next) => {
    for (const c of COMMANDS) await $.command.register({ name: c.name, description: c.description })
    resetDirector()
    live.cwd = await $.session.cwd()
    await loadJournal($)
    if (live.isOn) await applyTheme($)
    return next(e)
  })

  on('prompt.submit', async ($, e, next) => {
    if (hasCast() && e.command === undefined && e.isMeta !== true) {
      try {
        live.turnWord = null
        await armBigDone($, false)
        await play($, onPrompt(live.dir, Date.now(), live.cwd))
      } catch (error) {
        $.ui.log(`baredrop-themes: ${String(error)}`)
      }
    }
    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    const id = e.tool_use_id
    const tool = String(e.tool)
    // A tool's arguments sit flat on the event beside its name and id.
    const { tool: _tool, tool_use_id: _id, agentId: _agent, ...input } = e as Record<string, unknown>
    const isSub = e.agentId !== undefined
    const cast = hasCast() && !isSub

    if (isSub) {
      // A subagent's rite counts to the fleets still out.
      for (const a of Object.values(live.dir.agents)) if (a.state === 'out') a.calls += 1
    } else {
      live.running.set(id, { tool, at: Date.now(), input })
      live.oilUsed += 1
    }

    if (cast) {
      try {
        const start = Date.now()
        const moments = [...(tool === 'AskUserQuestion' ? onQuestion(live.dir, true, start) : []), ...onToolStart(live.dir, { id, tool, input }, start)]
        await play($, moments)
        if (realm() === 'hollowmere' && live.cfg.scares !== 'off') {
          $.clock.after(8_100, () => {
            const run = live.running.get(id)
            if (run !== undefined && hasCast()) void play($, maybeGlimpse(live.dir, Date.now() - run.at, Date.now()))
          })
        }
        await armBigDone($, live.dir.turn.calls >= 9 || allTasksDone(live.dir))
      } catch (error) {
        $.ui.log(`baredrop-themes: ${String(error)}`)
      }
    }

    const result = await next(e)

    if (!isSub) live.running.delete(id)
    if (cast) {
      try {
        const isError = 'deny' in result || result.isError === true
        const end = Date.now()
        const moments = [
          ...onToolEnd(live.dir, { id, tool, input, isError, ...errorInfo(result) }, end),
          ...(tool === 'AskUserQuestion' ? onQuestion(live.dir, false, end) : []),
        ]
        await play($, moments)
        $.ui.invalidate('ui.render')
      } catch (error) {
        $.ui.log(`baredrop-themes: ${String(error)}`)
      }
    }

    return result
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId !== undefined || !hasCast()) return next(e)
    const r = realm()
    const now = Date.now()
    const moments: Moment[] = []
    if (e.reason === 'error') moments.push(...onToolEnd(live.dir, { id: `turn-${e.turnId}`, tool: 'the turn', isError: true }, now))
    const holder = turnHolder(live.dir)
    const evidence = new Set(live.dir.turn.evidence).size
    moments.push(...onTurnEnd(live.dir, { durationMs: e.durationMs, isAborted: e.isAborted || e.reason === 'aborted', isError: e.reason === 'error' }, now))
    const great = moments.find(m => m.id === 'ascension' || m.id === 'naming')
    live.turnWord =
      r === 'singhasan'
        ? singhasanTurnWord(holder, great?.id === 'ascension')
        : hollowmereTurnWord(great?.id === 'naming', great?.data.isDawn === true, evidence)
    await play($, moments)

    // Notify only for a long turn, held back until the person is away (see README).
    if (great !== undefined && e.durationMs >= 60_000) {
      const text =
        great.id === 'ascension' && great.data.god !== undefined
          ? `${GOD[great.data.god].name} ascends — your task is done`
          : `${ghostById(great.data.ghost ?? '')?.name ?? 'The ghost'} is bound — your task is done`
      void $.ui.notify(text, { title: THEMES[live.cfg.theme].label, key: 'turn-done', delayMs: 1_500, untilBack: true }).catch(() => undefined)
    }
    return next(e)
  })

  on('session.compact', async ($, e, next) => {
    const result = await next(e)
    if (e.agentId === undefined && !('skip' in result)) {
      live.oilUsed = 0
      if (hasCast()) await play($, onCompact(live.dir, Date.now()))
    }
    return result
  })

  // ── commands ──
  on('command.run', { command: 'baredrop-theme' }, async ($, e) => {
    const arg = String(e.args ?? '').trim()
    if (arg === 'off') {
      live.isOn = false
      await $.theme.clear()
      $.ui.invalidate('ui.render')
      return { text: 'The BareDrop theme is off. Run `/baredrop-theme` to light it again.' }
    }
    if (arg !== '' && !isThemeId(arg)) return { text: `No theme called "${arg}". Try singhasan, hollowmere or starter.` }
    return { text: await switchTheme($, isThemeId(arg) ? arg : live.cfg.theme) }
  })

  on('command.run', { command: 'singhasan' }, async $ => ({ text: await switchTheme($, 'singhasan') }))
  on('command.run', { command: 'hollowmere' }, async $ => ({ text: await switchTheme($, 'hollowmere') }))

  on('command.run', { command: 'baredrop-chronicle' }, async $ => {
    const opened = await $.ui.open({ id: CHRONICLE, title: 'The Chronicle' })
    return { text: opened.isPlaced ? 'The Chronicle is open.' : `The Chronicle waits: ${opened.reason}` }
  })

  on('command.run', { command: 'baredrop-journal' }, async $ => {
    const opened = await $.ui.open({ id: JOURNAL, title: 'The Ghost Journal' })
    return { text: opened.isPlaced ? 'The Ghost Journal is open.' : `The Ghost Journal waits: ${opened.reason}` }
  })

  on('command.run', { command: 'baredrop-drama' }, async ($, e) => {
    const arg = String(e.args ?? '').trim()
    if (arg !== 'off' && arg !== 'quiet' && arg !== 'cinematic') return { text: `Drama is ${live.cfg.drama}. Choose off, quiet or cinematic.` }
    const drama: Drama = arg
    live.cfg = { ...live.cfg, drama }
    live.dir.drama = drama
    return { text: `Drama is now ${drama}.` }
  })

  on('command.run', { command: 'baredrop-preview' }, async ($, e) => {
    const arg = String(e.args ?? '').trim()
    if (!isMomentId(arg)) {
      return { text: `Name a moment. Singhasan: ${SINGHASAN_MOMENTS.join(', ')}. Hollowmere: ${HOLLOWMERE_MOMENTS.join(', ')}.` }
    }
    return { text: await preview($, arg) }
  })
}
