// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CoachProgramBankSection from './CoachProgramBankSection.jsx'
import { STARTER_SPLITS } from './data/starter-splits.js'
import { getRoutineBankCatalog } from '../../../workout/lib/trial-plan.js'
import { SPORTS_DIET_PRESETS } from '../../../nutrition/lib/diet/sports-diet-presets.js'

// The admin catalog fetch is its own concern; keep these UI tests off the network.
vi.mock('./hooks/usePublicBundles.js', () => ({
  usePublicBundles: () => ({ bundles: [], loading: false, offline: false }),
}))

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root

beforeEach(() => {
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.restoreAllMocks()
})

const sampleTrainees = [
  {
    id: 'tr_1',
    name: 'سهراب مرادی',
    split: 'PPL',
    workoutDays: [],
    nutrition: {},
  },
]

function renderBank(props = {}) {
  act(() => {
    root.render(
      <CoachProgramBankSection
        traineesList={sampleTrainees}
        starterSplits={STARTER_SPLITS}
        {...props}
      />
    )
  })
}

function buttonByText(text) {
  return Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes(text))
}

function setInputValue(input, value) {
  const setValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
  act(() => {
    setValue.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

const bankRoutine = {
  id: 'cbank_own_1',
  kind: 'workout',
  title: 'الگوی سهراب',
  subtitle: 'حجم خشک مربی',
  payload: { days: [{ title: 'روز ۱: بالاتنه', exercises: [] }], split: 'الگوی سهراب' },
}

describe('CoachProgramBankSection per-kind pages', () => {
  it('renders the workout bank with its own header and only the routines tab', () => {
    renderBank({ bankKind: 'workout' })

    expect(host.textContent).toContain('بانک برنامه تمرینی')
    expect(host.textContent).toContain('بانک برنامه‌ها و اسپلیت‌های تمرینی مربی')
    expect(host.textContent).toContain('پوش / پول / لگز ۵ روزه تخصصی (PPL)')
    expect(host.textContent).not.toContain('پکیج‌های جامع ۳۶۰ درجه (تمرین + رژیم + مکمل)')
    expect(host.textContent).not.toContain('بانک الگوهای رژیم ورزشی و تغذیه مربی')
    expect(host.textContent).not.toContain('استک‌های تخصصی مکمل‌های ورزشی بیوپاد')
  })

  it('falls back to the workout bank when bankKind is omitted or unknown', () => {
    renderBank()
    expect(host.textContent).toContain('بانک برنامه تمرینی')

    act(() => root.unmount())
    root = createRoot(host)
    renderBank({ bankKind: 'mystery_bank' })
    expect(host.textContent).toContain('بانک برنامه تمرینی')
  })

  it('renders the diet bank without the routine designer action', () => {
    renderBank({ bankKind: 'diet' })

    expect(host.textContent).toContain('بانک رژیم')
    expect(host.textContent).toContain('بانک الگوهای رژیم ورزشی و تغذیه مربی')
    expect(host.textContent).not.toContain('طراحی روتین تمرینی جدید')
    expect(host.textContent).not.toContain('بانک برنامه‌ها و اسپلیت‌های تمرینی مربی')
  })

  it('renders the supplement bank with its stacks tab', () => {
    renderBank({ bankKind: 'supplement' })

    expect(host.textContent).toContain('بانک مکمل')
    expect(host.textContent).toContain('استک‌های تخصصی مکمل‌های ورزشی بیوپاد')
    expect(host.textContent).not.toContain('بانک الگوهای رژیم ورزشی و تغذیه مربی')
  })

  it('opens the routine designer only from the workout bank', () => {
    renderBank({ bankKind: 'workout' })

    act(() => buttonByText('طراحی روتین تمرینی جدید').click())
    expect(host.textContent).toContain('ذخیره در بانک روتین‌ها')
  })

  it('switches the bundles page between the 360 bundles and the comparison engine', () => {
    renderBank({ bankKind: 'bundle' })

    expect(host.textContent).toContain('پکیج ۳۶۰ درجه و مقایسه')
    expect(host.textContent).toContain('پکیج‌های جامع ۳۶۰ درجه (تمرین + رژیم + مکمل)')
    expect(host.textContent).not.toContain('مقایسه دو شاگرد با هم')

    act(() => buttonByText('مقایسه هوشمند برنامه‌ها').click())

    expect(host.textContent).toContain('مقایسه دو شاگرد با هم')
    expect(host.textContent).not.toContain('پکیج‌های جامع ۳۶۰ درجه (تمرین + رژیم + مکمل)')
  })

  it('filters the diet bank through its own search box', () => {
    renderBank({ bankKind: 'diet' })
    const input = host.querySelector('input[type="text"]')

    setInputValue(input, 'چاقی')

    expect(host.querySelector('input[type="text"]').value).toBe('چاقی')
    expect(buttonByText('✕')).toBeTruthy()
  })
})

describe('the coach’s own bank records', () => {
  it('lists bank workout records as the coach’s own routines', () => {
    renderBank({ bankKind: 'workout', coachWorkoutBank: [bankRoutine] })

    expect(host.textContent).toContain('الگوی سهراب')
    expect(host.textContent).toContain('حجم خشک مربی')
    expect(host.querySelector('[title="حذف از بانک"]')).toBeTruthy()
  })

  it('deletes through the bank callback, not device storage', () => {
    const onDeleteFromBank = vi.fn()
    renderBank({ bankKind: 'workout', coachWorkoutBank: [bankRoutine], onDeleteFromBank })

    act(() => host.querySelector('[title="حذف از بانک"]').click())

    expect(onDeleteFromBank).toHaveBeenCalledWith('cbank_own_1')
  })

  it('ignores the legacy device-only routine key', () => {
    localStorage.setItem(
      'biopad_coach_custom_routines',
      JSON.stringify([{ id: 'custom_split_9', title: 'الگوی قدیمی ذخیره‌شده روی دستگاه', days: [] }])
    )
    renderBank({ bankKind: 'workout' })

    expect(host.textContent).not.toContain('الگوی قدیمی ذخیره‌شده روی دستگاه')
    localStorage.removeItem('biopad_coach_custom_routines')
  })

  it('saves a designed routine through the bank callback', () => {
    const onSaveToBank = vi.fn()
    renderBank({ bankKind: 'workout', onSaveToBank })

    act(() => buttonByText('طراحی روتین تمرینی جدید').click())
    setInputValue(host.querySelector('input[placeholder^="مثال:"]'), 'اسپلیت آزمایشی مربی')
    act(() => host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })))

    expect(onSaveToBank).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'workout', title: 'اسپلیت آزمایشی مربی', source: 'custom' })
    )
  })
})

