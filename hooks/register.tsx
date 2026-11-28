import type { Register } from 'claude-code'

import { readConfig } from './config.js'
import { wireEvents } from './events.js'
import { live } from './live.js'
import { wireBackdrop } from './render/backdrop.js'
import { wireBand } from './render/band.js'
import { wireCard } from './render/card.js'
import { wireChrome } from './render/chrome.js'
import { wireMenu } from './render/menu.js'
import { wirePanes } from './render/pane.js'
import { wireQuestion } from './render/question.js'
import { wireRows } from './render/rows.js'
import { wireSpinner } from './render/spinner.js'

// Wiring only: every hook lives in its own module.
export const register: Register = (on, options) => {
  live.cfg = readConfig(options)
  live.isOn = live.cfg.enabled

  wireEvents(on)
  wireBackdrop(on)
  wireBand(on)
  wireSpinner(on)
  wireChrome(on)
  wireRows(on)
  wireCard(on)
  wireQuestion(on)
  wireMenu(on)
  wirePanes(on)
}
