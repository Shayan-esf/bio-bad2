import { saveCachedProduct, addRecentScan } from './food-scanner.js'

// Registering a barcode the Iranian database does not know: keep it on the device right away, and
// offer it to the catalogue in the background — a lost upload must never lose the entry.
export function contributeBarcodeProduct(product) {
  saveCachedProduct(product.barcode, product)
  addRecentScan(product)

  try {
    fetch('/api/calorie/barcode', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        barcode: product.barcode,
        nameFa: product.nameFa,
        brand: product.brand,
        kcalPer100g: product.kcalPer100g,
        proteinPer100g: product.proteinPer100g,
        carbsPer100g: product.carbsPer100g,
        fatPer100g: product.fatPer100g,
        servingGrams: product.servingGrams,
      }),
    }).catch(() => {})
  } catch {
    // offline or server unavailable
  }
}