const editableRoutine = {
  id: 'cbank_edit_1',
  kind: 'workout',
  title: 'الگوی قابل ویرایش',
  subtitle: 'توضیح اصلی',
  payload: {
    split: 'الگوی قابل ویرایش',
    days: [
      {
        dayId: 'd_edit_1',
        title: 'روز ۱: بالاتنه',
        targetMuscles: 'سینه',
        exercises: [{ id: '0025', name: 'پرس سینه با هالتر', sets: 4, reps: '8-10' }],
      },
    ],
  },
}

function setSelectValue(select, value) {
  const setValue = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set
  act(() => {
    setValue.call(select, value)
    select.dispatchEvent(new Event('change', { bubbles: true }))
  })
}

function submitDesigner() {
  act(() => host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })))
}

describe('custom routine lifecycle: edit, duplicate, undo', () => {
  it('edits an existing record in place instead of creating a new one', () => {
    const onSaveToBank = vi.fn()
    const onUpdateBankItem = vi.fn()
    renderBank({
      bankKind: 'workout',
      coachWorkoutBank: [editableRoutine],
      onSaveToBank,
      onUpdateBankItem,
    })

    act(() => host.querySelector('[title="ویرایش الگو"]').click())
    const titleInput = host.querySelector('input[placeholder^="مثال:"]')
    expect(titleInput.value).toBe('الگوی قابل ویرایش')
    expect(host.textContent).toContain('ذخیره تغییرات الگو')

    setInputValue(titleInput, 'الگوی ویرایش‌شده مربی')
    submitDesigner()

    expect(onUpdateBankItem).toHaveBeenCalledWith(
      'cbank_edit_1',
      expect.objectContaining({ title: 'الگوی ویرایش‌شده مربی' })
    )
    expect(onSaveToBank).not.toHaveBeenCalled()
  })

  it('duplicates a record as a new pre-filled draft', () => {
    const onSaveToBank = vi.fn()
    const onUpdateBankItem = vi.fn()
    renderBank({
      bankKind: 'workout',
      coachWorkoutBank: [editableRoutine],
      onSaveToBank,
      onUpdateBankItem,
    })

    act(() => host.querySelector('[title="تکثیر الگو"]').click())
    const titleInput = host.querySelector('input[placeholder^="مثال:"]')
    expect(titleInput.value).toBe('الگوی قابل ویرایش (کپی)')
    expect(host.textContent).toContain('ذخیره در بانک روتین‌ها')

    submitDesigner()

    expect(onSaveToBank).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'workout', title: 'الگوی قابل ویرایش (کپی)' })
    )
    expect(onUpdateBankItem).not.toHaveBeenCalled()
  })

  it('offers undo after delete and restores the record through the save callback', () => {
    const onSaveToBank = vi.fn()
    const onDeleteFromBank = vi.fn()
    renderBank({
      bankKind: 'workout',
      coachWorkoutBank: [bankRoutine],
      onSaveToBank,
      onDeleteFromBank,
    })

    act(() => host.querySelector('[title="حذف از بانک"]').click())
    expect(onDeleteFromBank).toHaveBeenCalledWith('cbank_own_1')
    expect(buttonByText('بازگردانی')).toBeTruthy()

    act(() => buttonByText('بازگردانی').click())
    expect(onSaveToBank).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'الگوی سهراب', payload: bankRoutine.payload })
    )
    expect(buttonByText('بازگردانی')).toBeFalsy()
  })
})

