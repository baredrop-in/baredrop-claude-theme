import type { ThemeColors, ThemeMessageRule, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import type { SceneSpec } from './scene.js'

// Every theme is one dark world of the BareDrop brand. Colors come from the
// Arena's dark-myth tokens: night and stone grounds, ember light, bronze edges,
// pale violet for the unknown.

export type ThemeId = 'dark-myth' | 'hollowmere' | 'singhasan-storm'

export type Theme = {
  label: string
  colors: ThemeColors
  problems: string[]
  style: NonNullable<ThemeSetArgs['style']>
  sound: NonNullable<ThemeSetArgs['sound']>
  scene: SceneSpec
  /** The still ground used when the moving scene is off. */
  ground: readonly [Hex, Hex, Hex]
  /** Accent for the NPC strip's words. */
  accent: string
  /** The strip's border and rune line. */
  edge: string
}

type Hex = `#${string}`

type Palette = {
  label: string
  roles: { accent: Hex; danger: Hex; success: Hex; warning: Hex; pro: Hex }
  surfaces: [Hex, Hex, Hex, Hex]
  text: [Hex, Hex, Hex]
  heading: Hex
  edges: [Hex, Hex, Hex, Hex]
  glow: Hex
  tool: Hex
}

// Messages can't animate, so each takes one of four frames and keeps it: a row
// of lanterns burning unevenly.
const frame = (p: Palette, border: Hex, glow: string): ThemeMessageRule => ({
  radius: 2,
  borderWidth: 1,
  borderColor: border,
  paddingX: 16,
  paddingY: 12,
  backgroundColor: p.surfaces[2],
  color: p.text[0],
  shadow: { x: 0, y: 2, blur: 12, color: glow as Hex },
})

const make = (p: Palette, rest: Pick<Theme, 'sound' | 'scene' | 'ground'>): Theme => {
  const [s0, s1, s2, s3] = p.surfaces
  const [t0, t1, t2] = p.text
  const { theme, problems } = makeColors({
    label: p.label,
    roles: p.roles,
    dark: {
      gray: {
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
    },
  })

  return {
    label: p.label,
    colors: theme,
    problems,
    style: {
      Heading: { fontFamily: ['serif'], fontWeight: 'bold', letterSpacing: 1, color: p.heading },
      UserMessage: [
        frame(p, p.edges[0], `${p.glow}2a`),
        frame(p, p.edges[1], `${p.glow}44`),
        frame(p, p.edges[2], `${p.glow}18`),
        frame(p, p.edges[3], `${p.glow}3a`),
      ],
      AssistantMessage: [
        { backgroundColor: s1, color: t0, radius: 2, paddingX: 12, paddingY: 8 },
        { backgroundColor: s1, color: t0, radius: 2, paddingX: 12, paddingY: 8 },
      ],
      ToolUse: { color: p.tool, backgroundColor: s1, radius: 2, paddingX: 8 },
    },
    accent: p.heading,
    edge: p.edges[0],
    ...rest,
  }
}

// The Arena itself: a hearth below, embers rising.
const darkMyth = make(
  {
    label: 'Dark Myth',
    roles: { accent: '#e0a24a', danger: '#c8473b', success: '#3f9d6d', warning: '#e07a24', pro: '#8f88e0' },
    surfaces: ['#07090d', '#0d1016', '#131720', '#171c26'],
    text: ['#e9ecf4', '#c3cad8', '#9aa3b6'],
    heading: '#ffc266',
    edges: ['#b0793a', '#c98a45', '#8f6230', '#b0793a'],
    glow: '#ff8a2a',
    tool: '#a3acbd',
  },
  {
    scene: {
      kind: 'rise',
      colors: ['#ffc266', '#ffc266', '#ff8a2a', '#ffd8a0', '#ff8a2a', '#cfcbff'],
      sky: ['#07090d', '#0b0e15', '#150f0b'],
      glow: { color: '#ff8a2a', cx: 0.5, cy: 1, strength: 0.34 },
      mist: '#cfcbff',
    },
    ground: ['#07090d', '#0d1016', '#1a120c'],
    sound: {
      ambience: { layers: [{ wave: 'pink', drone: true, gain: 0.05 }] },
      cues: {
        done: { layers: [{ wave: 'bell', notes: ['D4', 'A4'], step: 0.12, gain: 0.12 }] },
        ask: { layers: [{ wave: 'bell', notes: ['A3'], gain: 0.1 }] },
      },
    },
  },
)

// The drowned province: one lantern in the dark, pale-violet motes of the dead.
const hollowmere = make(
  {
    label: 'Hollowmere',
    roles: { accent: '#a9a3f0', danger: '#b8322f', success: '#4f9a78', warning: '#e0963a', pro: '#d8b25a' },
    surfaces: ['#05070a', '#0a0d12', '#10141b', '#141923'],
    text: ['#e6e8f2', '#c0c6d6', '#959eb3'],
    heading: '#cfcbff',
    edges: ['#5a5f8c', '#6c70a3', '#474b70', '#8a6a3c'],
    glow: '#cfcbff',
    tool: '#a0a8bb',
  },
  {
    scene: {
      kind: 'motes',
      colors: ['#cfcbff', '#cfcbff', '#b7b2ff', '#ffc266', '#e9ecf4'],
      sky: ['#05070a', '#080b10', '#0c1016'],
      glow: { color: '#ffc266', cx: 0.12, cy: 0.95, strength: 0.22 },
      mist: '#cfcbff',
    },
    ground: ['#05070a', '#0a0d12', '#0e1218'],
    sound: {
      ambience: { layers: [{ wave: 'pink', drone: true, gain: 0.035 }] },
      cues: {
        done: { layers: [{ wave: 'bell', notes: ['E4', 'B4'], step: 0.16, gain: 0.1 }] },
        ask: { layers: [{ wave: 'bell', notes: ['B3'], gain: 0.09 }] },
      },
    },
  },
)

// The storm over the throne: slate-blue night, bronze, slow rain.
const singhasanStorm = make(
  {
    label: 'Singhasan Storm',
    roles: { accent: '#c8893f', danger: '#c8473b', success: '#3f9d6d', warning: '#e0a24a', pro: '#7d9cff' },
    surfaces: ['#080b12', '#0e1320', '#141b2b', '#182033'],
    text: ['#eef1f8', '#c6cddc', '#9ba5ba'],
    heading: '#e0a24a',
    edges: ['#b0793a', '#9fbeff', '#8f6230', '#c98a45'],
    glow: '#9fbeff',
    tool: '#a7b0c4',
  },
  {
    scene: {
      kind: 'rain',
      colors: ['#9fbeff', '#c9ced8', '#9fbeff', '#e9ecf4'],
      sky: ['#0a0f1c', '#0b101b', '#080b12'],
      glow: { color: '#7d9cff', cx: 0.6, cy: 0, strength: 0.2 },
      mist: '#9fbeff',
    },
    ground: ['#0a0f1c', '#0e1320', '#080b12'],
    sound: {
      ambience: { layers: [{ wave: 'pink', drone: true, gain: 0.06 }] },
      cues: {
        done: { layers: [{ wave: 'bell', notes: ['C4', 'G4'], step: 0.14, gain: 0.12 }] },
        ask: { layers: [{ wave: 'bell', notes: ['G3'], gain: 0.1 }] },
      },
    },
  },
)

export const THEMES: Record<ThemeId, Theme> = {
  'dark-myth': darkMyth,
  hollowmere,
  'singhasan-storm': singhasanStorm,
}

export const isThemeId = (v: unknown): v is ThemeId => v === 'dark-myth' || v === 'hollowmere' || v === 'singhasan-storm'
