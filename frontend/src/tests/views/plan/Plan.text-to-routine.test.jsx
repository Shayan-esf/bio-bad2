// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { DEF, useStore } from '../../../store/core/useStore.js'
import { _setLangState } from '../../../shared/lib/i18n/i18n-core.js'
import { exerciseNameText } from '../../../shared/lib/i18n/format.js'
import { exOr, registerCustom } from '../../../domains/exercises/lib/exercises.js'
import TextToRoutineTab from '../../../domains/plan/components/text-parser/TextToRoutineTab.jsx'
import {
  MAX_SESSIONS_PER_WEEK, clampSessionCount, spacedDays, trainingDays,
} from '../../../domains/plan/lib/week-schedule.js'

// What the catalogue answers to the note, swapped per test. An empty object is no usable answer at
// all, which is how the device's own table gets its turn.
const server = vi.hoisted(() => ({ parse: {} }))
// The app's exercise chooser: opened for a line the catalogue could not name, for a row whose lift
// is wrong, and now for a lift the person wants to add to the session by hand.
const exercisePicker = vi.hoisted(() => vi.fn(() => ({ close: vi.fn() })))
// The bank page a row's picture opens.
const exerciseDetailSheet = vi.hoisted(() => vi.fn())

vi.mock('../../../shared/api/api.js', () => ({
  api: path => Promise.resolve(path === '/api/exercises/parse-text' ? server.parse : {}),
  beacon: vi.fn(), appBase: () => '/',
}))
vi.mock('../../../app/sheets.jsx', () => ({
  exercisePicker, exerciseDetailSheet, equipmentProfileSheet: vi.fn(), confirmSheet: vi.fn(),
}))

globalThis.IS_REACT_ACT_ENVIRONMENT = true
let host, root

// A server answer of three sessions, each introduced by a counted heading («روز اول…»), which is
// how a written note usually places its days.
const THREE_SESSIONS = () => ({
  ok: true,
  engine: 'catalog-v1',
  routines: [1, 2, 3].map(n => ({
    key: `r${n}`, name: `جلسه ${n}`, sequence: n, weekday: null,
    ex: [{
      id: '0025', nameFa: 'پرس سینه هالتر', nameEn: 'barbell bench press',
      sets: 4, reps: 10, repsMax: null, weight: 50, unit: 'kg', restSec: 60, sec: null,
      mode: 'reps', note: '', confidence: 'high', sourceLine: n, alternatives: [],
    }],
  })),
  unmatchedLines: [],
  stats: { lines: 6, high: 3, low: 0, none: 0, routines: 3, matched: 3 },
  warnings: [],
})

const button = label => Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes(label))
const fullScreen = () => host.querySelector('[aria-label="نگارش تمام‌صفحه متن برنامه"]')

// The same answer, with one lift the test can name: the id is what the row has to resolve against
// the real catalogue.
function oneLift(over = {}) {
  const answer = THREE_SESSIONS()
  answer.routines = [answer.routines[0]]
  answer.routines[0].ex = [{ ...answer.routines[0].ex[0], ...over }]
  answer.stats = { ...answer.stats, routines: 1, high: 1, matched: 1 }
  return answer
}