describe('bank sorting and bulk assign', () => {
  it('sorts the diet bank by calories through the header select', () => {
    renderBank({ bankKind: 'diet' })
    const select = host.querySelector('select[aria-label="مرتب‌سازی نتایج"]')
    expect(select).toBeTruthy()

    setSelectValue(select, 'kcalAsc')

    const lowest = [...SPORTS_DIET_PRESETS].sort((a, b) => (a.targetKcalAvg || 0) - (b.targetKcalAvg || 0))[0]
    const firstCardTitle = host.querySelector('article h4')
    expect(firstCardTitle.textContent).toBe(lowest.nameFa)
  })

  it('applies a plan to every selected trainee without leaving the bank', () => {
    const onApplyWorkoutPlan = vi.fn()
    const onOpenTraineeDossier = vi.fn()
    const toast = vi.fn()
    renderBank({
      bankKind: 'workout',
      traineesList: [
        { id: 'tr_1', name: 'سهراب مرادی', split: 'PPL', workoutDays: [], nutrition: {} },
        { id: 'tr_2', name: 'آرش کریمی', split: 'Upper/Lower', workoutDays: [], nutrition: {} },
      ],
      onApplyWorkoutPlan,
      onOpenTraineeDossier,
      toast,
    })

    act(() => buttonByText('اعمال به شاگرد').click())
    act(() => buttonByText('انتخاب همه').click())
    const confirm = buttonByText('اعمال روی ۲ شاگرد')
    expect(confirm).toBeTruthy()

    act(() => confirm.click())

    expect(onApplyWorkoutPlan).toHaveBeenCalledTimes(2)
    expect(onApplyWorkoutPlan).toHaveBeenCalledWith('tr_1', expect.any(Array), expect.any(String))
    expect(onApplyWorkoutPlan).toHaveBeenCalledWith('tr_2', expect.any(Array), expect.any(String))
    expect(onOpenTraineeDossier).not.toHaveBeenCalled()
    expect(toast).toHaveBeenCalledWith(expect.stringContaining('۲ شاگرد'))
    expect(buttonByText('انتخاب همه')).toBeFalsy()
  })
})

