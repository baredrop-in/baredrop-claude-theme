import type { On } from 'claude-code'

import { godSvg, wardenSvg } from '../cast/index.js'
import { SINGHASAN_ART } from '../cast/singhasan.js'
import { hasCast, live } from '../live.js'
import { ink, stepOf } from './kit.js'

/** The spinner: the figure who owns the current step, with a themed verb. */
export function wireSpinner(on: On) {
  on('ui.render', { component: 'Spinner' }, ($, e, next) => {
    if (!hasCast()) return next(e)

    const step = stepOf(e.props.mode)

    // The terminal and VS Code keep the engine's line (elapsed time, tokens) and take the verb.
    if (e.surface !== 'desktop') {
      return next({ ...e, props: { ...e.props, message: step.verb } })
    }

    const { Box, Text, Svg } = $.ui.resolve(e)
    const art = step.svg === 'god' && step.god !== undefined ? godSvg(step.god) : step.svg === 'warden' ? wardenSvg(step.warden ?? 'mere') : SINGHASAN_ART.herald
    // Thinking shows the holder dim.
    const isDim = e.props.mode === 'thinking'

    return (
      <Box flexDirection="row" alignItems="center" gap={1}>
        <Svg source={art} alt={step.verb} height={44} />
        <Text color={ink().heading} dimColor={isDim}>{`${step.verb}${e.props.suffix}`}</Text>
      </Box>
    )
  })

  on('ui.render', { component: 'TurnDuration' }, ($, e, next) => {
    if (!hasCast() || live.turnWord === null || e.props.isExpanded === true) return next(e)
    return next({ ...e, props: { ...e.props, word: live.turnWord } })
  })
}
