#!/usr/bin/env node
/**
 * Sync & Extract Iranian Barcodes from Open Food Facts API
 * Extracts products with country=iran or 626 barcode prefix,
 * normalizes macros, and updates local offline JSON database.
 *
 * Usage:
 *   node scripts/sync-iran-barcodes.mjs
 *   node scripts/sync-iran-barcodes.mjs --pages=3
 */

import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUTPUT_PATH = path.resolve(__dirname, '../src/domains/nutrition/features/calories/iranian_barcodes.json')

const ARGS = process.argv.slice(2)
const pagesArg = ARGS.find(a => a.startsWith('--pages='))
const MAX_PAGES = pagesArg ? parseInt(pagesArg.split('=')[1], 10) : 2

function pickIcon(category = '', name = '') {
  const text = `${category} ${name}`.toLowerCase()
  if (text.includes('شیر') || text.includes('milk') || text.includes('دوغ')) return '🥛'
  if (text.includes('ماست') || text.includes('yogurt')) return '🥣'
  if (text.includes('پنیر') || text.includes('cheese')) return '🧀'
  if (text.includes('تن ماهی') || text.includes('fish') || text.includes('tuna')) return '🐟'
  if (text.includes('تخم مرغ') || text.includes('egg')) return '🥚'
  if (text.includes('شکلات') || text.includes('chocolate')) return '🍫'
  if (text.includes('آبمیوه') || text.includes('juice') || text.includes('نوشیدنی')) return '🧃'
  if (text.includes('کنسرو') || text.includes('لوبیا') || text.includes('عدس')) return '🥫'
  if (text.includes('ماکارونی') || text.includes('pasta')) return '🍝'
  if (text.includes('جو') || text.includes('oat') || text.includes('غلات')) return '🥣'
  if (text.includes('نان') || text.includes('bread')) return '🍞'
  return '📦'
}

async function fetchPage(page) {
  const url = `https://world.openfoodfacts.org/cgi/search.pl?action=process&tagtype_0=countries&tag_contains_0=contains&tag_0=iran&page_size=50&page=${page}&json=true&fields=code,product_name,product_name_fa,product_name_en,brands,nutriments,serving_quantity,categories`

  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 8000)
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'OpenGym-OfflineExtractor/1.0 (https://github.com/opengym)',
        'Accept': 'application/json',
      },
    })
    clearTimeout(timer)

    if (!resp.ok) {
      console.warn(`[sync-iran-barcodes] Page ${page} failed with status: ${resp.status}`)
      return []
    }

    const data = await resp.json()
    return data.products || []
  } catch (err) {
    console.warn(`[sync-iran-barcodes] Page ${page} error:`, err.message)
    return []
  }
}

async function main() {
  console.log(`[sync-iran-barcodes] Starting extraction from Open Food Facts (max pages: ${MAX_PAGES})...`)

  // Read existing database to preserve manual items
  let existing = {}
  try {
    const raw = await fs.readFile(OUTPUT_PATH, 'utf-8')
    existing = JSON.parse(raw)
  } catch {
    existing = {}
  }

  let totalFetched = 0
  let totalAdded = 0
  const merged = { ...existing }

  for (let page = 1; page <= MAX_PAGES; page++) {
    console.log(`[sync-iran-barcodes] Fetching page ${page}...`)
    const products = await fetchPage(page)
    if (!products || products.length === 0) break

    totalFetched += products.length

    for (const p of products) {
      const code = String(p.code || '').trim()
      if (!code || code.length < 8) continue

      const nameFa = p.product_name_fa || p.product_name || p.product_name_en || ''
      if (!nameFa) continue

      const nut = p.nutriments || {}
      const kcal = Math.round(Number(nut['energy-kcal_100g'] || nut['energy-kcal'] || 0))
      const protein = Number(Number(nut.proteins_100g || nut.proteins || 0).toFixed(1))
      const carbs = Number(Number(nut.carbohydrates_100g || nut.carbohydrates || 0).toFixed(1))
      const fat = Number(Number(nut.fat_100g || nut.fat || 0).toFixed(1))

      // Only save items with valid nutritional data
      if (kcal <= 0 && protein <= 0 && carbs <= 0 && fat <= 0) continue

      const servingGrams = Math.round(Number(p.serving_quantity)) || 100

      if (!merged[code]) {
        totalAdded++
      }

      merged[code] = {
        nameFa,
        brand: p.brands || '',
        kcalPer100g: kcal,
        proteinPer100g: protein,
        carbsPer100g: carbs,
        fatPer100g: fat,
        servingGrams: servingGrams > 0 ? servingGrams : 100,
        icon: pickIcon(p.categories, nameFa),
      }
    }
  }

  // Sort keys by barcode
  const sorted = {}
  for (const k of Object.keys(merged).sort()) {
    sorted[k] = merged[k]
  }

  await fs.writeFile(OUTPUT_PATH, JSON.stringify(sorted, null, 2) + '\n', 'utf-8')

  console.log(`[sync-iran-barcodes] Success! Fetched: ${totalFetched}, Total items in catalogue: ${Object.keys(sorted).length} (newly added: ${totalAdded})`)
  console.log(`[sync-iran-barcodes] Saved to: ${path.relative(process.cwd(), OUTPUT_PATH)}`)
}

main().catch(err => {
  console.error('[sync-iran-barcodes] Fatal error:', err)
  process.exit(1)
})
