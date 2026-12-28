// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { setLang } from '@shared/lib/i18n/i18n.js'
import { api } from '@shared/api/api.js'
import { useUI } from '@store/ui/useUI.js'
import MedicationSection from '@views/nutrition/nutrition/MedicationSection.jsx'
import MedicationDailyLog from '@views/nutrition/nutrition/MedicationDailyLog.jsx'

vi.mock('@shared/api/api.js', () => ({ api: vi.fn() }))
const profile = vi.hoisted(() => ({ user: { id: 'med-user' }, isGhost: false, S: {} }))
vi.mock('@store/core/useStore.js', () => ({
  useStore: selector => selector(profile),
}))

globalThis.IS_REACT_ACT_ENVIRONMENT = true
let host, root, sheetHost, sheetRoot

const setInput = (input, value) => {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value)
  input.dispatchEvent(new Event('input', { bubbles: true }))
  input.dispatchEvent(new Event('change', { bubbles: true }))
}

it('shows supplements in their own checklist and counts only medication in the medication card', async () => {
  api.mockResolvedValue({
    items: [{ id: 'm', name: 'Metformin' }, { id: 's', name: 'Magnesium', kind: 'supplement' }],
    taken: [{ id: 's', name: 'Magnesium', kind: 'supplement' }],
  })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => root.render(
    <MemoryRouter><MedicationDailyLog isFa={false} today="2026-12-04" date="2026-12-04"
      renderSupplements={rows => <div data-testid="supplements">{rows}</div>} /></MemoryRouter>,
  ))
  expect(host.querySelector('[data-testid="supplements"]').textContent).toContain('Magnesium')
  expect(host.querySelector('[data-testid="supplements"] input').checked).toBe(true)
  const medicationCard = host.querySelector('section[aria-labelledby="daily-medication-title"]')
  expect(medicationCard.textContent).toContain('Metformin')
  expect(medicationCard.textContent).not.toContain('Magnesium')
  expect(medicationCard.querySelector('[role="progressbar"]').getAttribute('aria-valuemax')).toBe('1')
})
it('shows backend interaction warnings for previously saved medications', async () => {
  await setLang('fa')
  api.mockResolvedValue({
    items: [{ id: 'met', name: 'متفورمین' }, { id: 'cim', name: 'سیمتیدین' }],
    interactionAlerts: [{ name: 'سیمتیدین', withMedication: 'متفورمین', severity: 'moderate' }],
  })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => root.render(<MedicationSection isFa />))
  const warning = [...host.querySelectorAll('[role="status"]')].find(row => row.textContent.includes('تداخل در روتین ثبت‌شده'))
  expect(warning?.textContent).toContain('سیمتیدین')
  expect(warning?.textContent).toContain('متفورمین')
  expect(warning?.textContent).toContain('متوسط')
})

it('edits and deletes the named routine item using its icon buttons', async () => {
  await setLang('fa')
  const medication = { id: 'met', name: 'متفورمین' }
  const supplement = { id: 'mag', name: 'منیزیم', kind: 'supplement' }
  api.mockResolvedValueOnce({ items: [medication, supplement] })
  api.mockResolvedValue({ items: [supplement] })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => root.render(<MedicationSection isFa />))

  const edit = host.querySelector('button[aria-label="ویرایش متفورمین"]')
  expect(edit.textContent.trim()).toBe('')
  await act(async () => edit.click())
  expect(edit.closest('li').textContent).toContain('در حال ویرایش')

  const remove = host.querySelector('button[aria-label="حذف متفورمین"]')
  expect(remove.textContent.trim()).toBe('')
  await act(async () => remove.click())
  expect(api).toHaveBeenCalledWith('/api/medications/reminders?id=met', expect.objectContaining({ method: 'DELETE' }))
  expect(host.querySelector('button[aria-label="حذف متفورمین"]')).toBeNull()
  expect(host.querySelector('button[aria-label="ویرایش منیزیم"]')).not.toBeNull()
})

