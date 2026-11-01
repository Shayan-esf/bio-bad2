/**
 * Body, face and cheeks of the clay companion. Every geometry/material parameter is part of the
 * character's look — change them here and every screen that shows the mascot changes with it.
 */

/** Torso, head, eyes, highlights, smile and rosy cheeks. Returns the cheek handles. */
export function buildCompanionBody(THREE, { charGroup, bodyMat, morph }) {
  // 1. Torso/Head (Cute Chubby Pear-shape blob)
  // Base pear body composed of two overlapping smooth spheres
  const lowerBodyGeo = new THREE.SphereGeometry(1.05, 36, 36)
  const lowerBody = new THREE.Mesh(lowerBodyGeo, bodyMat)
  lowerBody.scale.set(1.08, 1.12, 1.0)
  lowerBody.position.set(0, -0.18, 0)
  lowerBody.castShadow = true
  charGroup.add(lowerBody)

  const headGeo = new THREE.SphereGeometry(0.96, 36, 36)
  const head = new THREE.Mesh(headGeo, bodyMat)
  head.scale.set(1.0, 1.05, 0.95)
  head.position.set(0, 0.65, 0)
  head.castShadow = true
  charGroup.add(head)

  // 2. Big Cute Glossy Eyes
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.06,
    metalness: 0.15,
  })
  const eyeGeo = new THREE.SphereGeometry(0.185, 24, 24)

  // Right Eye
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat)
  rightEye.scale.set(0.95, 1.05, 0.5)
  rightEye.position.set(0.35, 0.75, 0.88)
  charGroup.add(rightEye)

  // Left Eye
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat)
  leftEye.scale.set(0.95, 1.05, 0.5)
  leftEye.position.set(-0.35, 0.75, 0.88)
  charGroup.add(leftEye)

  // Highlights (Specularity catchlights on eyes)
  const highlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff })
  const bigLightGeo = new THREE.SphereGeometry(0.06, 16, 16)
  const smallLightGeo = new THREE.SphereGeometry(0.03, 16, 16)

  // Right Eye Highlights
  const rHigh1 = new THREE.Mesh(bigLightGeo, highlightMat)
  rHigh1.position.set(0.38, 0.81, 0.96)
  charGroup.add(rHigh1)
  const rHigh2 = new THREE.Mesh(smallLightGeo, highlightMat)
  rHigh2.position.set(0.3, 0.7, 0.96)
  charGroup.add(rHigh2)

  // Left Eye Highlights
  const lHigh1 = new THREE.Mesh(bigLightGeo, highlightMat)
  lHigh1.position.set(-0.32, 0.81, 0.96)
  charGroup.add(lHigh1)
  const lHigh2 = new THREE.Mesh(smallLightGeo, highlightMat)
  lHigh2.position.set(-0.4, 0.7, 0.96)
  charGroup.add(lHigh2)

  // 3. Cute Smile (Curved arc)
  const smileCurve = new THREE.EllipseCurve(
    0,
    0,
    0.12,
    0.08,
    Math.PI * 1.15,
    Math.PI * 1.85,
    false,
    0
  )
  const smilePoints = smileCurve.getPoints(24)
  const smileGeo = new THREE.BufferGeometry().setFromPoints(
    smilePoints.map((p) => new THREE.Vector3(p.x, p.y, 0))
  )
  const smileMat = new THREE.LineBasicMaterial({
    color: 0x0f172a,
    linewidth: 4,
  })
  const smile = new THREE.Line(smileGeo, smileMat)
  smile.position.set(0, 0.58, 0.97)
  smile.rotation.x = -0.1
  charGroup.add(smile)

  // 3b. Rosy Cheeks
  const cheekMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(morph.cheekColor || '#F472B6'),
    roughness: 0.4,
    transparent: true,
    opacity: morph.cheekOpacity || 0.6,
  })
  const cheekGeo = new THREE.SphereGeometry(0.12, 16, 16)
  const cheeksGroup = new THREE.Group()
  const leftCheek = new THREE.Mesh(cheekGeo, cheekMat)
  leftCheek.scale.set(1.4, 0.8, 0.4)
  leftCheek.position.set(-0.55, 0.58, 0.84)
  cheeksGroup.add(leftCheek)
  const rightCheek = new THREE.Mesh(cheekGeo, cheekMat)
  rightCheek.scale.set(1.4, 0.8, 0.4)
  rightCheek.position.set(0.55, 0.58, 0.84)
  cheeksGroup.add(rightCheek)
  cheeksGroup.visible = !!morph.cheeks
  charGroup.add(cheeksGroup)

  return { cheeksGroup, cheekMat }
}
