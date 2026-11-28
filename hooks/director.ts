// The session director: what happened this session and this turn, and which
// moment that calls for. Pure: every function takes the state and a time and
// returns the moments to play, so the tests drive it with plain numbers.

import {
  EVIDENCES,
  GODS,
  consistentGhosts,
  evidenceOf,
  holderOf,
  isPlanTool,
  nameGhost,
  ownerOf,
  provinceFor,
  stormTarget,
  type Evidence,
  type God,
  type Owner,
} from './map.js'

export type Realm = 'singhasan' | 'hollowmere'
export type Drama = 'off' | 'quiet' | 'cinematic'
export type Scares = 'off' | 'glimpses' | 'full'

export const SINGHASAN_MOMENTS = [
  'opening',
  'god-wakes',
  'fleets-sail',
  'court',
  'province-swears',
  'storm',
  'headline',
  'conspiracy',
  'ascension',
] as const
export const HOLLOWMERE_MOMENTS = [
  'camp',
  'evidence-found',
  'glimpse',
  'agents-go-in',
  'salt-line',
  'hunt',
  'lantern-gutters',
  'lantern-snuffed',
  'naming',
] as const

export type MomentId = (typeof SINGHASAN_MOMENTS)[number] | (typeof HOLLOWMERE_MOMENTS)[number]

export const isMomentId = (v: string): v is MomentId =>
  (SINGHASAN_MOMENTS as readonly string[]).includes(v) || (HOLLOWMERE_MOMENTS as readonly string[]).includes(v)

/** How long each moment's backdrop plays, in ms. */
export const MOMENT_MS: Record<MomentId, number> = {
  opening: 3200,
  'god-wakes': 2500,
  'fleets-sail': 2000,
  court: 1500,
  'province-swears': 1800,
  storm: 2200,
  headline: 2400,
  conspiracy: 1500,
  ascension: 4000,
  camp: 3000,
  'evidence-found': 1600,
  glimpse: 500,
  'agents-go-in': 2000,
  'salt-line': 1500,
  hunt: 2200,
  'lantern-gutters': 2400,
  'lantern-snuffed': 1200,
  naming: 3600,
}

export type MomentData = {
  god?: God
  tool?: string
  target?: string
  province?: number
  n?: number
  ghost?: string
  evidence?: Evidence
  evidences?: Evidence[]
  description?: string
  descriptions?: string[]
  room?: string
  agents?: number
  isReturn?: boolean
  isFailed?: boolean
  isRise?: boolean
  isDawn?: boolean
  isNear?: boolean
  isFirstPage?: boolean
  exitCode?: string
  errorLine?: string
  durationMs?: number
  calls?: number
  tasks?: number
  files?: number
  journal?: number
  cwd?: string
  title?: string
}

export type Moment = {
  id: MomentId
  seq: number
  at: number
  data: MomentData
  /** Whether an event card goes with it (cooldowns and drama applied). */
  card: boolean
  /** Played quietly: a question waits, so no scare or flash. */
  muted: boolean
}

export type AgentRecord = {
  description: string
  god: God | null
  calls: number
  state: 'out' | 'back' | 'lost'
  room: string
}

export type Turn = {
  startedAt: number
  owners: Owner[]
  evidence: Evidence[]
  counts: Record<God, number>
  /** Gods that rose (5th call) this turn. */
  risen: God[]
  tasksDone: number
  files: string[]
  lastTool: string | null
  calls: number
  errors: number
}

export type Hour = 'none' | 'dusk' | 'night' | 'dawn' | 'camp' | 'inside'

export type Page = { first: number; times: number }

export type DirectorState = {
  realm: Realm
  drama: Drama
  scares: Scares
  openedAt: number | null
  workMs: number
  seenGods: God[]
  seenEvidence: Evidence[]
  turn: Turn
  lastHolder: God | null
  sworn: number
  cracked: number[]
  tasks: Record<string, string>
  /** The desktop app's plan, step titles in order (its plan tool names steps by number). */
  plan: string[]
  agents: Record<string, AgentRecord>
  lastCardAt: number
  lastGlimpseAt: number
  questionOpen: boolean
  hour: Hour
  /** A fallen warden waiting to rise as a spirit at the next success. */
  isFallen: boolean
  moments: Moment[]
  seq: number
  pages: Record<string, Page>
  lastNamed: string | null
  /** Per finished turn: god counts and provinces, for the Chronicle. */
  history: { at: number; counts: Record<God, number>; holder: God | null; sworn: number; cracked: number }[]
}

