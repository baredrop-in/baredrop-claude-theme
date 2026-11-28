import { expect, test } from 'claude-code/testing'

import {
  CARD_COOLDOWN_MS,
  createDirector,
  onPrompt,
  onToolEnd,
  onToolStart,
  onTurnEnd,
  type DirectorState,
  type Moment,
} from '../hooks/director.js'
import { holderOf, nameGhost, ownerOf, PROVINCES, stageOf, stormTarget, type Evidence } from '../hooks/map.js'

const call = (s: DirectorState, tool: string, at: number, input: unknown = {}, isError = false): Moment[] => {
  const id = `c${at}`
  return [...onToolStart(s, { id, tool, input }, at), ...onToolEnd(s, { id, tool, input, isError }, at)]
}

test('map: tools go to their gods', async () => {
  expect(ownerOf('Edit')).toBe('aurex')
  expect(ownerOf('Bash')).toBe('titanor')
  expect(ownerOf('mcp__github__search')).toBe('vocaro')
  expect(ownerOf('TodoWrite')).toBe('fidelion')
  expect(ownerOf('Grep')).toBe('herald')
  expect(ownerOf('SomethingNew')).toBe('herald')
  expect(ownerOf('Agent')).toBe('fleet')
})

test('map: god stages at 1, 3 and 5 calls', async () => {
  expect(stageOf(0)).toBe(0)
  expect(stageOf(1)).toBe(1)
  expect(stageOf(2)).toBe(1)
  expect(stageOf(3)).toBe(2)
  expect(stageOf(4)).toBe(2)
  expect(stageOf(5)).toBe(3)
  expect(stageOf(12)).toBe(3)
})

test('map: holder ties go to the latest called', async () => {
  expect(holderOf(['titanor', 'titanor', 'aurex', 'aurex'])).toBe('aurex')
  expect(holderOf(['aurex', 'aurex', 'titanor', 'titanor', 'aurex'])).toBe('aurex')
  expect(holderOf(['aurex', 'titanor', 'titanor', 'aurex'])).toBe('aurex')
  expect(holderOf(['titanor', 'aurex', 'aurex', 'titanor'])).toBe('titanor')
  expect(holderOf(['herald', 'fleet'])).toBe(null)
})

test('director: provinces swear in board order, cards on 1st, every 3rd and 9th', async () => {
  const s = createDirector('singhasan')
  onPrompt(s, 0)
  const todos = Array.from({ length: 9 }, (_, i) => ({ content: `t${i}`, status: 'pending' }))
  call(s, 'TodoWrite', 1, { todos })
  const swears: Moment[] = []
  for (let i = 0; i < 9; i++) {
    const next = todos.map((t, j) => ({ ...t, status: j <= i ? 'completed' : 'pending' }))
    // Far apart in time, so only the province rule decides the card.
    swears.push(...call(s, 'TodoWrite', 100_000 * (i + 1), { todos: next }).filter(m => m.id === 'province-swears'))
  }
  expect(swears.map(m => m.data.province)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8])
  expect(swears.map(m => m.card)).toEqual([true, false, true, false, false, true, false, false, true])
  expect(PROVINCES[0]).toBe('Ironhold')
  expect(PROVINCES[8]).toBe('The Fallen Capital')
})

test('director: a 30-call turn shows at most one card per 20 s', async () => {
  const s = createDirector('singhasan')
  onPrompt(s, 0)
  const tools = ['Read', 'Edit', 'Bash', 'WebSearch', 'TodoWrite', 'Agent', 'Grep', 'Write', 'Bash', 'Edit']
  const cards: Moment[] = []
  // 30 calls, one every 1.5 s: 45 s of work.
  for (let i = 0; i < 30; i++) {
    const at = 1_000 + i * 1_500
    cards.push(...call(s, tools[i % tools.length] ?? 'Read', at).filter(m => m.card))
  }
  for (let i = 1; i < cards.length; i++) {
    expect((cards[i]?.at ?? 0) - (cards[i - 1]?.at ?? 0) >= CARD_COOLDOWN_MS).toBe(true)
  }
  expect(cards.length <= 3).toBe(true)
})

test('director: errors are never capped', async () => {
  const s = createDirector('singhasan')
  onPrompt(s, 0)
  const storms = [...call(s, 'Bash', 100, {}, true), ...call(s, 'Bash', 200, {}, true)].filter(m => m.id === 'storm')
  expect(storms.length).toBe(2)
  expect(storms.every(m => m.card)).toBe(true)
  expect(stormTarget(0, [])).toBe(8)
})

