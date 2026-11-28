// Embeds the Singhasan cast (art/singhasan/*.svg, falling back to the design
// references in design/art/singhasan) into hooks/cast/singhasan.ts, checked
// against the backdrop SVG rules. node tools/build-singhasan.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

import { checkSvg } from './svg-rules.mjs'

const NAMES = ['aurex', 'titanor', 'vocaro', 'fidelion', 'herald', 'ship']
const problems = []

const tidy = s =>
  s
    .replace(/<\?xml[^>]*>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<metadata[\s\S]*?<\/metadata>/g, '')
    .replace(/\s(role|aria-label|xmlns:c2pa)="[^"]*"/g, '')
    .replace(/\r?\n\s*/g, '\n')
    .trim()

let out =
  '// Singhasan cast (c) BareDrop, embedded from art/singhasan by tools/build-singhasan.mjs.\n' +
  '// Do not edit by hand. Not covered by the MIT licence: see LICENSE.\n\n' +
  'export const SINGHASAN_ART = {\n'

for (const name of NAMES) {
  const final = `art/singhasan/${name}.svg`
  const file = existsSync(final) ? final : `design/art/singhasan/${name}.svg`
  const svg = tidy(readFileSync(file, 'utf8'))
  const bad = checkSvg(svg)
  if (bad.length) problems.push(`${file}: ${bad.join(', ')}`)
  out += `  ${name}: ${JSON.stringify(svg)},\n`
  console.log(`${name}: ${file} (${svg.length} chars)`)
}

out += '} as const\n'
writeFileSync('hooks/cast/singhasan.ts', out)

if (problems.length) {
  console.log('PROBLEMS:\n' + problems.join('\n'))
  process.exitCode = 1
}