export const CARD_COOLDOWN_MS = 20_000
export const GLIMPSE_GAP_MS = 45_000
export const GLIMPSE_AFTER_MS = 8_000
export const NIGHT_AFTER_MS = 10 * 60_000
export const LONG_TURN_MS = 3 * 60_000

const ROOMS = ['the east wing', 'the cellar', 'the nursery', 'the chapel', 'the library', 'the attic', 'the scullery', 'the long gallery']

const zeroCounts = (): Record<God, number> => ({ aurex: 0, titanor: 0, vocaro: 0, fidelion: 0 })

export const newTurn = (now: number): Turn => ({
  startedAt: now,
  owners: [],
  evidence: [],
  counts: zeroCounts(),
  risen: [],
  tasksDone: 0,
  files: [],
  lastTool: null,
  calls: 0,
  errors: 0,
})

export const createDirector = (realm: Realm, drama: Drama = 'cinematic', scares: Scares = 'full'): DirectorState => ({
  realm,
  drama,
  scares,
  openedAt: null,
  workMs: 0,
  seenGods: [],
  seenEvidence: [],
  turn: newTurn(0),
  lastHolder: null,
  sworn: 0,
  cracked: [],
  tasks: {},
  plan: [],
  agents: {},
  lastCardAt: Number.NEGATIVE_INFINITY,
  lastGlimpseAt: Number.NEGATIVE_INFINITY,
  questionOpen: false,
  hour: 'none',
  isFallen: false,
  moments: [],
  seq: 0,
  pages: {},
  lastNamed: null,
  history: [],
})

/** Errors are never capped; neither are The Storm and The Hunt. */
const UNCAPPED: ReadonlySet<MomentId> = new Set(['storm', 'hunt'])
/** Moments that never carry a card. */
const CARDLESS: ReadonlySet<MomentId> = new Set(['court', 'salt-line', 'glimpse'])
/** What `quiet` drama keeps. */
const QUIET_KEEPS: ReadonlySet<MomentId> = new Set(['storm', 'hunt', 'court', 'salt-line'])
/** Scares and flashes held back while a question waits. */
const SCARY: ReadonlySet<MomentId> = new Set(['storm', 'hunt', 'glimpse', 'conspiracy', 'headline'])

/**
 * Admits a moment: decides whether it plays, whether it gets a card, and
 * records it. Returns null when drama is off or quiet drops it.
 */
export const admit = (s: DirectorState, id: MomentId, data: MomentData, now: number, opts: { wantsCard?: boolean } = {}): Moment | null => {
  if (s.drama === 'off') return null
  if (s.drama === 'quiet' && !QUIET_KEEPS.has(id)) return null

  const muted = s.questionOpen && SCARY.has(id)
  // Nothing steps in while a question waits.
  let card = !CARDLESS.has(id) && opts.wantsCard !== false && !s.questionOpen

  if (card && !UNCAPPED.has(id)) {
    card = now - s.lastCardAt >= CARD_COOLDOWN_MS
  }
  if (card) s.lastCardAt = now

  s.seq += 1
  const moment: Moment = { id, seq: s.seq, at: now, data, card, muted }
  s.moments = [...s.moments, moment].slice(-8)

  return moment
}

const push = (out: Moment[], m: Moment | null) => {
  if (m !== null) out.push(m)
}

/** The god holding this turn so far. */
export const turnHolder = (s: DirectorState): God | null => holderOf(s.turn.owners)

// ─────────────────────────── events ───────────────────────────

export const onPrompt = (s: DirectorState, now: number, cwd = ''): Moment[] => {
  const out: Moment[] = []

  s.turn = newTurn(now)
  s.isFallen = false

  if (s.openedAt === null) {
    s.openedAt = now
    s.hour = s.realm === 'singhasan' ? 'dusk' : 'camp'
    push(out, admit(s, s.realm === 'singhasan' ? 'opening' : 'camp', { cwd }, now))
  } else if (s.hour === 'dawn') {
    s.hour = s.realm === 'singhasan' ? (s.workMs >= NIGHT_AFTER_MS ? 'night' : 'dusk') : 'inside'
  }

  return out
}

const targetOf = (input: unknown): string => {
  const o = (input ?? {}) as Record<string, unknown>
  const pick = o.file_path ?? o.path ?? o.command ?? o.pattern ?? o.url ?? o.query ?? o.description ?? o.subject ?? o.skill
  const text = typeof pick === 'string' ? pick : ''

  return text.length > 80 ? `${text.slice(0, 77)}...` : text
}

export type ToolStart = { id: string; tool: string; input?: unknown }

