import { createContactShadowTexture } from './companion-scene-textures.js'

/**
 * Studio lighting rig for the clay companion: warm key, cool fill, rim, plus the fake soft
 * contact shadow that grounds the character. Parameters are tuned for the toy-clay look.
 */
export function addCompanionLights(THREE, scene) {
  // Lights
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.9)
  scene.add(ambientLight)

  // Key light (warm top-right studio light)
  const keyLight = new THREE.DirectionalLight(0xfff8ee, 1.3)
  keyLight.position.set(3, 5, 4)
  keyLight.castShadow = true
  keyLight.shadow.mapSize.width = 1024
  keyLight.shadow.mapSize.height = 1024
  keyLight.shadow.bias = -0.001
  scene.add(keyLight)

  // Fill light (soft cool fill from opposite side)
  const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.7)
  fillLight.position.set(-4, 1.5, 2.5)
  scene.add(fillLight)

  // Rim light (sharp back light creating edge glow on head)
  const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.2)
  rimLight.position.set(0, 4, -4)
  scene.add(rimLight)
}

/** Realistic soft contact shadow on the ground, drawn as a transparent plane. */
export function addCompanionContactShadow(THREE, scene) {
  const shadowTex = createContactShadowTexture(THREE)
  const shadowPlaneGeo = new THREE.PlaneGeometry(2.8, 1.6)
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
  })
  const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowMat)
  shadowPlane.rotation.x = -Math.PI / 2
  shadowPlane.position.set(0, -1.38, 0.1)
  scene.add(shadowPlane)
}
