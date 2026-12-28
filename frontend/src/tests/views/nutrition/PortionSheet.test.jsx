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
  return { container: document.body, root, onClose }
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
    const details = container.querySelector('details')
    const bodyText = details.querySelector('summary + div').textContent
    expect(bodyText).not.toContain('شاخص گلایسمی')
    expect(bodyText).not.toContain('بار گلایسمی')
    expect(bodyText).toContain('دادهٔ تأییدشدهٔ ویتامین‌ها و املاح برای این مورد ثبت نشده است.')
    // no fabricated 0s for fields the food doesn't carry
    expect(text).toContain('—')
    await act(async () => r.root.unmount())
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
    await act(async () => r.root.unmount())
  })

  it('renders the food photo instead of the emoji platform when an image exists', async () => {
    const r = await render(GHORMEH_SABZI)
    container = r.container
    expect(container.querySelector('img')).not.toBeNull()
    await act(async () => r.root.unmount())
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
    await act(async () => r.root.unmount())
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
    await act(async () => r.root.unmount())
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
    await act(async () => r.root.unmount())
  })

  it('converts a glass to grams and saves the adjusted portion', async () => {
    const onSave = vi.fn()
    const r = await render({
      ...GHEIMEH, defaultUnit: '12', defaultAmount: 1, kcalPer100g: 235,
      units: [
        { id: '12', labelFa: 'لیوان', gramEquivalent: 220 },
        { id: '13', labelFa: 'گرم', gramEquivalent: 1 },
      ],
    }, { onSave })
    const dialog = r.container.querySelector('[role="dialog"]')
    const unitButton = dialog.querySelector('button[aria-label="واحد اندازه‌گیری"]')
    expect(dialog.querySelector('details').open).toBe(false)
    expect(dialog.textContent).toContain('۵۱۷')
    await act(async () => unitButton.click())
    const gramOption = [...dialog.querySelectorAll('[role="option"] button')].find(b => b.querySelector('span')?.textContent.trim() === 'گرم')
    await act(async () => gramOption.click())
    expect(dialog.querySelector('input').value).toBe('۲۲۰')
    expect(dialog.querySelector('[role="group"]').textContent).toContain('۱۵۰')
    await act(async () => dialog.querySelector('[aria-label="بیشتر"]').click())
    await act(async () => [...dialog.querySelectorAll('button')].find(b => b.textContent.includes('ثبت در')).click())
    expect(onSave).toHaveBeenCalledWith('lunch', expect.objectContaining({ amount: 230, grams: 230, unit: '13', kcal: 541 }))
    await act(async () => r.root.unmount())
  })

  it('updates the same serving with pointer and keyboard ruler adjustments', async () => {
    const r = await render(GHEIMEH)
    const ruler = r.container.querySelector('[role="spinbutton"]')
    const input = r.container.querySelector('input')
    ruler.setPointerCapture = vi.fn()
    const drag = (type, clientX) => act(async () => {
      ruler.dispatchEvent(new PointerEvent(type, { bubbles: true, isPrimary: true, pointerId: 1, button: 0, clientX }))
    })
    await drag('pointerdown', 130)
    await drag('pointermove', 106)
    expect(input.value).toBe('۲.۵')
    expect(r.container.textContent).toContain('۴۵۰ گرم')
    await drag('lostpointercapture', 106)
    await act(async () => {
      ruler.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    })
    expect(input.value).toBe('۲.۲۵')
    expect(r.container.textContent).toContain('۴۰۵ گرم')
    expect(r.container.textContent).toContain('۷۴۹')
    expect(r.container.querySelectorAll('figure circle')).toHaveLength(3)
    await act(async () => r.root.unmount())
  })

  it('omits the ratio chart when a macronutrient is unknown', async () => {
    const r = await render({ ...GHEIMEH, fatPer100g: null })
    expect(r.container.querySelector('figure')).toBeNull()
    await act(async () => r.root.unmount())
  })

  it('accepts Persian decimals and prevents an empty portion', async () => {
    const r = await render(GHEIMEH)
    const input = r.container.querySelector('input')
    const type = value => act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    const save = [...r.container.querySelectorAll('button')].find(b => b.textContent.includes('ثبت در'))
    await type('')
    expect(save.disabled).toBe(true)
    await type('۱٫۵')
    expect(save.disabled).toBe(false)
    expect(r.container.textContent).toContain('۲۷۰ گرم')
    await act(async () => r.root.unmount())
  })

  it('centers the dialog above the tab bar and keeps the photo in the header', async () => {
    const r = await render(GHORMEH_SABZI)
    const wrap = r.container.querySelector('.fixed.portion-sheet-wrap')
    expect(wrap.className).toContain('justify-center')
    expect(wrap.className).toContain('z-[1000]')
    expect(wrap.querySelector('header img').className).toContain('object-cover')
    await act(async () => r.root.unmount())
  })

  it('applies standard-based status labels and gradient backgrounds to secondary nutrients', async () => {
    const r = await render({
      ...GHEIMEH,
      defaultUnit: 'grams',
      defaultAmount: 100,
      fiberPer100g: 7.6,
      sugarPer100g: 1.7,
      sodiumPer100g: 818,
      cholesterolPer100g: null,
    })
    const grid = r.container.querySelector('section[aria-label="ارزش غذایی این سهم"] > dl.m-0')
    const tiles = [...grid.children]
    expect(tiles).toHaveLength(4)
    expect(tiles[0].textContent).toContain('مناسب')
    expect(tiles[0].className).toContain('from-emerald-500/20')
    expect(tiles[1].textContent).toContain('مناسب')
    expect(tiles[1].className).toContain('from-emerald-500/20')
    expect(tiles[2].textContent).toContain('خیلی زیاد')
    expect(tiles[2].className).toContain('from-red-500/25')
    expect(tiles[3].textContent).toContain('ثبت نشده')
    expect(tiles[3].className).not.toContain('bg-gradient-to-br')
    const details = r.container.querySelector('section[aria-label="ارزش غذایی این سهم"] > details')
    expect(details.className).toContain('!mt-5')
    expect(details.querySelector('summary').className).toContain('pt-3')
    expect(r.container.textContent).not.toContain('سهم انرژی درشت‌مغذی‌ها')
    await act(async () => r.root.unmount())
  })
})
