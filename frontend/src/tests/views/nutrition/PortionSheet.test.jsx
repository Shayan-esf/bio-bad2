// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import PortionSheet from '@domains/nutrition/flows/PortionSheet.jsx'
import HIGH_PROTEIN_FOODS from '@domains/nutrition/features/calories/high_protein_foods.json'

const GHEIMEH = {
  id: 'gheimeh',
  nameFa: 'خورش قیمه با سیب‌زمینی و برنج',
  nameEn: 'Gheimeh with Rice',
  category: 'stews_rice',
  categoryFa: 'خورش و پلو',
  kcalPer100g: 185,
  proteinPer100g: 6.8,
  carbsPer100g: 24.1,
  fatPer100g: 7.4,
  defaultUnit: 'ladle',
  defaultAmount: 2,
  icon: '🍛',
}

const GHORMEH_SABZI = {
  ...GHEIMEH,
  id: 'ghormeh_sabzi',
  nameFa: 'قورمه‌سبزی با برنج زعفرانی',
  image: 'https://example.com/ghormeh.jpg',
  fiberPer100g: 3.4,
  sugarPer100g: 1.2,
  sodiumPer100g: 310,
  cholesterolPer100g: 22.0,
  micronutrients: { gi: 48, gl: 10, iron: 2.8, vitamin_c: 18 },
}

const render = async (foodItem, props = {}) => {
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  const onClose = props.onClose || vi.fn()
  await act(async () => {
    root.render(<PortionSheet foodItem={foodItem} onClose={onClose} onSave={props.onSave || vi.fn()} {...props} />)
  })
  return { container, root, onClose }
}

describe('PortionSheet', () => {
  let container

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    document.body.innerHTML = ''
  })

  it('hides glycemic gauges and micronutrients for foods without that data', async () => {
    const r = await render(GHEIMEH)
    container = r.container
    const text = container.textContent
    expect(text).toContain('خورش قیمه')
    expect(text).not.toContain('شاخص گلایسمی')
    expect(text).not.toContain('بار گلایسمی')
    expect(text).not.toContain('ریزمغذی')
    // no fabricated 0s for fields the food doesn't carry
    expect(text).toContain('—')
    r.root.unmount()
  })

  it('shows real GI/GL and micronutrients when the food carries them', async () => {
    const r = await render(GHORMEH_SABZI)
    container = r.container
    const text = container.textContent
    expect(text).toContain('شاخص گلایسمی')
    expect(text).toContain('بار گلایسمی')
    expect(text).toContain('آهن')
    expect(text).toContain('ویتامین C')
    expect(text).not.toContain('پتاسیم')
    expect(text).not.toContain('روی')
    r.root.unmount()
  })

  it('renders the food photo instead of the emoji platform when an image exists', async () => {
    const r = await render(GHORMEH_SABZI)
    container = r.container
    expect(container.querySelector('img')).not.toBeNull()
    r.root.unmount()
  })

  // The reported bug: this catalogue entry pointed at an Unsplash photo of a barber cutting hair,
  // and the sheet drew it as a full-width header over the peanuts. A food whose photo nobody has
  // verified now carries no `image` at all, so the emoji header is what the user sees.
  it('shows the emoji header for a catalogue food with no verified photo', async () => {
    const peanuts = HIGH_PROTEIN_FOODS.find(food => food.id === 'hp_peanuts')
    expect(peanuts).toBeTruthy()
    expect(peanuts.image).toBeUndefined()

    const r = await render(peanuts)
    container = r.container
    expect(container.querySelector('img')).toBeNull()
    expect(container.textContent).toContain('بادام زمینی بوداده')
    expect(container.textContent).toContain('🥜')
    r.root.unmount()
  })

  it('closes on Escape and backdrop click but not on panel click', async () => {
    const r = await render(GHEIMEH)
    container = r.container
    await act(async () => {
      container.querySelector('.fixed.portion-sheet-wrap').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(r.onClose).toHaveBeenCalledTimes(1)

    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    })
    expect(r.onClose).toHaveBeenCalledTimes(2)

    const panel = container.querySelector('[role="dialog"]')
    await act(async () => {
      panel.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(r.onClose).toHaveBeenCalledTimes(2)
    r.root.unmount()
  })

  it('saves a log entry with amounts scaled from the selected unit', async () => {
    const onSave = vi.fn()
    const r = await render(GHEIMEH, { onSave, slotKey: 'lunch' })
    container = r.container
    const confirm = [...container.querySelectorAll('button')].find(b => b.textContent.includes('ثبت'))
    await act(async () => {
      confirm.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onSave).toHaveBeenCalledTimes(1)
    const item = onSave.mock.calls[0][1]
    expect(item.foodId).toBe('gheimeh')
    expect(item.grams).toBeGreaterThan(0)
    expect(item.kcal).toBeGreaterThan(0)
    r.root.unmount()
  })

  it('opens the unit picker as a listbox and applies the chosen unit', async () => {
    const r = await render(GHEIMEH)
    container = r.container
    const trigger = container.querySelector('[aria-haspopup="listbox"]')
    expect(trigger.textContent).toContain('ملاقه')
    await act(async () => {
      trigger.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    const options = [...container.querySelectorAll('[role="option"]')]
    expect(options.length).toBeGreaterThan(3)
    const grams = options.find(o => o.textContent.includes('گرم'))
    await act(async () => {
      grams.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(container.querySelector('[aria-haspopup="listbox"]').textContent).toContain('گرم')
    await act(async () => { await new Promise(r => setTimeout(r, 350)) })
    expect(container.querySelector('[role="listbox"]')).toBeNull()
    r.root.unmount()
  })

  it('centers the sheet as a dialog above the tab bar', async () => {
    const r = await render(GHEIMEH)
    container = r.container
    const wrap = container.querySelector('.fixed.portion-sheet-wrap')
    expect(wrap).not.toBeNull()
    expect(wrap.className).toContain('justify-center')
    expect(wrap.className).toContain('z-[60]')
    r.root.unmount()
  })

  it('fills the header band with the photo and drops the badge pill', async () => {
    const r = await render(GHORMEH_SABZI)
    container = r.container
    const img = container.querySelector('img')
    expect(img.className).toContain('object-cover')
    expect(img.className).toContain('inset-0')
    expect(container.textContent).not.toContain('گروه غذایی')
    // category chip now lives beside the amount/unit controls
    const controls = container.querySelector('[aria-haspopup="listbox"]').closest('.flex.items-center.gap-2')
    expect(controls.querySelector('input')).not.toBeNull()
    expect(controls.textContent).toContain('خورش و پلو')
    r.root.unmount()
  })
})