export const onToolStart = (s: DirectorState, call: ToolStart, now: number): Moment[] => {
  const out: Moment[] = []
  const owner = ownerOf(call.tool)
  const ev = evidenceOf(call.tool)
  const target = targetOf(call.input)

  s.turn.owners.push(owner)
  s.turn.evidence.push(ev)
  s.turn.calls += 1
  s.turn.lastTool = call.tool

  const o = (call.input ?? {}) as Record<string, unknown>
  if ((call.tool === 'Write' || call.tool === 'Edit' || call.tool === 'MultiEdit' || call.tool === 'NotebookEdit') && typeof o.file_path === 'string') {
    if (!s.turn.files.includes(o.file_path)) s.turn.files.push(o.file_path)
  }

  // Agents count each call to their own record when the caller says whose it is.
  if (s.realm === 'singhasan') {
    if (owner === 'fleet') {
      const description = typeof o.description === 'string' ? o.description : 'an errand'
      s.agents[call.id] = { description, god: turnHolder(s), calls: 0, state: 'out', room: '' }
      push(out, admit(s, 'fleets-sail', { description, target: description, tool: call.tool }, now))
    } else if (owner !== 'herald') {
      s.turn.counts[owner] += 1
      const n = s.turn.counts[owner]
      if (!s.seenGods.includes(owner)) {
        s.seenGods.push(owner)
        push(out, admit(s, 'god-wakes', { god: owner, tool: call.tool, target }, now))
      } else if (n === 5 && !s.turn.risen.includes(owner)) {
        s.turn.risen.push(owner)
        push(out, admit(s, 'god-wakes', { god: owner, tool: call.tool, target, isRise: true }, now))
      }
      if (n >= 5 && !s.turn.risen.includes(owner)) s.turn.risen.push(owner)
    }
  } else {
    if (s.hour === 'camp' || s.hour === 'none') s.hour = 'inside'
    if (!s.seenEvidence.includes(ev)) {
      s.seenEvidence.push(ev)
      push(out, admit(s, 'evidence-found', { evidence: ev, tool: call.tool, target }, now))
    }
    if (owner === 'fleet') {
      const description = typeof o.description === 'string' ? o.description : 'an errand'
      const room = ROOMS[Object.keys(s.agents).length % ROOMS.length] ?? 'the house'
      s.agents[call.id] = { description, god: null, calls: 0, state: 'out', room }
      const out_ = Object.values(s.agents).filter(a => a.state === 'out')
      push(out, admit(s, 'agents-go-in', { agents: out_.length, room, descriptions: out_.map(a => a.description), description }, now))
    }
  }

  return out
}

export type ToolEnd = {
  id: string
  tool: string
  input?: unknown
  isError: boolean
  exitCode?: string
  errorLine?: string
}

/**
 * The Claude desktop app's plan tool: a whole list (`items`), `advance` (the step in
 * progress is done, the next starts), `done`/`start` by 1-based step number, and
 * `wrap_up`, which checks off the step still in progress. Returns the steps it
 * completes and records the rest of their states.
 */
const planCompleted = (s: DirectorState, tool: string, o: Record<string, unknown>): { key: string; title: string }[] => {
  const out: { key: string; title: string }[] = []
  const complete = (key: string | undefined) => {
    if (key !== undefined && key !== '' && s.tasks[key] !== 'completed') out.push({ key, title: key })
  }
  const current = () => s.plan.find(k => s.tasks[k] === 'in_progress')

  if (/wrap_up$/.test(tool)) {
    complete(current())
    return out
  }
  if (Array.isArray(o.items)) {
    const items = (o.items as Record<string, unknown>[]).map(it => ({ key: String(it.content ?? ''), status: String(it.status ?? 'pending') })).filter(it => it.key !== '')
    // A new list replaces the plan: steps it dropped no longer count toward "every task done".
    for (const key of s.plan) if (!items.some(it => it.key === key) && s.tasks[key] !== 'completed') delete s.tasks[key]
    s.plan = items.map(it => it.key)
    for (const it of items) {
      if (it.status === 'completed') complete(it.key)
      else if (s.tasks[it.key] !== 'completed') s.tasks[it.key] = it.status
    }
  }
  if (Array.isArray(o.done)) for (const n of o.done as number[]) complete(s.plan[n - 1])
  if (o.advance === true) {
    const cur = current()
    complete(cur)
    const next = s.plan.find(k => k !== cur && (s.tasks[k] ?? 'pending') === 'pending')
    if (next !== undefined) s.tasks[next] = 'in_progress'
  }
  if (typeof o.start === 'number') {
    const key = s.plan[o.start - 1]
    if (key !== undefined && s.tasks[key] !== 'completed') s.tasks[key] = 'in_progress'
  }
  return out
}

