// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  calcNutrients,
  fetchProductByBarcode,
  analyzePlateOnDevice,
  getMacroQualityBadge,
  OFFLINE_IRANIAN_BARCODES,
  playScanFeedback,
} from './food-scanner.js'

describe('food-scanner advanced on-device engine', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('calcNutrients accurately scales calories and macros for given grams', () => {
    const food = {
      kcalPer100g: 200,
      proteinPer100g: 20,
      carbsPer100g: 10,
      fatPer100g: 5,
    }

    const n100 = calcNutrients(food, 100)
    expect(n100.grams).toBe(100)
    expect(n100.kcal).toBe(200)
    expect(n100.protein).toBe(20)
    expect(n100.carbs).toBe(10)
    expect(n100.fat).toBe(5)

    const n250 = calcNutrients(food, 250)
    expect(n250.grams).toBe(250)
    expect(n250.kcal).toBe(500)
    expect(n250.protein).toBe(50)
    expect(n250.carbs).toBe(25)
    expect(n250.fat).toBe(12.5)
  })

  it('fetchProductByBarcode instantly resolves offline Iranian supermarket barcodes without network', async () => {
    const barcode = '626000000001'
    const prod = await fetchProductByBarcode(barcode)
    expect(prod).not.toBeNull()
    expect(prod.barcode).toBe(barcode)
    expect(prod.source).toBe('offline_ir')
    expect(prod.nameFa).toContain('کاله')
    expect(prod.proteinPer100g).toBe(3.2)
  })

  it('fetchProductByBarcode caches result into localStorage and serves subsequent requests from cache', async () => {
    const mockOFFResponse = {
      status: 1,
      product: {
        product_name: 'شیر کم چرب',
        product_name_fa: 'شیر پاستوریزه کم‌چرب',
        brands: 'کاله',
        nutriments: {
          'energy-kcal_100g': 46,
          proteins_100g: 3.2,
          carbohydrates_100g: 4.8,
          fat_100g: 1.5,
        },
        serving_quantity: 250,
        image_url: 'https://images.openfoodfacts.org/milk.jpg',
      },
    }

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockOFFResponse,
    })

    const code = '789123456789'
    const firstCall = await fetchProductByBarcode(code)
    expect(firstCall.source).toBe('openfoodfacts')
    // Two requests, not one: the backend proxy is tried first and this payload is not its shape
    // ({"ok":true,"product":{…}}), so the lookup falls through to Open Food Facts.
    expect(global.fetch).toHaveBeenCalledTimes(2)

    // Second call should come from cache without fetch
    const secondCall = await fetchProductByBarcode(code)
    expect(secondCall.source).toBe('cache')
    expect(secondCall.nameFa).toContain('کاله')
    expect(global.fetch).toHaveBeenCalledTimes(2)
  })

  it('getMacroQualityBadge classifies protein-rich vs carb-rich foods', () => {
    // 30g protein (120 kcal) / 200 kcal = 60% -> high protein
    const highPro = getMacroQualityBadge(30, 10, 2, 200)
    expect(highPro.label).toContain('پروتئین')

    // 50g carbs (200 kcal) / 250 kcal = 80% -> high carb energy
    const highCarb = getMacroQualityBadge(5, 50, 1, 250)
    expect(highCarb.label).toContain('کربوهیدرات')
  })

  it('playScanFeedback triggers vibration and audio safely', () => {
    const vibrateMock = vi.fn()
    navigator.vibrate = vibrateMock

    playScanFeedback()
    expect(vibrateMock).toHaveBeenCalledWith([40, 30, 60])
  })

  it('analyzePlateOnDevice returns balanced Iranian plate items with totals', () => {
    const fakeData = { data: new Uint8ClampedArray(80 * 80 * 4) }
    const fakeCtx = { drawImage: vi.fn(), getImageData: vi.fn(() => fakeData) }
    const fakeCanvas = {
      width: 100,
      height: 100,
      getContext: vi.fn(() => fakeCtx),
    }

    // The analyzer resamples through its own canvas, and happy-dom's 2d context is always null,
    // so the offscreen it creates has to come from the same stub.
    const create = document.createElement.bind(document)
    vi.spyOn(document, 'createElement').mockImplementation(tag =>
      tag === 'canvas' ? { width: 0, height: 0, getContext: () => fakeCtx } : create(tag))

    const result = analyzePlateOnDevice(fakeCanvas)
    expect(result).not.toBeNull()
    expect(result.items.length).toBeGreaterThan(0)
    expect(result.totals.kcal).toBeGreaterThan(0)
  })
})
