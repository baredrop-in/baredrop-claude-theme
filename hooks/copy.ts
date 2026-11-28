// Every line the characters say, per theme and moment (DESIGN.md sections 2–4).
// An in-character line is at most 90 characters; the fact line is plain.

import type { Moment } from './director.js'
import { provinceName } from './director.js'
import { ghostById, PROVINCES, type Evidence, type God } from './map.js'

export type GodInfo = {
  name: string
  epithet: string
  line: string
  colors: { dark: string; main: string; light: string; accent: string }
}

export const GOD: Record<God, GodInfo> = {
  aurex: { name: 'Aurex', epithet: 'THE GOLDEN HAND', line: 'Everything has a price.', colors: { dark: '#063F33', main: '#1FD47A', light: '#E4FFB8', accent: '#F2C14E' } },
  titanor: { name: 'Titanor', epithet: 'THE IRON WILL', line: 'Order is a blade held level.', colors: { dark: '#4A0820', main: '#FF3B2A', light: '#FFD0A0', accent: '#FF8A1A' } },
  vocaro: { name: 'Vocaro', epithet: 'THE VOICE', line: 'The crowd crowns kings.', colors: { dark: '#14135E', main: '#2F86FF', light: '#CCF4FF', accent: '#A67CFF' } },
  fidelion: { name: 'Fidelion', epithet: 'THE OATHKEEPER', line: 'A word kept is a wall.', colors: { dark: '#6A3006', main: '#FFC21A', light: '#FFF6CC', accent: '#FF8040' } },
}

export const HERALD = { bronze: '#B0793A', ember: '#FFC266' }

export const EVIDENCE: Record<Evidence, { name: string; color: string; line: string; plural: string }> = {
  bell: { name: 'Bell', color: '#D8C9A0', line: 'The bell rang.', plural: 'bells rang' },
  frost: { name: 'Frost', color: '#9FC4D9', line: 'Frost on the mirror.', plural: 'mirrors' },
  ash: { name: 'Ash', color: '#9A8676', line: 'Ash sifted.', plural: 'ash sifted' },
  slate: { name: 'Slate', color: '#D8D2C0', line: 'Chalk on the slate.', plural: 'slates' },
  shell: { name: 'Shell', color: '#9FB4B0', line: 'Voices in the shell.', plural: 'shells' },
  motes: { name: 'Motes', color: '#CFCBFF', line: 'Motes drift off.', plural: 'motes' },
  candle: { name: 'Candle', color: '#FFC266', line: 'A candle lit.', plural: 'candles' },
  salt: { name: 'Salt', color: '#E6ECEA', line: 'A salt line.', plural: 'salt lines' },
  water: { name: 'Water', color: '#4F8F8F', line: 'Black water stirs.', plural: 'pools' },
}

export type Warden = 'mere' | 'villager' | 'exorcist' | 'agent' | 'fallen'

export const WARDEN: Record<Warden, { name: string; trim: string }> = {
  mere: { name: 'Warden of the Mere', trim: '#2E8A8A' },
  villager: { name: 'The Lantern-bearer', trim: '#D8D2C0' },
  exorcist: { name: 'The Exorcist', trim: '#B0593A' },
  agent: { name: 'Agent of the Claimants', trim: '#B0793A' },
  fallen: { name: 'A Fallen Warden', trim: '#FF7A6B' },
}

/** Who appears on a card: a god, the Herald, the ship, a warden, or a ghost. */
export type Figure = { kind: 'god'; god: God } | { kind: 'herald' } | { kind: 'ship'; god: God | null } | { kind: 'warden'; warden: Warden } | { kind: 'ghost'; ghost: string; pose: 'glimpse' | 'hunt' }

export type Card = {
  figure: Figure
  kicker: string
  line: string
  fact: string
  /** Wound colour for the Storm and the Hunt. */
  isWound?: boolean
}

