import type { PluginOptions } from 'claude-code'

import type { Drama, Scares } from './director.js'
import type { Density } from './scene.js'
import { isThemeId, type ThemeId } from './themes.js'

export type Config = {
  enabled: boolean
  theme: ThemeId
  particles: Density
  characters: boolean
  drama: Drama
  scares: Scares
  clickSparks: boolean
  sound: boolean
}

/** Settings from the manifest's userConfig (DESIGN.md section 5); `npcs` is the old name of `characters`. */
export const readConfig = (o: PluginOptions): Config => {
  const pick = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T => (allowed.includes(v as T) ? (v as T) : fallback)

  return {
    enabled: o.enabled !== false,
    theme: isThemeId(o.theme) ? o.theme : 'singhasan',
    particles: pick(o.particles, ['off', 'sparse', 'normal', 'dense'] as const, 'normal'),
    characters: o.characters === undefined ? o.npcs !== false : o.characters !== false,
    drama: pick(o.drama, ['off', 'quiet', 'cinematic'] as const, 'cinematic'),
    scares: pick(o.scares, ['off', 'glimpses', 'full'] as const, 'full'),
    clickSparks: o.clickSparks !== false,
    sound: o.sound !== false,
  }
}
