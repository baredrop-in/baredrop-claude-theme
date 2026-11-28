import { atom, read } from 'claude-code'
import type { On } from 'claude-code'

import { ghostSvg } from '../cast/index.js'
import { EVIDENCE, GOD } from '../copy.js'
import { provinceStates, rankName } from '../director.js'
import { live } from '../live.js'
import { GHOSTS, GODS, PROVINCES, ghostById } from '../map.js'
import { THEMES } from '../themes.js'

// The same journal value live.ts writes; the state scan wants it declared in the file that reads it.
const journalAtom = atom({ plugin: 'baredrop-themes', key: 'journal' } as const, { pages: {}, lastNamed: null }, { shape: 'journal-1' })

export const CHRONICLE = 'chronicle'
export const JOURNAL = 'journal'

const date = (ms: number) => new Date(ms).toISOString().slice(0, 10)

/** The Chronicle (Singhasan) and the Ghost Journal (Hollowmere), each with a widget form. */
export function wirePanes(on: On) {
  on('ui.render', { component: 'Pane', requestId: CHRONICLE }, ($, e) => {
    const els = $.ui.resolve(e)
    const { Box, Text } = els
    const t = THEMES.singhasan.ink
    const d = live.dir
    const counts = d.turn.counts

    if (e.props.placement === 'widget') {
      return (
        <Box flexDirection="row" gap={1} backgroundColor={t.surface[1]} paddingX={1}>
          {GODS.map(g => (
            <Text key={g} color={counts[g] > 0 ? GOD[g].colors.main : t.text[2]}>
              {counts[g] >= 5 ? '◆' : counts[g] > 0 ? '◈' : '◇'}
            </Text>
          ))}
          <Text color={t.heading} weight="bold">{`${d.sworn}/9`}</Text>
        </Box>
      )
    }

    const provinces = provinceStates(d)
    const turns = d.history.slice(-8).reverse()
    return (
      <Box flexDirection="column" gap={1} backgroundColor={t.surface[1]} paddingX={1}>
        <Text color={t.heading} weight="bold">
          THE CHRONICLE
        </Text>
        <Text color={t.text[1]}>This turn</Text>
        {GODS.map(g => (
          <Text key={`now-${g}`} color={GOD[g].colors.main}>{`${GOD[g].name.padEnd(9)} ${'■'.repeat(Math.min(20, counts[g]))} ${counts[g]}`}</Text>
        ))}
        <Text color={t.text[1]}>{`Provinces · ${d.sworn} of 9 sworn`}</Text>
        {PROVINCES.map((p, i) => (
          <Text key={`p-${i}`} color={provinces[i] === 'sworn' ? '#FFC21A' : provinces[i] === 'cracked' ? '#FF7A6B' : t.text[2]}>
            {`${provinces[i] === 'open' ? '◇' : '◆'} ${p}${provinces[i] === 'cracked' ? ' · cracked' : ''}`}
          </Text>
        ))}
        <Text color={t.text[1]}>Past turns</Text>
        {turns.length === 0 && <Text color={t.text[2]}>No turn has ended yet.</Text>}
        {turns.map((h, i) => (
          <Text key={`h-${i}`} color={t.text[0]}>
            {`${h.holder === null ? 'The Herald' : GOD[h.holder].name} held · ${GODS.map(g => `${GOD[g].name[0]}${h.counts[g]}`).join(' ')} · ${h.sworn}/9${h.cracked > 0 ? ` · ${h.cracked} cracked` : ''}`}
          </Text>
        ))}
      </Box>
    )
  })

  on('ui.render', { component: 'Pane', requestId: JOURNAL }, async ($, e) => {
    const els = $.ui.resolve(e)
    const { Box, Text } = els
    const Svg = 'Svg' in els ? els.Svg : undefined
    const t = THEMES.hollowmere.ink
    const journal = await read($, journalAtom)
    const pages = journal.pages
    const n = Object.keys(pages).length
    const latest = journal.lastNamed === null ? undefined : ghostById(journal.lastNamed)
    const bone = '#D8D2C0'

    if (e.props.placement === 'widget') {
      return (
        <Box flexDirection="row" gap={1} alignItems="center" backgroundColor={t.surface[1]} paddingX={1}>
          {Svg !== undefined && latest !== undefined && <Svg source={ghostSvg(latest.id) ?? ''} alt={latest.name} height={40} />}
          <Text color={t.heading} weight="bold">{`${latest?.name ?? 'No ghost yet'} · ${n}/24`}</Text>
        </Box>
      )
    }

    return (
      <Box flexDirection="column" gap={1} backgroundColor="#1A1A16" paddingX={1}>
        <Text color={bone} weight="bold">{`THE GHOST JOURNAL · ${n}/24 · ${rankName(n)}`}</Text>
        {latest !== undefined && (
          <Box flexDirection="row" gap={2} alignItems="center">
            {Svg !== undefined && <Svg source={ghostSvg(latest.id) ?? ''} alt={latest.name} height={120} />}
            <Box flexDirection="column">
              <Text color={bone} weight="bold">
                {latest.name}
              </Text>
              <Text color="#BFC9C6">{latest.evidences.map(ev => EVIDENCE[ev].name).join(' · ')}</Text>
              <Text color="#93A09C">{`First bound ${date(pages[latest.id]?.first ?? 0)} · bound ${pages[latest.id]?.times ?? 0}×`}</Text>
            </Box>
          </Box>
        )}
        {GHOSTS.map(g => {
          const page = pages[g.id]
          return (
            <Text key={g.id} color={page === undefined ? '#5A6577' : bone}>
              {page === undefined ? `◇ ${'·'.repeat(g.name.length)}  batch ${g.batch}` : `◆ ${g.name} · ${g.evidences.map(ev => EVIDENCE[ev].name).join(', ')} · first ${date(page.first)} · ${page.times}×`}
            </Text>
          )
        })}
      </Box>
    )
  })
}
