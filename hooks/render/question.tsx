import type { On } from 'claude-code'

import { godSvg, wardenSvg } from '../cast/index.js'
import { questionLine } from '../copy.js'
import { hasCast, realm } from '../live.js'
import { ink } from './kit.js'

/** Questions: Fidelion (Singhasan) or the Warden (Hollowmere) stands above the engine's dialog. */
export function wireQuestion(on: On) {
  on('ui.render', { component: 'AskUserQuestion' }, async ($, e, next) => {
    const r = realm()
    if (!hasCast() || r === null) return next(e)
    const els = $.ui.resolve(e)
    const { Box, Text } = els
    const Svg = 'Svg' in els ? els.Svg : undefined
    const art = r === 'singhasan' ? godSvg('fidelion') : wardenSvg('mere')
    return (
      <Box flexDirection="column" gap={1}>
        <Box flexDirection="row" alignItems="center" gap={1}>
          {Svg !== undefined ? <Svg source={art} alt={r === 'singhasan' ? 'Fidelion, the Oathkeeper' : 'The Warden of the Mere'} height={72} /> : <Text color={ink().heading}>{r === 'singhasan' ? '⚔' : '◈'}</Text>}
          <Text color={ink().heading} weight="bold">
            {questionLine(r)}
          </Text>
        </Box>
        {await next(e)}
      </Box>
    )
  })
}
