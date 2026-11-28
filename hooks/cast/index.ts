import type { Figure, Warden } from '../copy.js'
import type { God } from '../map.js'
import { GHOST_ART, WARDEN_ART } from './hollowmere.js'
import { SINGHASAN_ART } from './singhasan.js'

/** The SVG for a card's or band's figure. */
export const figureSvg = (f: Figure): string | undefined => {
  switch (f.kind) {
    case 'god':
      return SINGHASAN_ART[f.god]
    case 'herald':
      return SINGHASAN_ART.herald
    case 'ship':
      return SINGHASAN_ART.ship
    case 'warden':
      return WARDEN_ART[f.warden]
    case 'ghost':
      return GHOST_ART[f.ghost]?.[f.pose]
  }
}

export const godSvg = (god: God): string => SINGHASAN_ART[god]
export const wardenSvg = (w: Warden): string => WARDEN_ART[w]
export const ghostSvg = (id: string, pose: 'glimpse' | 'hunt' = 'glimpse'): string | undefined => GHOST_ART[id]?.[pose]
