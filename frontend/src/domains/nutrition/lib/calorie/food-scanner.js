/**
 * On-Device Food & Barcode Scanner for OpenGym
 * Zero server AI cost, 100% on-device vision, haptic/audio feedback,
 * offline Iranian barcode database + Open Food Facts API integration.
 */

import { FOOD_DATABASE } from '@shared/lib/nutrition/calorie-dataset.js'
import IRANIAN_BARCODES_CATALOGUE from '../../features/calories/iranian_barcodes.json'

let _barcodeDetector = null
let _detectorChecked = false

// Offline local cache key
const CACHE_STORAGE_KEY = 'opengym_scanned_barcodes_v1'
const RECENT_SCANS_KEY = 'opengym_recent_scans_v1'

/**
 * Common Iranian supermarket items with standard barcodes (EAN-13 starting with 626)
 * Sourced from Open Food Facts & verified local database.
 * Available 100% offline without any network connection.
 */
export const OFFLINE_IRANIAN_BARCODES = {
  ...IRANIAN_BARCODES_CATALOGUE,
}

/**
 * Native Haptic + Synthesized Audio beep on barcode/food detected
 * zero asset load, works in mobile browsers
 */
export function playScanFeedback() {
  try {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([40, 30, 60])
    }

    const AudioCtx = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)
    if (AudioCtx) {
      const ctx = new AudioCtx()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(880, ctx.currentTime) // A5 pleasant chime
      gain.gain.setValueAtTime(0.08, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + 0.14)
    }
  } catch {
    // Ignore audio policies
  }
}

/**
 * Toggle flashlight/torch on mobile camera track if supported
 */
export async function toggleTorch(videoTrack, enable = true) {
  if (!videoTrack || typeof videoTrack.applyConstraints !== 'function') return false
  try {
    const caps = videoTrack.getCapabilities?.() || {}
    if (caps.torch) {
      await videoTrack.applyConstraints({
        advanced: [{ torch: Boolean(enable) }],
      })
      return true
    }
  } catch (err) {
    console.warn('[food-scanner] Torch toggle failed:', err)
  }
  return false
}

/**
 * Set digital zoom if supported by mobile lens
 */
export async function setCameraZoom(videoTrack, zoomValue) {
  if (!videoTrack || typeof videoTrack.applyConstraints !== 'function') return false
  try {
    const caps = videoTrack.getCapabilities?.() || {}
    if (caps.zoom) {
      const min = caps.zoom.min || 1
      const max = Math.min(caps.zoom.max || 5, 4)
      const clamped = Math.max(min, Math.min(max, zoomValue))
      await videoTrack.applyConstraints({
        advanced: [{ zoom: clamped }],
      })
      return true
    }
  } catch {
    // ignore
  }
  return false
}

/**
 * Get or initialize on-device BarcodeDetector instance
 */
export async function getBarcodeDetector() {
  if (_detectorChecked) return _barcodeDetector
  _detectorChecked = true

  if (typeof window === 'undefined' || typeof window.BarcodeDetector !== 'function') {
    _barcodeDetector = null
    return null
  }

  try {
    const supportedFormats = await window.BarcodeDetector.getSupportedFormats().catch(() => [])
    const desired = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'qr_code']
    const formats = desired.filter(fmt => supportedFormats.includes(fmt))

    if (formats.length > 0) {
      _barcodeDetector = new window.BarcodeDetector({ formats })
    } else {
      _barcodeDetector = new window.BarcodeDetector()
    }
  } catch (err) {
    console.warn('[food-scanner] BarcodeDetector init failed:', err)
    _barcodeDetector = null
  }

  return _barcodeDetector
}

/**
 * Detect barcode from a <video>, <img>, or <canvas> element on-device
 */
export async function detectBarcode(sourceElement) {
  if (!sourceElement) return null

  const detector = await getBarcodeDetector()
  if (!detector) return null

  try {
    const barcodes = await detector.detect(sourceElement)
    if (barcodes && barcodes.length > 0) {
      const code = barcodes[0].rawValue || barcodes[0].displayValue || ''
      if (code) {
        return {
          code: code.trim(),
          format: barcodes[0].format || 'barcode',
        }
      }
    }
  } catch {
    // Frame drop or busy detector is expected during continuous streaming
  }

  return null
}

