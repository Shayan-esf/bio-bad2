/**
 * Optional accessories of the clay companion: lion ears, headband, sprout, pistachio cap, the
 * female bow hairpin and eyelashes. Visibility follows the morph/gender at build time; live
 * updates go through companion-morph-apply.js.
 */

/** Builds every accessory group hidden or shown for the given morph/gender. */
export function buildCompanionAccessories(
  THREE,
  { charGroup, morph, gender, cheeksGroup, cheekMat }
) {
  // 3c. Accessories (Lion Ears, Headband, Sprout, Pistachio Cap)
  const lionEarsGroup = new THREE.Group()
  const earMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 })
  const innerEarMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.5 })
  const earGeo = new THREE.SphereGeometry(0.24, 20, 20)
  const innerEarGeo = new THREE.SphereGeometry(0.14, 16, 16)

  const leftEar = new THREE.Mesh(earGeo, earMat)
  leftEar.position.set(-0.65, 1.42, 0.1)
  lionEarsGroup.add(leftEar)
  const leftInner = new THREE.Mesh(innerEarGeo, innerEarMat)
  leftInner.position.set(-0.65, 1.42, 0.22)
  lionEarsGroup.add(leftInner)

  const rightEar = new THREE.Mesh(earGeo, earMat)
  rightEar.position.set(0.65, 1.42, 0.1)
  lionEarsGroup.add(rightEar)
  const rightInner = new THREE.Mesh(innerEarGeo, innerEarMat)
  rightInner.position.set(0.65, 1.42, 0.22)
  lionEarsGroup.add(rightInner)
  lionEarsGroup.visible = morph.accessory === 'lion_ears'
  charGroup.add(lionEarsGroup)

  const headbandMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 })
  const headbandGeo = new THREE.TorusGeometry(0.92, 0.08, 16, 32)
  const headbandMesh = new THREE.Mesh(headbandGeo, headbandMat)
  headbandMesh.rotation.x = Math.PI / 2 + 0.1
  headbandMesh.position.set(0, 1.05, 0.08)
  headbandMesh.visible = morph.accessory === 'headband'
  charGroup.add(headbandMesh)

  const sproutGroup = new THREE.Group()
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.3 })
  const stemGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.32, 12)
  const stem = new THREE.Mesh(stemGeo, stemMat)
  stem.position.set(0, 1.68, 0)
  sproutGroup.add(stem)

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.3 })
  const leafGeo = new THREE.SphereGeometry(0.12, 14, 14)
  const leaf1 = new THREE.Mesh(leafGeo, leafMat)
  leaf1.scale.set(1.4, 0.4, 0.8)
  leaf1.position.set(-0.14, 1.82, 0)
  leaf1.rotation.z = 0.4
  sproutGroup.add(leaf1)
  const leaf2 = new THREE.Mesh(leafGeo, leafMat)
  leaf2.scale.set(1.4, 0.4, 0.8)
  leaf2.position.set(0.14, 1.82, 0)
  leaf2.rotation.z = -0.4
  sproutGroup.add(leaf2)
  sproutGroup.visible = morph.accessory === 'sprout'
  charGroup.add(sproutGroup)

  const capMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.4 })
  const capGeo = new THREE.ConeGeometry(0.65, 0.38, 24)
  const pistachioCapMesh = new THREE.Mesh(capGeo, capMat)
  pistachioCapMesh.position.set(0, 1.62, 0)
  pistachioCapMesh.rotation.z = -0.15
  pistachioCapMesh.visible = morph.accessory === 'pistachio_cap'
  charGroup.add(pistachioCapMesh)

  // Female Pink Bow Hairpin
  const femaleBowGroup = new THREE.Group()
  femaleBowGroup.position.set(0.66, 1.25, 0.42)
  femaleBowGroup.rotation.set(0.12, -0.22, -0.25)

  const pinMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.8 })
  const pinGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.36, 10)
  const pinMesh = new THREE.Mesh(pinGeo, pinMat)
  pinMesh.rotation.z = Math.PI / 3
  femaleBowGroup.add(pinMesh)

  const bowKnotMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.3 })
  const knotGeo = new THREE.SphereGeometry(0.065, 16, 16)
  const knotMesh = new THREE.Mesh(knotGeo, bowKnotMat)
  femaleBowGroup.add(knotMesh)

  const bowWingMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.35 })
  const wingGeo = new THREE.SphereGeometry(0.11, 16, 16)

  const leftWing = new THREE.Mesh(wingGeo, bowWingMat)
  leftWing.scale.set(1.4, 0.7, 0.5)
  leftWing.position.set(-0.11, 0.05, 0)
  leftWing.rotation.z = 0.35
  femaleBowGroup.add(leftWing)

  const rightWing = new THREE.Mesh(wingGeo, bowWingMat)
  rightWing.scale.set(1.4, 0.7, 0.5)
  rightWing.position.set(0.11, 0.05, 0)
  rightWing.rotation.z = -0.35
  femaleBowGroup.add(rightWing)

  femaleBowGroup.visible = gender === 'female'
  charGroup.add(femaleBowGroup)

  // Female Delicate Eyelashes
  const femaleLashesGroup = new THREE.Group()
  const lashMat = new THREE.LineBasicMaterial({ color: 0x0f172a, linewidth: 3 })

  const leftLashPoints = [
    new THREE.Vector3(-0.46, 0.88, 0.92),
    new THREE.Vector3(-0.52, 0.94, 0.88),
  ]
  const leftLashGeo = new THREE.BufferGeometry().setFromPoints(leftLashPoints)
  const leftLash = new THREE.Line(leftLashGeo, lashMat)
  femaleLashesGroup.add(leftLash)

  const rightLashPoints = [
    new THREE.Vector3(0.46, 0.88, 0.92),
    new THREE.Vector3(0.52, 0.94, 0.88),
  ]
  const rightLashGeo = new THREE.BufferGeometry().setFromPoints(rightLashPoints)
  const rightLash = new THREE.Line(rightLashGeo, lashMat)
  femaleLashesGroup.add(rightLash)

  femaleLashesGroup.visible = gender === 'female'
  charGroup.add(femaleLashesGroup)

  return {
    cheeks: cheeksGroup,
    cheekMat,
    lionEars: lionEarsGroup,
    headband: headbandMesh,
    sprout: sproutGroup,
    pistachioCap: pistachioCapMesh,
    femaleBow: femaleBowGroup,
    femaleLashes: femaleLashesGroup,
  }
}
