// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { FOOD_DATABASE } from '@shared/lib/nutrition/calorie-dataset.js'
import {
  calcNutrients,
  fetchProductByBarcode,
  analyzePlateOnDevice,
  getMacroQualityBadge,
  OFFLINE_IRANIAN_BARCODES,
  playScanFeedback,
} from './food-scanner.js'

// Hand-built plates: the analyzer only ever sees pixels, so the fixtures are pixels, not mocks of
// its own maths. Coordinates are fractions of the sampled window.
const PLATE_COLORS = {
  plate: [236, 236, 234],
  rice: [246, 240, 224],
  herb: [58, 108, 52],
  stew: [96, 60, 34],
  tomato: [190, 45, 40],
  cucumber: [120, 190, 110],
  saffron: [236, 190, 78],
  charred: [72, 44, 26],
}

function buildFrame(size, blocks, { tone = 1 } = {}) {
  const data = new Uint8ClampedArray(size * size * 4)
  const put = (x, y, rgb) => {
    const i = (y * size + x) * 4
    data[i] = Math.min(255, rgb[0] * tone)
    data[i + 1] = Math.min(255, rgb[1] * tone)
    data[i + 2] = Math.min(255, rgb[2] * tone)
    data[i + 3] = 255
  }
  const r = size / 2 - 1
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (Math.hypot(x - size / 2, y - size / 2) <= r) put(x, y, PLATE_COLORS.plate)
    }
  }
  for (const block of blocks) {
    const rgb = PLATE_COLORS[block.color]
    for (let y = Math.round(block.from[1] * size); y < Math.round(block.to[1] * size); y++) {
      for (let x = Math.round(block.from[0] * size); x < Math.round(block.to[0] * size); x++) {
        put(x, y, rgb)
      }
    }
  }
  return data
}

function plateCanvas(blocks, opts = {}) {
  return {
    width: 240,
    height: 240,
    blocks,
    opts,
    getContext: () => null,
  }
}

function analyzePlateWith(canvas) {
  const create = document.createElement.bind(document)
  vi.spyOn(document, 'createElement').mockImplementation(tag =>
    tag === 'canvas'
      ? {
          width: 0,
          height: 0,
          getContext: () => ({
            drawImage: () => {},
            getImageData: (sx, sy, w) => ({ data: buildFrame(w, canvas.blocks, canvas.opts) }),
          }),
        }
      : create(tag)
  )
  return analyzePlateOnDevice(canvas)
}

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

  it('analyzePlateOnDevice rejects a frame that is too dark to read', () => {
    const canvas = plateCanvas([{ from: [0.2, 0.2], to: [0.8, 0.8], color: 'herb' }], { tone: 0.22 })
    const result = analyzePlateWith(canvas)
    expect(result.rejected).toBe(true)
    expect(result.reasonFa).toContain('نور')
  })

  it('analyzePlateOnDevice rejects an empty white plate instead of inventing food', () => {
    const result = analyzePlateWith(plateCanvas([]))
    expect(result.rejected).toBe(true)
    expect(result.reasonFa).toContain('بشقاب')
  })

  it('analyzePlateOnDevice rejects a glare reflection as no plate', () => {
    // A small bright patch on a grey room is not a plate: the old code read it as "rice" and went on.
    const canvas = { width: 240, height: 240, getContext: () => null }
    const create = document.createElement.bind(document)
    vi.spyOn(document, 'createElement').mockImplementation(tag =>
      tag === 'canvas'
        ? {
            width: 0,
            height: 0,
            getContext: () => ({
              drawImage: () => {},
              getImageData: (sx, sy, w) => {
                const data = new Uint8ClampedArray(w * w * 4)
                for (let i = 0; i < data.length; i += 4) {
                  data[i] = 100
                  data[i + 1] = 100
                  data[i + 2] = 100
                  data[i + 3] = 255
                }
                for (let y = 12; y < 32; y++) {
                  for (let x = 12; x < 32; x++) {
                    const i = (y * w + x) * 4
                    data[i] = 252
                    data[i + 1] = 252
                    data[i + 2] = 250
                    data[i + 3] = 255
                  }
                }
                return { data }
              },
            }),
          }
        : create(tag)
    )
    const result = analyzePlateOnDevice(canvas)
    expect(result.rejected).toBe(true)
    expect(result.reasonFa).toContain('بشقاب')
  })

  it('analyzePlateOnDevice reads the dish from the plate, not from a fixed string', () => {
    const ghormeh = analyzePlateWith(plateCanvas([
      { from: [0.16, 0.16], to: [0.56, 0.56], color: 'herb' },
      { from: [0.56, 0.28], to: [0.80, 0.60], color: 'stew' },
      { from: [0.22, 0.60], to: [0.64, 0.80], color: 'rice' },
    ]))
    const salad = analyzePlateWith(plateCanvas([
      { from: [0.18, 0.20], to: [0.52, 0.56], color: 'tomato' },
      { from: [0.52, 0.20], to: [0.82, 0.56], color: 'cucumber' },
      { from: [0.28, 0.58], to: [0.66, 0.78], color: 'herb' },
    ]))
    const tahchin = analyzePlateWith(plateCanvas([
      { from: [0.20, 0.20], to: [0.80, 0.80], color: 'saffron' },
    ]))

    expect(ghormeh.rejected).toBeUndefined()
    // The three plates must not collapse onto one answer, which is the bug this covers.
    expect(new Set([ghormeh.dishId, salad.dishId, tahchin.dishId]).size).toBe(3)
    // A green plate reads as a green dish, and the close runners-up stay one tap away.
    expect(['ghormeh_sabzi', 'sabzi_polo_mahi', 'kuku_sabzi']).toContain(ghormeh.dishId)
    expect(ghormeh.alternatives.length).toBeGreaterThan(0)
    expect(salad.dishId).toBe('salad_shirazi')
    expect(tahchin.dishId).toBe('tahchin')
  })

  it('analyzePlateOnDevice logs a real database dish with an honest, editable estimate', () => {
    const result = analyzePlateWith(plateCanvas([
      { from: [0.16, 0.16], to: [0.56, 0.56], color: 'herb' },
      { from: [0.56, 0.28], to: [0.80, 0.60], color: 'stew' },
      { from: [0.56, 0.60], to: [0.80, 0.78], color: 'tomato' },
    ]))

    expect(result.items).toHaveLength(1)
    const item = result.items[0]
    expect(FOOD_DATABASE.some(f => f.id === item.foodId)).toBe(true)
    expect(item.grams).toBeGreaterThanOrEqual(150)
    expect(item.grams).toBeLessThanOrEqual(520)
    expect(item.kcal).toBe(Math.round((item.kcalPer100g * item.grams) / 100))
    expect(result.totals.kcal).toBe(item.kcal)
    // Confidence is measured, so it can never print the old fixed ۹۸٪.
    expect(result.confidence).toBeLessThan(0.95)
    expect(result.confidence).toBeGreaterThan(0.2)
  })
})
