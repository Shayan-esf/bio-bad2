/**
 * Canvas-backed textures for the clay companion scene: the Persian name placard and the soft
 * contact shadow under the character. Pure DOM/canvas work — no React, no scene graph.
 */

const PLACARD_FONT = '900 68px "IRANYekanX", "IRANYekan", "Vazirmatn", Tahoma, sans-serif'

/**
 * Creates dynamic high-res placard texture with Persian name
 */
export function createPlacardTexture(THREE, name = 'فندق') {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const ctx = canvas.getContext('2d')

  // Smooth background
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  // Soft border
  ctx.strokeStyle = '#E5E7EB'
  ctx.lineWidth = 8
  ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8)

  // Name text
  ctx.fillStyle = '#0F172A'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = PLACARD_FONT
  ctx.direction = 'rtl'
  ctx.fillText(name || 'فندق', canvas.width / 2, canvas.height / 2 + 6)

  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return { texture, canvas, ctx }
}

/**
 * Repaints the live placard canvas in place after the companion is renamed.
 */
export function redrawPlacardTexture({ texture, canvas, ctx }, name = 'فندق') {
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = '#E2E8F0'
  ctx.lineWidth = 8
  ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8)

  ctx.fillStyle = '#0F172A'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = PLACARD_FONT
  ctx.direction = 'rtl'
  ctx.fillText(name || 'فندق', canvas.width / 2, canvas.height / 2 + 6)
  texture.needsUpdate = true
}

/**
 * Radial-gradient blob used as the fake soft contact shadow on the ground.
 */
export function createContactShadowTexture(THREE) {
  const shadowCanvas = document.createElement('canvas')
  shadowCanvas.width = 256
  shadowCanvas.height = 256
  const sCtx = shadowCanvas.getContext('2d')
  const gradient = sCtx.createRadialGradient(128, 128, 0, 128, 128, 120)
  gradient.addColorStop(0, 'rgba(15, 23, 42, 0.42)')
  gradient.addColorStop(0.35, 'rgba(15, 23, 42, 0.22)')
  gradient.addColorStop(0.7, 'rgba(15, 23, 42, 0.06)')
  gradient.addColorStop(1, 'rgba(15, 23, 42, 0.0)')
  sCtx.fillStyle = gradient
  sCtx.fillRect(0, 0, 256, 256)

  return new THREE.CanvasTexture(shadowCanvas)
}