// A controlled field only takes what the browser's own setter writes, followed by the input event.
function type(area, value) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set
  act(() => {
    setter.call(area, value)
    area.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

function renderTab() { act(() => root.render(<TextToRoutineTab onClose={vi.fn()} />)) }

function openReview(answer) {
  server.parse = answer
  renderTab()
  act(() => button('سینه و جلو بازو').click())
  return act(async () => { button('تحلیل و استخراج حرکات').click() })
}

// The device's own table, which is what reads the note when the server has no answer.
function openLocalReview(text) {
  server.parse = {}
  renderTab()
  type(host.querySelector('textarea'), text)
  return act(async () => { button('تحلیل و استخراج حرکات').click() })
}

beforeEach(() => {
  server.parse = {}
  exercisePicker.mockClear()
  exerciseDetailSheet.mockClear()
  // The day names the schedule line prints are the person's own language.
  _setLangState('fa', null, null, null)
  useStore.setState({ S: JSON.parse(JSON.stringify(DEF)), user: null })
  registerCustom([])
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  registerCustom([])
})

describe('week-schedule: how a written plan is placed on the week', () => {
  it('keeps a sessions-per-week choice inside the week it can mean', () => {
    expect(clampSessionCount(0)).toBe(1)
    expect(clampSessionCount(MAX_SESSIONS_PER_WEEK + 4)).toBe(MAX_SESSIONS_PER_WEEK)
    expect(clampSessionCount('سه')).toBe(1)
    expect(clampSessionCount(4)).toBe(4)
  })

  it('spreads training days from the first day of the Persian week to its last', () => {
    // getDay() numbers: Saturday is 6, so a week read from Saturday is 6,0,1,2,3,4,5.
    expect(spacedDays(1)).toEqual([6])
    expect(spacedDays(2)).toEqual([6, 5])
    expect(spacedDays(3)).toEqual([6, 2, 5])
    expect(spacedDays(4)).toEqual([6, 1, 3, 5])
    expect(spacedDays(7)).toEqual([6, 0, 1, 2, 3, 4, 5])
    expect(new Set(spacedDays(6)).size).toBe(6)   // never two sessions stacked on one day
  })

  it('leaves the note\'s own days alone while the count is the whole note', () => {
    const sessions = [{ sequence: 1 }, { sequence: 2 }, { sequence: 3 }]
    expect(trainingDays(sessions, 3)).toEqual([6, 0, 1])
    // A heading that named its day is answered by that day, not by the spread.
    expect(trainingDays([{ weekday: 3 }, { weekday: 5 }], 2)).toEqual([1, 3])
  })

  it('re-spreads the week the moment the count is smaller than the note', () => {
    const sessions = [{ sequence: 1 }, { sequence: 2 }, { sequence: 3 }]
    expect(trainingDays(sessions, 2)).toEqual([6, 5])
    // …and a count over the note's length is the note again: there is nothing to add to it.
    expect(trainingDays(sessions, 7)).toEqual([6, 0, 1])
  })
})

describe('full-screen note editor', () => {
  it('stays inline when focusing the note box and opens full-screen only when requested', () => {
    renderTab()
    const box = host.querySelector('textarea')
    expect(fullScreen()).toBeNull()

    act(() => box.dispatchEvent(new FocusEvent('focusin', { bubbles: true })))
    expect(fullScreen()).toBeNull()

    act(() => button('تمام‌صفحه').click())
    const wide = fullScreen()
    expect(wide).toBeTruthy()
    expect(wide.querySelector('textarea')).toBeTruthy()
    // The samples stay one tap away inside the editor rather than behind it.
    expect(wide.textContent).toContain('سینه و جلو بازو')
  })

  it('opens from the expand button, keeps what was typed and hands it to the analysis', async () => {
    renderTab()
    act(() => button('تمام‌صفحه').click())
    expect(fullScreen()).toBeTruthy()

    const wide = fullScreen()
    type(wide.querySelector('textarea'), 'اسکوات هالتر ۴ ست ۱۰ تایی با ۶۰ کیلو')
    expect(fullScreen().querySelector('textarea').value).toContain('اسکوات هالتر')

    await act(async () => { button('تحلیل و استخراج حرکات').click() })

    expect(fullScreen()).toBeNull()
    expect(host.textContent).toContain('پیش‌نمایش روتین استخراج‌شده')
  })

  it('goes back to the short box with «بازگشت» and loses nothing', () => {
    renderTab()
    act(() => button('سینه و جلو بازو').click())
    act(() => button('تمام‌صفحه').click())
    expect(fullScreen().querySelector('textarea').value).toContain('پرس سینه با هالتر')

    act(() => button('بازگشت').click())
    expect(fullScreen()).toBeNull()
    expect(host.querySelector('textarea').value).toContain('پرس سینه با هالتر')
  })
})

describe('review step: editing the sessions by hand', () => {
  it('adds a lift the note never mentioned, at the plain starting numbers', async () => {
    await openReview(THREE_SESSIONS())

    act(() => button('افزودن حرکت').click())
    expect(exercisePicker).toHaveBeenCalledWith(expect.any(Function), { title: 'افزودن حرکت به این جلسه' })
    act(() => exercisePicker.mock.calls.at(-1)[0]({ id: '0500', n: 'cable crossover', fa: 'قفسه سینه سیمکش' }))

    expect(host.textContent).toContain('شناسه: 0500')
    expect(host.textContent).toContain('۲ حرکت تشخیص داده شد')

    act(() => button('جایگزینی کل برنامه').click())
    await act(async () => { button('تایید و ذخیره در برنامه').click() })

    const stored = useStore.getState().S.routines.find(r => r.name === 'جلسه 1')
    expect(stored.ex.map(e => e.id)).toEqual(['0025', '0500'])
    expect(stored.ex[1]).toMatchObject({ sets: 3, reps: 10 })
    expect('confidence' in stored.ex[1]).toBe(false)
  })

  it('replaces a lift the catalogue guessed, keeping the numbers the line said', async () => {
    await openReview({
      ...THREE_SESSIONS(),
      routines: [{
        key: 'r1', name: 'سینه', sequence: 1, weekday: null,
        ex: [{
          id: '0031', nameFa: 'جلو بازو هالتر', sets: 4, reps: 8, repsMax: null, weight: 20,
          unit: 'kg', restSec: 60, sec: null, mode: 'reps', note: '', confidence: 'low',
          alternatives: [{ id: '0294', nameFa: 'جلو بازو دمبل' }],
        }],
      }],
    })

    expect(host.textContent).toContain('نیاز به تأیید شما')
    act(() => Array.from(host.querySelectorAll('button')).find(b => b.textContent.trim() === 'جلو بازو دمبل').click())
    expect(host.textContent).toContain('شناسه: 0294')

    act(() => Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('حرکت دیگری انتخاب کنید')).click())
    act(() => exercisePicker.mock.calls.at(-1)[0]({ id: '0031', n: 'barbell curl', fa: 'جلو بازو هالتر' }))
    expect(host.textContent).toContain('شناسه: 0031')
    // correcting the name is not retyping the note
    expect(host.querySelector('input[aria-label="وزنه"]').value).toBe('20')
  })
})

describe('review step: sessions per week', () => {
  it('offers the count only while the whole plan is being rebuilt', async () => {
    await openReview(THREE_SESSIONS())
    expect(host.textContent).not.toContain('جلسات در هفته')

    act(() => button('جایگزینی کل برنامه').click())
    expect(host.textContent).toContain('جلسات در هفته')
    // Three sessions in the note, so three choices — never more than the note has.
    expect(host.querySelectorAll('[aria-label="جلسات در هفته"] button')).toHaveLength(3)
  })

  it('keeps the days the note named when the count is the whole note', async () => {
    await openReview(THREE_SESSIONS())
    act(() => button('جایگزینی کل برنامه').click())

    // «روز اول/دوم/سوم» is شنبه، یکشنبه، دوشنبه.
    expect(host.textContent).toContain('شنبه')
    expect(host.textContent).toContain('یکشنبه')
    expect(host.textContent).toContain('دوشنبه')

    await act(async () => { button('تایید و ذخیره در برنامه').click() })
    const S = useStore.getState().S
    expect(S.routines).toHaveLength(3)
    expect(Object.keys(S.week).map(Number).sort()).toEqual([0, 1, 6])
  })

  it('spreads the week and leaves the rest of the routines unscheduled when the count drops', async () => {
    await openReview(THREE_SESSIONS())
    act(() => button('جایگزینی کل برنامه').click())

    act(() => Array.from(host.querySelectorAll('[aria-label="جلسات در هفته"] button'))
      .find(b => b.textContent.trim() === '۲').click())
    expect(host.textContent).toContain('۱ جلسه در فهرست روتین‌ها می‌مانند')

    await act(async () => { button('تایید و ذخیره در برنامه').click() })

    const S = useStore.getState().S
    // Every session of the note is stored…
    expect(S.routines).toHaveLength(3)
    // …but the week holds two training days, spread from its first day to its last: شنبه و جمعه.
    expect(Object.keys(S.week).map(Number).sort((a, b) => a - b)).toEqual([5, 6])
    expect(S.week[6]).toHaveLength(1)
    expect(S.week[5]).toHaveLength(1)
    const onWeek = Object.values(S.week).flat()
    expect(S.routines.filter(r => onWeek.includes(r.id))).toHaveLength(2)
  })

  it('touches no calendar when the sessions are only appended', async () => {
    useStore.setState(s => ({ S: { ...s.S, week: { 3: ['existing'] } } }))
    await openReview(THREE_SESSIONS())

    await act(async () => { button('تایید و ذخیره در برنامه').click() })

    const S = useStore.getState().S
    expect(S.routines).toHaveLength(3)
    expect(S.week).toEqual({ 3: ['existing'] })
  })
})

describe('the device\'s own table: the note read without the server', () => {
  it('keeps the note\'s days apart and lets the review switch between them', async () => {
    await openLocalReview(`روز اول
پرس سینه دستگاه 4*10
روز دوم
پرس سینه دمبل 4*12`)

    const chips = Array.from(host.querySelectorAll('.chips .chip')).map(c => c.querySelector('span')?.textContent.trim())
    expect(chips).toEqual(['روز اول', 'روز دوم'])
    expect(host.textContent).toContain('شناسه: 0576')
    expect(host.textContent).toContain('جلسه ۱ از ۲')

    act(() => button('روز دوم').click())
    expect(host.textContent).toContain('شناسه: 0289')
    expect(host.textContent).toContain('جلسه ۲ از ۲')
  })

  it('draws a two-lift line as a superset with the reps it wrote for each half', async () => {
    await openLocalReview(`روز اول
پرس سینه دستگاه + پرس نیمه پایین (4*)12+10`)

    expect(host.querySelectorAll('input[aria-label="تکرار"]')).toHaveLength(2)
    const reps = Array.from(host.querySelectorAll('input[aria-label="تکرار"]')).map(i => i.value)
    expect(reps).toEqual(['12', '10'])

    // One card holds both halves of the pair, labelled once, in the order they are performed.
    const groups = host.querySelectorAll('.superset-group')
    expect(groups).toHaveLength(1)
    expect(groups[0].querySelectorAll('input[aria-label="تکرار"]')).toHaveLength(2)
    const pills = Array.from(groups[0].querySelectorAll('span')).filter(s => s.textContent.trim() === 'سوپرست')
    expect(pills).toHaveLength(1)
  })

  it('lets the review add a day of its own and opens it empty', async () => {
    await openLocalReview(`روز اول
پرس سینه دستگاه 4*10`)

    const add = Array.from(host.querySelectorAll('button')).find(b => b.textContent.trim() === 'روز جدید')
    expect(add).toBeTruthy()

    act(() => add.click())

    const chips = Array.from(host.querySelectorAll('.chips .chip')).map(c => c.querySelector('span')?.textContent.trim())
    expect(chips).toEqual(['روز اول', 'روز ۲'])
    // The new day is the one on screen, and it holds nothing yet — the person fills it.
    expect(host.textContent).toContain('هیچ حرکتی در روتین نیست')
  })

  it('offers the closest bank rows for a line it could not name, and takes one in a tap', async () => {
    await openLocalReview(`پرس سینه با هالتر 4*10
پرواز دمبل 3*12`)

    expect(host.textContent).toContain('نزدیک‌ترین‌ها:')
    const suggestion = Array.from(host.querySelectorAll('button')).find(b => b.textContent.trim() === 'پرس سینه با دمبل')
    expect(suggestion).toBeTruthy()

    act(() => suggestion.click())

    expect(host.textContent).toContain('شناسه: 0289')
    // The numbers were read off the line, so the person does not retype them.
    const sets = Array.from(host.querySelectorAll('input[aria-label="ست"]'))
    const reps = Array.from(host.querySelectorAll('input[aria-label="تکرار"]'))
    expect(sets.at(-1).value).toBe('3')
    expect(reps.at(-1).value).toBe('12')
    // A suggestion already named the lift: no second chooser.
    expect(exercisePicker).not.toHaveBeenCalled()
    expect(host.textContent).not.toContain('نزدیک‌ترین‌ها:')
  })
})

describe('review row: the lift the bank was matched to', () => {
  it('shows the bank\'s own drawing beside the row and says which entry it is', async () => {
    await openReview(oneLift())

    const bank = exOr('0025')
    expect(bank.missing).toBeUndefined()
    // The clip the person sees on the exercise page, at the same 50px tile as every list thumb.
    expect(host.querySelector('video.thumb')).toBeTruthy()
    expect(host.textContent).toContain('در بانک حرکات')
    expect(host.textContent).toContain(exerciseNameText(bank))
    // The id stays on the row: it is what a plan file is written with.
    expect(host.textContent).toContain('شناسه: 0025')
  })

  it('opens the bank entry when the picture is tapped', async () => {
    await openReview(oneLift())

    act(() => host.querySelector('video.thumb').closest('button').click())
    expect(exerciseDetailSheet).toHaveBeenCalledWith(expect.objectContaining({ id: '0025' }))
  })

  it('falls back to the still when the person hid the clips', async () => {
    await openReview(oneLift())
    act(() => useStore.setState(s => ({ S: { ...s.S, gifSize: 'off' } })))

    expect(host.querySelector('video.thumb')).toBeNull()
    expect(host.querySelector('img.thumb')).toBeTruthy()
  })

  it('takes a lift of the person\'s own from their media, not from the bank', async () => {
    registerCustom([{ id: 'cqa1', n: 'Owner RDL shell', nameFa: 'ددلیفت خودم', custom: true, bp: 'upper legs', eq: 'barbell', tg: 'gluteal' }])
    await openReview(oneLift({ id: 'cqa1', name: 'ددلیفت خودم' }))

    expect(host.textContent).toContain('حرکت خودتان')
    expect(host.textContent).not.toContain('در بانک حرکات:')
    // Nothing is asked of the CDN for a lift the catalogue never heard of.
    expect(host.querySelector('video.thumb')).toBeNull()
    expect(host.querySelector('.thumb-x')).toBeTruthy()
  })

  it('says out loud when the id it wrote back is not in the bank', async () => {
    await openReview(oneLift({ id: 'zzzz', name: 'حرکت نامعلوم' }))

    expect(host.textContent).toContain('این شناسه در بانک حرکات نیست')
    expect(host.textContent).not.toContain('در بانک حرکات:')
    expect(host.querySelector('video.thumb')).toBeNull()
    // …and there is nothing to open, so no button around the tile.
    expect(host.querySelector('.thumb')?.tagName).toBe('DIV')
  })

  it('shows the new picture the moment the row is settled on another lift', async () => {
    await openReview(oneLift({ id: '0031', name: 'جلو بازو هالتر', confidence: 'low', alternatives: [{ id: '0294', nameFa: 'جلو بازو دمبل' }] }))

    act(() => Array.from(host.querySelectorAll('button')).find(b => b.textContent.trim() === 'جلو بازو دمبل').click())

    expect(host.textContent).toContain('شناسه: 0294')
    expect(host.textContent).toContain(exerciseNameText(exOr('0294')))
    expect(exerciseDetailSheet).not.toHaveBeenCalled()
  })
})
