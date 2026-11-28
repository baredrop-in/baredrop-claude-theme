// Writes tools/out/scenes.html: every moment of both themes as a still frame
// partway through and at its end, built by the plugin's own scene code.
// node --experimental-strip-types --no-warnings --import ./tools/register-loader.mjs tools/preview-scenes.mjs [moment] [ms]
import { mkdirSync, writeFileSync } from 'node:fs'

import { checkSvg } from './svg-rules.mjs'

const { buildScene } = await import('../hooks/scene.ts')
const { HOLLOWMERE_MOMENTS, SINGHASAN_MOMENTS, MOMENT_MS } = await import('../hooks/director.ts')

const only = process.argv[2]?.startsWith('--') ? undefined : process.argv[2]
const at = process.argv[3] === undefined ? undefined : Number(process.argv[3])
const now = 1_000_000

const DATA = {
  'god-wakes': { god: 'titanor', tool: 'Bash' },
  'fleets-sail': { description: 'survey the tests' },
  'province-swears': { province: 2, n: 3 },
  storm: { province: 8, tool: 'Bash' },
  ascension: { god: 'aurex' },
  'evidence-found': { evidence: 'frost' },
  glimpse: { ghost: 'palewick' },
  'agents-go-in': { agents: 2, room: 'the cellar' },
  hunt: { ghost: 'mirefast' },
  naming: { ghost: 'latchling', evidences: ['frost', 'ash', 'slate'] },
}

const frames = []
const docs = process.argv.includes('--docs')
const SHOT = { opening: 0.45, 'god-wakes': 0.7, 'fleets-sail': 0.55, court: 0.9, 'province-swears': 0.45, storm: 0.06, headline: 0.6, conspiracy: 0.4, ascension: 0.85, camp: 0.75, 'evidence-found': 0.3, glimpse: 0.5, 'agents-go-in': 0.5, 'salt-line': 0.9, hunt: 0.8, 'lantern-gutters': 0.5, 'lantern-snuffed': 0.6, naming: 0.75 }
const problems = []
for (const [theme, list] of [['singhasan', SINGHASAN_MOMENTS], ['hollowmere', HOLLOWMERE_MOMENTS]]) {
  for (const id of list) {
    if (only !== undefined && only !== id) continue
    const ms = MOMENT_MS[id]
    for (const t of docs ? [Math.round(ms * (SHOT[id] ?? 0.5))] : at === undefined ? [Math.round(ms * 0.5), ms] : [at]) {
      const svg = buildScene({
        theme,
        now,
        particles: 'normal',
        isPhone: false,
        hour: theme === 'singhasan' ? 'dusk' : 'inside',
        moments: [{ id, seq: 1, at: now - t, data: DATA[id] ?? {}, card: true, muted: false }],
        stages: { aurex: 3, titanor: 2, vocaro: 1, fidelion: 0 },
        holder: 'aurex',
        lastHolder: 'aurex',
        sworn: 3,
        cracked: id === 'storm' ? [8] : [],
        fleets: [{ state: 'out', god: 'titanor' }, { state: 'back', god: 'vocaro' }],
        questionOpen: id === 'court' || id === 'salt-line',
        lanterns: [{ state: 'out', god: null }, { state: 'back', god: null }],
        scares: 'full',
        ghost: DATA[id]?.ghost,
      })
      const bad = checkSvg(svg)
      if (bad.length) problems.push(`${theme}/${id}@${t}: ${bad.join(', ')}`)
      // Freeze the frame: pause every animation where its negative delay put it.
      const still = svg.replace('<style>', '<style>*{animation-play-state:paused!important}')
      if (docs) {
        mkdirSync('docs/moments', { recursive: true })
        writeFileSync(`docs/moments/${theme}-${id}.svg`, still.replace('<svg ', '<svg width="800" height="450" '))
      }
      const doc = `<!doctype html><body style="margin:0;overflow:hidden">${still.replace("<svg ", "<svg width=\"560\" height=\"315\" ")}</body>`
      frames.push(`<figure style="margin:0"><iframe width="560" height="315" style="border:0;display:block" srcdoc="${doc.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"></iframe><figcaption>${theme} · ${id} · ${t} ms · ${svg.length} chars</figcaption></figure>`)
    }
  }
}

mkdirSync('tools/out', { recursive: true })
writeFileSync('tools/out/scenes.html', `<!doctype html><body style="margin:0;background:#111;color:#aaa;font:12px sans-serif;display:flex;flex-wrap:wrap;gap:8px;padding:8px">${frames.join('')}</body>`)
console.log(`frames: ${frames.length}`)
console.log(problems.length ? 'PROBLEMS:\n' + problems.join('\n') : 'every scene passes the backdrop rules')
