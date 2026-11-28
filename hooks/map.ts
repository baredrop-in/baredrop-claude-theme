// Pure lookups: which god owns a tool (Singhasan), which evidence a tool leaves
// (Hollowmere), and the naming rule against the ghost matrix. No `$` here, so
// every rule is a plain function the tests call directly.

export type God = 'aurex' | 'titanor' | 'vocaro' | 'fidelion'
export type Owner = God | 'herald' | 'fleet'
export type Evidence = 'bell' | 'frost' | 'ash' | 'slate' | 'shell' | 'motes' | 'candle' | 'salt' | 'water'

export const GODS: readonly God[] = ['aurex', 'titanor', 'vocaro', 'fidelion']
export const EVIDENCES: readonly Evidence[] = ['bell', 'frost', 'ash', 'slate', 'shell', 'motes', 'candle', 'salt', 'water']

const AUREX = new Set(['Write', 'Edit', 'MultiEdit', 'NotebookEdit'])
const TITANOR = new Set(['Bash', 'BashOutput', 'KillShell', 'KillBash'])
const VOCARO = new Set(['WebSearch', 'WebFetch'])
const FIDELION = new Set(['TodoWrite', 'TaskCreate', 'TaskUpdate', 'Skill', 'AskUserQuestion'])
// The Claude desktop app keeps its task list with its own plan tools.
export const isPlanTool = (tool: string): boolean => /(^|__)(update_plan|wrap_up)$/.test(tool)

const HERALD = new Set(['Read', 'Grep', 'Glob', 'LS', 'NotebookRead'])
const FLEET = new Set(['Agent', 'Task'])

/** Who owns a tool in Singhasan. Unknown tools go to the Herald as "an unnamed rite". */
export const ownerOf = (tool: string): Owner => {
  if (isPlanTool(tool)) return 'fidelion'
  if (AUREX.has(tool)) return 'aurex'
  if (TITANOR.has(tool)) return 'titanor'
  if (VOCARO.has(tool) || tool.startsWith('mcp__')) return 'vocaro'
  if (FIDELION.has(tool)) return 'fidelion'
  if (FLEET.has(tool)) return 'fleet'

  return 'herald'
}

export const isKnownTool = (tool: string): boolean =>
  [AUREX, TITANOR, VOCARO, FIDELION, HERALD, FLEET].some(set => set.has(tool)) || isPlanTool(tool) || tool.startsWith('mcp__')

const EVIDENCE_OF: Record<string, Evidence> = {
  Bash: 'bell',
  BashOutput: 'bell',
  KillShell: 'bell',
  KillBash: 'bell',
  Read: 'frost',
  NotebookRead: 'frost',
  Grep: 'ash',
  Glob: 'ash',
  LS: 'ash',
  Write: 'slate',
  Edit: 'slate',
  MultiEdit: 'slate',
  NotebookEdit: 'slate',
  WebSearch: 'shell',
  WebFetch: 'shell',
  Agent: 'motes',
  Task: 'motes',
  TodoWrite: 'candle',
  TaskCreate: 'candle',
  TaskUpdate: 'candle',
  Skill: 'candle',
  AskUserQuestion: 'salt',
}

/** Which evidence a tool leaves in Hollowmere: every `mcp__` tool and anything else is Water. */
export const evidenceOf = (tool: string): Evidence => (isPlanTool(tool) ? 'candle' : EVIDENCE_OF[tool] ?? 'water')

/** Spinner stage of a god from its calls this turn: 0 unseen, 1 lightning, 2 shadow, 3 risen. */
export const stageOf = (calls: number): 0 | 1 | 2 | 3 => (calls >= 5 ? 3 : calls >= 3 ? 2 : calls >= 1 ? 1 : 0)

export const STAGE_OPACITY = [0, 0.3, 0.65, 1] as const

/**
 * The god holding the turn: most calls, ties to the one called latest.
 * `calls` is the turn's owners in call order.
 */
export const holderOf = (calls: readonly Owner[]): God | null => {
  const count = new Map<God, number>()
  const last = new Map<God, number>()

  calls.forEach((owner, i) => {
    if (owner === 'herald' || owner === 'fleet') return
    count.set(owner, (count.get(owner) ?? 0) + 1)
    last.set(owner, i)
  })

  let best: God | null = null

  for (const god of GODS) {
    const n = count.get(god) ?? 0
    if (n === 0) continue
    if (best === null) {
      best = god
      continue
    }
    const bn = count.get(best) ?? 0
    if (n > bn || (n === bn && (last.get(god) ?? -1) > (last.get(best) ?? -1))) best = god
  }

  return best
}

/** Board order: the column of light falls on the next province in this list. */
export const PROVINCES = [
  'Ironhold',
  'Twin Rivers',
  'Thornwood',
  'The Salt Coast',
  'Ashfall Steppe',
  'The Red Dunes',
  'Skyreach',
  'Hollowmere',
  'The Fallen Capital',
] as const

/** The province that swears as the nth (1-based) oath is kept, or null past nine. */
export const provinceFor = (n: number): string | null => PROVINCES[n - 1] ?? null

/** Outer provinces crack first: the storm takes from the far end of the board. */
export const stormTarget = (sworn: number, cracked: readonly number[]): number | null => {
  for (let i = PROVINCES.length - 1; i >= 0; i--) {
    if (i >= sworn && !cracked.includes(i)) return i
  }
  for (let i = PROVINCES.length - 1; i >= 0; i--) {
    if (!cracked.includes(i)) return i
  }

  return null
}

