import type { On } from 'claude-code'

import { EVIDENCE, GOD, HERALD } from '../copy.js'
import { turnHolder } from '../director.js'
import { hasCast, live, realm } from '../live.js'
import { evidenceOf } from '../map.js'
import { ink, targetOf, toolMark } from './kit.js'

const COMMANDS = new Set(['baredrop-theme', 'singhasan', 'hollowmere', 'baredrop-chronicle', 'baredrop-journal', 'baredrop-drama', 'baredrop-preview'])

const firstLines = (output: unknown, n: number): string => {
  const o = output as Record<string, unknown> | string | undefined
  const text = typeof o === 'string' ? o : typeof o?.stderr === 'string' && o.stderr !== '' ? o.stderr : typeof o?.stdout === 'string' ? o.stdout : JSON.stringify(o ?? '')
  return text.split('\n').filter(l => l.trim() !== '').slice(0, n).join('\n')
}

const times = (n: number): string => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`)

/** Transcript rows: reply bullet, tool rows, results, groups, command output, agents. */
export function wireRows(on: On) {
  // The reply's first block: a diamond in the holder's colour, or a small lantern mark.
  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    const r = realm()
    if (!hasCast() || r === null || !e.props.isFirstOfReply) return next(e)
    const { Box, Text } = $.ui.resolve(e)
    const holder = turnHolder(live.dir) ?? live.dir.lastHolder
    const mark = r === 'singhasan' ? <Text color={holder === null ? HERALD.ember : GOD[holder].colors.main}>◆</Text> : <Text color="#FFC266">♦</Text>
    return (
      <Box flexDirection="row" gap={1}>
        {mark}
        <Box flexDirection="column" flexGrow={1}>
          {await next(e)}
        </Box>
      </Box>
    )
  })

  // Tool rows: the owner's glyph and colour above the engine's row.
  on('ui.render', { component: 'ToolUse' }, async ($, e, next) => {
    if (!hasCast() || e.props.isExpanded === true) return next(e)
    const { Box, Text } = $.ui.resolve(e)
    const m = toolMark(e.props.tool)
    const target = targetOf(e.props.input)
    return (
      <Box flexDirection="column">
        <Text color={m.color}>{`▌ ${m.glyph} ${m.who} · ${e.props.tool}${target === '' ? '' : ` · ${target}`}`}</Text>
        {await next(e)}
      </Box>
    )
  })

  // Errors in the wound colour, three lines until expanded.
  on('ui.render', { component: 'ToolResult' }, ($, e, next) => {
    if (!hasCast() || !e.props.isErrored || e.props.isExpanded === true) return next(e)
    const { Text } = $.ui.resolve(e)
    const head = realm() === 'hollowmere' ? 'the rite failed · ' : ''
    return <Text color={ink().woundText} maxLines={3}>{`${head}${firstLines(e.props.output, 3)}`}</Text>
  })

  on('ui.render', { component: 'ToolGroup' }, ($, e, next) => {
    const r = realm()
    if (!hasCast() || r === null || e.props.isExpanded) return next(e)
    const { Text } = $.ui.resolve(e)
    const calls = e.props.calls
    let line: string
    if (r === 'singhasan') {
      const reads = calls.filter(c => c.tool === 'Read' || c.tool === 'LS' || c.tool === 'NotebookRead').length
      const searches = calls.filter(c => c.tool === 'Grep' || c.tool === 'Glob').length
      const other = calls.length - reads - searches
      const parts = [reads > 0 ? `read ${reads} ${reads === 1 ? 'tablet' : 'tablets'}` : '', searches > 0 ? `searched ${searches} ${searches === 1 ? 'scroll' : 'scrolls'}` : '', other > 0 ? `${other} other ${other === 1 ? 'rite' : 'rites'}` : '']
      line = `⌁ The Herald ${parts.filter(Boolean).join(', ')}`
    } else {
      const count = new Map<string, number>()
      for (const c of calls) count.set(evidenceOf(c.tool), (count.get(evidenceOf(c.tool)) ?? 0) + 1)
      const parts = [...count.entries()].map(([ev, n]) => {
        const info = EVIDENCE[ev as keyof typeof EVIDENCE]
        if (ev === 'frost') return `Frost on ${n} ${n === 1 ? 'mirror' : 'mirrors'}`
        if (ev === 'ash') return `ash sifted ${times(n)}`
        if (ev === 'bell') return `the bell rang ${times(n)}`
        return `${info.name.toLowerCase()} ${times(n)}`
      })
      line = `✳ ${parts.join(', ')}`
    }
    return <Text color={ink().text[1]}>{line}</Text>
  })

  on('ui.render', { component: 'ToolProgress' }, ($, e, next) => {
    const r = realm()
    if (!hasCast() || r === null || e.props.kind !== 'background_hint') return next(e)
    const hint = r === 'singhasan' ? `Titanor holds the line in the background ${e.props.hint}` : `The Exorcist keeps watch in the background ${e.props.hint}`
    return next({ ...e, props: { ...e.props, hint } })
  })

  // The theme's commands print on a tablet (bronze) or a journal slip (teal).
  on('ui.render', { component: 'CommandOutput' }, ($, e, next) => {
    if (!COMMANDS.has(e.props.command) || e.props.isErrored) return next(e)
    const { Box, Markdown } = $.ui.resolve(e)
    const t = ink()
    return (
      <Box borderStyle="single" borderColor={realm() === 'hollowmere' ? '#2E8A8A' : HERALD.bronze} paddingX={1} backgroundColor={t.surface[1]}>
        <Markdown text={e.props.text} />
      </Box>
    )
  })

  on('ui.render', { component: 'AgentRow' }, ($, e, next) => {
    const r = realm()
    if (!hasCast() || r === null) return next(e)
    const done = e.props.taskStatus === 'completed'
    const failed = e.props.taskStatus === 'failed' || e.props.taskStatus === 'killed'
    const rec = Object.values(live.dir.agents).find(a => a.description === e.props.description)
    const body =
      r === 'singhasan'
        ? `⛵ fleet · ${e.props.description} · ${rec?.calls ?? 0} rites${done ? ' · returned' : failed ? ' · lost' : ''}`
        : `◈ agent · ${e.props.description} · ${rec?.room ?? 'the house'} · lantern ${failed ? 'out' : 'lit'}`
    return next({ ...e, props: { ...e.props, body } })
  })
}