describe('designer authoring tools', () => {
  it('loads a starter split as a draft, duplicates a day and reorders exercises', () => {
    renderBank({ bankKind: 'workout' })

    act(() => buttonByText('طراحی روتین تمرینی جدید').click())
    const templateSelect = host.querySelector('#starter-template')
    expect(templateSelect).toBeTruthy()

    setSelectValue(templateSelect, 'split_ppl_5d')
    expect(host.querySelector('input[placeholder^="مثال:"]').value).toBe(
      'پوش / پول / لگز ۵ روزه تخصصی (PPL)'
    )
    expect(host.textContent).toContain('۵ روز')

    act(() => buttonByText('تکثیر روز').click())
    expect(host.textContent).toContain('۶ روز')
    expect(host.textContent).toContain('روز ۲ از ۶')

    act(() => host.querySelector('[aria-label="انتقال این روز به قبل"]').click())
    expect(host.textContent).toContain('روز ۱ از ۶')

    const before = host.textContent.indexOf('پرس سینه با هالتر')
    const second = host.textContent.indexOf('پرس بالا سینه با دمبل')
    expect(before).toBeGreaterThan(-1)
    expect(second).toBeGreaterThan(before)

    act(() => host.querySelector('[aria-label="جابجایی پرس سینه با هالتر به پایین"]').click())
    expect(host.textContent.indexOf('پرس بالا سینه با دمبل')).toBeLessThan(
      host.textContent.indexOf('پرس سینه با هالتر')
    )
  })
})

const bankDiet = {
  id: 'cbank_diet_1',
  kind: 'diet',
  title: 'رژیم سهراب',
  subtitle: 'حجم خشک مربی',
  payload: {
    badgeFa: 'حجم خشک',
    tag: 'hypertrophy',
    descriptionFa: 'پروتکل اختصاصی مربی',
    targetKcalAvg: 2500,
    proteinAvg: 180,
    carbsAvg: 260,
    fatAvg: 70,
    meals: {
      breakfast: [{ id: 'f1', name: 'تخم مرغ آب‌پز', amount: '۳ عدد', kcal: 210, protein: 18, carbs: 2, fat: 14 }],
      lunch: [],
      dinner: [],
      snack: [],
    },
  },
}

const bankStack = {
  id: 'cbank_stack_1',
  kind: 'supplement',
  title: 'استک سهراب',
  subtitle: 'ریکاوری مربی',
  payload: {
    desc: 'گلوتامین + کراتین',
    target: 'ریکاوری و حجم',
    supplements: [{ name: 'کراتین مونوهیدرات', dosage: '۵ گرم', timing: 'بعد تمرین', method: 'با آب' }],
  },
}

function buttonsByText(text) {
  return Array.from(host.querySelectorAll('button')).filter(b => b.textContent.includes(text))
}

