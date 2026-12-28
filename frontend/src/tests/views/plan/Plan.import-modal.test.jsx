// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { DEF, useStore } from '../../../store/core/useStore.js'
import Plan from '../../../views/plan/Plan.jsx'
import PlanRoutineUpdateNudgeCard from '../../../domains/plan/components/PlanRoutineUpdateNudgeCard.jsx'

// What the catalogue answers to the note, swapped per test. An empty object is what no usable
// answer looks like from the client side, and it is the case the first test runs with.
const server = vi.hoisted(() => ({ parse: {} }))
// The app's own exercise chooser, opened for a row the catalogue guessed and for a line it could
// not name at all. It hands back a sheet handle, so the row can close it after one pick.
const exercisePicker = vi.hoisted(() => vi.fn(() => ({ close: vi.fn() })))

vi.mock('react-router-dom', () => ({ useNavigate: () => vi.fn(), useSearchParams: () => [new URLSearchParams()] }))
vi.mock('../../../app/lib/sound.js', () => ({ beep: vi.fn(), chime: vi.fn(), vibrate: vi.fn(), alertBuzz: vi.fn(), unlock: vi.fn() }))
vi.mock('../../../shared/api/api.js', () => ({
  api: (path) => Promise.resolve(path === '/api/exercises/parse-text' ? server.parse : {}),
  beacon: vi.fn(), appBase: () => '/',
}))
vi.mock('../../../app/sheets.jsx', () => ({
  dayAssignSheet: vi.fn(), starterPlanSheet: vi.fn(), menuSheet: vi.fn(), confirmSheet: vi.fn(),
  planHasRoutines: () => true, exportPlanFile: vi.fn(), printWholePlan: vi.fn(), importPlanFile: vi.fn(),
  exercisePicker, exerciseDetailSheet: vi.fn(),
}))

globalThis.IS_REACT_ACT_ENVIRONMENT = true
let host, root

