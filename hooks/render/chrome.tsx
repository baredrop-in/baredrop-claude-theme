import type { On } from 'claude-code'

import { GOD, GLYPH, WARDEN } from '../copy.js'
import { turnHolder } from '../director.js'
import { live, realm } from '../live.js'
import { THEMES } from '../themes.js'
import { stepOf } from './kit.js'

/** The footer's mode labels, the hint line's tail, and the notice under the logo. */
export function wireChrome(on: On) {
  on('ui.render', { component: 'SessionMode' }, ($, e, next) => {
    const hour = live.dir.hour
    if (!live.isOn || realm() === null || hour === 'none') return next(e)
    return next({ ...e, props: { ...e.props, modes: [...e.props.modes, hour] } })
  })

  on('ui.render', { component: 'PromptHint' }, ($, e, next) => {
    const r = realm()
    if (!live.isOn || r === null) return next(e)
    let tail: string
    if (r === 'singhasan') {
      const holder = turnHolder(live.dir)
      tail = e.props.isWorking ? `· ${holder === null ? 'The Herald' : GOD[holder].name} works` : '· the court is in session'
    } else {
      const step = stepOf('tool-use')
      tail = e.props.isWorking ? `· the ${WARDEN[step.warden ?? 'mere'].name.replace(/^The /, '')} works` : '· the lantern burns'
    }
    return next({ ...e, props: { ...e.props, tail } })
  })

  // The theme's line rides on the first notice under the logo only.
  on('ui.render', { component: 'InfoNotice' }, async ($, e, next) => {
    const r = realm()
    if (!live.isOn || r === null) return next(e)
    if (live.noticeRow === null) live.noticeRow = e.requestId
    if (live.noticeRow !== e.requestId) return next(e)
    const { Box, Text } = $.ui.resolve(e)
    return (
      <Box flexDirection="column">
        {await next(e)}
        <Text dimColor>{`${GLYPH.notice[r]} ${THEMES[r].label} · /baredrop-theme`}</Text>
      </Box>
    )
  })
}
