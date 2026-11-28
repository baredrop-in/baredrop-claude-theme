// Moving backdrops, drawn as pure vector with CSS animation. One builder serves
// every theme: what moves (embers rising, motes drifting, rain falling), in which
// colors, over which sky.

export type SceneKind = 'rise' | 'motes' | 'rain'
export type Density = 'sparse' | 'normal' | 'dense'
export type Burst = { id: number; x: number; y: number }

export type SceneSpec = {
  kind: SceneKind
  /** Particle colors; repeat one to weight it. */
  colors: readonly string[]
  /** Sky from top to bottom. */
  sky: readonly [string, string, string]
  /** A soft light source: a hearth below, a lantern in a corner, a storm above. */
  glow: { color: string; cx: number; cy: number; strength: number }
  /** Slow mist bands. */
  mist: string
}

const COUNT: Record<SceneKind, Record<Density, number>> = {
  rise: { sparse: 16, normal: 34, dense: 64 },
  motes: { sparse: 14, normal: 28, dense: 50 },
  rain: { sparse: 40, normal: 80, dense: 140 },
}

// Seeded so a scene is the same on every draw.
const rng = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296

  return seed / 4294967296
}

const pickFrom = (rand: () => number, list: readonly string[]): string => list[Math.floor(rand() * list.length)] ?? '#ffffff'

const rise = (spec: SceneSpec, n: number): string => {
  const rand = rng(7)
  const pick = (lo: number, hi: number) => lo + rand() * (hi - lo)
  let out = ''

  for (let i = 0; i < n; i++) {
    const x = Math.round(pick(0, 1600))
    const y = Math.round(pick(120, 900))
    const r = pick(1.2, 3.6)
    const dur = Math.round(pick(16, 34))
    const delay = Math.round(pick(0, dur))
    const dx = Math.round(pick(-150, 150))
    const color = pickFrom(rand, spec.colors)
    const op = pick(0.45, 0.95).toFixed(2)
    out +=
      `<g class="p rise" style="--dx:${dx}px;--dy:-${y + 80}px;animation-duration:${dur}s;animation-delay:-${delay}s;opacity:${op}">` +
      `<circle cx="${x}" cy="${y}" r="${(r * 4).toFixed(1)}" fill="${color}" fill-opacity="0.12"/>` +
      `<circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" fill="${color}"/></g>`
  }

  return out
}

const motes = (spec: SceneSpec, n: number): string => {
  const rand = rng(11)
  const pick = (lo: number, hi: number) => lo + rand() * (hi - lo)
  let out = ''

  for (let i = 0; i < n; i++) {
    const x = Math.round(pick(0, 1600))
    const y = Math.round(pick(60, 860))
    const r = pick(1, 2.8)
    const dur = Math.round(pick(18, 40))
    const delay = Math.round(pick(0, dur))
    const dx = Math.round(pick(-120, 120))
    const dy = Math.round(pick(-140, 40))
    const color = pickFrom(rand, spec.colors)
    out +=
      `<g class="p mote" style="--dx:${dx}px;--dy:${dy}px;animation-duration:${dur}s;animation-delay:-${delay}s;opacity:0.7">` +
      `<circle cx="${x}" cy="${y}" r="${(r * 5).toFixed(1)}" fill="${color}" fill-opacity="0.08"/>` +
      `<circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" fill="${color}"/></g>`
  }

  return out
}

const rain = (spec: SceneSpec, n: number): string => {
  const rand = rng(13)
  const pick = (lo: number, hi: number) => lo + rand() * (hi - lo)
  let out = ''

  for (let i = 0; i < n; i++) {
    const x = Math.round(pick(-100, 1700))
    const y = Math.round(pick(-60, 900))
    const len = Math.round(pick(14, 32))
    const dur = pick(2.2, 4.2).toFixed(1)
    const delay = pick(0, 4).toFixed(1)
    const color = pickFrom(rand, spec.colors)
    const op = pick(0.18, 0.45).toFixed(2)
    out +=
      `<line class="p fall" x1="${x}" y1="${y}" x2="${x - Math.round(len * 0.3)}" y2="${y + len}" stroke="${color}" stroke-width="1.2" stroke-linecap="round" ` +
      `style="--dy:${960 - y}px;animation-duration:${dur}s;animation-delay:-${delay}s;opacity:${op}"/>`
  }

  return out
}

