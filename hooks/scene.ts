// Moving backdrops as pure vector with CSS animation (DESIGN.md: storm, marsh,
// and the starter's motes). Every redraw rebuilds the SVG, so each animation is
// anchored to the clock with a negative delay: ambient loops keep their phase,
// and a moment plays once from its start time and holds its last frame.

import { WARDEN_ART, GHOST_ART } from './cast/hollowmere.js'
import { SINGHASAN_ART } from './cast/singhasan.js'
import { MOMENT_MS, type Hour, type Moment, type Scares } from './director.js'
import { GOD, EVIDENCE, HERALD } from './copy.js'
import { GODS, PROVINCES, STAGE_OPACITY, type God } from './map.js'

export type Density = 'off' | 'sparse' | 'normal' | 'dense'
export type Burst = { id: number; x: number; y: number; at: number }

export type FleetState = { state: 'out' | 'back' | 'lost'; god: God | null }

export type SceneInput = {
  theme: 'singhasan' | 'hollowmere' | 'starter'
  now: number
  particles: Density
  isPhone: boolean
  hour: Hour
  moments: readonly Moment[]
  burst?: Burst
  /** Singhasan. */
  stages?: Record<God, number>
  holder?: God | null
  lastHolder?: God | null
  sworn?: number
  cracked?: readonly number[]
  fleets?: readonly FleetState[]
  questionOpen?: boolean
  /** Hollowmere. */
  lanterns?: readonly FleetState[]
  scares?: Scares
  isFallen?: boolean
  /** The ghost a glimpse, hunt or naming shows. */
  ghost?: string
}

const W = 1600
const H = 900
const EASE = 'cubic-bezier(.2,.7,.1,1)'

// Seeded so a scene is the same on every draw.
const rng = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296
  return seed / 4294967296
}

/** Negative delay that keeps a loop of `period` seconds in phase across redraws. */
const phase = (now: number, period: number, offset = 0): string => `-${(((now / 1000 + offset) % period) + period) % period}s`

/** Negative delay for a one-shot that started at `at`. */
const since = (now: number, at: number, plus = 0): string => `-${Math.max(0, now - at - plus)}ms`

/** Places a figure's SVG inside the scene at a box, keeping its aspect. */
const nest = (svg: string, x: number, y: number, w: number, h: number, align = 'xMidYMax meet'): string =>
  svg.replace(/^<svg\b([^>]*)>/, (_, attrs: string) => {
    const vb = /viewBox="([^"]+)"/.exec(attrs)?.[1] ?? '0 0 240 300'
    return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}" preserveAspectRatio="${align}" overflow="visible">`
  })

const active = (input: SceneInput, id: Moment["id"], hold = 1200): Moment | undefined =>
  [...input.moments].reverse().find(m => m.id === id && input.now - m.at < MOMENT_MS[m.id] + hold)

const count = (input: SceneInput, base: number) => {
  const k = { off: 0, sparse: 0.5, normal: 1, dense: 1.8 }[input.particles]
  return Math.round(base * k * (input.isPhone ? 0.5 : 1))
}

const baseStyle = (now: number): string =>
  `.amb{animation-iteration-count:infinite;animation-timing-function:linear}` +
  `.mo{animation-iteration-count:1;animation-fill-mode:both;animation-timing-function:${EASE}}` +
  `@keyframes fall{from{transform:translate(0,0)}to{transform:translate(var(--dx),var(--dy))}}` +
  `@keyframes drift{from{transform:translateX(-60px)}to{transform:translateX(60px)}}` +
  `@keyframes rise{0%{transform:translate(0,0);opacity:0}15%{opacity:.85}100%{transform:translate(var(--dx),var(--dy));opacity:0}}` +
  `@keyframes flare{0%{transform:translate(0,0);opacity:1}100%{transform:translate(var(--bx),var(--by));opacity:0}}` +
  `@keyframes fadein{from{opacity:0}to{opacity:1}}` +
  `@keyframes fadeout{from{opacity:1}to{opacity:0}}` +
  `@keyframes pulse{0%,100%{opacity:.55}50%{opacity:.9}}` +
  `.drift{animation:drift 80s ${EASE} infinite alternate;animation-delay:${phase(now, 160)}}` +
  `.drift2{animation:drift 110s ${EASE} infinite alternate-reverse;animation-delay:${phase(now, 220)}}` +
  `@media (prefers-reduced-motion:reduce){.amb,.drift,.drift2,.flick,.light{animation:none!important}.mo{animation-duration:0s!important;animation-delay:0s!important}.bolt,.flash,.fl{display:none}}`

