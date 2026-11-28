import type { ThemeColors, ThemeMessageRule, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Palettes, styles and sounds for each theme (DESIGN.md sections 2–4).

export type ThemeId = 'singhasan' | 'hollowmere' | 'starter'
export const THEME_IDS: readonly ThemeId[] = ['singhasan', 'hollowmere', 'starter']
export const isThemeId = (v: unknown): v is ThemeId => v === 'singhasan' || v === 'hollowmere' || v === 'starter'

type Hex = `#${string}`
type Sound = NonNullable<ThemeSetArgs['sound']>
type Cue = NonNullable<NonNullable<Sound['cues']>['done']>

export type Theme = {
  id: ThemeId
  label: string
  colors: ThemeColors
  problems: string[]
  style: NonNullable<ThemeSetArgs['style']>
  /** Ambience and the base cues; moments swap some cues at run time. */
  sound: Sound
  /** Backdrop glass. */
  glass: { blur: number; tint: Hex; opacity: number }
  /** Still ground when the scene is off. */
  ground: readonly [Hex, Hex, Hex]
  /** Surfaces, text and accents the render hooks draw with. */
  ink: {
    surface: [Hex, Hex, Hex, Hex]
    text: [Hex, Hex, Hex]
    heading: Hex
    edge: Hex
    wound: Hex
    woundText: Hex
  }
}

type Palette = {
  label: string
  roles: { accent: Hex; danger: Hex; success: Hex; warning: Hex; pro: Hex }
  surfaces: [Hex, Hex, Hex, Hex]
  text: [Hex, Hex, Hex]
  heading: Hex
  edges: [Hex, Hex, Hex, Hex]
  glow: Hex
  alphas: [string, string, string, string]
  tool: Hex
  git: { added: Hex; removed: Hex; modified: Hex }
  /** Light-mode pro seed; the themes draw dark only, so this only keeps checkColors clean. */
  lightPro?: Hex
}

const frame = (p: Palette, border: Hex, alpha: string): ThemeMessageRule => ({
  radius: 2,
  borderWidth: 1,
  borderColor: border,
  paddingX: 16,
  paddingY: 12,
  backgroundColor: p.surfaces[2],
  color: p.text[0],
  shadow: { x: 0, y: 2, blur: 12, color: `${p.glow}${alpha}` as Hex },
})

const build = (id: ThemeId, p: Palette, rest: Pick<Theme, 'sound' | 'glass' | 'ground'>): Theme => {
  const [s0, s1, s2, s3] = p.surfaces
  const [t0, t1, t2] = p.text
  const { theme, problems } = makeColors({
    label: p.label,
    roles: p.roles,
    ...(p.lightPro === undefined ? {} : { light: { roles: { pro: p.lightPro } } }),
    dark: {
      gray: {
        // Pure white at the top of the gray scale lifts the hairline borders over 1.3:1.
        stops: { 0: '#ffffff' },
        anchors: {
          'surface-0': s0,
          'surface-1': s1,
          'surface-2': s2,
          'surface-3': s3,
          'text-primary': t0,
          'text-secondary': t1,
          'text-muted': t2,
        },
      },
      git: p.git,
    },
  })

  return {
    id,
    label: p.label,
    colors: theme,
    problems,
    style: {
      Text: { lineHeight: 24 },
      Heading: { fontFamily: ['serif'], fontWeight: 'bold', letterSpacing: 1, color: p.heading },
      UserMessage: [
        frame(p, p.edges[0], p.alphas[0]),
        frame(p, p.edges[1], p.alphas[1]),
        frame(p, p.edges[2], p.alphas[2]),
        frame(p, p.edges[3], p.alphas[3]),
      ],
      AssistantMessage: { backgroundColor: s1, color: t0, radius: 2, paddingX: 12, paddingY: 8 },
      ToolUse: { backgroundColor: s1, radius: 2, padding: 8, fontFamily: ['mono'], color: p.tool },
    },
    ink: { surface: p.surfaces, text: p.text, heading: p.heading, edge: p.edges[0], wound: '#FF7A6B', woundText: '#FF9A8E' },
    ...rest,
  }
}

// ── Singhasan · Throne of Storms ──
const SINGHASAN_CUES = {
  send: { layers: [{ wave: 'brown', gain: 0.35, attack: 0.4, release: 1.6, filter: { type: 'lowpass', hz: 300 } }, { wave: 'brown', gain: 0.5, attack: 0.002, release: 0.25 }] },
  tool: { layers: [{ wave: 'triangle', notes: ['C5'], gain: 0.06, release: 0.3 }] },
  compact: { layers: [{ wave: 'brown', gain: 0.3, attack: 0.3, release: 2.5, filter: { type: 'lowpass', hz: 200 } }, { wave: 'saw', notes: ['B2'], gain: 0.12, attack: 0.2, release: 1.2, filter: { type: 'lowpass', hz: 900 } }] },
  done: { layers: [{ wave: 'bell', notes: ['G4'], gain: 0.1, release: 1 }] },
  ask: { layers: [{ wave: 'sine', notes: [60, 0, 60], step: 0.28, gain: 0.5, attack: 0.005, release: 0.18 }] },
  error: { layers: [{ wave: 'brown', gain: 0.6, attack: 0.002, release: 2.4 }, { wave: 'white', gain: 0.25, attack: 0.002, release: 0.3, filter: { type: 'lowpass', hz: 2000 } }] },
  click: { layers: [{ wave: 'triangle', notes: ['C5', 'D5', 'E5', 'G5', 'A5', 'C6'], gain: 0.08, release: 0.5 }] },
} satisfies Sound['cues']

export const SINGHASAN_BIG_DONE: Cue = {
  layers: [
    { wave: 'bell', notes: ['C3'], gain: 0.3, release: 4 },
    { wave: 'sine', notes: ['E4', 'G4', 'C5'], gain: 0.12, attack: 0.6, release: 3.4 },
  ],
}

export const GOD_NOTES = {
  aurex: { layers: [{ wave: 'bell', notes: ['C5'], gain: 0.12, release: 0.8 }] },
  titanor: { layers: [{ wave: 'saw', notes: ['A2'], gain: 0.1, release: 0.5, filter: { type: 'lowpass', hz: 800 } }] },
  vocaro: { layers: [{ wave: 'triangle', notes: ['E5'], gain: 0.1, release: 0.6 }] },
  fidelion: { layers: [{ wave: 'bell', notes: ['G4'], gain: 0.12, release: 0.8 }] },
} satisfies Record<string, Cue>

const singhasan = build(
  'singhasan',
  {
    label: 'Throne of Storms',
    roles: { accent: '#FFC266', danger: '#FF7A6B', success: '#7FD6A6', warning: '#FF8A2A', pro: '#CFCBFF' },
    // DESIGN.md gives surface-1 #0D1016; #0F1219 is the nearest that keeps checkColors clean.
    surfaces: ['#07090D', '#0F1219', '#131720', '#1A1F2A'],
    text: ['#E9ECF4', '#C9CED8', '#A3ACBD'],
    heading: '#FFC266',
    edges: ['#B0793A', '#C9863F', '#8E5A2A', '#B0793A'],
    glow: '#FF8A2A',
    alphas: ['2a', '44', '18', '3a'],
    tool: '#C9CED8',
    git: { added: '#7FD6A6', removed: '#FF7A6B', modified: '#FFC266' },
  },
  {
    glass: { blur: 8, tint: '#07090D', opacity: 0.72 },
    ground: ['#1A1630', '#141B33', '#07090D'],
    sound: {
      ambience: {
        layers: [
          { wave: 'pink', drone: true, gain: 0.18, filter: { type: 'lowpass', hz: 900 } },
          { wave: 'brown', drone: true, gain: 0.12, tremolo: { hz: 0.08, depth: 0.6 } },
          { wave: 'brown', scatter: 0.03, gain: 0.3, attack: 0.3, release: 3, filter: { type: 'lowpass', hz: 180 } },
        ],
      },
      cues: SINGHASAN_CUES,
    },
  },
)

// ── Hollowmere · The Drowned Manor ──
const HOLLOWMERE_CUES = {
  send: { layers: [{ wave: 'crackle', gain: 0.25, attack: 0.05, release: 1.5 }, { wave: 'sine', notes: ['D2'], gain: 0.2, attack: 0.3, release: 1.6 }] },
  tool: { layers: [{ wave: 'sine', notes: ['A4'], gain: 0.05, release: 0.3 }] },
  compact: { layers: [{ wave: 'bell', notes: ['E6'], gain: 0.08, release: 0.4 }, { wave: 'pink', gain: 0.15, attack: 0.6, release: 1.8, filter: { type: 'lowpass', hz: 1200 } }] },
  done: { layers: [{ wave: 'bell', notes: ['G4', 'B4', 'D5'], step: 0.18, gain: 0.12, release: 1.2 }] },
  ask: { layers: [{ wave: 'sine', notes: [55, 0, 55], step: 0.3, gain: 0.5, attack: 0.005, release: 0.2 }] },
  error: { layers: [{ wave: 'saw', notes: ['C3'], glide: -12, gain: 0.12, release: 1, filter: { type: 'lowpass', hz: 900 } }, { wave: 'brown', gain: 0.5, attack: 0.002, release: 0.6 }] },
  click: { layers: [{ wave: 'sine', notes: ['A4', 'B4', 'C#5', 'E5', 'F#5', 'A5'], gain: 0.06, release: 0.6 }] },
} satisfies Sound['cues']

export const HOLLOWMERE_DAWN_DONE: Cue = {
  layers: [
    { wave: 'bell', notes: ['G4', 'B4', 'D5'], step: 0.18, gain: 0.12, release: 1.2 },
    { wave: 'sine', notes: ['G3', 'D4', 'B4'], gain: 0.08, attack: 0.8, release: 3.2 },
  ],
}

export const EVIDENCE_NOTES = {
  bell: 'D4',
  frost: 'E5',
  ash: 'A3',
  slate: 'G4',
  shell: 'B4',
  motes: 'F#5',
  candle: 'C5',
  salt: 'A5',
  water: 'D3',
} as const

const hollowmere = build(
  'hollowmere',
  {
    label: 'The Drowned Manor',
    roles: { accent: '#CFCBFF', danger: '#FF7A6B', success: '#7FD6A6', warning: '#FFC266', pro: '#9FC4D9' },
    // DESIGN.md gives surface-1 #0B1114; #0C1316 is the nearest that keeps checkColors clean.
    surfaces: ['#06090B', '#0C1316', '#10181C', '#162024'],
    text: ['#E6ECEA', '#BFC9C6', '#93A09C'],
    heading: '#CFCBFF',
    edges: ['#2E6B6B', '#3F5A4A', '#2E8A8A', '#5A6577'],
    glow: '#CFCBFF',
    alphas: ['18', '2e', '12', '26'],
    tool: '#9FB4B0',
    git: { added: '#7FD6A6', removed: '#FF7A6B', modified: '#9FC4D9' },
    lightPro: '#9FA8D9',
  },
  {
    glass: { blur: 8, tint: '#06090B', opacity: 0.74 },
    ground: ['#04070A', '#0B1417', '#121D1D'],
    sound: {
      ambience: {
        layers: [
          { wave: 'pink', drone: true, gain: 0.14, filter: { type: 'highpass', hz: 600 } },
          { wave: 'sine', drone: true, notes: ['D2'], gain: 0.06 },
          { wave: 'bell', scatter: 0.2, notes: ['C6'], gain: 0.02, release: 0.6 },
        ],
      },
      cues: HOLLOWMERE_CUES,
    },
  },
)

// ── Starter: a neutral blank to design from ──
const starter = build(
  'starter',
  {
    label: 'Starter',
    roles: { accent: '#8A9BB8', danger: '#C0504A', success: '#4F9A6E', warning: '#C8963E', pro: '#8F88C8' },
    surfaces: ['#0C0D10', '#121418', '#181B20', '#1C2026'],
    text: ['#E8EAEE', '#C2C6CE', '#9AA0AB'],
    heading: '#C8CCD4',
    edges: ['#3A3F48', '#3A3F48', '#3A3F48', '#3A3F48'],
    glow: '#000000',
    alphas: ['00', '00', '00', '00'],
    tool: '#A4A9B3',
    git: { added: '#4F9A6E', removed: '#C0504A', modified: '#8A9BB8' },
  },
  {
    glass: { blur: 8, tint: '#0C0D10', opacity: 0.72 },
    ground: ['#0C0D10', '#0E1014', '#101216'],
    sound: { cues: { done: { layers: [{ wave: 'bell', notes: ['C4'], gain: 0.08 }] } } },
  },
)

export const THEMES: Record<ThemeId, Theme> = { singhasan, hollowmere, starter }
