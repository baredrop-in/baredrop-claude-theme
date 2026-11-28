import type { On } from 'claude-code'

import { figureSvg } from '../cast/index.js'
import { GOD, HERALD, WARDEN } from '../copy.js'
import { live } from '../live.js'
import { ink } from './kit.js'

/** Event cards: a character steps in with a kicker, one line, and one plain fact. */
export function wireCard(on: On) {
  on('ui.render', { component: 'Placed' }, ($, e, next) => {
    if (e.props.plugin !== $.plugin.name) return next(e)
    const entry = live.cards.get(e.props.id)
    if (entry === undefined) return next(e)

    const { card, realm } = entry
    const t = ink()
    const edge = card.isWound === true ? t.wound : realm === 'singhasan' ? HERALD.bronze : '#2E8A8A'
    const accent =
      card.isWound === true
        ? t.woundText
        : card.figure.kind === 'god'
          ? GOD[card.figure.god].colors.light
          : card.figure.kind === 'warden'
            ? WARDEN[card.figure.warden].trim === '#B0593A'
              ? '#E0A080'
              : t.heading
            : t.heading
    const els = $.ui.resolve(e)
    const { Box, Text } = els
    const Svg = 'Svg' in els ? els.Svg : undefined
    const art = figureSvg(card.figure)
    const size = e.surface === 'mobile' ? 48 : 96

    const words = (
      <Box flexDirection="column" flexShrink={1}>
        <Text color={accent} weight="bold" size="footnote">
          {card.kicker}
        </Text>
        <Text color={t.text[0]}>{card.line}</Text>
        {card.fact !== '' && <Text color={t.text[2]}>{card.fact}</Text>}
      </Box>
    )

    return (
      <Box flexDirection="row" alignItems="center" gap={2} borderStyle="single" borderColor={edge} backgroundColor={t.surface[2]} paddingX={1} paddingY={0}>
        {Svg !== undefined && art !== undefined ? <Svg source={art} alt={card.kicker} height={size} /> : <Text color={edge}>{realm === 'singhasan' ? '⚔' : '◈'}</Text>}
        {words}
      </Box>
    )
  })
}
