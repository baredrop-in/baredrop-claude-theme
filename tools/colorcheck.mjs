// node tools/colorcheck.mjs  — prints makeColors/checkColors problems for the palettes in DESIGN.md
import { makeColors, checkColors } from '../hooks/make-colors.js'
const P = {
  singhasan: { roles: { accent: '#FFC266', danger: '#FF7A6B', success: '#7FD6A6', warning: '#FF8A2A', pro: '#CFCBFF' }, s: ['#07090D', '#0D1016', '#131720', '#1A1F2A'], t: ['#E9ECF4', '#C9CED8', '#A3ACBD'], git: { added: '#7FD6A6', removed: '#FF7A6B', modified: '#FFC266' } },
  hollowmere: { roles: { accent: '#CFCBFF', danger: '#FF7A6B', success: '#7FD6A6', warning: '#FFC266', pro: '#9FC4D9' }, s: ['#06090B', '#0B1114', '#10181C', '#162024'], t: ['#E6ECEA', '#BFC9C6', '#93A09C'], git: { added: '#7FD6A6', removed: '#FF7A6B', modified: '#9FC4D9' } },
}
for (const [k, p] of Object.entries(P)) {
  const r = makeColors({ label: k, roles: p.roles, dark: { gray: { anchors: { 'surface-0': p.s[0], 'surface-1': p.s[1], 'surface-2': p.s[2], 'surface-3': p.s[3], 'text-primary': p.t[0], 'text-secondary': p.t[1], 'text-muted': p.t[2] } }, git: p.git } })
  const c = checkColors(r.theme)
  console.log(`== ${k}: ${c.length} problems`)
  for (const l of c) console.log('  ' + l.slice(0, 150))
}