it('distinguishes medication and supplement icons and renders a schedule only when set', async () => {
  await setLang('fa')
  api.mockResolvedValue({
    items: [
      { id: 'met', name: 'متفورمین' },
      { id: 'mag', name: 'منیزیم', kind: 'supplement', time: '08:00', active: true },
    ],
  })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => root.render(<MedicationSection isFa />))

  const medication = host.querySelector('button[aria-label="ویرایش متفورمین"]').closest('li')
  const supplement = host.querySelector('button[aria-label="ویرایش منیزیم"]').closest('li')
  expect(medication.querySelector('img[src$="supplement-pill.webp"]')).not.toBeNull()
  expect(medication.querySelector('strong + span [data-icon="bellOff"]')).not.toBeNull()
  expect(medication.querySelector('p')).toBeNull()
  expect(supplement.querySelector('img[src$="lightning-bolt.webp"]')).not.toBeNull()
  expect(supplement.querySelector('[data-icon="bellOff"]')).toBeNull()
  expect(supplement.querySelector('p').textContent).toContain('۰۸:۰۰')
})

afterEach(async () => {
  if (sheetRoot) act(() => sheetRoot.unmount())
  if (root) act(() => root.unmount())
  host?.remove()
  sheetHost?.remove()
  root = null
  host = null
  sheetRoot = null
  sheetHost = null
  useUI.getState().closeAll()
  vi.useRealTimers()
  vi.resetAllMocks()
  localStorage.clear()
  profile.user = { id: 'med-user' }
  profile.isGhost = false
  await setLang('en')
})

// The picker lives in a sheet, and the app's Modals host is not part of this view's test tree.
const mountSheet = async () => {
  const sheets = useUI.getState().sheets
  const sheet = sheets[sheets.length - 1]
  sheetHost = document.createElement('div')
  document.body.appendChild(sheetHost)
  sheetRoot = createRoot(sheetHost)
  await act(async () => sheetRoot.render(sheet.render(() => useUI.getState().closeSheet(sheet.id))))
  return sheetHost
}

// Opens the 24-hour picker from the reminder form and enters a time by number.
const pickTime = async (hour, minute) => {
  await act(async () => host.querySelector('#medication-reminder-time').click())
  const sheet = await mountSheet()
  const [hourInput, minuteInput] = sheet.querySelectorAll('input[inputmode="numeric"]')
  await act(async () => setInput(hourInput, hour))
  await act(async () => setInput(minuteInput, minute))
  const done = [...sheet.querySelectorAll('button')].find(button => button.textContent === 'Done')
  await act(async () => done.click())
}

it('fetches search results on demand and saves an optional daily push', async () => {
  vi.useFakeTimers()
  api.mockImplementation(async (path, options) => {
    if (path.includes('/search')) return { items: [{ en: 'Ibuprofen', fa: 'ایبوپروفن', brand: { en: 'Gelofen', fa: 'ژلوفن' } }] }
    if (options.method === 'PUT') return { items: [{ ...JSON.parse(options.body), id: 'med-1' }] }
    return { items: [] }
  })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => root.render(<MedicationSection isFa={false} />))
  expect(api.mock.calls.map(([path]) => path)).toEqual(['/api/medications/reminders'])

  await act(async () => setInput(host.querySelector('input[type="search"]'), 'ژلوفن'))
  await act(async () => vi.advanceTimersByTimeAsync(350))
  expect(api.mock.calls[1][0]).toBe('/api/medications/search?q=' + encodeURIComponent('ژلوفن'))
  expect(host.querySelector('li button').textContent).toContain('Ibuprofen')
  await act(async () => host.querySelector('li button').click())
  expect(host.querySelector('input[type="search"]').value).toBe('Gelofen')
  expect(host.querySelectorAll('section.card')).toHaveLength(1)

  expect(host.querySelector('button[type="submit"]').disabled).toBe(false)
  await act(async () => host.querySelector('[aria-controls="medication-reminder-fields"]').click())
  await pickTime('08', '30')
  const weekdays = host.querySelectorAll('[role="group"] button')
  expect(weekdays).toHaveLength(7)
  expect([...weekdays].every(button => button.getAttribute('aria-pressed') === 'true')).toBe(true)
  await act(async () => host.querySelector('input[type="checkbox"]').click())
  await act(async () => host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })))
  const [, options] = api.mock.calls.find(([, call]) => call.method === 'PUT')
  expect(JSON.parse(options.body)).toMatchObject({
    name: 'Gelofen', time: '08:30', push: true, active: true, days: [0, 1, 2, 3, 4, 5, 6],
  })
  expect(host.textContent).toContain('Medication routine saved.')
})