/** Task ids or titles a call marks completed. */
const completedBy = (s: DirectorState, tool: string, input: unknown): { key: string; title: string }[] => {
  const o = (input ?? {}) as Record<string, unknown>

  if (isPlanTool(tool)) return planCompleted(s, tool, o)

  if (tool === 'TaskUpdate' && o.status === 'completed') {
    const key = String(o.taskId ?? o.id ?? '')
    const title = typeof o.subject === 'string' ? o.subject : `task ${key}`
    return key === '' ? [] : [{ key, title }]
  }
  if (tool === 'TodoWrite' && Array.isArray(o.todos)) {
    return (o.todos as Record<string, unknown>[])
      .filter(t => t.status === 'completed')
      .map(t => ({ key: String(t.id ?? t.content ?? ''), title: String(t.content ?? t.activeForm ?? 'a task') }))
      .filter(t => t.key !== '')
  }

  return []
}

const trackTasks = (s: DirectorState, tool: string, input: unknown) => {
  const o = (input ?? {}) as Record<string, unknown>

  if (tool === 'TodoWrite' && Array.isArray(o.todos)) {
    for (const t of o.todos as Record<string, unknown>[]) {
      const key = String(t.id ?? t.content ?? '')
      if (key !== '' && s.tasks[key] === undefined) s.tasks[key] = String(t.status ?? 'pending')
    }
  }
  if (tool === 'TaskCreate') {
    const key = String(o.taskId ?? o.id ?? o.subject ?? '')
    if (key !== '' && s.tasks[key] === undefined) s.tasks[key] = 'pending'
  }
}

export const allTasksDone = (s: DirectorState): boolean => {
  const all = Object.values(s.tasks)
  return all.length > 0 && all.every(st => st === 'completed')
}

export const onToolEnd = (s: DirectorState, call: ToolEnd, now: number): Moment[] => {
  const out: Moment[] = []
  const owner = ownerOf(call.tool)

  trackTasks(s, call.tool, call.input)

  if (call.isError) {
    s.turn.errors += 1
    if (s.realm === 'singhasan') {
      const target = stormTarget(s.sworn, s.cracked)
      if (target !== null) s.cracked = [...s.cracked, target]
      push(out, admit(s, 'storm', { tool: call.tool, province: target ?? undefined, exitCode: call.exitCode, errorLine: call.errorLine }, now))
    } else {
      s.isFallen = true
      const fits = consistentGhosts(s.turn.evidence)
      push(out, admit(s, 'hunt', { tool: call.tool, ghost: fits[0]?.id ?? 'gloamwight', exitCode: call.exitCode, errorLine: call.errorLine }, now))
    }
  } else {
    // The next success heals a cracked province and raises the fallen warden.
    s.cracked = []
    s.isFallen = false
  }

  if (owner === 'fleet') {
    const agent = s.agents[call.id]
    if (agent !== undefined) {
      agent.state = call.isError ? 'lost' : 'back'
      if (s.realm === 'singhasan') {
        push(out, admit(s, 'fleets-sail', { description: agent.description, isReturn: true, isFailed: call.isError }, now))
      } else {
        push(out, admit(s, 'agents-go-in', { description: agent.description, room: agent.room, isReturn: true, isFailed: call.isError, agents: 1 }, now))
      }
    }
  }

  if (!call.isError) {
    for (const done of completedBy(s, call.tool, call.input)) {
      if (s.tasks[done.key] === 'completed') continue
      s.tasks[done.key] = 'completed'
      s.turn.tasksDone += 1
      if (s.realm === 'singhasan' && s.sworn < 9) {
        s.sworn += 1
        const n = s.sworn
        const wantsCard = n === 1 || n % 3 === 0 || n === 9
        push(out, admit(s, 'province-swears', { province: n - 1, n, title: done.title }, now, { wantsCard }))
      }
    }
  }

  return out
}

export const onQuestion = (s: DirectorState, isOpen: boolean, now: number): Moment[] => {
  s.questionOpen = isOpen
  if (!isOpen) return []
  const m = admit(s, s.realm === 'singhasan' ? 'court' : 'salt-line', {}, now)

  return m === null ? [] : [m]
}

export const onCompact = (s: DirectorState, now: number): Moment[] => {
  const m = admit(s, s.realm === 'singhasan' ? 'headline' : 'lantern-gutters', {}, now)

  return m === null ? [] : [m]
}

