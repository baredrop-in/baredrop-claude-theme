// Copies the Hollowmere art from the sibling game repo into hooks/cast/hollowmere.ts,
// checking each file against the backdrop SVG rules first.
// node tools/build-cast.mjs [path to baredrop-arena/client/public/hollowmere]
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

import { checkSvg } from './svg-rules.mjs'

const ART = process.argv[2] ?? '../baredrop-arena/client/public/hollowmere'
const problems = []

const tidy = s =>
  s
    .replace(/<\?xml[^>]*>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\r?\n\s*/g, '\n')
    .trim()

const read = f => {
  const s = tidy(readFileSync(join(ART, f), 'utf8'))
  const bad = checkSvg(s)
  if (bad.length) problems.push(`${f}: ${bad.join(', ')}`)
  return s
}

const wardens = {
  mere: 'wardens/mere_front.svg',
  villager: 'wardens/villager_front.svg',
  exorcist: 'wardens/exorcist_front.svg',
  agent: 'wardens/agent_front.svg',
  fallen: 'wardens/fallen.svg',
}
const ghostIds = [
  ...new Set(
    readdirSync(join(ART, 'ghosts'))
      .filter(f => f.endsWith('_glimpse.svg'))
      .map(f => f.replace('_glimpse.svg', '')),
  ),
].sort()

let out =
  '// Hollowmere art (c) BareDrop, copied from baredrop-arena/client/public/hollowmere by tools/build-cast.mjs.\n' +
  '// Do not edit by hand. Not covered by the MIT licence: see LICENSE.\n\n'
out += 'export const WARDEN_ART = {\n'
for (const [k, f] of Object.entries(wardens)) out += `  ${k}: ${JSON.stringify(read(f))},\n`
out += '} as const\n\n'
out += 'export const GHOST_ART: Record<string, { glimpse: string; hunt: string }> = {\n'
for (const id of ghostIds) {
  out += `  ${id}: { glimpse: ${JSON.stringify(read(`ghosts/${id}_glimpse.svg`))}, hunt: ${JSON.stringify(read(`ghosts/${id}_hunt.svg`))} },\n`
}
out += '}\n'
writeFileSync('hooks/cast/hollowmere.ts', out)
console.log(`ghosts: ${ghostIds.length}, bytes: ${out.length}`)
if (problems.length) {
  console.log('PROBLEMS:\n' + problems.join('\n'))
  process.exitCode = 1
} else {
  console.log('all files pass the backdrop rules')
}