it('suggests catalog supplements only in supplement mode and saves the selected name and type', async () => {
  vi.useFakeTimers()
  api.mockImplementation(async (path, options) => {
    if (path.includes('/search')) throw new Error('Search offline')
    if (options.method === 'PUT') return { items: [{ ...JSON.parse(options.body), id: 'supp-1' }] }
    return { items: [] }
  })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => root.render(<MedicationSection isFa initialKind="supplement" />))

  const search = host.querySelector('input[type="search"]')
  await act(async () => setInput(search, 'كراتين'))
  expect(host.querySelector('li button').textContent).toContain('کراتین')
  await act(async () => setInput(search, 'گینیر'))
  await act(async () => vi.advanceTimersByTimeAsync(350))
  expect(host.querySelector('li button').textContent).toContain('گینر')

  const [medication, supplement] = host.querySelectorAll('input[name="routine-kind"]')
  await act(async () => medication.click())
  expect(host.querySelector('li button')).toBeNull()
  await act(async () => supplement.click())
  await act(async () => host.querySelector('li button').click())
  expect(search.value).toBe('گینر')
  await act(async () => host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })))
  const [, options] = api.mock.calls.find(([, call]) => call.method === 'PUT')
  expect(JSON.parse(options.body)).toMatchObject({ name: 'گینر', kind: 'supplement' })
})

it('keeps a guest routine on this device and logs intake without an account', async () => {
  vi.useFakeTimers()
  localStorage.clear()
  profile.user = null
  api.mockImplementation(async path => path.includes('/search')
    ? { items: [{ en: 'Ibuprofen', fa: 'ایبوپروفن' }] }
    : { items: [] })
  const type = (input, value) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
    input.dispatchEvent(new Event('change', { bubbles: true }))
  }
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => root.render(<MedicationSection isFa={false} />))
  expect(api.mock.calls).toHaveLength(0)

  await act(async () => type(host.querySelector('input[type="search"]'), 'ibu'))
  await act(async () => vi.advanceTimersByTimeAsync(350))
  await act(async () => host.querySelector('li button').click())
  await act(async () => host.querySelector('[aria-controls="medication-reminder-fields"]').click())
  await pickTime('08', '30')
  const weekdays = host.querySelectorAll('[role="group"] button')
  expect(weekdays).toHaveLength(7)
  expect([...weekdays].every(button => button.getAttribute('aria-pressed') === 'true')).toBe(true)
  // English weeks start on Monday, so the first chip is Monday.
  await act(async () => weekdays[0].click())
  await act(async () => host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })))

  expect(host.textContent).toContain('Medication saved on this device.')
  const [saved] = JSON.parse(localStorage.getItem('opengym_medication_routine_v1'))
  expect(saved).toMatchObject({ name: 'Ibuprofen', time: '08:30', days: [0, 2, 3, 4, 5, 6], push: false })
  expect(api.mock.calls.some(([path]) => path.startsWith('/api/medications/reminders'))).toBe(false)

  await act(() => root.unmount())
  root = null
  host.remove()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => root.render(
    <MemoryRouter><MedicationDailyLog isFa={false} today="2026-12-04" date="2026-12-04" /></MemoryRouter>,
  ))
  expect(host.textContent).toContain('Ibuprofen')
  await act(async () => host.querySelector('input[type="checkbox"]').click())
  expect(JSON.parse(localStorage.getItem('opengym_medication_intake_v1'))).toEqual({
    '2026-12-04': [{ id: saved.id, name: 'Ibuprofen', time: '08:30', dose: { unit: 'tablet', amount: 1 } }],
  })
})

it('adds a catalog result without a reminder even if the existing routine failed to load', async () => {
  vi.useFakeTimers()
  api.mockRejectedValueOnce({ status: 503 })
    .mockResolvedValueOnce({ items: [{ en: 'Ibuprofen', fa: 'ایبوپروفن' }] })
    .mockResolvedValueOnce({ items: [{ id: 'm1', name: 'Ibuprofen', time: null }] })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => root.render(<MedicationSection isFa={false} />))
  expect(host.textContent).toContain('Could not reach the routine service')
  const search = host.querySelector('input[type="search"]')
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(search, 'ibu')
    search.dispatchEvent(new Event('input', { bubbles: true }))
  })
  await act(async () => vi.advanceTimersByTimeAsync(350))
  await act(async () => host.querySelector('li button').click())
  const submit = host.querySelector('button[type="submit"]')
  expect(submit.matches(':disabled')).toBe(false)
  await act(async () => submit.click())
  expect(JSON.parse(api.mock.calls[2][1].body)).toMatchObject({ name: 'Ibuprofen', time: null, push: false })
  expect(host.textContent).toContain('Medication routine saved.')
  expect(host.textContent).not.toContain('Could not reach the routine service')
})