export type Ghost = { id: string; name: string; batch: 1 | 2 | 3; evidences: readonly [Evidence, Evidence, Evidence] }

// From baredrop-arena/UI/hollowmere/ghosts.json, in batch order.
export const GHOSTS: readonly Ghost[] = [
  { id: 'candlewane', name: 'Candlewane', batch: 1, evidences: ['slate', 'candle', 'salt'] },
  { id: 'hollowkin', name: 'Hollowkin', batch: 1, evidences: ['slate', 'shell', 'motes'] },
  { id: 'latchling', name: 'Latchling', batch: 1, evidences: ['frost', 'ash', 'slate'] },
  { id: 'mirefast', name: 'Mirefast', batch: 1, evidences: ['ash', 'motes', 'water'] },
  { id: 'palewick', name: 'Palewick', batch: 1, evidences: ['frost', 'motes', 'candle'] },
  { id: 'rimehush', name: 'Rimehush', batch: 1, evidences: ['bell', 'frost', 'salt'] },
  { id: 'saltgrieve', name: 'Saltgrieve', batch: 1, evidences: ['ash', 'shell', 'salt'] },
  { id: 'sorrowmere', name: 'Sorrowmere', batch: 1, evidences: ['bell', 'shell', 'water'] },
  { id: 'cindervow', name: 'Cindervow', batch: 2, evidences: ['ash', 'motes', 'candle'] },
  { id: 'cradlehush', name: 'Cradlehush', batch: 2, evidences: ['bell', 'slate', 'candle'] },
  { id: 'duskrend', name: 'Duskrend', batch: 2, evidences: ['bell', 'frost', 'ash'] },
  { id: 'emberless', name: 'Emberless', batch: 2, evidences: ['frost', 'shell', 'salt'] },
  { id: 'lanternrot', name: 'Lanternrot', batch: 2, evidences: ['bell', 'slate', 'motes'] },
  { id: 'murkwell', name: 'Murkwell', batch: 2, evidences: ['frost', 'candle', 'water'] },
  { id: 'veilwarden', name: 'Veilwarden', batch: 2, evidences: ['motes', 'salt', 'water'] },
  { id: 'vowbreak', name: 'Vowbreak', batch: 2, evidences: ['slate', 'shell', 'water'] },
  { id: 'ashmourn', name: 'Ashmourn', batch: 3, evidences: ['ash', 'shell', 'candle'] },
  { id: 'dirgebone', name: 'Dirgebone', batch: 3, evidences: ['bell', 'shell', 'candle'] },
  { id: 'drownbell', name: 'Drownbell', batch: 3, evidences: ['bell', 'ash', 'water'] },
  { id: 'gloamwight', name: 'Gloamwight', batch: 3, evidences: ['frost', 'shell', 'motes'] },
  { id: 'knellwright', name: 'Knellwright', batch: 3, evidences: ['bell', 'motes', 'salt'] },
  { id: 'mothveil', name: 'Mothveil', batch: 3, evidences: ['candle', 'salt', 'water'] },
  { id: 'thornwake', name: 'Thornwake', batch: 3, evidences: ['ash', 'slate', 'salt'] },
  { id: 'willowweep', name: 'Willowweep', batch: 3, evidences: ['frost', 'slate', 'water'] },
]

export const ghostById = (id: string): Ghost | undefined => GHOSTS.find(g => g.id === id)

/** The three most used evidences of a turn (ties: the one seen most recently), most used first. */
export const topEvidence = (seen: readonly Evidence[]): Evidence[] => {
  const count = new Map<Evidence, number>()
  const last = new Map<Evidence, number>()

  seen.forEach((ev, i) => {
    count.set(ev, (count.get(ev) ?? 0) + 1)
    last.set(ev, i)
  })

  return [...count.keys()]
    .sort((a, b) => (count.get(b) ?? 0) - (count.get(a) ?? 0) || (last.get(b) ?? 0) - (last.get(a) ?? 0))
    .slice(0, 3)
}

export type Naming =
  | { kind: 'exact'; ghost: Ghost; evidences: Evidence[] }
  | { kind: 'near'; ghost: Ghost; evidences: Evidence[] }
  | { kind: 'too-little'; evidences: Evidence[] }

/**
 * The naming rule: the three most used evidences name the ghost whose three match
 * exactly; with no exact match, the ghost sharing two (earliest batch first);
 * fewer than three kinds names nothing.
 */
export const nameGhost = (seen: readonly Evidence[]): Naming => {
  const top = topEvidence(seen)

  if (top.length < 3) return { kind: 'too-little', evidences: top }

  const exact = GHOSTS.find(g => top.every(ev => g.evidences.includes(ev)))
  if (exact !== undefined) return { kind: 'exact', ghost: exact, evidences: top }

  // GHOSTS is in batch order, so the first match is the earliest batch.
  const near = GHOSTS.find(g => top.filter(ev => g.evidences.includes(ev)).length >= 2)

  return near === undefined ? { kind: 'too-little', evidences: top } : { kind: 'near', ghost: near, evidences: top }
}

/** Ghosts still consistent with the kinds of evidence seen so far (for glimpses). */
export const consistentGhosts = (seen: readonly Evidence[]): Ghost[] => {
  const kinds = [...new Set(seen)]
  if (kinds.length === 0) return [...GHOSTS]
  const top = kinds.length > 3 ? topEvidence(seen) : kinds

  return GHOSTS.filter(g => top.every(ev => g.evidences.includes(ev)))
}
