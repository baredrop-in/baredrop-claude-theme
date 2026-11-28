import type { ThemeColors, ThemeMessageRule, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import type { SceneSpec } from './scene.js'

// The theme catalog. Each theme is one Palette plus a scene, a still ground and
// a sound, passed through `make`. To add a theme:
//   1. copy the `starter` block below and give it a new id,
//   2. add the id to ThemeId, THEMES and isThemeId,
//   3. add it to the `theme` options in .claude-plugin/plugin.json.

export type ThemeId = 'starter'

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
  /** Code and status colors; the design system keeps the hue and sets the lightness. */
  roles: { accent: Hex; danger: Hex; success: Hex; warning: Hex; pro: Hex }
  /** Page, cards, panels, menus: darkest first, each a little lighter. */
  surfaces: [Hex, Hex, Hex, Hex]
  /** Primary, secondary, muted text. */
  text: [Hex, Hex, Hex]
  heading: Hex
  /** Four border colors your messages rotate through. */
  edges: [Hex, Hex, Hex, Hex]
  /** The glow under your messages. */
  glow: Hex
  tool: Hex
}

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
      AssistantMessage: { backgroundColor: s1, color: t0, radius: 2, paddingX: 12, paddingY: 8 },
      ToolUse: { color: p.tool, backgroundColor: s1, radius: 2, paddingX: 8 },
    },
    accent: p.heading,
    edge: p.edges[0],
    ...rest,
  }
}

// A neutral blank to design from: plain dark grays, one quiet accent, faint motes.
const starter = make(
  {
    label: 'Starter',
    roles: { accent: '#8a9bb8', danger: '#c0504a', success: '#4f9a6e', warning: '#c8963e', pro: '#8f88c8' },
    surfaces: ['#0c0d10', '#121418', '#181b20', '#1c2026'],
    text: ['#e8eaee', '#c2c6ce', '#9aa0ab'],
    heading: '#c8ccd4',
    edges: ['#3a3f48', '#3a3f48', '#3a3f48', '#3a3f48'],
    glow: '#000000',
    tool: '#a4a9b3',
  },
  {
    scene: {
      kind: 'motes',
      colors: ['#c2c6ce'],
      sky: ['#0c0d10', '#0e1014', '#101216'],
      glow: { color: '#8a9bb8', cx: 0.5, cy: 1, strength: 0.08 },
      mist: '#c2c6ce',
    },
    ground: ['#0c0d10', '#0e1014', '#101216'],
    sound: {
      cues: {
        done: { layers: [{ wave: 'bell', notes: ['C4'], gain: 0.08 }] },
      },
    },
  },
)

export const THEMES: Record<ThemeId, Theme> = {
  starter,
}

export const isThemeId = (v: unknown): v is ThemeId => v === 'starter'