// A one-shot flare of sparks where the person clicked the bare backdrop.
const flare = (spec: SceneSpec, b: Burst): string => {
  const rand = rng(b.id * 97 + 3)
  const cx = Math.round(b.x * 1600)
  const cy = Math.round(b.y * 900)
  let out = ''

  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + rand() * 0.4
    const d = 60 + rand() * 150
    const color = pickFrom(rand, spec.colors)
    out +=
      `<g class="b" style="--bx:${Math.round(Math.cos(a) * d)}px;--by:${Math.round(Math.sin(a) * d - 40)}px;animation-delay:${Math.round(rand() * 120)}ms">` +
      `<circle cx="${cx}" cy="${cy}" r="${(1.5 + rand() * 2.5).toFixed(1)}" fill="${color}"/></g>`
  }

  return out
}

export const buildScene = (spec: SceneSpec, density: Density | 'off', burst?: Burst): string => {
  const n = density === 'off' ? 0 : COUNT[spec.kind][density]
  const particles = spec.kind === 'rise' ? rise(spec, n) : spec.kind === 'motes' ? motes(spec, n) : rain(spec, n)
  const [top, middle, bottom] = spec.sky
  const g = spec.glow

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">` +
    `<style>` +
    `.p{animation-iteration-count:infinite}` +
    `.rise{animation-name:rise;animation-timing-function:ease-in-out}` +
    `@keyframes rise{0%{transform:translate(0,0);opacity:0}12%{opacity:.9}70%{opacity:.55}100%{transform:translate(var(--dx),var(--dy));opacity:0}}` +
    `.mote{animation-name:mote;animation-timing-function:ease-in-out;animation-direction:alternate}` +
    `@keyframes mote{0%{transform:translate(0,0);opacity:.15}50%{opacity:.85}100%{transform:translate(var(--dx),var(--dy));opacity:.2}}` +
    `.fall{animation-name:fall;animation-timing-function:linear}` +
    `@keyframes fall{from{transform:translate(0,0)}to{transform:translate(calc(var(--dy) * -0.3),var(--dy))}}` +
    `.b{animation:burst 1.5s ease-out 1 both}` +
    `@keyframes burst{0%{transform:translate(0,0);opacity:1}100%{transform:translate(var(--bx),var(--by));opacity:0}}` +
    `.m1{animation:drift 70s ease-in-out infinite alternate}` +
    `.m2{animation:drift 95s ease-in-out infinite alternate-reverse}` +
    `@keyframes drift{from{transform:translateX(-80px)}to{transform:translateX(80px)}}` +
    `.glow{animation:breathe 9s ease-in-out infinite alternate}` +
    `@keyframes breathe{from{opacity:.55}to{opacity:.9}}` +
    `@media (prefers-reduced-motion:reduce){.p,.m1,.m2,.glow{animation:none}.b{display:none}}` +
    `</style>` +
    `<defs>` +
    `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="0.65" stop-color="${middle}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>` +
    `<radialGradient id="light" cx="${g.cx}" cy="${g.cy}" r="0.75"><stop offset="0" stop-color="${g.color}" stop-opacity="${g.strength}"/><stop offset="0.5" stop-color="${g.color}" stop-opacity="${(g.strength / 3).toFixed(3)}"/><stop offset="1" stop-color="${top}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="mist" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${spec.mist}" stop-opacity="0.08"/><stop offset="1" stop-color="${spec.mist}" stop-opacity="0"/></radialGradient>` +
    `</defs>` +
    `<rect width="1600" height="900" fill="url(#sky)"/>` +
    `<ellipse class="m1" cx="420" cy="260" rx="620" ry="150" fill="url(#mist)"/>` +
    `<ellipse class="m2" cx="1180" cy="560" rx="700" ry="170" fill="url(#mist)"/>` +
    `<rect class="glow" width="1600" height="900" fill="url(#light)"/>` +
    particles +
    (burst === undefined ? '' : flare(spec, burst)) +
    `</svg>`
  )
}
