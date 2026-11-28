// Small shared helpers for the render hooks: which figure owns the step, the
// band's line, the theme's ink. Nothing here touches `$`.

import { EVIDENCE, GOD, HERALD, WARDEN, hollowmereVerb, singhasanVerb, type Warden } from '../copy.js'
import { turnHolder } from '../director.js'
import { live, realm } from '../live.js'
import { evidenceOf, ownerOf, type Evidence, type God } from '../map.js'
import { THEMES } from '../themes.js'

export const ink = () => THEMES[live.cfg.theme].ink

/** The tool running now (the latest started), if any. */
export const currentTool = (): string | null => {
  let latest: { tool: string; at: number } | null = null
  for (const r of live.running.values()) if (latest === null || r.at > latest.at) latest = r
  return latest?.tool ?? null
}

/** Who speaks for the step the spinner shows, and the themed verb. */
export const stepOf = (mode: string): { svg: 'god' | 'herald' | 'warden'; god?: God; warden?: Warden; verb: string } => {
  const tool = currentTool()
  if (realm() === 'singhasan') {
    const owner = tool === null ? 'herald' : ownerOf(tool)
    const background = tool === 'Bash' && live.running.size > 1
    const step = singhasanVerb(tool, mode, owner, turnHolder(live.dir) ?? live.dir.lastHolder)
    if (step.who === 'herald') return { svg: 'herald', verb: step.verb }
    return { svg: 'god', god: step.who, verb: background ? 'Titanor holds the line' : step.verb }
  }
  const step = hollowmereVerb(mode, tool)
  return { svg: 'warden', warden: step.who, verb: step.verb }
}

/** Colour and glyph of a tool's row. */
export const toolMark = (tool: string): { color: string; glyph: string; who: string } => {
  if (realm() === 'singhasan') {
    const owner = ownerOf(tool)
    if (owner === 'herald') return { color: HERALD.ember, glyph: '⌁', who: 'The Herald' }
    if (owner === 'fleet') return { color: HERALD.bronze, glyph: '⛵', who: 'The Fleet' }
    return { color: GOD[owner].colors.main, glyph: '⚔', who: GOD[owner].name }
  }
  const ev: Evidence = evidenceOf(tool)
  return { color: EVIDENCE[ev].color, glyph: '◉', who: EVIDENCE[ev].name }
}

/** A short target for a tool row: the command, path or query. */
export const targetOf = (input: unknown): string => {
  const o = (input ?? {}) as Record<string, unknown>
  const pick = o.command ?? o.file_path ?? o.path ?? o.pattern ?? o.url ?? o.query ?? o.description ?? o.subject
  const text = typeof pick === 'string' ? pick.split('\n')[0] ?? '' : ''
  return text.length > 70 ? `${text.slice(0, 67)}...` : text
}

/** The band's one line for what is happening now. */
export const bandLine = (isWorking: boolean): { title: string; line: string } => {
  const d = live.dir
  if (realm() === 'singhasan') {
    const holder = turnHolder(d)
    if (d.cracked.length > 0) return { title: 'The Herald', line: 'The storm took a province. The next rite that holds will heal it.' }
    if (isWorking) {
      const step = stepOf('tool-use')
      return { title: 'The Herald', line: holder === null ? step.verb : `${step.verb} · ${GOD[holder].name} holds the turn` }
    }
    if (d.lastHolder !== null) return { title: 'The Herald', line: `${GOD[d.lastHolder].name} held the turn` }
    return { title: 'The Herald', line: 'The court is in session. Four gods watch the island.' }
  }
  if (d.isFallen) return { title: WARDEN.fallen.name, line: 'A warden has fallen. The next rite that holds will raise them.' }
  if (isWorking) {
    const step = stepOf('tool-use')
    return { title: WARDEN[step.warden ?? 'mere'].name, line: step.verb }
  }
  if (d.lastNamed !== null) return { title: WARDEN.mere.name, line: 'The last ghost is bound. The lantern burns.' }
  return { title: WARDEN.mere.name, line: 'Tell me what haunts you, and we go in.' }
}

/** Lantern oil, 0–1: spent by each rite, refilled when the chronicle is condensed. */
export const oil = (): number => Math.max(0, 1 - live.oilUsed / 80)
