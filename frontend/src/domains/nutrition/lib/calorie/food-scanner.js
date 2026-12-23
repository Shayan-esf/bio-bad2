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
export { analyzePlateOnDevice, calcNutrients } from './plate-analyzer.js'
