/**
 * On-device plate vision analyzer extracted from food-scanner.js.
 * Classifies Iranian dishes from canvas color & luminance heuristics.
 */
import { FOOD_DATABASE } from '@shared/lib/nutrition/calorie-dataset.js'

/**
 * Calculate nutrients for a given item and grams
 */
export function calcNutrients(food, grams) {
  const g = Math.max(1, Number(grams) || 100)
  const factor = g / 100
  return {
    grams: g,
    kcal: Math.round((food.kcalPer100g || 0) * factor),
    protein: Number(((food.proteinPer100g || 0) * factor).toFixed(1)),
    carbs: Number(((food.carbsPer100g || 0) * factor).toFixed(1)),
    fat: Number(((food.fatPer100g || 0) * factor).toFixed(1)),
  }
}
const DISH_PROFILES = [
  { id: 'ghormeh_sabzi', herb: 0.52, red: 0.05, gold: 0.05, roast: 0.38, fill: 0.42 },
  { id: 'sabzi_polo_mahi', herb: 0.60, red: 0.04, gold: 0.10, roast: 0.26, fill: 0.40 },
  { id: 'kuku_sabzi', herb: 0.70, red: 0.04, gold: 0.18, roast: 0.08, fill: 0.34 },
  { id: 'ash_reshteh', herb: 0.38, red: 0.08, gold: 0.14, roast: 0.40, fill: 0.38 },
  { id: 'mirza_ghasemi', herb: 0.40, red: 0.34, gold: 0.06, roast: 0.20, fill: 0.34 },
  { id: 'salad_shirazi', herb: 0.42, red: 0.50, gold: 0.05, roast: 0.03, fill: 0.45 },
  { id: 'gheimeh', herb: 0.16, red: 0.30, gold: 0.08, roast: 0.46, fill: 0.33 },
  { id: 'loobia_polo', herb: 0.12, red: 0.30, gold: 0.10, roast: 0.48, fill: 0.31 },
  { id: 'zereshk_polo', herb: 0.05, red: 0.45, gold: 0.12, roast: 0.38, fill: 0.30 },
  { id: 'omelette_irany', herb: 0.06, red: 0.44, gold: 0.36, roast: 0.14, fill: 0.30 },
  { id: 'fesenjan', herb: 0.04, red: 0.16, gold: 0.04, roast: 0.76, fill: 0.30 },
  { id: 'dizi', herb: 0.14, red: 0.26, gold: 0.10, roast: 0.50, fill: 0.32 },
  { id: 'chelo_koobideh', herb: 0.06, red: 0.10, gold: 0.20, roast: 0.64, fill: 0.24 },
  { id: 'kotlet', herb: 0.10, red: 0.08, gold: 0.30, roast: 0.52, fill: 0.28 },
  { id: 'chelo_kateh', herb: 0.08, red: 0.06, gold: 0.58, roast: 0.28, fill: 0.10 },
  { id: 'tahchin', herb: 0.04, red: 0.06, gold: 0.62, roast: 0.28, fill: 0.42 },
  { id: 'bread_sangak', herb: 0.04, red: 0.06, gold: 0.30, roast: 0.60, fill: 0.36 },
]

const DISH_BANDS = ['herb', 'red', 'gold', 'roast']

/**
 * Analyze plate image locally on device using canvas color & luminance heuristics
 */