/**
 * Read cached barcode item from localStorage
 */
function getCachedProduct(barcode) {
  try {
    const raw = localStorage.getItem(CACHE_STORAGE_KEY)
    if (!raw) return null
    const cache = JSON.parse(raw)
    return cache[barcode] || null
  } catch {
    return null
  }
}

/**
 * Save product to local persistent storage for offline reuse
 */
export function saveCachedProduct(barcode, product) {
  try {
    const raw = localStorage.getItem(CACHE_STORAGE_KEY) || '{}'
    const cache = JSON.parse(raw)
    cache[barcode] = {
      ...product,
      cachedAt: Date.now(),
    }
    localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(cache))
  } catch {
    // ignore quota errors
  }
}

/**
 * Get recent scans list from localStorage
 */
export function getRecentScans() {
  try {
    const raw = localStorage.getItem(RECENT_SCANS_KEY)
    if (!raw) return []
    const list = JSON.parse(raw)
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

/**
 * Add product to recent scans history
 */
export function addRecentScan(product) {
  if (!product || !product.nameFa) return
  try {
    const recents = getRecentScans()
    const filtered = recents.filter(
      r => (product.barcode && r.barcode === product.barcode) || r.nameFa === product.nameFa
    )
    const updated = [
      {
        ...product,
        scannedAt: Date.now(),
      },
      ...recents.filter(
        r => !((product.barcode && r.barcode === product.barcode) || r.nameFa === product.nameFa)
      ),
    ].slice(0, 15)
    localStorage.setItem(RECENT_SCANS_KEY, JSON.stringify(updated))
  } catch {
    // ignore
  }
}

/**
 * Fetch product nutritional info by barcode with multi-tier resolution:
 * 1. Persistent localStorage cache (instant offline)
 * 2. Static offline Iranian food database
 * 3. Local FOOD_DATABASE match
 * 4. Open Food Facts API (free open source)
 */
export async function fetchProductByBarcode(rawBarcode) {
  const barcode = String(rawBarcode || '').trim().replace(/[^0-9]/g, '')
  if (!barcode) return null

  // 1. Cached lookup
  const cached = getCachedProduct(barcode)
  if (cached) {
    const item = { ...cached, source: 'cache' }
    addRecentScan(item)
    return item
  }

  // 2. Offline Iranian Barcodes
  const offlineMatch = OFFLINE_IRANIAN_BARCODES[barcode]
  if (offlineMatch) {
    const item = {
      barcode,
      source: 'offline_ir',
      nameFa: offlineMatch.nameFa,
      brand: offlineMatch.brand || '',
      icon: offlineMatch.icon || '📦',
      kcalPer100g: offlineMatch.kcalPer100g || 0,
      proteinPer100g: offlineMatch.proteinPer100g || 0,
      carbsPer100g: offlineMatch.carbsPer100g || 0,
      fatPer100g: offlineMatch.fatPer100g || 0,
      image: null,
      servingGrams: offlineMatch.servingGrams || 100,
    }
    saveCachedProduct(barcode, item)
    addRecentScan(item)
    return item
  }

  // 3. Local database match
  const localMatch = FOOD_DATABASE.find(f => f.barcode === barcode || f.id === `barcode_${barcode}`)
  if (localMatch) {
    const item = {
      barcode,
      source: 'local_db',
      nameFa: localMatch.nameFa,
      brand: localMatch.brand || '',
      icon: localMatch.icon || '📦',
      kcalPer100g: localMatch.kcalPer100g || 0,
      proteinPer100g: localMatch.proteinPer100g || 0,
      carbsPer100g: localMatch.carbsPer100g || 0,
      fatPer100g: localMatch.fatPer100g || 0,
      image: localMatch.image || null,
      servingGrams: localMatch.defaultAmount || 100,
    }
    saveCachedProduct(barcode, item)
    addRecentScan(item)
    return item
  }

  // 4. Try backend proxy & crowdsource sync (/api/calorie/barcode/:code)
  try {
    const backendRes = await fetch(`/api/calorie/barcode/${encodeURIComponent(barcode)}`, {
      headers: { 'Accept': 'application/json' },
    })
    if (backendRes.ok) {
      const bData = await backendRes.json()
      if (bData && bData.ok && bData.product) {
        const item = {
          barcode,
          source: bData.source || 'server_api',
          nameFa: bData.product.nameFa,
          brand: bData.product.brand || '',
          icon: bData.product.icon || '📦',
          kcalPer100g: bData.product.kcalPer100g || 0,
          proteinPer100g: bData.product.proteinPer100g || 0,
          carbsPer100g: bData.product.carbsPer100g || 0,
          fatPer100g: bData.product.fatPer100g || 0,
          image: bData.product.image || null,
          servingGrams: bData.product.servingGrams || 100,
        }
        saveCachedProduct(barcode, item)
        addRecentScan(item)
        return item
      }
    }
  } catch {
    // backend proxy unavailable or offline, continue to direct Open Food Facts
  }

  // 5. Direct fetch from Open Food Facts API (fallback)
  const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json?fields=product_name,product_name_fa,product_name_en,brands,nutriments,image_url,serving_quantity,serving_size,quantity`

  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 4500)

    const resp = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
      },
    })
    clearTimeout(timer)

    if (resp.ok) {
      const data = await resp.json()
      if (data && data.status === 1 && data.product) {
        const prod = data.product
        const nut = prod.nutriments || {}

        const kcal = Math.round(Number(nut['energy-kcal_100g'] || nut['energy-kcal'] || 0))
        const protein = Number(Number(nut.proteins_100g || nut.proteins || 0).toFixed(1))
        const carbs = Number(Number(nut.carbohydrates_100g || nut.carbohydrates || 0).toFixed(1))
        const fat = Number(Number(nut.fat_100g || nut.fat || 0).toFixed(1))

        const nameFa = prod.product_name_fa || prod.product_name || prod.product_name_en || `محصول با بارکد ${barcode}`
        const brand = prod.brands || ''
        const servingGrams = Math.round(Number(prod.serving_quantity)) || 100

        const item = {
          barcode,
          source: 'openfoodfacts',
          nameFa: brand ? `${brand} - ${nameFa}` : nameFa,
          brand,
          icon: '📦',
          kcalPer100g: kcal,
          proteinPer100g: protein,
          carbsPer100g: carbs,
          fatPer100g: fat,
          image: prod.image_url || null,
          servingGrams: servingGrams > 0 ? servingGrams : 100,
        }
        saveCachedProduct(barcode, item)
        addRecentScan(item)
        return item
      }
    }
  } catch (err) {
    console.warn('[food-scanner] Open Food Facts lookup failed:', err.message)
  }

  // 5. Unknown barcode found
  return {
    barcode,
    source: 'unknown',
    nameFa: `محصول بارکد ${barcode}`,
    brand: '',
    icon: '🏷️',
    kcalPer100g: 0,
    proteinPer100g: 0,
    carbsPer100g: 0,
    fatPer100g: 0,
    image: null,
    servingGrams: 100,
    isUnregistered: true,
  }
}

/**
 * Quality Assessment badge based on macro profile
 */
export function getMacroQualityBadge(protein, carbs, fat, kcal) {
  if (!kcal || kcal <= 0) return { label: 'کالری صفر', tone: 'neutral' }
  const proteinCals = protein * 4
  const proteinRatio = proteinCals / kcal

  if (proteinRatio >= 0.35) {
    return { label: 'غنی از پروتئین عضلانی 💪', tone: 'emerald' }
  }
  if (proteinRatio >= 0.22) {
    return { label: 'پروتئین متوسط و متعادل ⚖️', tone: 'sky' }
  }
  if (carbs * 4 / kcal >= 0.65) {
    return { label: 'منبع انرژی و کربوهیدرات ⚡', tone: 'amber' }
  }
  if (fat * 9 / kcal >= 0.55) {
    return { label: 'چربی بالا 🥑', tone: 'purple' }
  }
  return { label: 'ترکیب روزمره متعادل 🌱', tone: 'neutral' }
}

/**
 * Colour signature of an Iranian plate, as the share each hue band takes of the food pixels plus
 * how much of the plate those pixels cover. ids are reused from FOOD_DATABASE so a logged scan is
 * a real food row, never a string invented by the scanner.
 */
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