test('director: a god wakes once, then rises on the 5th call in a turn', async () => {
  const s = createDirector('singhasan')
  onPrompt(s, 0)
  const ms = [1, 2, 3, 4, 5].flatMap(i => call(s, 'Bash', i * 100_000)).filter(m => m.id === 'god-wakes')
  expect(ms.length).toBe(2)
  expect(ms[0]?.data.isRise).toBe(undefined)
  expect(ms[1]?.data.isRise).toBe(true)
})

test('director: the ascension needs 9 calls', async () => {
  const s = createDirector('singhasan')
  onPrompt(s, 0)
  for (let i = 0; i < 9; i++) call(s, 'Edit', 1_000 + i)
  const end = onTurnEnd(s, { durationMs: 20_000, isAborted: false, isError: false }, 30_000)
  expect(end.map(m => m.id)).toEqual(['ascension'])
  expect(end[0]?.data.god).toBe('aurex')
})

test('naming: exact match', async () => {
  const seen: Evidence[] = ['frost', 'ash', 'slate', 'frost']
  const n = nameGhost(seen)
  expect(n.kind).toBe('exact')
  expect(n.kind !== 'too-little' ? n.ghost.id : '').toBe('latchling')
})

test('naming: two-match fallback takes the earliest batch', async () => {
  // bell, frost, slate is no ghost; bell+frost: Rimehush (1), Duskrend (2); frost+slate: Latchling (1)...
  const n = nameGhost(['bell', 'frost', 'slate'])
  expect(n.kind).toBe('near')
  expect(n.kind !== 'too-little' ? n.ghost.batch : 0).toBe(1)
  expect(n.kind !== 'too-little' ? n.ghost.id : '').toBe('latchling')
})

test('naming: too little evidence', async () => {
  expect(nameGhost(['bell', 'bell', 'frost']).kind).toBe('too-little')
  expect(nameGhost([]).kind).toBe('too-little')
})

test('hollowmere: the naming fills a journal page once', async () => {
  const s = createDirector('hollowmere')
  onPrompt(s, 0)
  call(s, 'Read', 1)
  call(s, 'Grep', 2)
  call(s, 'Edit', 3)
  const first = onTurnEnd(s, { durationMs: 5_000, isAborted: false, isError: false }, 10)
  expect(first[0]?.data.ghost).toBe('latchling')
  expect(first[0]?.data.isFirstPage).toBe(true)
  onPrompt(s, 100)
  call(s, 'Read', 101)
  call(s, 'Grep', 102)
  call(s, 'Edit', 103)
  const second = onTurnEnd(s, { durationMs: 5_000, isAborted: false, isError: false }, 200_000)
  expect(second[0]?.data.isFirstPage).toBe(false)
  expect(s.pages.latchling?.times).toBe(2)
})

test("director: the desktop app's plan tool swears provinces (items, advance, done, wrap_up)", async () => {
  const s = createDirector('singhasan')
  onPrompt(s, 0)
  const PLAN = 'mcp__ccd_turn__update_plan'
  expect(ownerOf(PLAN)).toBe('fidelion')
  const steps = ['Read the code', 'Fix the bug', 'Run the tests', 'Write the notes']
  call(s, PLAN, 1, { items: steps.map((content, i) => ({ content, status: i === 0 ? 'in_progress' : 'pending' })), scope: 'first_task' })
  expect(s.sworn).toBe(0)
  const a = call(s, PLAN, 100_000, { advance: true }).filter(m => m.id === 'province-swears')
  expect(a.map(m => m.data.title)).toEqual(['Read the code'])
  call(s, PLAN, 200_000, { done: [2], start: 3 })
  expect(s.sworn).toBe(2)
  const w = call(s, 'mcp__ccd_turn__wrap_up', 300_000, { recap: 'done' }).filter(m => m.id === 'province-swears')
  expect(w.map(m => m.data.title)).toEqual(['Run the tests'])
  // A fresh list that repeats a finished step does not swear it twice.
  call(s, PLAN, 400_000, { items: steps.map(content => ({ content, status: 'completed' })), scope: 'continuation' })
  expect(s.sworn).toBe(4)
  expect(s.tasks['Write the notes']).toBe('completed')
})
