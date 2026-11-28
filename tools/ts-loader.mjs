// Lets plain Node run the plugin's .ts modules: maps `./x.js` imports to `./x.ts`.
// node --experimental-strip-types --import ./tools/register-loader.mjs script.mjs
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export async function resolve(specifier, context, next) {
  if (specifier.endsWith('.js') && context.parentURL?.includes('/hooks/')) {
    const ts = new URL(specifier.replace(/\.js$/, '.ts'), context.parentURL)
    if (existsSync(fileURLToPath(ts))) return next(ts.href, context)
  }
  return next(specifier, context)
}
