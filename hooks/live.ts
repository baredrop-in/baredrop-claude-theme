// The session's live state and the few functions that act through `$`:
// setting the theme, playing moments, the status line, the journal.

import { atom, read, update } from 'claude-code'
import type { EngineInterface, ThemeSetArgs } from 'claude-code'

import { readConfig, type Config } from './config.js'
import { cardFor, EVIDENCE, GOD, type Card } from './copy.js'
import { MOMENT_MS, createDirector, litEvidence, turnHolder, type DirectorState, type Moment, type Realm } from './director.js'
import { consistentGhosts, ghostById } from './map.js'
import type { Burst } from './scene.js'
import { EVIDENCE_NOTES, GOD_NOTES, HOLLOWMERE_DAWN_DONE, SINGHASAN_BIG_DONE, THEMES } from './themes.js'

type Sound = NonNullable<ThemeSetArgs['sound']>
type Cues = NonNullable<Sound['cues']>

export type Running = { tool: string; at: number; input: unknown }

export const live = {
  cfg: readConfig({}) as Config,
  isOn: true,
  dir: createDirector('singhasan') as DirectorState,
  cards: new Map<string, { card: Card; realm: Realm }>(),
  running: new Map<string, Running>(),
  burst: undefined as Burst | undefined,
  burstId: 0,
  /** Cue swaps on top of the theme's own: the god's or evidence note, the big done. */
  cueSwap: {} as Partial<Cues>,
  /** After the opening the send cue goes quiet. */
  hasOpened: false,
  cwd: '',
  /** What the last turn end called itself, for TurnDuration. */
  turnWord: null as string | null,
  /** Set while a preview plays, so it can stand in for a question. */
  previewQuestionUntil: 0,
  /** Rites since the last compaction, for the lantern oil bar. */
  oilUsed: 0,
  /** The first InfoNotice row, which carries the theme line. */
  noticeRow: null as string | null,
}

/** Previews carry a seq but no real binding; they never write the journal. */
export const previews = new Set<number>()
const isPreview = (m: Moment) => previews.has(m.seq)

export const realm = (): Realm | null => (live.cfg.theme === 'starter' ? null : live.cfg.theme)

export const hasCast = (): boolean => live.isOn && live.cfg.characters && realm() !== null

const journalAtom = atom({ plugin: 'baredrop-themes', key: 'journal' } as const, { pages: {}, lastNamed: null }, { shape: 'journal-1' })

/** Starts the director over for the current theme and settings. */
export const resetDirector = () => {
  const pages = live.dir.pages
  const lastNamed = live.dir.lastNamed
  live.dir = createDirector(realm() ?? 'singhasan', live.cfg.drama, live.cfg.scares)
  live.dir.pages = pages
  live.dir.lastNamed = lastNamed
  live.cards.clear()
  live.cueSwap = {}
  live.hasOpened = false
}

/** The look for the current theme, with or without its sound and style. */
const look = (withSound: boolean, withStyle: boolean): ThemeSetArgs => {
  const t = THEMES[live.cfg.theme]
  const hasScene = live.cfg.particles !== 'off' || live.cfg.clickSparks || realm() !== null
  const cues: Cues = { ...(t.sound.cues ?? {}), ...live.cueSwap }
  if (live.hasOpened) delete cues.send
  const sound: Sound = { ...t.sound, cues }

  return {
    colors: t.colors,
    overrideColorScheme: 'dark',
    backdrop: hasScene
      ? { scene: live.cfg.theme, glass: t.glass }
      : { gradient: { angle: 180, stops: [{ at: 0, color: t.ground[0] }, { at: 0.6, color: t.ground[1] }, { at: 1, color: t.ground[2] }] } },
    ...(withStyle ? { style: t.style } : {}),
    ...(withSound && live.cfg.sound ? { sound } : {}),
  }
}

/** Sets the theme; a refused sound or style is dropped and the theme set again without it. */
export async function applyTheme($: EngineInterface, isQuiet = false): Promise<string> {
  const t = THEMES[live.cfg.theme]
  const attempts: [boolean, boolean][] = [
    [true, true],
    [false, true],
    [false, false],
  ]
  let lastError = ''

  for (const [withSound, withStyle] of attempts) {
    try {
      const set = await $.theme.set(look(withSound, withStyle))
      if (lastError !== '') $.ui.log(`baredrop-themes: ${lastError}; set again without it`)
      if (!set.isDrawn) {
        $.ui.status(set.reason)
        return `${t.label} sent, but nothing here draws themes: ${set.reason}`
      }
      if (!isQuiet) $.ui.toast(`${t.label} is lit.`)
      return `${t.label} is lit.`
    } catch (error) {
      lastError = String(error)
    }
  }

  return `${t.label} was refused: ${lastError}`
}