const rain = (input: SceneInput, color: string, n: number, opacity: number, seed: number): string => {
  const rand = rng(seed)
  let out = ''
  for (let i = 0; i < n; i++) {
    const x = Math.round(-100 + rand() * (W + 200))
    const y = Math.round(-80 + rand() * H)
    const len = Math.round(14 + rand() * 18)
    const period = +(1.6 + rand() * 1.4).toFixed(2)
    const dy = H + 100 - y
    out +=
      `<line class="amb" x1="${x}" y1="${y}" x2="${x - Math.round(len * 0.25)}" y2="${y + len}" stroke="${color}" stroke-width="1.1" stroke-linecap="butt" opacity="${(opacity * (0.5 + rand() * 0.5)).toFixed(2)}" ` +
      `style="--dx:${-Math.round(dy * 0.25)}px;--dy:${dy}px;animation-name:fall;animation-duration:${period}s;animation-delay:${phase(input.now, period, i * 0.37)}"/>`
  }
  return out
}

const flare = (input: SceneInput, color: string): string => {
  const b = input.burst
  if (b === undefined || input.now - b.at > 1600) return ''
  const rand = rng(b.id * 97 + 3)
  const cx = Math.round(b.x * W)
  const cy = Math.round(b.y * H)
  let out = ''
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + rand() * 0.4
    const d = 50 + rand() * 130
    out +=
      `<rect class="mo fl" x="${cx - 1.5}" y="${cy - 1.5}" width="3" height="3" fill="${color}" ` +
      `style="--bx:${Math.round(Math.cos(a) * d)}px;--by:${Math.round(Math.sin(a) * d - 30)}px;animation-name:flare;animation-duration:1.4s;animation-delay:${since(input.now, b.at)}"/>`
  }
  return out
}

// ─────────────────────────── Singhasan · storm ───────────────────────────

const SKY: Record<string, [string, string]> = {
  none: ['#090D1A', '#141B33'],
  dusk: ['#1A1630', '#4A2A3A'],
  night: ['#090D1A', '#141B33'],
  dawn: ['#3A3A52', '#B08A6A'],
}

const GOD_X: Record<God, number> = { aurex: 300, titanor: 620, vocaro: 980, fidelion: 1300 }

const cloud = (seed: number, y: number, fill: string, opacity: number, cls: string): string => {
  // A faceted band of cloud: a jagged top edge and a jagged underside.
  const rand = rng(seed)
  const top: string[] = []
  const under: string[] = []
  for (let x = -160; x <= W + 160; x += 80) {
    top.push(`${x},${Math.round(y + (rand() - 0.5) * 80)}`)
    under.push(`${x},${Math.round(y + 110 + (rand() - 0.5) * 60)}`)
  }
  return `<g class="${cls}"><polygon points="${[...top, ...under.reverse()].join(' ')}" fill="${fill}" opacity="${opacity}"/></g>`
}

