import { buildCompanionCharacter } from './companion-character-build.js'
import { addCompanionContactShadow, addCompanionLights } from './companion-scene-lights.js'

/**
 * three.js stage plumbing for the companion canvas: camera, renderer and the populated scene.
 * Everything here runs once per mount; React lifecycle stays in Companion3DCanvas.jsx.
 */

/** Narrow portrait lens used for the mascot. */
export function createCompanionCamera(THREE, width, height) {
  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100)
  camera.position.set(0, 0.2, 5.8)
  return camera
}

/** Transparent, antialiased renderer mounted directly into the container. */
export function createCompanionRenderer(THREE, { container, width, height }) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  renderer.setSize(width, height)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  if (THREE.ACESFilmicToneMapping) {
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
  }

  container.replaceChildren(renderer.domElement)

  return renderer
}

/** Adds the lighting rig, the character and its contact shadow to the scene. */
export function populateCompanionScene(THREE, { scene, palette, name, pose, morph, gender }) {
  addCompanionLights(THREE, scene)

  const character = buildCompanionCharacter(THREE, { palette, name, pose, morph, gender })
  scene.add(character.charGroup)

  addCompanionContactShadow(THREE, scene)

  return character
}