it('logs intake for the selected date and links to routine settings', async () => {
  const item = { id: 'med-1', name: 'Ibuprofen', time: null }
  api.mockImplementation(async (path) => path.endsWith('/intake') ? { taken: [item] } : { items: [item], taken: [] })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => root.render(
    <MemoryRouter><MedicationDailyLog isFa={false} today="2026-12-04" date="2026-12-03" /></MemoryRouter>,
  ))
  expect(host.querySelector('a').getAttribute('href')).toBe('/nutrition?tab=settings&section=medications')
  const checkbox = host.querySelector('input[type="checkbox"]')
  expect(checkbox.checked).toBe(false)
  await act(async () => checkbox.click())
  expect(JSON.parse(api.mock.calls[1][1].body)).toEqual({ id: 'med-1', date: '2026-12-03', taken: true })
  expect(checkbox.checked).toBe(true)
})

it('keeps catalog search available in Ghost Mode without loading a private routine', async () => {
  vi.useFakeTimers()
  profile.isGhost = true
  api.mockResolvedValue({ items: [{ en: 'Ibuprofen', fa: 'ایبوپروفن' }] })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => root.render(<MedicationSection isFa={false} />))
  const search = host.querySelector('input[type="search"]')
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(search, 'ibu')
    search.dispatchEvent(new Event('input', { bubbles: true }))
  })
  await act(async () => vi.advanceTimersByTimeAsync(350))
  expect(api.mock.calls.map(([path]) => path)).toEqual(['/api/medications/search?q=ibu'])
  expect(host.textContent).toContain('Ibuprofen')
  expect(host.querySelector('form')).toBeNull()
})

it('distinguishes a missing API from an empty routine after retrying', async () => {
  api.mockRejectedValueOnce({ status: 404 }).mockResolvedValueOnce({ items: [], taken: [] })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => root.render(
    <MemoryRouter><MedicationDailyLog isFa={false} today="2026-12-04" date="2026-12-04" /></MemoryRouter>,
  ))
  expect(host.querySelector('[role="alert"]').textContent).toContain('unavailable on this server')
  await act(async () => host.querySelector('button').click())
  expect(host.querySelector('[role="alert"]')).toBeNull()
  expect(host.querySelector('a').textContent).toContain('Add medication')
})