const storm = (input: SceneInput): string => {
  const now = input.now
  const hour = active(input, 'ascension') !== undefined ? 'dawn' : input.hour
  const [skyTop, skyBottom] = SKY[hour] ?? SKY.night ?? ['#090D1A', '#141B33']
  const stages = input.stages ?? { aurex: 0, titanor: 0, vocaro: 0, fidelion: 0 }
  const holder = input.holder ?? null
  const idle = GODS.every(g => (stages[g] ?? 0) === 0)
  const asc = active(input, 'ascension')
  const opening = active(input, 'opening')
  const court = input.questionOpen === true || active(input, 'court') !== undefined
  const wake = active(input, 'god-wakes')
  const holderColor = holder !== null ? GOD[holder].colors.main : HERALD.ember

  let css = baseStyle(now)
  // Lightning inside the clouds: two cycles of ~9 s and ~13 s (8–14 s apart), dim.
  css += `@keyframes light{0%,96.6%,100%{opacity:0}97.4%{opacity:.32}98.2%{opacity:.08}98.8%{opacity:.22}}`
  css += `.light{animation:light 9.3s linear infinite;animation-delay:${phase(now, 9.3)}}.light2{animation-duration:13.1s;animation-delay:${phase(now, 13.1, 4)}}`
  css += `@keyframes godlit{0%,96.6%,100%{opacity:0}97.4%{opacity:.3}99%{opacity:.3}}`
  css += `.godlit{animation:godlit 9.3s linear infinite;animation-delay:${phase(now, 9.3)}}`
  css += `@keyframes swell{from{transform:translateX(0)}to{transform:translateX(-160px)}}.swell{animation:swell 14s linear infinite;animation-delay:${phase(now, 14)}}`

  // ── sky and far cloud
  let body =
    `<defs><linearGradient id="bd-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skyTop}"/><stop offset="1" stop-color="${skyBottom}"/></linearGradient>` +
    `<linearGradient id="bd-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1222"/><stop offset="1" stop-color="#05070C"/></linearGradient>` +
    `<radialGradient id="bd-beam" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".5"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient></defs>` +
    `<rect width="${W}" height="${H}" fill="url(#bd-sky)"/>` +
    cloud(11, 120, '#0A0E1C', 0.8, 'drift') + cloud(13, 330, '#0B1020', 0.7, 'drift2') +
    `<rect class="light" width="${W}" height="420" fill="#CFE0FF"/>` +
    `<rect class="light light2" x="800" width="800" height="380" fill="#CFE0FF"/>`

  // ── the four gods by stage
  const order = [...GODS].sort((a, b) => (a === holder ? 1 : 0) - (b === holder ? 1 : 0))
  for (const god of order) {
    const stage = stages[god] ?? 0
    const isHolder = god === holder
    const lingering = idle && god === input.lastHolder
    const waking = wake?.data.god === god ? wake : undefined
    let opacity: number = STAGE_OPACITY[stage as 0 | 1 | 2 | 3] ?? 0
    if (lingering) opacity = 0.18
    if (asc !== undefined && god !== asc.data.god) opacity = 0
    if (opacity === 0 && waking === undefined && stage === 0 && !lingering && asc?.data.god !== god) continue
    const scale = isHolder ? 1.25 : 1
    const w = 280 * scale
    const h = 350 * scale
    const cx = isHolder ? GOD_X[god] + (800 - GOD_X[god]) * 0.35 : GOD_X[god]
    let y = 40 - (isHolder ? 30 : 0)
    const c = GOD[god].colors
    const id = `g-${god}`
    let anim = ''
    if (waking !== undefined) {
      css += `@keyframes wake-${god}{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:translateY(0)}}`
      anim = ` class="mo" style="animation-name:wake-${god};animation-duration:1.6s;animation-delay:${since(now, waking.at)}"`
      opacity = Math.max(opacity, 1)
    }
    if (asc !== undefined && asc.data.god === god) {
      css += `@keyframes descend{from{transform:translate(0,0)}to{transform:translate(${800 - cx}px,250px) scale(.8)}}`
      anim = ` class="mo" style="transform-origin:${cx}px ${y + h}px;animation-name:descend;animation-duration:3.2s;animation-delay:${since(now, asc.at, 600)}"`
      opacity = 1
    }
    const fig = nest(SINGHASAN_ART[god], Math.round(cx - w / 2), Math.round(y), Math.round(w), Math.round(h))
    // Stage 1 shows only in the lightning; 2 is a shadow with lit eyes; 3 risen.
    if (stage === 1 && waking === undefined && !lingering && asc === undefined) {
      body += `<g id="${id}" class="godlit">${fig}</g>`
    } else {
      body += `<g id="${id}" opacity="${opacity}"${anim}>${stage === 2 && waking === undefined ? `<g opacity=".55">${fig}</g>` : fig}</g>`
    }
    if (stage === 2) css += `#${id} [id$="eyes"]{opacity:1}`
    if (stage >= 3 || waking !== undefined) {
      body += `<polygon points="${cx - 18},${y + h * 0.7} ${cx + 18},${y + h * 0.7} 840,640 760,640" fill="${c.light}" opacity=".16"/>`
    }
    y += 0
  }

  // ── near cloud, sea, island, provinces, fleets
  body += cloud(23, 420, '#0D1222', 0.9, 'drift2')
  body += `<rect y="560" width="${W}" height="${H - 560}" fill="url(#bd-sea)"/>`
  let swells = ''
  for (let i = 0; i < 7; i++) {
    const y = 590 + i * 42
    let pts = ''
    for (let x = -160; x <= W + 160; x += 40) pts += `${x},${y + ((x / 40) % 2 === 0 ? 0 : 5)} `
    swells += `<polyline points="${pts.trim()}" fill="none" stroke="#2A3A5C" stroke-width="1" opacity="${(0.35 - i * 0.03).toFixed(2)}"/>`
  }
  body += `<g class="swell">${swells}</g>`

  // Provinces: nine stones along the horizon, sworn lit gold, cracked dim red.
  const sworn = input.sworn ?? 0
  const cracked = input.cracked ?? []
  PROVINCES.forEach((_, i) => {
    const x = 180 + i * 155
    const state = cracked.includes(i) ? 'cracked' : i < sworn ? 'sworn' : 'open'
    const fill = state === 'sworn' ? '#FFC21A' : state === 'cracked' ? '#5A2A2A' : '#1E2530'
    body += `<polygon points="${x - 14},578 ${x},560 ${x + 14},578 ${x},586" fill="${fill}" opacity="${state === 'open' ? 0.7 : 0.95}"/>`
    if (state === 'cracked') body += `<polyline points="${x - 6},566 ${x + 2},574 ${x - 3},580" fill="none" stroke="#FF7A6B" stroke-width="1.5"/>`
  })

  // The island with the empty throne.
  body +=
    `<polygon points="640,640 700,602 760,596 800,588 840,596 900,602 960,640" fill="#10141C"/>` +
    `<polygon points="700,640 740,618 860,618 900,640" fill="#1A1F2A"/>` +
    `<polygon points="782,618 782,560 800,520 818,560 818,618" fill="#2B3442"/>` +
    `<polygon points="792,560 800,534 808,560" fill="#FFC266"/>` +
    `<polygon points="770,618 830,618 824,604 776,604" fill="#3D4858"/>`

  // Fleets: one ship per subagent, lanterns lit on return.
  const fleets = input.fleets ?? []
  // Four ships at most keeps the worst-case scene well under the 131,072-character limit.
  fleets.slice(-4).forEach((f, i) => {
    const x = i % 2 === 0 ? 560 - i * 70 : 1040 + i * 70
    const sail = f.god !== null ? GOD[f.god].colors.main : HERALD.bronze
    const out = f.state === 'out'
    const ship = nest(SINGHASAN_ART.ship, x - 50, out ? 600 : 610, 100, 84)
    body += `<g opacity="${f.state === 'lost' ? 0.25 : 0.9}">${ship}<rect x="${x - 30}" y="${out ? 640 : 650}" width="30" height="2" fill="${sail}" opacity=".6"/>${f.state === 'back' ? `<circle cx="${x + 30}" cy="${out ? 655 : 665}" r="4" fill="#FFC266"/>` : ''}</g>`
  })

  // ── rain and embers
  body += rain(input, '#9FBEFF', count(input, 90), 0.35, 5)
  const er = rng(9)
  for (let i = 0; i < count(input, 14); i++) {
    const x = Math.round(640 + er() * 320)
    const period = +(12 + er() * 10).toFixed(1)
    body += `<rect class="amb" x="${x}" y="${Math.round(600 + er() * 30)}" width="2" height="2" fill="#FFC266" style="--dx:${Math.round((er() - 0.5) * 200)}px;--dy:-${Math.round(200 + er() * 260)}px;animation-name:rise;animation-duration:${period}s;animation-delay:${phase(now, period, i)}"/>`
  }

  // ── moments
  body += singhasanMoments(input, (k: string) => (css += k), holderColor, court, opening)

  body += flare(input, holderColor)

  return `<style>${css}</style>${body}`
}