const secs = (ms: number | undefined): string => {
  const s = Math.round((ms ?? 0) / 1000)
  return s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`
}

const ordinal = (n: number): string => {
  const words = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth']
  return words[n - 1] ?? `${n}th`
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

const errorFact = (m: Moment): string =>
  [m.data.tool, m.data.exitCode === undefined ? undefined : `exit ${m.data.exitCode}`, m.data.errorLine].filter(Boolean).join(' · ')

const ghostName = (id: string | undefined): string => (id === undefined ? 'the dead' : ghostById(id)?.name ?? id)

/** The card for a moment (both themes). Court and Salt Line have none: see `questionLine`. */
export const cardFor = (m: Moment): Card | null => {
  const d = m.data

  switch (m.id) {
    case 'opening':
      return { figure: { kind: 'herald' }, kicker: 'THE COURT IS IN SESSION', line: 'Four gods watch the island. Speak, claimant.', fact: d.cwd ?? '' }
    case 'god-wakes': {
      const god = d.god ?? 'aurex'
      const g = GOD[god]
      return {
        figure: { kind: 'god', god },
        kicker: `${g.name.toUpperCase()} ${d.isRise === true ? 'RISES' : 'WAKES'} · ${g.epithet}`,
        line: g.line,
        fact: [d.tool, d.target].filter(Boolean).join(' · '),
      }
    }
    case 'fleets-sail':
      return d.isReturn === true
        ? {
            figure: { kind: 'ship', god: d.god ?? null },
            kicker: d.isFailed === true ? 'THE FLEET IS LOST' : 'THE FLEET RETURNS',
            line: d.isFailed === true ? 'The sea took the fleet before its lantern was lit.' : 'The fleet returns',
            fact: d.description ?? '',
          }
        : { figure: { kind: 'ship', god: d.god ?? null }, kicker: 'A FLEET SAILS', line: `To ${d.description ?? 'a far shore'}`, fact: 'returns when its lantern is lit' }
    case 'province-swears': {
      const n = d.n ?? 1
      return {
        figure: { kind: 'god', god: 'fidelion' },
        kicker: `${provinceName(d.province).toUpperCase()} SWEARS · ${n} OF 9`,
        line: `The ${ordinal(n)} oath is kept.`,
        fact: d.title ?? '',
      }
    }
    case 'storm':
      return {
        figure: { kind: 'herald' },
        kicker: `THE STORM TAKES ${provinceName(d.province).toUpperCase()}`,
        line: 'A rite has failed. The sea takes a province.',
        fact: errorFact(m),
        isWound: true,
      }
    case 'headline':
      return { figure: { kind: 'herald' }, kicker: 'HEADLINE · THE CHRONICLE IS CONDENSED', line: 'The old pages are bound into one.', fact: '' }
    case 'conspiracy':
      return { figure: { kind: 'herald' }, kicker: 'CONSPIRACY', line: 'The rite was cut short at your word.', fact: d.tool === undefined ? '' : `last rite: ${d.tool}` }
    case 'ascension': {
      const god = d.god ?? 'aurex'
      const g = GOD[god]
      return {
        figure: { kind: 'god', god },
        kicker: `${g.name.toUpperCase()} ASCENDS · THE TURN IS WON`,
        line: g.line,
        fact: [secs(d.durationMs), plural(d.calls ?? 0, 'tool call', 'tool calls'), plural(d.tasks ?? 0, 'task', 'tasks'), plural(d.files ?? 0, 'file changed', 'files changed')].join(' · '),
      }
    }
    case 'camp':
      return { figure: { kind: 'warden', warden: 'mere' }, kicker: 'WE MAKE CAMP BEFORE THE HOUSE', line: 'Tell me what haunts you, and we go in.', fact: d.cwd ?? '' }
    case 'evidence-found': {
      const ev = EVIDENCE[d.evidence ?? 'water']
      return {
        figure: { kind: 'warden', warden: 'exorcist' },
        kicker: `EVIDENCE · ${ev.line.replace(/\.$/, '').toUpperCase()}`,
        line: ev.line,
        fact: [d.tool, d.target].filter(Boolean).join(' · '),
      }
    }
    case 'agents-go-in': {
      if (d.isReturn === true) {
        return {
          figure: { kind: 'warden', warden: 'agent' },
          kicker: d.isFailed === true ? `A LANTERN GOES OUT IN ${(d.room ?? 'the house').toUpperCase()}` : `A LANTERN LIGHTS ${(d.room ?? 'the house').toUpperCase()}`,
          line: d.isFailed === true ? 'One of us did not come back with the light.' : 'Back with the light, and what the room held.',
          fact: d.description ?? '',
        }
      }
      const n = d.agents ?? 1
      return {
        figure: { kind: 'warden', warden: 'agent' },
        kicker: `${n} ${n === 1 ? 'AGENT SEARCHES' : 'AGENTS SEARCH'} ${(d.room ?? 'the house').toUpperCase()}`,
        line: 'We take a lantern each and split the rooms.',
        fact: (d.descriptions ?? [d.description ?? '']).join(' · '),
      }
    }
    case 'hunt':
      return {
        figure: { kind: 'warden', warden: 'fallen' },
        kicker: 'THE HUNT · A WARDEN HAS FALLEN',
        line: 'The rite failed. Raise the lantern again.',
        fact: errorFact(m),
        isWound: true,
      }
    case 'lantern-gutters':
      return { figure: { kind: 'warden', warden: 'villager' }, kicker: 'THE LANTERN GUTTERED · A SPARE FLASK', line: 'The old pages are bound; the flame burns again.', fact: '' }
    case 'lantern-snuffed':
      return { figure: { kind: 'warden', warden: 'mere' }, kicker: 'YOU STOPPED THE RITE', line: 'Snuffed at your word. Nothing more was done.', fact: d.tool === undefined ? '' : `last rite: ${d.tool}` }
    case 'naming': {
      const [e1, e2, e3] = (d.evidences ?? []).map(ev => EVIDENCE[ev].name)
      const name = ghostName(d.ghost)
      return {
        figure: { kind: 'warden', warden: 'mere' },
        kicker: `NAMED AND BOUND · ${name.toUpperCase()}`,
        line: `${e1}, ${e2} and ${e3}. It is ${name}. Bound.`,
        fact: [secs(d.durationMs), plural(d.calls ?? 0, 'call', 'calls'), `journal ${d.journal ?? 0} of 24`].join(' · '),
      }
    }
    case 'court':
    case 'salt-line':
    case 'glimpse':
      return null
  }
}

export const questionLine = (realm: 'singhasan' | 'hollowmere'): string =>
  realm === 'singhasan' ? 'Your word decides this. Choose, and it is sworn.' : 'Cross the salt or turn back. It is yours to say.'

/** Spinner verb for the current step. */
export const singhasanVerb = (tool: string | null, mode: string, owner: string, holder: God | null): { who: God | 'herald'; verb: string } => {
  if (mode === 'thinking') return { who: holder ?? 'vocaro', verb: 'The gods confer' }
  if (mode === 'requesting') return { who: 'herald', verb: 'The Herald sets out' }
  if (mode === 'responding') return { who: 'vocaro', verb: 'Vocaro speaks' }
  switch (owner) {
    case 'aurex':
      return { who: 'aurex', verb: tool === 'Write' ? 'Aurex strikes new coin' : 'Aurex reshapes the gold' }
    case 'titanor':
      return { who: 'titanor', verb: 'Titanor bends the iron' }
    case 'vocaro':
      return { who: 'vocaro', verb: tool === 'WebSearch' ? 'Vocaro gathers the voices' : 'Vocaro hears a far court' }
    case 'fidelion':
      return { who: 'fidelion', verb: 'Fidelion takes the oath' }
    default:
      return { who: 'herald', verb: tool === 'Grep' || tool === 'Glob' ? 'The Herald searches the scrolls' : tool === 'Read' || tool === 'LS' ? 'The Herald reads the tablets' : tool === null ? 'The Herald reads the tablets' : `An unnamed rite: ${tool}` }
  }
}

export const hollowmereVerb = (mode: string, tool: string | null): { who: Warden; verb: string } => {
  if (mode === 'thinking') return { who: 'mere', verb: 'The Warden reads the signs' }
  if (mode === 'tool-use' || mode === 'tool-input') return { who: 'exorcist', verb: tool === null ? 'The Exorcist tests a relic' : `The Exorcist tests the ${tool} relic` }
  if (mode === 'requesting') return { who: 'villager', verb: 'The Lantern-bearer sets out' }
  return { who: 'villager', verb: 'The Lantern-bearer writes it down' }
}

/** TurnDuration verbs. */
export const singhasanTurnWord = (holder: God | null, isAscension: boolean): string => {
  if (isAscension) return 'Won'
  switch (holder) {
    case 'aurex':
      return 'Forged'
    case 'titanor':
      return 'Decreed'
    case 'vocaro':
      return 'Proclaimed'
    case 'fidelion':
      return 'Sworn'
    default:
      return 'Decreed'
  }
}

export const hollowmereTurnWord = (named: boolean, dawn: boolean, evidence: number): string =>
  dawn ? 'Laid to rest' : named ? 'Bound' : evidence > 0 ? 'Warded' : 'Named'

export const GLYPH = { singhasan: '⚔', hollowmere: '◉', group: { singhasan: '⌁', hollowmere: '✳' }, notice: { singhasan: '⚔', hollowmere: '◈' } } as const

export const PROVINCE_NAMES = PROVINCES