describe('diet bank: public admin source + coach customs', () => {
  it('opens the full-screen diet designer from the add button and saves a custom diet', () => {
    const onSaveToBank = vi.fn()
    renderBank({ bankKind: 'diet', onSaveToBank })

    act(() => buttonByText('طراحی رژیم غذایی جدید').click())
    expect(host.textContent).toContain('ذخیره در بانک رژیم‌ها')
    expect(host.textContent).toContain('شناسنامه رژیم')

    setInputValue(host.querySelector('#diet-title'), 'رژیم آزمایشی مربی')
    act(() => buttonsByText('افزودن ماده غذایی')[0].click())
    setInputValue(host.querySelector('[aria-label="نام ماده غذایی صبحانه 1"]'), 'سینه مرغ گریل‌شده')
    submitDesigner()

    expect(onSaveToBank).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: 'diet',
        title: 'رژیم آزمایشی مربی',
        source: 'custom',
        payload: expect.objectContaining({ targetKcalAvg: 2200 }),
      })
    )
    const saved = onSaveToBank.mock.calls[0][0]
    expect(saved.payload.meals.breakfast[0].name).toBe('سینه مرغ گریل‌شده')
  })

  it('blocks an empty diet draft with a visible validation error', () => {
    const onSaveToBank = vi.fn()
    renderBank({ bankKind: 'diet', onSaveToBank })

    act(() => buttonByText('طراحی رژیم غذایی جدید').click())
    submitDesigner()

    expect(host.querySelector('[role="alert"]').textContent).toContain('نام رژیم را وارد کنید')
    expect(onSaveToBank).not.toHaveBeenCalled()
  })

  it('loads a shipped preset as the designer draft', () => {
    renderBank({ bankKind: 'diet' })

    act(() => buttonByText('طراحی رژیم غذایی جدید').click())
    setSelectValue(host.querySelector('#diet-template'), SPORTS_DIET_PRESETS[0].id)

    expect(host.querySelector('#diet-title').value).toBe(SPORTS_DIET_PRESETS[0].nameFa)
    expect(host.querySelector('#diet-macro-targetKcalAvg').value).toBe(String(SPORTS_DIET_PRESETS[0].targetKcalAvg))
  })

  it('lists coach diet records with the custom badge and edits them in place', () => {
    const onSaveToBank = vi.fn()
    const onUpdateBankItem = vi.fn()
    renderBank({ bankKind: 'diet', coachDietBank: [bankDiet], onSaveToBank, onUpdateBankItem })

    expect(host.textContent).toContain('رژیم سهراب')
    expect(host.textContent).toContain('اختصاصی مربی')
    expect(host.textContent).toContain('عمومی · ادمین')

    act(() => host.querySelector('[title="ویرایش رژیم"]').click())
    expect(host.querySelector('#diet-title').value).toBe('رژیم سهراب')
    expect(host.textContent).toContain('ذخیره تغییرات رژیم')

    setInputValue(host.querySelector('#diet-title'), 'رژیم ویرایش‌شده مربی')
    submitDesigner()

    expect(onUpdateBankItem).toHaveBeenCalledWith(
      'cbank_diet_1',
      expect.objectContaining({ title: 'رژیم ویرایش‌شده مربی' })
    )
    expect(onSaveToBank).not.toHaveBeenCalled()
  })

  it('duplicates a custom diet as a new pre-filled draft', () => {
    const onSaveToBank = vi.fn()
    const onUpdateBankItem = vi.fn()
    renderBank({ bankKind: 'diet', coachDietBank: [bankDiet], onSaveToBank, onUpdateBankItem })

    act(() => host.querySelector('[title="تکثیر رژیم"]').click())
    expect(host.querySelector('#diet-title').value).toBe('رژیم سهراب (کپی)')
    submitDesigner()

    expect(onSaveToBank).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'diet', title: 'رژیم سهراب (کپی)' })
    )
    expect(onUpdateBankItem).not.toHaveBeenCalled()
  })

  it('deletes a custom diet and restores it through undo with its kind intact', () => {
    const onSaveToBank = vi.fn()
    const onDeleteFromBank = vi.fn()
    renderBank({ bankKind: 'diet', coachDietBank: [bankDiet], onSaveToBank, onDeleteFromBank })

    act(() => host.querySelector('[title="حذف از بانک"]').click())
    expect(onDeleteFromBank).toHaveBeenCalledWith('cbank_diet_1')
    expect(buttonByText('بازگردانی')).toBeTruthy()

    act(() => buttonByText('بازگردانی').click())
    expect(onSaveToBank).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'diet', title: 'رژیم سهراب', payload: bankDiet.payload })
    )
  })

  it('filters between the public admin bank and the coach customs', () => {
    renderBank({ bankKind: 'diet', coachDietBank: [bankDiet] })
    const publicName = SPORTS_DIET_PRESETS[0].nameFa
    expect(host.textContent).toContain('رژیم سهراب')
    expect(host.textContent).toContain(publicName)

    act(() => buttonByText('اختصاصی مربی').click())
    expect(host.textContent).toContain('رژیم سهراب')
    expect(host.textContent).not.toContain(publicName)

    act(() => buttonByText('بانک عمومی ادمین').click())
    expect(host.textContent).not.toContain('رژیم سهراب')
    expect(host.textContent).toContain(publicName)
  })

  it('previews the 7-day plan of a custom diet from its mapped meals', () => {
    renderBank({ bankKind: 'diet', coachDietBank: [bankDiet] })

    act(() => buttonsByText('برنامه ۷ روزه')[0].click())

    expect(host.textContent).toContain('تخم مرغ آب‌پز')
    expect(host.textContent).toContain('پروتکل اختصاصی مربی')
    expect(host.textContent).not.toContain('پیش‌نمایش هفت‌روزه برای این الگو در دسترس نیست')
  })

  it('assigns a custom diet to a trainee through the assign modal', () => {
    const onApplyDietPlan = vi.fn()
    renderBank({ bankKind: 'diet', coachDietBank: [bankDiet], onApplyDietPlan })

    act(() => buttonsByText('اعمال رژیم روی شاگرد')[0].click())
    act(() => buttonByText('تایید و اعمال روی پرونده').click())

    expect(onApplyDietPlan).toHaveBeenCalledWith(
      'tr_1',
      expect.objectContaining({ targetCalories: 2500, proteinGrams: 180, title: 'رژیم سهراب' })
    )
  })
})