export type TurnEnd = { durationMs: number; isAborted: boolean; isError: boolean }

/** Whether a turn earns the Ascension (Singhasan) or the Dawn naming (Hollowmere). */
export const isGreatTurn = (s: DirectorState, durationMs: number): boolean =>
  s.turn.calls >= 9 || durationMs >= LONG_TURN_MS || allTasksDone(s)

export const onTurnEnd = (s: DirectorState, end: TurnEnd, now: number): Moment[] => {
  const out: Moment[] = []
  const holder = turnHolder(s)

  s.workMs += end.durationMs
  if (holder !== null) s.lastHolder = holder

  if (s.realm === 'singhasan' && s.hour === 'dusk' && s.workMs >= NIGHT_AFTER_MS) s.hour = 'night'

  const facts = {
    durationMs: end.durationMs,
    calls: s.turn.calls,
    tasks: s.turn.tasksDone,
    files: s.turn.files.length,
    tool: s.turn.lastTool ?? undefined,
  }

  if (end.isAborted) {
    push(out, admit(s, s.realm === 'singhasan' ? 'conspiracy' : 'lantern-snuffed', facts, now))
  } else if (s.realm === 'singhasan') {
    if (holder !== null && isGreatTurn(s, end.durationMs)) {
      s.hour = 'dawn'
      push(out, admit(s, 'ascension', { ...facts, god: holder }, now))
    }
  } else {
    const naming = nameGhost(s.turn.evidence)
    if (naming.kind !== 'too-little') {
      const isDawn = isGreatTurn(s, end.durationMs)
      const page = s.pages[naming.ghost.id]
      const isFirstPage = page === undefined
      s.pages[naming.ghost.id] = { first: page?.first ?? now, times: (page?.times ?? 0) + 1 }
      s.lastNamed = naming.ghost.id
      if (isDawn) s.hour = 'dawn'
      push(
        out,
        admit(
          s,
          'naming',
          { ...facts, ghost: naming.ghost.id, evidences: naming.evidences, isDawn, isNear: naming.kind === 'near', isFirstPage, journal: Object.keys(s.pages).length },
          now,
        ),
      )
    }
  }

  s.history = [...s.history, { at: now, counts: { ...s.turn.counts }, holder, sworn: s.sworn, cracked: s.cracked.length }].slice(-30)

  return out
}

/** A glimpse while a tool has run past 8 s: at most one per 45 s, and only with scares on. */
export const maybeGlimpse = (s: DirectorState, runningMs: number, now: number): Moment[] => {
  if (s.realm !== 'hollowmere' || s.scares === 'off' || s.questionOpen) return []
  if (runningMs < GLIMPSE_AFTER_MS || now - s.lastGlimpseAt < GLIMPSE_GAP_MS) return []
  const fits = consistentGhosts(s.turn.evidence)
  const ghost = fits[Math.floor((now / 1000) % Math.max(1, fits.length))] ?? fits[0]
  if (ghost === undefined) return []
  s.lastGlimpseAt = now
  const m = admit(s, 'glimpse', { ghost: ghost.id }, now)

  return m === null ? [] : [m]
}

/** Rank from journal pages: one rank every three pages. */
export const rankOf = (pages: number): number => Math.floor(pages / 3)

export const RANKS = ['Novice', 'Lantern-bearer', 'Bellringer', 'Saltwarden', 'Frostreader', 'Mere-sworn', 'Ghostbinder', 'Warden of the Mere', 'Keeper of the Drowned'] as const

export const rankName = (pages: number): string => RANKS[Math.min(RANKS.length - 1, rankOf(pages))] ?? 'Novice'

/** Evidence kinds lit this turn, in board order, for the band. */
export const litEvidence = (s: DirectorState): Evidence[] => EVIDENCES.filter(ev => s.turn.evidence.includes(ev))

/** Stage (0–3) of each god this turn, for the backdrop. */
export const godStages = (s: DirectorState): Record<God, number> => {
  const out = zeroCounts()
  for (const god of GODS) {
    const n = s.turn.counts[god]
    out[god] = n >= 5 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0
  }
  return out
}

/** Provinces for the band: 'sworn' | 'cracked' | 'open'. */
export const provinceStates = (s: DirectorState): ('sworn' | 'cracked' | 'open')[] =>
  Array.from({ length: 9 }, (_, i) => (s.cracked.includes(i) ? 'cracked' : i < s.sworn ? 'sworn' : 'open'))

export const provinceName = (i: number | undefined): string => (i === undefined ? 'a province' : provinceFor(i + 1) ?? 'a province')
