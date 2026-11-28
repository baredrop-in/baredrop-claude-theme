import type { On } from 'claude-code'

import { live, realm } from '../live.js'

const quote = (text: string) => text.replace(/^/gm, '> ')

/** Right-click rows: each fills the prompt with a plain request and never sends it. */
export function wireMenu(on: On) {
  on('ui.render', { component: 'ContextMenu' }, ($, e, next) => {
    const r = realm()
    if (!live.isOn || r === null || e.surface !== 'desktop') return next(e)

    const selected = e.props.selection?.text
    const code = e.props.code?.isBlock === true ? e.props.code.text : undefined
    const href = e.props.link?.href
    const subject = selected ?? e.props.code?.text
    if (subject === undefined && href === undefined) return next(e)

    const { Box, Button, Text } = $.ui.resolve(e)
    const fill = (text: string) => $.prompt.fill({ text, mode: 'replace' })
    const words =
      r === 'singhasan'
        ? { explain: 'Ask the Herald to explain this', run: 'Have Titanor run this', refine: 'Have Aurex refine this', read: 'Send Vocaro to read this page' }
        : { explain: 'Hold the lantern to this', run: 'Ring the bell on this', refine: 'Lay salt around this', read: 'Listen at this shell' }

    return (
      <Box flexDirection="column">
        {subject !== undefined && (
          <Button key="explain" onPress={() => fill(`Explain this:\n\n${quote(subject)}\n`)}>
            {words.explain}
          </Button>
        )}
        {code !== undefined && (
          <Button key="run" onPress={() => fill(`Run this and tell me what it does:\n\n\`\`\`\n${code}\n\`\`\`\n`)}>
            {words.run}
          </Button>
        )}
        {subject !== undefined && (
          <Button key="refine" onPress={() => fill(r === 'singhasan' ? `Refine this:\n\n${quote(subject)}\n` : `Review this for risks:\n\n${quote(subject)}\n`)}>
            {words.refine}
            {r === 'hollowmere' && <Text dimColor>review for risks</Text>}
          </Button>
        )}
        {href !== undefined && href.startsWith('https://') && (
          <Button key="read" onPress={() => fill(`Read this page and summarise it: ${href}\n`)}>
            {words.read}
          </Button>
        )}
      </Box>
    )
  })
}
