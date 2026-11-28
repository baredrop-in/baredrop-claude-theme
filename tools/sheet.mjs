// Writes an HTML contact sheet of SVG files: node tools/sheet.mjs out.html [--bg #07090d] [--cell 200] a.svg ...
import { readFileSync, writeFileSync } from 'node:fs'
import { basename } from 'node:path'
const args = process.argv.slice(2)
const out = args.shift()
let bg = '#07090d', cell = 200
const files = []
while (args.length) { const a = args.shift(); if (a === '--bg') bg = args.shift(); else if (a === '--cell') cell = Number(args.shift()); else files.push(a) }
const html = `<!doctype html><html><body style="margin:0;background:${bg};display:flex;flex-wrap:wrap;gap:10px;padding:10px;font:12px sans-serif;color:#999">` +
  files.map(f => `<figure style="margin:0;width:${cell}px"><div style="height:${Math.round(cell * 1.6)}px;display:flex;align-items:flex-end;justify-content:center;outline:1px solid #222">${readFileSync(f, 'utf8').replace(/<svg /, '<svg style="max-width:100%;max-height:100%" ')}</div><figcaption>${basename(f)}</figcaption></figure>`).join('') + '</body></html>'
writeFileSync(out, html)
console.log('wrote', out)