it('retries a failed intake without changing the displayed progress until it is saved', async () => {
  const medication = { id: 'm1', name: 'Ibuprofen', time: null }
  api.mockResolvedValueOnce({ items: [medication], taken: [] })
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce({ taken: [medication] })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => root.render(
    <MemoryRouter><MedicationDailyLog isFa={false} today="2026-12-04" date="2026-12-04" /></MemoryRouter>,
  ))
  await act(async () => host.querySelector('input').click())
  expect(host.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('0')
  expect(host.querySelector('[role="alert"]').textContent).toContain('Change not saved')
  await act(async () => host.querySelector('button').click())
  expect(api.mock.calls[2][1].body).toBe(api.mock.calls[1][1].body)
  expect(host.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('1')
})

it('provides a collapsible dosage selector with default, countable, and topical modes', async () => {
  await setLang('fa')
  api.mockResolvedValueOnce({ items: [] })
  api.mockResolvedValueOnce({ items: [{ id: 's1', name: 'پودر منیزیم', dose: { unit: 'sachet', amount: 2 }, time: null }] })
  api.mockResolvedValueOnce({ items: [
    { id: 's1', name: 'پودر منیزیم', dose: { unit: 'sachet', amount: 2 }, time: null },
    { id: 't1', name: 'پماد دیکلوفناک', dose: { unit: 'topical' }, time: null },
  ] })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => root.render(<MedicationSection isFa />))

  const toggle = host.querySelector('button[aria-controls="medication-dose-fields"]')
  expect(toggle.getAttribute('aria-expanded')).toBe('false')
  expect(toggle.textContent).toContain('۱ قرص')

  await act(async () => toggle.click())
  expect(toggle.getAttribute('aria-expanded')).toBe('true')

  const select = host.querySelector('#medication-dose-fields select')
  await act(async () => {
    select.value = 'sachet'
    select.dispatchEvent(new Event('change', { bubbles: true }))
  })
  const twoBtn = [...host.querySelectorAll('#medication-dose-fields button')].find(b => b.textContent === '۲')
  await act(async () => twoBtn.click())
  expect(toggle.textContent).toContain('۲ ساشه')

  await act(async () => setInput(host.querySelector('input[type="search"]'), 'پودر منیزیم'))
  await act(async () => host.querySelector('button[type="submit"]').click())
  const firstPayload = JSON.parse(api.mock.calls[1][1].body)
  expect(firstPayload.dose).toEqual({ unit: 'sachet', amount: 2 })
  expect(host.textContent).toContain('۲ ساشه')

  await act(async () => toggle.click())
  await act(async () => {
    const doseSelect = host.querySelector('#medication-dose-fields select')
    doseSelect.value = 'topical'
    doseSelect.dispatchEvent(new Event('change', { bubbles: true }))
  })
  expect(host.querySelector('#medication-dose-amount')).toBeNull()
  expect(toggle.textContent).toContain('پماد / مالشی')

  await act(async () => setInput(host.querySelector('input[type="search"]'), 'پماد دیکلوفناک'))
  await act(async () => host.querySelector('button[type="submit"]').click())
  const secondPayload = JSON.parse(api.mock.calls[2][1].body)
  expect(secondPayload.dose).toEqual({ unit: 'topical' })
  expect(host.textContent).toContain('پماد / مالشی')
})

it('shows whey/creatine nutrient values and container inventory in dose fields and warns at 20% remaining', async () => {
  await setLang('fa')
  api.mockResolvedValueOnce({ items: [] })
  api.mockResolvedValueOnce({
    items: [{
      id: 'whey1', name: 'پروتئین وی', kind: 'supplement', time: null,
      dose: { unit: 'scoop', amount: 1 },
      inventory: { total: 60, remaining: 5 },
      nutrients: { proteinPerUnit: 24 },
    }],
  })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => root.render(<MedicationSection isFa initialKind="supplement" />))

  await act(async () => setInput(host.querySelector('input[type="search"]'), 'پروتئین وی'))
  const toggle = host.querySelector('button[aria-controls="medication-dose-fields"]')
  expect(toggle.textContent).toContain('۲۴ گرم پروتئین')

  await act(async () => toggle.click())
  await act(async () => {
    const scoopSelect = host.querySelector('#medication-dose-fields select')
    scoopSelect.value = 'scoop'
    scoopSelect.dispatchEvent(new Event('change', { bubbles: true }))
  })
  await act(async () => setInput(host.querySelector('#medication-inventory-total'), '60'))
  expect(host.querySelector('input[aria-label="پروتئین در هر واحد"]').value).toBe('24')

  await act(async () => host.querySelector('button[type="submit"]').click())
  const payload = JSON.parse(api.mock.calls[1][1].body)
  expect(payload.inventory).toEqual({ total: 60, remaining: 60 })
  expect(payload.nutrients).toEqual({ proteinPerUnit: 24 })
  expect(host.textContent).toContain('۵ اسکوپ مانده')
  expect(host.textContent).toContain('۵ روز دیگر تمام می‌شود')
})