const singhasanMoments = (input: SceneInput, addCss: (css: string) => void, holderColor: string, court: boolean, opening: Moment | undefined): string => {
  const now = input.now
  let out = ''

  if (opening !== undefined) {
    // Crane down through cloud; fleet lanterns light one by one.
    addCss(`@keyframes crane{from{transform:translateY(-900px)}to{transform:translateY(0)}}`)
    out += `<g class="mo" style="animation-name:crane;animation-duration:3.2s;animation-delay:${since(now, opening.at)}"><rect y="-900" width="${W}" height="${H + 900}" fill="#0A0E1C"/><polygon points="0,0 ${W},0 ${W},40 0,90" fill="#141B33"/></g>`
    for (let i = 0; i < 6; i++) {
      out += `<circle class="mo" cx="${300 + i * 200}" cy="${660 + (i % 2) * 18}" r="3.5" fill="#FFC266" style="animation-name:fadein;animation-duration:.4s;animation-delay:${since(now, opening.at, 1600 + i * 250)}"/>`
    }
  }

  const sail = active(input, 'fleets-sail')
  if (sail !== undefined) {
    const back = sail.data.isReturn === true
    const lost = sail.data.isFailed === true
    addCss(`@keyframes sailout{from{transform:translate(0,0)}to{transform:translate(520px,40px) scale(.6)}}@keyframes sailin{from{transform:translate(520px,40px) scale(.6)}to{transform:translate(0,0)}}@keyframes sink{from{transform:translate(0,0);opacity:1}to{transform:translate(0,60px);opacity:0}}`)
    const name = back ? (lost ? 'sink' : 'sailin') : 'sailout'
    out += `<g class="mo" style="transform-origin:860px 640px;animation-name:${name};animation-duration:2s;animation-delay:${since(now, sail.at)}">${nest(SINGHASAN_ART.ship, 820, 590, 110, 92)}${back && !lost ? '<circle cx="905" cy="650" r="5" fill="#FFC266"/>' : ''}</g>`
  }

  const swear = active(input, 'province-swears')
  if (swear !== undefined) {
    const x = 180 + (swear.data.province ?? 0) * 155
    addCss(`@keyframes column{0%{opacity:0;transform:scaleY(0)}40%{opacity:.75;transform:scaleY(1)}100%{opacity:0;transform:scaleY(1)}}`)
    out += `<rect class="mo" x="${x - 10}" y="0" width="20" height="586" fill="#FFF6CC" style="transform-origin:${x}px 586px;animation-name:column;animation-duration:1.8s;animation-delay:${since(now, swear.at)}"/>`
  }

  const storm = active(input, 'storm')
  if (storm !== undefined && !storm.muted) {
    addCss(`@keyframes bolt{0%{opacity:0}4%{opacity:1}12%{opacity:.2}18%{opacity:.9}40%,100%{opacity:0}}@keyframes flash{0%{opacity:0}4%{opacity:.45}30%,100%{opacity:0}}`)
    const d = since(now, storm.at)
    out += `<rect class="mo flash" width="${W}" height="${H}" fill="#E8F0FF" style="animation-name:flash;animation-duration:2.2s;animation-delay:${d}"/>`
    out += `<polyline class="mo bolt" points="790,0 760,180 812,200 770,380 820,400 798,560" fill="none" stroke="#F4F8FF" stroke-width="5" style="animation-name:bolt;animation-duration:2.2s;animation-delay:${d}"/>`
  }

  const head = active(input, 'headline')
  if (head !== undefined && !head.muted) {
    addCss(`@keyframes raise{from{transform:translateY(200px);opacity:0}to{transform:translateY(0);opacity:1}}`)
    out += `<polyline class="mo bolt" points="1100,60 1140,140 1120,150 1170,260" fill="none" stroke="#CFE0FF" stroke-width="3" style="animation-name:bolt;animation-duration:2.4s;animation-delay:${since(now, head.at)}"/>`
    out += `<g class="mo" style="animation-name:raise;animation-duration:1.2s;animation-delay:${since(now, head.at, 300)}">${nest(SINGHASAN_ART.herald, 1160, 360, 200, 250)}</g>`
  }

  const plot = active(input, 'conspiracy')
  if (plot !== undefined && !plot.muted) {
    addCss(`@keyframes cross{from{transform:translateX(-500px)}to{transform:translateX(500px)}}@keyframes flick{0%,100%{opacity:0}30%{opacity:.5}45%{opacity:.1}60%{opacity:.4}}`)
    out += `<ellipse class="mo" cx="800" cy="610" rx="260" ry="40" fill="#000000" opacity=".55" style="animation-name:cross;animation-duration:1.5s;animation-delay:${since(now, plot.at)}"/>`
    out += `<rect class="mo flick" width="${W}" height="${H}" fill="#000000" style="animation-name:flick;animation-duration:.6s;animation-delay:${since(now, plot.at, 500)}"/>`
  }

  const asc = active(input, 'ascension')
  if (asc !== undefined) {
    addCss(`@keyframes lightsout{from{opacity:0}to{opacity:.55}}`)
    out += `<rect class="mo" width="${W}" height="560" fill="#000000" style="animation-name:lightsout;animation-duration:1s;animation-delay:${since(now, asc.at)}"/>`
  }

  if (court) {
    const m = active(input, 'court', 600_000)
    const d = m === undefined ? '0ms' : since(now, m.at)
    addCss(`@keyframes bartop{from{transform:translateY(-120px)}to{transform:translateY(0)}}@keyframes barbot{from{transform:translateY(120px)}to{transform:translateY(0)}}@keyframes drain{from{opacity:0}to{opacity:.7}}@keyframes ring{0%{opacity:.7;transform:scale(.6)}100%{opacity:0;transform:scale(1.6)}}`)
    out += `<rect class="mo" width="${W}" height="${H}" fill="#07090D" style="animation-name:drain;animation-duration:.6s;animation-delay:${d}"/>`
    out += `<rect class="mo" width="${W}" height="110" fill="#000000" style="animation-name:bartop;animation-duration:.6s;animation-delay:${d}"/>`
    out += `<rect class="mo" y="${H - 110}" width="${W}" height="110" fill="#000000" style="animation-name:barbot;animation-duration:.6s;animation-delay:${d}"/>`
    if (m !== undefined) {
      for (let i = 0; i < 3; i++) {
        out += `<circle class="mo" cx="800" cy="560" r="120" fill="none" stroke="${GOD.fidelion.colors.main}" stroke-width="2" style="transform-origin:800px 560px;animation-name:ring;animation-duration:.5s;animation-delay:${since(now, m.at, 400 + i * 450)}"/>`
      }
    }
  }

  return out
}