describe('supplement bank: public admin source + coach customs', () => {
  it('opens the stack designer from the add button and saves a manual stack', () => {    const onSaveToBank = vi.fn()
    renderBank({ bankKind: 'supplement', onSaveToBank })

    act(() => buttonByText('طراحی استک مکمل جدید').click())
    expect(host.textContent).toContain('ذخیره در بانک مکمل‌ها')

    setInputValue(host.querySelector('#stack-title'), 'استک آزمایشی مربی')
    act(() => buttonByText('مکمل دستی').click())
    setInputValue(host.querySelector('[aria-label="نام مکمل 1"]'), 'گلوتامین')
    submitDesigner()

    expect(onSaveToBank).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'supplement', title: 'استک آزمایشی مربی', source: 'custom' })
    )
    const saved = onSaveToBank.mock.calls[0][0]
    expect(saved.payload.supplements[0].name).toBe('گلوتامین')
  })

  it('adds a catalog supplement with its default dose and timing', () => {
    renderBank({ bankKind: 'supplement' })

    act(() => buttonByText('طراحی استک مکمل جدید').click())
    setInputValue(host.querySelector('#supplement-search'), 'کراتین')
    const result = buttonsByText('کراتین')[0]
    expect(result).toBeTruthy()
    act(() => result.click())

    expect(host.querySelector('[aria-label="نام مکمل 1"]').value).toContain('کراتین')
    expect(host.querySelector('[aria-label="دوز کراتین"]').value).toBe('۵ گرم')
  })

  it('blocks an empty stack draft with a visible validation error', () => {
    const onSaveToBank = vi.fn()
    renderBank({ bankKind: 'supplement', onSaveToBank })

    act(() => buttonByText('طراحی استک مکمل جدید').click())
    submitDesigner()

    expect(host.querySelector('[role="alert"]').textContent).toContain('نام استک را وارد کنید')
    expect(onSaveToBank).not.toHaveBeenCalled()
  })

  it('lists coach stacks with lifecycle actions and edits in place', () => {
    const onSaveToBank = vi.fn()
    const onUpdateBankItem = vi.fn()
    renderBank({ bankKind: 'supplement', coachSupplementBank: [bankStack], onSaveToBank, onUpdateBankItem })

    expect(host.textContent).toContain('استک سهراب')
    expect(host.textContent).toContain('اختصاصی مربی')
    expect(host.textContent).toContain('عمومی · ادمین')

    act(() => host.querySelector('[title="ویرایش استک"]').click())
    expect(host.querySelector('#stack-title').value).toBe('استک سهراب')
    expect(host.textContent).toContain('ذخیره تغییرات استک')

    setInputValue(host.querySelector('#stack-title'), 'استک ویرایش‌شده مربی')
    submitDesigner()

    expect(onUpdateBankItem).toHaveBeenCalledWith(
      'cbank_stack_1',
      expect.objectContaining({ title: 'استک ویرایش‌شده مربی' })
    )
    expect(onSaveToBank).not.toHaveBeenCalled()
  })

  it('duplicates a custom stack and deletes another with undo', () => {
    const onSaveToBank = vi.fn()
    const onDeleteFromBank = vi.fn()
    renderBank({ bankKind: 'supplement', coachSupplementBank: [bankStack], onSaveToBank, onDeleteFromBank })

    act(() => host.querySelector('[title="تکثیر استک"]').click())
    expect(host.querySelector('#stack-title').value).toBe('استک سهراب (کپی)')
    submitDesigner()
    expect(onSaveToBank).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'supplement', title: 'استک سهراب (کپی)' })
    )

    act(() => host.querySelector('[title="حذف از بانک"]').click())
    expect(onDeleteFromBank).toHaveBeenCalledWith('cbank_stack_1')

    act(() => buttonByText('بازگردانی').click())
    expect(onSaveToBank).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'supplement', title: 'استک سهراب', payload: bankStack.payload })
    )
  })

  it('filters between public stacks and coach customs', () => {
    renderBank({ bankKind: 'supplement', coachSupplementBank: [bankStack] })
    expect(host.textContent).toContain('استک سهراب')
    expect(host.textContent).toContain('ریکاوری و مفاصل سنگین')

    act(() => buttonByText('اختصاصی مربی').click())
    expect(host.textContent).toContain('استک سهراب')
    expect(host.textContent).not.toContain('ریکاوری و مفاصل سنگین')

    act(() => buttonByText('بانک عمومی ادمین').click())
    expect(host.textContent).not.toContain('استک سهراب')
    expect(host.textContent).toContain('ریکاوری و مفاصل سنگین')
  })

  it('assigns a custom stack to a trainee', () => {
    const onApplySupplements = vi.fn()
    renderBank({ bankKind: 'supplement', coachSupplementBank: [bankStack], onApplySupplements })

    act(() => buttonsByText('اعمال استک به شاگرد')[0].click())
    act(() => buttonByText('تایید و اعمال روی پرونده').click())

    expect(onApplySupplements).toHaveBeenCalledWith('tr_1', bankStack.payload.supplements)
  })
})