/** Swaps one cue (the god's note, an evidence note, the big done) and sets the theme again quietly. */
export async function swapCue($: EngineInterface, kind: keyof Cues, cue: Cues[keyof Cues] | undefined) {
  if (JSON.stringify(live.cueSwap[kind]) === JSON.stringify(cue)) return
  if (cue === undefined) delete live.cueSwap[kind]
  else live.cueSwap[kind] = cue
  if (live.isOn) await applyTheme($, true)
}

/** Plays moments: places their cards, swaps cues and redraws. */
export async function play($: EngineInterface, moments: readonly Moment[]) {
  const r = realm()
  if (r === null || moments.length === 0) return

  for (const m of moments) {
    if (m.id === 'god-wakes' && m.data.god !== undefined) await swapCue($, 'tool', GOD_NOTES[m.data.god])
    if (m.id === 'evidence-found' && m.data.evidence !== undefined) {
      await swapCue($, 'tool', { layers: [{ wave: 'sine', notes: [EVIDENCE_NOTES[m.data.evidence]], gain: 0.06, release: 0.4 }] })
    }
    if ((m.id === 'opening' || m.id === 'camp') && !live.hasOpened) {
      // The send cue plays for the opening only; drop it once the moment is under way.
      live.hasOpened = true
      $.clock.after(MOMENT_MS[m.id], () => void applyTheme($, true))
    }
    if (m.id === 'naming' && m.data.ghost !== undefined && !isPreview(m)) {
      if (m.data.isFirstPage === true) $.ui.toast(`New page in the journal: ${ghostById(m.data.ghost)?.name ?? m.data.ghost}`)
      await saveJournal($)
    }
    if (m.card && live.cfg.characters) {
      const card = cardFor(m)
      if (card !== null) {
        const id = `card-${m.seq}`
        live.cards.set(id, { card, realm: r })
        await $.ui.place({ id })
      }
    }
  }

  $.ui.invalidate('ui.render')
  $.ui.status(statusLine())
  // Redraw once each moment has played and held, so its overlay clears.
  const longest = Math.max(...moments.map(m => MOMENT_MS[m.id]))
  $.clock.after(longest + 1_300, () => $.ui.invalidate('ui.render'))
}

/** At ≥ 9 calls, 3 minutes or every task done, the turn's done cue becomes the big one. */
export async function armBigDone($: EngineInterface, isGreat: boolean) {
  const r = realm()
  if (r === null) return
  await swapCue($, 'done', isGreat ? (r === 'singhasan' ? SINGHASAN_BIG_DONE : HOLLOWMERE_DAWN_DONE) : undefined)
}

export const statusLine = (): string => {
  const d = live.dir
  if (realm() === 'singhasan') {
    const holder = turnHolder(d) ?? d.lastHolder
    return `⚔ ${holder === null ? 'The court waits' : `${GOD[holder].name} holds the turn`} · ${d.sworn}/9 sworn`
  }
  if (realm() === 'hollowmere') {
    const lit = litEvidence(d)
    if (lit.length === 0) return '◈ The lantern burns'
    const fits = consistentGhosts(d.turn.evidence).length
    return `◈ ${lit.map(ev => EVIDENCE[ev].name).join(' · ')} — ${fits} ${fits === 1 ? 'ghost fits' : 'ghosts fit'}`
  }
  return ''
}

/** Journal pages and rank: kept in $.state for the pane and in $.store across sessions. */
export async function saveJournal($: EngineInterface) {
  const value = { pages: live.dir.pages, lastNamed: live.dir.lastNamed }
  await update($, journalAtom, () => value)
  await $.store.set('journal', value)
}

export async function loadJournal($: EngineInterface) {
  const stored = (await $.store.get('journal')) as { pages?: Record<string, { first: number; times: number }>; lastNamed?: string | null } | undefined
  const inState = await read($, journalAtom)
  const pages = { ...(stored?.pages ?? {}), ...inState.pages }
  live.dir.pages = pages
  live.dir.lastNamed = inState.lastNamed ?? stored?.lastNamed ?? null
  await update($, journalAtom, () => ({ pages, lastNamed: live.dir.lastNamed }))
}
