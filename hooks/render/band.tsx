import type { On } from 'claude-code'

import { godSvg, wardenSvg } from '../cast/index.js'
import { SINGHASAN_ART } from '../cast/singhasan.js'
import { EVIDENCE, HERALD } from '../copy.js'
import { provinceStates } from '../director.js'
import { hasCast, live, realm } from '../live.js'
import { EVIDENCES } from '../map.js'
import { bandLine, ink, oil, stepOf } from './kit.js'

/** The band above the prompt: one figure, one line, and the theme's tally. */
export function wireBand(on: On) {
  on('ui.render', { component: 'AbovePrompt' }, ($, e, next) => {
    if (!hasCast() || e.props.hasSurvey) return next(e)

    const r = realm()
    const t = ink()
    const { title, line } = bandLine(e.props.isWorking)
    const d = live.dir
    const els = $.ui.resolve(e)
    const { Box, Text } = els
    // Phones and the terminal get the band without art.
    const Svg = e.surface === 'desktop' || e.surface === 'vscode' ? ('Svg' in els ? els.Svg : undefined) : undefined

    if (r === 'singhasan') {
      const step = e.props.isWorking ? stepOf('tool-use') : null
      const art = step?.svg === 'god' && step.god !== undefined ? godSvg(step.god) : SINGHASAN_ART.herald
      const provinces = provinceStates(d)
      return (
        <Box flexDirection="row" alignItems="center" gap={1} borderStyle="single" borderColor={HERALD.bronze} paddingX={1} backgroundColor={t.surface[1]}>
          {Svg !== undefined ? <Svg source={art} alt={title} height={70} /> : <Text color={HERALD.bronze}>⚔</Text>}
          <Box flexDirection="column">
            <Text color={t.heading} weight="bold">
              {title}
            </Text>
            <Text color={t.text[0]}>{line}</Text>
            <Box flexDirection="row" gap={1}>
              {provinces.map((p, i) => (
                <Text key={`p${i}`} color={p === 'sworn' ? '#FFC21A' : p === 'cracked' ? '#FF7A6B' : t.text[2]}>
                  {p === 'open' ? '◇' : '◆'}
                </Text>
              ))}
              <Text color={t.text[1]}>{`${d.sworn}/9 sworn`}</Text>
            </Box>
          </Box>
        </Box>
      )
    }

    const step = e.props.isWorking ? stepOf('tool-use') : null
    const warden = d.isFallen ? 'fallen' : step?.warden ?? 'mere'
    const lit = new Set(d.turn.evidence)
    const fill = Math.round(oil() * 10)
    return (
      <Box flexDirection="row" alignItems="center" gap={1} borderStyle="single" borderColor="#2E8A8A" paddingX={1} backgroundColor={t.surface[1]}>
        {Svg !== undefined ? <Svg source={wardenSvg(warden)} alt={title} height={warden === 'fallen' ? 40 : 76} /> : <Text color="#2E8A8A">◈</Text>}
        <Box flexDirection="column">
          <Text color={t.heading} weight="bold">
            {title}
          </Text>
          <Text color={t.text[0]}>{line}</Text>
          <Box flexDirection="row" gap={1} flexWrap="wrap">
            {EVIDENCES.map(ev => (
              <Text key={ev} color={lit.has(ev) ? EVIDENCE[ev].color : t.text[2]} weight={lit.has(ev) ? 'bold' : 'regular'}>
                {EVIDENCE[ev].name}
              </Text>
            ))}
          </Box>
          <Text color="#FFC266">{`oil ${'▮'.repeat(fill)}${'▯'.repeat(10 - fill)}`}</Text>
        </Box>
      </Box>
    )
  })

  // Keep the theme's band last; never hide another plugin's row.
  on('ui.render', { component: 'AbovePromptList' }, ($, e, next) => {
    const mine = e.props.rows.filter(row => row.plugin === $.plugin.name)
    if (mine.length === 0) return next(e)
    const rows = [...e.props.rows.filter(row => row.plugin !== $.plugin.name), ...mine]
    return next({ ...e, props: { ...e.props, rows } })
  })
}
