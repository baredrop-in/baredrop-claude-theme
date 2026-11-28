import { expect, test } from 'claude-code/testing'

import { checkColors } from '../hooks/make-colors.js'
import { THEMES } from '../hooks/themes.js'

for (const id of ['singhasan', 'hollowmere'] as const) {
  test(`colors: checkColors reports nothing for ${id}`, async () => {
    expect(checkColors(THEMES[id].colors)).toEqual([])
  })
}

for (const id of ['singhasan', 'hollowmere', 'starter'] as const) {
  test(`colors: Desktop paints ${id}`, async () => {
    expect(THEMES[id].problems.filter(line => line.startsWith("Desktop won't paint"))).toEqual([])
  })
}