export function analyzePlateOnDevice(canvas) {
  if (!canvas) return null

  const w = canvas.width
  const h = canvas.height
  if (!w || !h) return null

  // Only the middle of the frame is the plate; the corners hold the table, hands and the floor.
  const frameWindow = 0.78
  const srcSize = Math.round(Math.min(w, h) * frameWindow)
  const sx = Math.round((w - srcSize) / 2)
  const sy = Math.round((h - srcSize) / 2)

  const sampleW = Math.min(srcSize, 96)
  const offscreen = document.createElement('canvas')
  offscreen.width = sampleW
  offscreen.height = sampleW
  const octx = offscreen.getContext('2d', { willReadFrequently: true })
  if (!octx) return null
  octx.drawImage(canvas, sx, sy, srcSize, srcSize, 0, 0, sampleW, sampleW)

  const px = octx.getImageData(0, 0, sampleW, sampleW).data
  const total = sampleW * sampleW

  // Pass 1 — exposure and a grey-world white balance from the brightest neutral pixels, so warm
  // indoor light does not turn every pixel into "brown".
  let sumR = 0
  let sumG = 0
  let sumB = 0
  let sumV = 0
  let neutralCount = 0

  for (let i = 0; i < px.length; i += 4) {
    const r = px[i]
    const g = px[i + 1]
    const b = px[i + 2]
    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    const sat = max === 0 ? 0 : (max - min) / max
    sumV += max / 255
    if (sat < 0.14 && max > 150) {
      sumR += r
      sumG += g
      sumB += b
      neutralCount++
    }
  }

  const brightness = sumV / total

  if (brightness < 0.16) {
    return { rejected: true, reasonFa: 'نور تصویر کم است؛ فلاش را روشن کن یا بشقاب را در نور بگیر.' }
  }

  let gainR = 1
  let gainG = 1
  let gainB = 1
  if (neutralCount > total * 0.03) {
    const meanR = sumR / neutralCount
    const meanG = sumG / neutralCount
    const meanB = sumB / neutralCount
    const grey = (meanR + meanG + meanB) / 3
    const clampGain = mean => Math.max(0.7, Math.min(1.45, grey / mean))
    gainR = clampGain(meanR)
    gainG = clampGain(meanG)
    gainB = clampGain(meanB)
  }

  // Pass 2 — the white plate is located first; only pixels on top of it are counted as food, so a
  // dark or wooden background can never be read as a stew again.
  let minX = sampleW
  let maxX = -1
  let minY = sampleW
  let maxY = -1
  let platePixels = 0

  for (let y = 0; y < sampleW; y++) {
    for (let x = 0; x < sampleW; x++) {
      const i = (y * sampleW + x) * 4
      const r = px[i] * gainR
      const g = px[i + 1] * gainG
      const b = px[i + 2] * gainB
      const max = Math.max(r, g, b)
      const min = Math.min(r, g, b)
      if (max < 150) continue
      if ((max - min) / max > 0.16) continue
      platePixels++
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
    }
  }

  const plateFill = platePixels / total
  // A plate is a wide bright region, not a single glare pixel; requiring the span keeps a lamp
  // reflection out and guarantees the food window below has real area.
  if (plateFill < 0.05 || maxX - minX < sampleW * 0.3 || maxY - minY < sampleW * 0.3) {
    return { rejected: true, reasonFa: 'بشقاب در کادر پیدا نشد؛ بشقاب را کامل داخل مربع بگیر.' }
  }

  const padX = Math.max(1, Math.round((maxX - minX) * 0.08))
  const padY = Math.max(1, Math.round((maxY - minY) * 0.08))
  const bx0 = minX + padX
  const bx1 = maxX - padX
  const by0 = minY + padY
  const by1 = maxY - padY

  const bands = { herb: 0, red: 0, gold: 0, roast: 0 }
  let foodPixels = 0
  let plateArea = 0

  for (let y = by0; y <= by1; y++) {
    for (let x = bx0; x <= bx1; x++) {
      plateArea++
      const i = (y * sampleW + x) * 4
      const r = px[i] * gainR
      const g = px[i + 1] * gainG
      const b = px[i + 2] * gainB
      const max = Math.max(r, g, b)
      const min = Math.min(r, g, b)
      const sat = max === 0 ? 0 : (max - min) / max
      const val = max / 255
      // Neutral plate, shadow and blown-out highlights carry no colour information about the food.
      if (sat < 0.26 || val < 0.12 || val > 0.99) continue

      let hue = 0
      if (max === r) hue = ((g - b) / (max - min)) % 6
      else if (max === g) hue = (b - r) / (max - min) + 2
      else hue = (r - g) / (max - min) + 4
      hue *= 60
      if (hue < 0) hue += 360

      if (hue >= 65 && hue < 175) bands.herb++
      else if (hue < 18 || hue >= 345) bands.red++
      else if (hue < 36) bands.roast++
      else bands.gold++

      foodPixels++
    }
  }

  // Below this, the plate is just white: plain chelo with a saffron sprinkle is the faintest thing
  // worth naming, and anything less is an empty plate the user should re-shoot.
  if (foodPixels < plateArea * 0.06) {
    return { rejected: true, reasonFa: 'غذای رنگی در بشقاب دیده نشد؛ بشقاب را نزدیک‌تر و کامل‌تر بگیر.' }
  }

  const measured = DISH_BANDS.reduce((acc, band) => {
    acc[band] = bands[band] / foodPixels
    return acc
  }, {})
  // Share of the plate that carries colour, so framing and distance do not tilt the match.
  const foodFill = foodPixels / plateArea

  const ranked = DISH_PROFILES
    .map(profile => {
      const colorErr = DISH_BANDS.reduce(
        (sum, band) => sum + Math.abs(measured[band] - profile[band]),
        0
      )
      return { profile, score: 1 - (colorErr / 2 + Math.abs(foodFill - profile.fill)) }
    })
    .sort((a, b) => b.score - a.score)

  const dish = FOOD_DATABASE.find(f => f.id === ranked[0].profile.id)
  if (!dish) {
    return { rejected: true, reasonFa: 'این ترکیب در بانک غذای ایرانی ثبت نشده؛ از «افزودن جز» انتخابش کن.' }
  }

  // Colour alone cannot split qormeh-sabzi from sabzi-polo or kuku, so the close runners-up are
  // handed to the UI as one-tap choices instead of the scanner picking one and calling it certain.
  const alternatives = ranked
    .slice(1)
    .map(entry => FOOD_DATABASE.find(f => f.id === entry.profile.id))
    .filter(Boolean)
    .slice(0, 2)

  // Confidence is the quality of the colour match plus how far the runner-up was left behind. A
  // near-tie prints a low number instead of pretending the scanner knows.
  const gap = ranked[0].score - ranked[1].score
  const margin = Math.max(0, Math.min(1, gap * 4))
  const confidence = Math.max(0.25, Math.min(0.85, ranked[0].score * 0.55 + margin * 0.3))

  const grams = Math.round(Math.max(150, Math.min(520, 180 + foodFill * 480)))
  const items = [
    {
      id: `item_${dish.id}_${Date.now()}`,
      foodId: dish.id,
      nameFa: dish.nameFa,
      icon: dish.icon || '🍲',
      amount: 1,
      unit: 'بشقاب',
      kcalPer100g: dish.kcalPer100g,
      proteinPer100g: dish.proteinPer100g,
      carbsPer100g: dish.carbsPer100g,
      fatPer100g: dish.fatPer100g,
      ...calcNutrients(dish, grams),
    },
  ]

  const totals = items.reduce(
    (acc, it) => {
      acc.kcal += it.kcal || 0
      acc.protein += it.protein || 0
      acc.carbs += it.carbs || 0
      acc.fat += it.fat || 0
      return acc
    },
    { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  )

  totals.protein = Number(totals.protein.toFixed(1))
  totals.carbs = Number(totals.carbs.toFixed(1))
  totals.fat = Number(totals.fat.toFixed(1))

  return {
    dishId: dish.id,
    dishNameFa: dish.nameFa,
    icon: dish.icon || '🍲',
    confidence: Number(confidence.toFixed(2)),
    alternatives,
    items,
    totals,
    signals: {
      ...Object.fromEntries(DISH_BANDS.map(b => [b, Number(measured[b].toFixed(2))])),
      foodFill: Number(foodFill.toFixed(3)),
    },
  }
}