// ─────────────────────────── Hollowmere · marsh ───────────────────────────

const MARSH_SKY: Record<string, [string, string, string]> = {
  none: ['#04070A', '#0B1417', '#121D1D'],
  camp: ['#04070A', '#0B1417', '#121D1D'],
  inside: ['#04070A', '#0B1417', '#121D1D'],
  dawn: ['#2A3236', '#4A5552', '#6A6E66'],
}

const WINDOW = { x: 1062, y: 412, w: 26, h: 38 }
const DARK_WINDOWS = [
  { x: 940, y: 412 },
  { x: 1000, y: 412 },
  { x: 940, y: 480 },
  { x: 1000, y: 480 },
  { x: 1062, y: 480 },
  { x: 1172, y: 340 },
]

const marsh = (input: SceneInput): string => {
  const now = input.now
  const naming = active(input, 'naming')
  const dawn = input.hour === 'dawn' || (naming?.data.isDawn === true && now - naming.at > 1500)
  const [s0, s1, s2] = MARSH_SKY[dawn ? 'dawn' : input.hour] ?? MARSH_SKY.none ?? ['#04070A', '#0B1417', '#121D1D']
  const salt = input.questionOpen === true || active(input, 'salt-line') !== undefined
  const hunt = active(input, 'hunt')
  const snuff = active(input, 'lantern-snuffed')
  const gutter = active(input, 'lantern-gutters')
  const scares = input.scares ?? 'full'
  const windowDead = (hunt !== undefined && scares !== 'off' && !hunt.muted) || snuff !== undefined

  let css = baseStyle(now)
  css += `@keyframes flick{0%,100%{opacity:1}20%{opacity:.25}35%{opacity:1}55%{opacity:.3}70%{opacity:1}85%{opacity:.35}}`
  css += `@keyframes fog{from{transform:translateX(-120px)}to{transform:translateX(120px)}}.fog{animation:fog 60s ${EASE} infinite alternate;animation-delay:${phase(now, 120)}}.fog2{animation-duration:84s;animation-delay:${phase(now, 168, 9)}}`
  css += `.glow{animation:pulse 7s ease-in-out infinite;animation-delay:${phase(now, 7)}}`

  let body =
    `<defs><linearGradient id="bd-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s0}"/><stop offset=".6" stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></linearGradient>` +
    `<radialGradient id="bd-win" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFC266" stop-opacity=".5"/><stop offset="1" stop-color="#FFC266" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="bd-fire" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FF8A2A" stop-opacity=".45"/><stop offset="1" stop-color="#FF8A2A" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="bd-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1417"/><stop offset="1" stop-color="#05080A"/></linearGradient></defs>` +
    `<rect width="${W}" height="${H}" fill="url(#bd-sky)"/>`

  // far treeline
  const tr = rng(31)
  let trees = `0,620`
  for (let x = 0; x <= W; x += 22) trees += ` ${x},${Math.round(540 - tr() * 70)} ${x + 11},${Math.round(580 - tr() * 20)}`
  trees += ` ${W},620`
  body += `<polygon points="${trees}" fill="#070C0E"/>`

  // the manor: gabled, one tower
  body +=
    `<polygon points="900,560 900,400 960,340 1020,400 1040,380 1100,330 1160,380 1160,560" fill="#05080A"/>` +
    `<polygon points="1150,560 1150,320 1170,300 1170,270 1185,240 1200,270 1200,300 1220,320 1220,560" fill="#04070A"/>` +
    `<polygon points="890,402 960,334 1030,402" fill="none" stroke="#0E1619" stroke-width="3"/>`
  for (const w of DARK_WINDOWS) body += `<rect x="${w.x}" y="${w.y}" width="22" height="32" fill="#0B1114"/>`

  // the lit window (and every window dark but one for the salt line)
  if (!windowDead) {
    const flick = hunt !== undefined && !hunt.muted ? ` class="mo" style="animation-name:flick;animation-duration:1s;animation-delay:${since(now, hunt.at)}"` : ''
    body += `<g${flick}><ellipse class="glow" cx="${WINDOW.x + 13}" cy="${WINDOW.y + 19}" rx="120" ry="90" fill="url(#bd-win)"/><rect x="${WINDOW.x}" y="${WINDOW.y}" width="${WINDOW.w}" height="${WINDOW.h}" fill="#FFC266"/><rect x="${WINDOW.x + 12}" y="${WINDOW.y}" width="2" height="${WINDOW.h}" fill="#7A4A1A"/></g>`
  } else if (snuff !== undefined) {
    css += `@keyframes pinch{from{transform:scale(1);opacity:1}to{transform:scale(0);opacity:0}}@keyframes smoke{from{transform:translateY(0);opacity:.5}to{transform:translateY(-120px);opacity:0}}`
    body += `<rect class="mo" x="${WINDOW.x}" y="${WINDOW.y}" width="${WINDOW.w}" height="${WINDOW.h}" fill="#FFC266" style="transform-origin:${WINDOW.x + 13}px ${WINDOW.y + 19}px;animation-name:pinch;animation-duration:.8s;animation-delay:${since(now, snuff.at)}"/>`
    body += `<polygon class="mo" points="${WINDOW.x + 8},${WINDOW.y} ${WINDOW.x + 18},${WINDOW.y} ${WINDOW.x + 22},${WINDOW.y - 40} ${WINDOW.x + 4},${WINDOW.y - 40}" fill="#5A6577" style="animation-name:smoke;animation-duration:1.2s;animation-delay:${since(now, snuff.at, 300)}"/>`
  }
  if (!salt && input.hour === 'inside') {
    // Rooms the agents lit.
    const lit = (input.lanterns ?? []).filter(l => l.state === 'back').length
    DARK_WINDOWS.slice(0, lit).forEach(w => (body += `<rect x="${w.x}" y="${w.y}" width="22" height="32" fill="#C9863F" opacity=".55"/>`))
  }

  // fog bands
  body += `<g class="fog"><rect x="-200" y="500" width="${W + 400}" height="70" fill="#9FB4B0" opacity=".06"/></g><g class="fog fog2"><rect x="-200" y="590" width="${W + 400}" height="50" fill="#9FB4B0" opacity=".08"/></g>`

  // marsh water and reeds
  body += `<rect y="620" width="${W}" height="${H - 620}" fill="url(#bd-water)"/>`
  if (!windowDead) body += `<rect x="${WINDOW.x}" y="${640 + (620 - WINDOW.y) * 0.2}" width="${WINDOW.w}" height="60" fill="#FFC266" opacity=".08"/>`
  const rr = rng(41)
  let reeds = ''
  for (let i = 0; i < 70; i++) {
    const x = Math.round(rr() * W)
    if (x > 880 && x < 1240) continue
    const h = 30 + rr() * 60
    reeds += `<polyline points="${x},${H - 140 + rr() * 60} ${x + (rr() - 0.5) * 12},${Math.round(H - 140 - h)}" stroke="#3F5A4A" stroke-width="2" fill="none"/>`
  }
  body += reeds

  // camp fire and lanterns
  const camp = active(input, 'camp')
  const fireX = 330
  css += `.fire{animation:pulse 2.4s ease-in-out infinite;animation-delay:${phase(now, 2.4)}}`
  body += `<ellipse class="fire" cx="${fireX}" cy="700" rx="${camp !== undefined ? 160 : 110}" ry="60" fill="url(#bd-fire)"/>`
  body += `<polygon points="${fireX - 14},712 ${fireX},680 ${fireX + 14},712" fill="#FF8A2A"/><polygon points="${fireX - 6},712 ${fireX + 2},690 ${fireX + 8},712" fill="#FFC266"/>`
  body += `<rect x="${fireX + 60}" y="696" width="70" height="8" fill="#2B3442"/><rect x="${fireX + 64}" y="704" width="4" height="18" fill="#1E2530"/><rect x="${fireX + 122}" y="704" width="4" height="18" fill="#1E2530"/>`
  if (camp !== undefined) {
    css += `@keyframes gather{from{opacity:0;transform:translateX(-80px)}to{opacity:1;transform:translateX(0)}}`
    ;(['mere', 'villager', 'exorcist', 'agent'] as const).forEach((w, i) => {
      body += `<g class="mo" style="animation-name:gather;animation-duration:1.4s;animation-delay:${since(now, camp.at, i * 300)}">${nest(WARDEN_ART[w], fireX - 170 + i * 70, 610, 46, 92)}</g>`
    })
  }
  const lanterns = input.lanterns ?? []
  lanterns.slice(-6).forEach((l, i) => {
    if (l.state !== 'out') return
    const w = DARK_WINDOWS[i % DARK_WINDOWS.length] ?? { x: 940, y: 412 }
    body += `<circle cx="${w.x + 11}" cy="${w.y + 16}" r="4" fill="#FFC266" opacity=".8"/>`
  })

  // rain (softer during the salt line)
  body += rain(input, '#9FB4B0', count(input, 80), salt ? 0.18 : 0.32, 7)

  body += hollowmereMoments(input, (k: string) => (css += k), salt)
  body += flare(input, '#CFCBFF')

  // click ripple + one firefly
  const b = input.burst
  if (b !== undefined && now - b.at < 1600) {
    css += `@keyframes ripple{from{transform:scale(.2);opacity:.6}to{transform:scale(1.6);opacity:0}}`
    body += `<ellipse class="mo fl" cx="${Math.round(b.x * W)}" cy="${Math.round(b.y * H)}" rx="40" ry="12" fill="none" stroke="#9FB4B0" style="transform-origin:${Math.round(b.x * W)}px ${Math.round(b.y * H)}px;animation-name:ripple;animation-duration:1.4s;animation-delay:${since(now, b.at)}"/>`
  }

  return `<style>${css}</style>${body}`
}

