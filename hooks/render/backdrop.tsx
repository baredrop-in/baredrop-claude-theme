import type { On } from 'claude-code'

import { live, realm } from '../live.js'
import { buildScene } from '../scene.js'
import { MOMENT_MS, turnHolder } from '../director.js'

const CINEMATIC = new Set(['opening', 'ascension', 'naming', 'camp'])

/** The moving backdrop: storm, marsh or motes, drawn from the session's state. */
export function wireBackdrop(on: On) {
  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || !live.isOn || e.props.scene !== live.cfg.theme) {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)
    const d = live.dir
    const now = Date.now()
    const isHollow = realm() === 'hollowmere'
    const fleets = Object.values(d.agents).map(a => ({ state: a.state, god: a.god }))
    const svg = buildScene({
      theme: live.cfg.theme,
      now,
      particles: live.cfg.particles,
      isPhone: e.surface === 'mobile',
      hour: d.hour,
      moments: d.moments,
      burst: live.burst,
      stages: Object.fromEntries((['aurex', 'titanor', 'vocaro', 'fidelion'] as const).map(g => [g, d.turn.counts[g] >= 5 ? 3 : d.turn.counts[g] >= 3 ? 2 : d.turn.counts[g] >= 1 ? 1 : 0])) as Record<'aurex' | 'titanor' | 'vocaro' | 'fidelion', number>,
      holder: turnHolder(d),
      lastHolder: d.lastHolder,
      sworn: d.sworn,
      cracked: d.cracked,
      fleets: isHollow ? [] : fleets,
      lanterns: isHollow ? fleets : [],
      questionOpen: d.questionOpen || now < live.previewQuestionUntil,
      scares: live.cfg.scares,
      isFallen: d.isFallen,
    })

    return <Svg source={svg} alt={realm() === 'singhasan' ? 'A storm sea at night, an island with an empty throne, gods in the clouds' : realm() === 'hollowmere' ? 'A drowned manor at night with one lit window, fog and rain' : 'A dark ground with faint drifting motes'} />
  })

  // A click on the bare backdrop: a spark flare, and it skips a cinematic.
  on('ui.pointer', ($, e, next) => {
    if (!live.isOn) return next(e)
    const now = Date.now()
    if (live.cfg.clickSparks) live.burst = { id: ++live.burstId, x: e.x, y: e.y, at: now }
    for (const m of live.dir.moments) {
      if (CINEMATIC.has(m.id) && now - m.at < MOMENT_MS[m.id]) m.at = now - MOMENT_MS[m.id] - 5_000
    }
    $.ui.invalidate('ui.render')
    return next(e)
  })
}