beforeEach(() => {
  server.parse = {}
  useStore.setState({ S: JSON.parse(JSON.stringify(DEF)), user: null })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

describe('Plan View Import Modal Integration', () => {
  it('renders import and PDF export buttons without the removed Plan options button', () => {
    act(() => root.render(<Plan />))
    const importBtn = host.querySelector('button[title*="درون‌ریزی"]')
    const exportBtn = host.querySelector('button[aria-label*="PDF"]')
    const optionsBtn = host.querySelector('button[aria-label="Plan options"]')
    expect(importBtn).toBeTruthy()
    expect(exportBtn).toBeTruthy()
    expect(optionsBtn).toBeNull()
  })

  it('opens PlanImportModal when clicking import button with text tab default and allows switching to JSON', () => {
    act(() => root.render(<Plan />))
    const importBtn = host.querySelector('button[title*="درون‌ریزی"]')
    act(() => importBtn.click())

    // Modal is portaled to document.body
    expect(document.body.textContent).toContain('درون‌ریزی برنامه تمرینی')
    expect(document.body.textContent).toContain('متن هوشمند / عامیانه')
    expect(document.body.textContent).toContain('متن برنامه تمرینی')

    // Switch to JSON tab
    const jsonTabBtn = Array.from(document.body.querySelectorAll('button')).find(b => b.textContent.includes('فایل پیشرفته JSON'))
    expect(jsonTabBtn).toBeTruthy()
    act(() => jsonTabBtn.click())

    expect(document.body.textContent).toContain('ورزش پیش‌فرض: بدنسازی')
    expect(document.body.textContent).toContain('دانلود بانک شناسه‌ها')
    expect(document.body.textContent).toContain('پیش از شروع: تنظیم تجهیزات')
  })

  it('populates sample text, parses routine, and previews exercises', async () => {
    act(() => root.render(<Plan />))
    const importBtn = host.querySelector('button[title*="درون‌ریزی"]')
    act(() => importBtn.click())

    // Click quick sample chip
    const sampleBtn = Array.from(document.body.querySelectorAll('button')).find(b => b.textContent.includes('سینه و جلو بازو'))
    expect(sampleBtn).toBeTruthy()
    act(() => sampleBtn.click())

    const textarea = document.body.querySelector('textarea')
    expect(textarea.value).toContain('پرس سینه با هالتر')

    // Click "تحلیل و استخراج حرکات" — the note now goes to the server first, so the answer
    // arrives a tick after the click.
    const parseBtn = Array.from(document.body.querySelectorAll('button')).find(b => b.textContent.includes('تحلیل و استخراج حرکات'))
    expect(parseBtn).toBeTruthy()
    await act(async () => { parseBtn.click() })

    // The mocked api() answers {} to everything, which is no routine at all: the preview here is
    // the one the device's own table made, under the note that says so.
    expect(document.body.textContent).toContain('این حرکات را جدول نام‌های داخل برنامه ساخته')
    expect(document.body.textContent).toContain('پیش‌نمایش روتین استخراج‌شده')
    expect(document.body.textContent).toContain('تایید و ذخیره در برنامه')
  })

  it('shows every session the catalogue returned and stores the one plan it makes', async () => {
    // A real answer of POST /api/exercises/parse-text for a note of two days: the first heading
    // counted the day, the second named it.
    server.parse = {
      ok: true,
      engine: 'catalog-v1',
      routines: [
        {
          key: 'r1', name: 'سینه و جلو بازو', sequence: 1, weekday: null,
          ex: [
            { id: '0025', nameFa: 'پرس سینه هالتر', nameEn: 'barbell bench press', sets: 4, reps: 10, repsMax: null, weight: 50, unit: 'kg', restSec: 60, sec: null, mode: 'reps', note: '', confidence: 'high', sourceLine: 1, alternatives: [] },
            { id: '0031', nameFa: 'جلو بازو هالتر', nameEn: 'barbell curl', sets: 4, reps: 10, repsMax: null, weight: null, unit: null, restSec: 60, sec: null, mode: 'reps', note: '', confidence: 'low', sourceLine: 2, alternatives: [{ id: '0294', nameFa: 'جلو بازو دمبل', score: 71 }] },
          ],
        },
        {
          key: 'r2', name: 'پا', sequence: null, weekday: 3,
          ex: [
            { id: '0049', nameFa: 'اسکوات هالتر', nameEn: 'barbell squat', sets: 4, reps: 10, repsMax: null, weight: 60, unit: 'kg', restSec: 60, sec: null, mode: 'reps', note: '', confidence: 'high', sourceLine: 3, alternatives: [] },
          ],
        },
      ],
      unmatchedLines: [{ line: 'یک خط بی‌نام و نشان', index: 4, reason: 'not-found', alternatives: [] }],
      stats: { lines: 5, high: 2, low: 1, none: 1, routines: 2, matched: 3 },
      warnings: [],
    }

    act(() => root.render(<Plan />))
    act(() => host.querySelector('button[title*="درون‌ریزی"]').click())
    act(() => Array.from(document.body.querySelectorAll('button')).find(b => b.textContent.includes('سینه و جلو بازو')).click())
    await act(async () => { Array.from(document.body.querySelectorAll('button')).find(b => b.textContent.includes('تحلیل و استخراج حرکات')).click() })

    // Both sessions are there to look at, and the preview holds the first one.
    const chips = Array.from(document.body.querySelectorAll('.chips .chip')).map(c => c.querySelector('span')?.textContent.trim())
    expect(chips).toEqual(['سینه و جلو بازو', 'پا'])
    expect(document.body.textContent).toContain('پرس سینه هالتر')
    expect(document.body.textContent).not.toContain('اسکوات هالتر')
    // Nothing said the server could not be reached, so no fallback note is on screen.
    expect(document.body.textContent).not.toContain('جدول نام‌های داخل برنامه')

    act(() => Array.from(document.body.querySelectorAll('.chips .chip'))[1].click())
    expect(document.body.textContent).toContain('اسکوات هالتر')

    act(() => Array.from(document.body.querySelectorAll('button')).find(b => b.textContent.includes('جایگزینی کل برنامه')).click())
    await act(async () => { Array.from(document.body.querySelectorAll('button')).find(b => b.textContent.includes('تایید و ذخیره در برنامه')).click() })

    const S = useStore.getState().S
    expect(S.routines).toHaveLength(2)
    const chest = S.routines.find(r => r.name === 'سینه و جلو بازو')
    const legs = S.routines.find(r => r.name === 'پا')
    // The review screen's fields are not part of a plan, and neither is the heading.
    expect(chest.ex[0]).toMatchObject({ id: '0025', sets: 4, reps: 10, weight: 50, restSec: 60 })
    expect('confidence' in chest.ex[0]).toBe(false)
    expect('alternatives' in chest.ex[1]).toBe(false)
    // «روز اول» is Saturday in this app's week; a heading that named دوشنبه (the catalogue's third
    // day) is Monday, which is getDay 1.
    expect(S.week).toEqual({ 6: [chest.id], 1: [legs.id] })
  })

  /* A line whose name the bank does not know is not a warning to read past: it is a lift the
     person wrote down, with numbers that were read correctly. They choose the lift, the numbers
     come with it, and the line leaves the box. */
  it('settles a line the catalogue could not name by hand, keeping the numbers it said', async () => {
    server.parse = {
      ok: true,
      engine: 'catalog-v1',
      routines: [{
        key: 'r1', name: 'سینه', sequence: 1, weekday: null,
        ex: [{ id: '0025', nameFa: 'پرس سینه هالتر', nameEn: 'barbell bench press', sets: 4, reps: 10, repsMax: null, weight: 50, unit: 'kg', restSec: 60, sec: null, mode: 'reps', note: '', confidence: 'high', sourceLine: 1, alternatives: [] }],
      }],
      unmatchedLines: [{
        line: 'حرکت ویژه‌ی من ۴ ست ۸ تایی با ۶۰ کیلو', index: 2, reason: 'not-found',
        prescription: { sets: 4, reps: 8, repsMax: null, weight: 60, unit: 'kg', restSec: 60, sec: null, mode: 'reps' },
        alternatives: [{ id: '0123', nameFa: 'پرس بالا سینه دمبل', score: 44 }],
      }],
      stats: { lines: 3, high: 1, low: 0, none: 1, routines: 1, matched: 1 },
      warnings: [],
    }

    act(() => root.render(<Plan />))
    act(() => host.querySelector('button[title*="درون‌ریزی"]').click())
    act(() => Array.from(document.body.querySelectorAll('button')).find(b => b.textContent.includes('سینه و جلو بازو')).click())
    await act(async () => { Array.from(document.body.querySelectorAll('button')).find(b => b.textContent.includes('تحلیل و استخراج حرکات')).click() })

    const box = 'خطوطی که در کاتالوگ تشخیص داده نشدند'
    expect(document.body.textContent).toContain(box)

    act(() => Array.from(document.body.querySelectorAll('button')).find(b => b.textContent.includes('انتخاب حرکت')).click())
    // opened next to the closest name the catalogue found for that line
    expect(exercisePicker).toHaveBeenCalledWith(expect.any(Function), { title: 'انتخاب حرکت برای این خط', like: '0123' })
    const onPick = exercisePicker.mock.calls.at(-1)[0]

    act(() => onPick({ id: '0123', n: 'incline dumbbell press', fa: 'پرس بالا سینه دمبل' }))
    expect(document.body.textContent).not.toContain(box)
    expect(document.body.textContent).toContain('شناسه: 0123')

    act(() => Array.from(document.body.querySelectorAll('button')).find(b => b.textContent.includes('جایگزینی کل برنامه')).click())
    await act(async () => { Array.from(document.body.querySelectorAll('button')).find(b => b.textContent.includes('تایید و ذخیره در برنامه')).click() })

    const ex = useStore.getState().S.routines[0].ex
    expect(ex.map(e => e.id)).toEqual(['0025', '0123'])
    expect(ex[1]).toMatchObject({ sets: 4, reps: 8, weight: 60, restSec: 60 })
    expect('confidence' in ex[1]).toBe(false)
  })

  /* A row the catalogue answered from a shorthand is a guess, and the preview says so. Two ways to
     settle it: one tap on the other name it found, or the whole catalogue through the picker the
     app already uses. */
  it('lets a guessed exercise be corrected by chip or by the picker', async () => {
    server.parse = {
      ok: true,
      engine: 'catalog-v1',
      routines: [{
        key: 'r1', name: 'سینه', sequence: 1, weekday: null,
        ex: [
          { id: '0031', nameFa: 'جلو بازو هالتر', nameEn: 'barbell curl', sets: 3, reps: 12, repsMax: null, weight: 12, unit: 'kg', restSec: 60, sec: null, mode: 'reps', note: '', confidence: 'low', sourceLine: 2, alternatives: [{ id: '0294', nameFa: 'جلو بازو دمبل', score: 71 }] },
          { id: '0025', nameFa: 'پرس سینه هالتر', nameEn: 'barbell bench press', sets: 4, reps: 10, repsMax: null, weight: 50, unit: 'kg', restSec: 60, sec: null, mode: 'reps', note: '', confidence: 'high', sourceLine: 1, alternatives: [] },
        ],
      }],
      unmatchedLines: [],
      stats: { lines: 2, high: 1, low: 1, none: 0, routines: 1, matched: 2 },
      warnings: [],
    }

    act(() => root.render(<Plan />))
    act(() => host.querySelector('button[title*="درون‌ریزی"]').click())
    act(() => Array.from(document.body.querySelectorAll('button')).find(b => b.textContent.includes('سینه و جلو بازو')).click())
    await act(async () => { Array.from(document.body.querySelectorAll('button')).find(b => b.textContent.includes('تحلیل و استخراج حرکات')).click() })

    expect(document.body.textContent).toContain('نیاز به تأیید شما')

    act(() => Array.from(document.body.querySelectorAll('button')).find(b => b.textContent.trim() === 'جلو بازو دمبل').click())
    expect(document.body.textContent).not.toContain('نیاز به تأیید شما')
    expect(document.body.textContent).toContain('شناسه: 0294')

    exercisePicker.mockClear()
    act(() => Array.from(document.body.querySelectorAll('button')).find(b => b.textContent.includes('حرکت دیگری انتخاب کنید')).click())
    // seeded on the lift the row holds now, not on the one the matcher first guessed
    expect(exercisePicker).toHaveBeenCalledTimes(1)
    expect(exercisePicker).toHaveBeenCalledWith(expect.any(Function), { title: 'انتخاب حرکت', like: '0294' })
    act(() => exercisePicker.mock.calls[0][0]({ id: '0500', n: 'cable crossover', fa: 'قفسه سینه سیمکش' }))
    expect(document.body.textContent).toContain('شناسه: 0500')

    act(() => Array.from(document.body.querySelectorAll('button')).find(b => b.textContent.includes('جایگزینی کل برنامه')).click())
    await act(async () => { Array.from(document.body.querySelectorAll('button')).find(b => b.textContent.includes('تایید و ذخیره در برنامه')).click() })

    const ex = useStore.getState().S.routines[0].ex
    expect(ex.map(e => e.id)).toEqual(['0500', '0025'])
    // correcting the name is not retyping the note: the numbers the line said are still the numbers
    expect(ex[0]).toMatchObject({ sets: 3, reps: 12, weight: 12 })
  })

  it('renders empty-state CTA nudge card when user has no routines and opens modal on click', () => {
    // PlanRoutineUpdateNudgeCard is currently commented out in Plan.jsx; mount it directly to keep it verified.
    const onOpenImport = vi.fn()
    act(() => root.render(
      <PlanRoutineUpdateNudgeCard
        S={{ ...JSON.parse(JSON.stringify(DEF)), routines: [] }}
        user={null}
        onOpenImport={onOpenImport}
      />
    ))

    expect(host.textContent).toContain('هنوز برنامه تمرینی ثبت نکرده‌اید؟')
    const ctaBtn = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('ساخت برنامه از روی متن'))
    expect(ctaBtn).toBeTruthy()
    act(() => ctaBtn.click())

    expect(onOpenImport).toHaveBeenCalledTimes(1)
  })

  it('renders 2-week update prompt for dev/admin user even when user has routines', () => {
    act(() => root.render(
      <PlanRoutineUpdateNudgeCard
        S={{
          ...JSON.parse(JSON.stringify(DEF)),
          routines: [{ id: 'r1', name: 'سینه', ex: [] }]
        }}
        user={{ isAdmin: true }}
        onOpenImport={vi.fn()}
      />
    ))

    expect(host.textContent).toContain('پیشنهاد تغییر دوره تمرینی')
    expect(host.textContent).toContain('به‌روزرسانی سریع با متن')
  })
})