const bankBundle = {
  id: 'cbank_bundle_1',
  kind: 'bundle',
  title: 'پکیج ۳۶۰ سهراب',
  subtitle: 'حجم خشک اختصاصی',
  payload: {
    badge: 'پکیج اختصاصی مربی',
    category: 'hypertrophy',
    level: 'پیشرفته',
    duration: '۱۰ هفته',
    icon: 'rocket',
    color: 'from-blue-600 to-indigo-600',
    workout: { splitTitle: 'PPL اختصاصی', daysCount: 5, desc: '', data: [] },
    nutrition: { title: 'رژیم ۲۸۰۰', targetKcal: 2800, proteinG: 200, carbsG: 300, fatG: 70, desc: '' },
    supplements: {
      title: 'استک ریکاوری',
      items: [{ name: 'کراتین مونوهیدرات', dosage: '۵ گرم', timing: 'بعد تمرین', method: 'با آب' }],
    },
  },
}

describe('bundle bank: admin catalog + coach-made 360 packages', () => {
  it('offers the package builder and groups the two sources', () => {
    renderBank({ bankKind: 'bundle' })

    expect(buttonByText('ساخت پکیج جدید')).toBeTruthy()
    expect(host.textContent).toContain('پکیج‌های اختصاصی من')
    expect(host.textContent).toContain('هنوز پکیج اختصاصی نساخته‌ای')
    expect(host.textContent).toContain('پکیج‌های جامع ۳۶۰ درجه (تمرین + رژیم + مکمل)')
    expect(host.textContent).toContain('بانک عمومی ادمین')
  })

  it('builds a custom 360 package from the shipped library and saves it to the coach bank', () => {
    const onSaveToBank = vi.fn()
    renderBank({ bankKind: 'bundle', onSaveToBank })

    act(() => buttonByText('ساخت پکیج جدید').click())
    expect(host.textContent).toContain('ساخت پکیج اختصاصی ۳۶۰ درجه')

    setInputValue(host.querySelector('#bundle-title'), 'پکیج آزمایشی مربی')
    submitDesigner()

    expect(onSaveToBank).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: 'bundle',
        title: 'پکیج آزمایشی مربی',
        source: 'custom',
        payload: expect.objectContaining({
          workout: expect.objectContaining({ splitTitle: expect.any(String), data: expect.any(Array) }),
          nutrition: expect.objectContaining({ targetKcal: expect.any(Number) }),
          supplements: expect.objectContaining({ items: expect.any(Array) }),
        }),
      })
    )
  })

  it('offers the system routine catalog inside the builder, not just starter splits', () => {
    const catalog = getRoutineBankCatalog()
    renderBank({ bankKind: 'bundle' })

    act(() => buttonByText('ساخت پکیج جدید').click())

    const workoutSelect = host.querySelector('[aria-label="انتخاب برنامه تمرینی پکیج"]')
    expect(workoutSelect.options.length).toBeGreaterThanOrEqual(STARTER_SPLITS.length + catalog.length)
    catalog.slice(0, 3).forEach(routine => {
      expect(Array.from(workoutSelect.options).some(option => option.textContent.includes(routine.planTitleFa))).toBe(true)
    })
  })

  it('blocks a package without a name with a visible validation error', () => {
    const onSaveToBank = vi.fn()
    renderBank({ bankKind: 'bundle', onSaveToBank })

    act(() => buttonByText('ساخت پکیج جدید').click())
    submitDesigner()

    expect(host.querySelector('[role="alert"]')).toBeTruthy()
    expect(onSaveToBank).not.toHaveBeenCalled()
  })

  it('lists coach packages with their pillars and separates them from the admin catalog', () => {
    renderBank({ bankKind: 'bundle', coachBundleBank: [bankBundle] })

    expect(host.textContent).toContain('پکیج ۳۶۰ سهراب')
    expect(host.textContent).toContain('PPL اختصاصی')
    expect(host.textContent).toContain('اختصاصی مربی')

    act(() => buttonByText('اختصاصی مربی').click())
    expect(host.textContent).toContain('پکیج ۳۶۰ سهراب')
    expect(host.textContent).not.toContain('پکیج‌های جامع ۳۶۰ درجه (تمرین + رژیم + مکمل)')

    act(() => buttonByText('بانک عمومی ادمین').click())
    expect(host.textContent).not.toContain('پکیج ۳۶۰ سهراب')
    expect(host.textContent).toContain('پکیج‌های جامع ۳۶۰ درجه (تمرین + رژیم + مکمل)')
  })

  it('edits a coach package in place', () => {
    const onSaveToBank = vi.fn()
    const onUpdateBankItem = vi.fn()
    renderBank({ bankKind: 'bundle', coachBundleBank: [bankBundle], onSaveToBank, onUpdateBankItem })

    act(() => host.querySelector('[title="ویرایش پکیج"]').click())
    expect(host.querySelector('#bundle-title').value).toBe('پکیج ۳۶۰ سهراب')
    expect(host.textContent).toContain('ذخیره تغییرات پکیج')

    setInputValue(host.querySelector('#bundle-title'), 'پکیج ویرایش‌شده مربی')
    submitDesigner()

    expect(onUpdateBankItem).toHaveBeenCalledWith(
      'cbank_bundle_1',
      expect.objectContaining({ title: 'پکیج ویرایش‌شده مربی' })
    )
    expect(onSaveToBank).not.toHaveBeenCalled()
  })

  it('duplicates a coach package as a new draft and deletes another with undo', () => {
    const onSaveToBank = vi.fn()
    const onDeleteFromBank = vi.fn()
    renderBank({ bankKind: 'bundle', coachBundleBank: [bankBundle], onSaveToBank, onDeleteFromBank })

    act(() => host.querySelector('[title="تکثیر پکیج"]').click())
    expect(host.querySelector('#bundle-title').value).toBe('پکیج ۳۶۰ سهراب (کپی)')
    submitDesigner()
    expect(onSaveToBank).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'bundle', title: 'پکیج ۳۶۰ سهراب (کپی)' })
    )

    act(() => host.querySelector('[title="حذف از بانک"]').click())
    expect(onDeleteFromBank).toHaveBeenCalledWith('cbank_bundle_1')

    act(() => buttonByText('بازگردانی').click())
    expect(onSaveToBank).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'bundle', title: 'پکیج ۳۶۰ سهراب', payload: bankBundle.payload })
    )
  })
})