const hollowmereMoments = (input: SceneInput, addCss: (css: string) => void, salt: boolean): string => {
  const now = input.now
  const scares = input.scares ?? 'full'
  let out = ''

  const found = active(input, 'evidence-found')
  if (found !== undefined) {
    const color = EVIDENCE[found.data.evidence ?? 'water'].color
    addCss(`@keyframes relic{0%{opacity:0;transform:scale(.4)}30%{opacity:.85;transform:scale(1)}100%{opacity:0;transform:scale(1.3)}}`)
    out += `<circle class="mo" cx="${WINDOW.x + 13}" cy="${WINDOW.y + 19}" r="60" fill="${color}" opacity=".6" style="transform-origin:${WINDOW.x + 13}px ${WINDOW.y + 19}px;animation-name:relic;animation-duration:1.6s;animation-delay:${since(now, found.at)}"/>`
  }

  const glimpse = active(input, 'glimpse')
  if (glimpse !== undefined && scares !== 'off' && !glimpse.muted) {
    const art = GHOST_ART[glimpse.data.ghost ?? '']?.glimpse
    if (art !== undefined) {
      // A dark corner or far edge only: top-left, away from the lit window and the words.
      addCss(`@keyframes glimpse{0%{opacity:0}20%{opacity:.75}80%{opacity:.75}100%{opacity:0}}`)
      out += `<g class="mo" style="animation-name:glimpse;animation-duration:.5s;animation-delay:${since(now, glimpse.at)}">${nest(art, 20, 330, 120, 240)}</g>`
    }
  }

  const agents = active(input, 'agents-go-in')
  if (agents !== undefined) {
    const back = agents.data.isReturn === true
    const lost = agents.data.isFailed === true
    addCss(`@keyframes walk{from{transform:translate(0,0)}to{transform:translate(620px,-280px)}}@keyframes walkback{from{transform:translate(620px,-280px)}to{transform:translate(620px,-280px)}}@keyframes out{0%{opacity:1}100%{opacity:0}}`)
    const name = back ? (lost ? 'out' : 'walkback') : 'walk'
    out += `<g class="mo" style="animation-name:${name};animation-duration:2s;animation-delay:${since(now, agents.at)}"><circle cx="390" cy="700" r="5" fill="#FFC266"/><circle cx="390" cy="700" r="18" fill="#FFC266" opacity=".2"/></g>`
  }

  const hunt = active(input, 'hunt')
  if (hunt !== undefined && scares === 'full' && !hunt.muted && !input.isPhone) {
    const art = GHOST_ART[hunt.data.ghost ?? '']?.hunt
    if (art !== undefined) {
      addCss(`@keyframes stride{0%{transform:translateX(420px);opacity:0}20%{opacity:.9}100%{transform:translateX(0);opacity:.9}}`)
      out += `<g class="mo" style="animation-name:stride;animation-duration:1.2s;animation-delay:${since(now, hunt.at, 900)}">${nest(art, 1300, 470, 180, 360)}</g>`
    }
  }

  if (active(input, 'lantern-gutters') !== undefined) {
    const m = active(input, 'lantern-gutters')
    addCss(`@keyframes gutter{0%{opacity:0}40%{opacity:.7}70%{opacity:.7}100%{opacity:0}}`)
    out += `<rect class="mo" width="${W}" height="${H}" fill="#000000" style="animation-name:gutter;animation-duration:2.4s;animation-delay:${since(now, m?.at ?? now)}"/>`
  }

  const naming = active(input, 'naming')
  if (naming !== undefined) {
    const art = GHOST_ART[naming.data.ghost ?? '']?.glimpse
    addCss(`@keyframes page{from{opacity:0;transform:scaleX(0)}to{opacity:1;transform:scaleX(1)}}@keyframes sketch{from{opacity:0}to{opacity:.85}}@keyframes sigil{from{stroke-dashoffset:600}to{stroke-dashoffset:0}}@keyframes ground{from{transform:translateY(0);opacity:.85}to{transform:translateY(120px);opacity:0}}`)
    out += `<g class="mo" style="transform-origin:1060px 300px;animation-name:page;animation-duration:.8s;animation-delay:${since(now, naming.at)}"><polygon points="880,150 1060,170 1240,150 1240,430 1060,450 880,430" fill="#D8D2C0"/><polygon points="1056,168 1064,168 1064,450 1056,450" fill="#A89880"/></g>`
    if (art !== undefined) {
      const ghostAnim = naming.data.isDawn === true ? `animation-name:ground;animation-duration:1.2s;animation-delay:${since(now, naming.at, 2400)}` : `animation-name:sketch;animation-duration:1.2s;animation-delay:${since(now, naming.at, 600)}`
      out += `<g class="mo" style="${ghostAnim}">${nest(art, 900, 170, 150, 260)}</g>`
    }
    out += `<circle class="mo" cx="1150" cy="300" r="70" fill="none" stroke="#B0593A" stroke-width="4" stroke-dasharray="600" style="animation-name:sigil;animation-duration:1s;animation-delay:${since(now, naming.at, 1600)}"/>`
    out += `<polygon class="mo" points="1150,240 1200,330 1100,330" fill="none" stroke="#B0593A" stroke-width="3" stroke-dasharray="600" style="animation-name:sigil;animation-duration:1s;animation-delay:${since(now, naming.at, 1900)}"/>`
  }

  if (salt) {
    addCss(`@keyframes saltin{from{opacity:0}to{opacity:.55}}`)
    out += `<rect class="mo" width="${W}" height="${H}" fill="#06090B" style="animation-name:saltin;animation-duration:.6s"/>`
    out += `<polyline points="200,820 600,800 1000,812 1400,798" fill="none" stroke="#E6ECEA" stroke-width="2" stroke-dasharray="2 6" opacity=".7"/>`
  }

  return out
}

// ─────────────────────────── starter · motes ───────────────────────────

const motes = (input: SceneInput): string => {
  let css = baseStyle(input.now)
  let body = `<rect width="${W}" height="${H}" fill="#0C0D10"/>`
  const r = rng(11)
  for (let i = 0; i < count(input, 28); i++) {
    const period = +(20 + r() * 20).toFixed(1)
    body += `<rect class="amb" x="${Math.round(r() * W)}" y="${Math.round(60 + r() * 800)}" width="2" height="2" fill="#C2C6CE" style="--dx:${Math.round((r() - 0.5) * 200)}px;--dy:-${Math.round(80 + r() * 160)}px;animation-name:rise;animation-duration:${period}s;animation-delay:${phase(input.now, period, i)}"/>`
  }
  css += ''
  return `<style>${css}</style>${body}${flare(input, '#C2C6CE')}`
}

export const buildScene = (input: SceneInput): string => {
  const inner = input.theme === 'singhasan' ? storm(input) : input.theme === 'hollowmere' ? marsh(input) : motes(input)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${inner}</svg>`
}