it('deducts inventory, shows low-stock alert, and auto-syncs whey & creatine to daily nutrition quota', async () => {
  const nutritionState = { nutrition: { logs: {} } }
  profile.update = fn => { fn(nutritionState) }
  api.mockResolvedValueOnce({
    items: [
      {
        id: 'whey1', name: 'پروتئین وی', kind: 'supplement',
        dose: { unit: 'scoop', amount: 1 },
        inventory: { total: 60, remaining: 13 },
        nutrients: { proteinPerUnit: 24 },
      },
      {
        id: 'crea1', name: 'کراتین مونوهیدرات', kind: 'supplement',
        dose: { unit: 'scoop', amount: 1 },
        inventory: { total: 60, remaining: 60 },
        nutrients: { creatinePerUnit: 5 },
      },
    ],
    taken: [],
  })
  api.mockResolvedValueOnce({
    taken: [{ id: 'whey1', name: 'پروتئین وی', kind: 'supplement', dose: { unit: 'scoop', amount: 1 }, nutrients: { proteinPerUnit: 24 } }],
    items: [
      {
        id: 'whey1', name: 'پروتئین وی', kind: 'supplement',
        dose: { unit: 'scoop', amount: 1 },
        inventory: { total: 60, remaining: 12 },
        nutrients: { proteinPerUnit: 24 },
      },
      {
        id: 'crea1', name: 'کراتین مونوهیدرات', kind: 'supplement',
        dose: { unit: 'scoop', amount: 1 },
        inventory: { total: 60, remaining: 60 },
        nutrients: { creatinePerUnit: 5 },
      },
    ],
  })
  api.mockResolvedValueOnce({
    taken: [
      { id: 'whey1', name: 'پروتئین وی', kind: 'supplement', dose: { unit: 'scoop', amount: 1 }, nutrients: { proteinPerUnit: 24 } },
      { id: 'crea1', name: 'کراتین مونوهیدرات', kind: 'supplement', dose: { unit: 'scoop', amount: 1 }, nutrients: { creatinePerUnit: 5 } },
    ],
    items: [
      {
        id: 'whey1', name: 'پروتئین وی', kind: 'supplement',
        dose: { unit: 'scoop', amount: 1 },
        inventory: { total: 60, remaining: 12 },
        nutrients: { proteinPerUnit: 24 },
      },
      {
        id: 'crea1', name: 'کراتین مونوهیدرات', kind: 'supplement',
        dose: { unit: 'scoop', amount: 1 },
        inventory: { total: 60, remaining: 59 },
        nutrients: { creatinePerUnit: 5 },
      },
    ],
  })
  api.mockResolvedValueOnce({
    taken: [
      { id: 'crea1', name: 'کراتین مونوهیدرات', kind: 'supplement', dose: { unit: 'scoop', amount: 1 }, nutrients: { creatinePerUnit: 5 } },
    ],
    items: [
      {
        id: 'whey1', name: 'پروتئین وی', kind: 'supplement',
        dose: { unit: 'scoop', amount: 1 },
        inventory: { total: 60, remaining: 13 },
        nutrients: { proteinPerUnit: 24 },
      },
      {
        id: 'crea1', name: 'کراتین مونوهیدرات', kind: 'supplement',
        dose: { unit: 'scoop', amount: 1 },
        inventory: { total: 60, remaining: 59 },
        nutrients: { creatinePerUnit: 5 },
      },
    ],
  })

  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => root.render(
    <MemoryRouter><MedicationDailyLog isFa today="2026-12-05" date="2026-12-05"
      renderSupplements={rows => <div data-testid="supplements">{rows}</div>} /></MemoryRouter>,
  ))

  const supplementsBox = host.querySelector('[data-testid="supplements"]')
  expect(supplementsBox.textContent).not.toContain('۱۲ اسکوپ مانده')

  // Tick whey -> remaining drops from 13 to 12 (20% of 60) -> warning appears & 24g protein added
  await act(async () => supplementsBox.querySelector('input[aria-label="مصرف پروتئین وی"]').click())
  expect(supplementsBox.textContent).toContain('۱۲ اسکوپ مانده')
  expect(nutritionState.nutrition.logs['2026-12-05'].protein).toBe(24)

  // Tick creatine -> 5g creatine added
  await act(async () => supplementsBox.querySelector('input[aria-label="مصرف کراتین مونوهیدرات"]').click())
  expect(nutritionState.nutrition.logs['2026-12-05'].creatine).toBe(5)

  // Untick whey -> 24g protein removed, remaining restored to 13 (>20%)
  await act(async () => supplementsBox.querySelector('input[aria-label="مصرف پروتئین وی"]').click())
  expect(nutritionState.nutrition.logs['2026-12-05'].protein).toBe(0)
  expect(nutritionState.nutrition.logs['2026-12-05'].creatine).toBe(5)
  expect(supplementsBox.textContent).not.toContain('۱۲ اسکوپ مانده')
  delete profile.update
})
