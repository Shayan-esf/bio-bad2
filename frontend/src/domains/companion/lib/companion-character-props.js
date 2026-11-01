/**
 * Props and limbs of the clay companion: the white name placard, the hands/arms that hold it
 * (or cover the cheeks when shy), and the stubby feet. Pose drives every position.
 */

/** White name placard with the Persian name textured on its front face. */
export function buildCompanionPlacard(THREE, { charGroup, texture, pose }) {
  const cardMatFront = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 0.25,
    metalness: 0.02,
  })
  const cardMatOther = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.25,
  })
  const materials = [
    cardMatOther, // right
    cardMatOther, // left
    cardMatOther, // top
    cardMatOther, // bottom
    cardMatFront, // front
    cardMatOther, // back
  ]
  const cardGeo = new THREE.BoxGeometry(1.48, 0.78, 0.06)
  const placard = new THREE.Mesh(cardGeo, materials)
  placard.position.set(0, 0.08, 1.05)
  placard.rotation.x = -0.06
  placard.castShadow = true
  placard.visible = pose === 'holding_card'
  charGroup.add(placard)
}

/** Hands gripping the placard, covering cheeks, or relaxed by the sides; arms and feet. */
export function buildCompanionLimbs(THREE, { charGroup, bodyMat, pose }) {
  // Hands Gripping the Placard, Covering Cheeks, or Relaxed by Sides
  const handGeo = new THREE.SphereGeometry(0.18, 24, 24)
  const leftHand = new THREE.Mesh(handGeo, bodyMat)
  leftHand.scale.set(1.0, 1.1, 0.9)
  if (pose === 'shy_thinking') {
    leftHand.position.set(-0.16, 0.42, 1.04)
  } else if (pose === 'holding_card') {
    leftHand.position.set(-0.76, 0.08, 1.07)
  } else {
    leftHand.position.set(-0.76, -0.55, 0.2)
  }
  leftHand.castShadow = true
  charGroup.add(leftHand)

  const rightHand = new THREE.Mesh(handGeo, bodyMat)
  rightHand.scale.set(1.0, 1.1, 0.9)
  if (pose === 'shy_thinking') {
    rightHand.position.set(0.16, 0.42, 1.04)
  } else if (pose === 'holding_card') {
    rightHand.position.set(0.76, 0.08, 1.07)
  } else {
    rightHand.position.set(0.76, -0.55, 0.2)
  }
  rightHand.castShadow = true
  charGroup.add(rightHand)

  // Arms connecting body to hands
  const armMat = bodyMat
  const armGeo = new THREE.CylinderGeometry(0.16, 0.18, 0.6, 20)

  const leftArm = new THREE.Mesh(armGeo, armMat)
  if (pose === 'shy_thinking') {
    leftArm.position.set(-0.45, 0.32, 0.72)
    leftArm.rotation.set(0.9, 0, -0.75)
  } else if (pose === 'holding_card') {
    leftArm.position.set(-0.78, 0.22, 0.65)
    leftArm.rotation.set(0.6, 0, -0.45)
  } else {
    leftArm.position.set(-0.74, -0.22, 0.2)
    leftArm.rotation.set(0.1, 0, -0.15)
  }
  charGroup.add(leftArm)

  const rightArm = new THREE.Mesh(armGeo, armMat)
  if (pose === 'shy_thinking') {
    rightArm.position.set(0.45, 0.32, 0.72)
    rightArm.rotation.set(0.9, 0, 0.75)
  } else if (pose === 'holding_card') {
    rightArm.position.set(0.78, 0.22, 0.65)
    rightArm.rotation.set(0.6, 0, 0.45)
  } else {
    rightArm.position.set(0.74, -0.22, 0.2)
    rightArm.rotation.set(0.1, 0, 0.15)
  }
  charGroup.add(rightArm)

  // Stubby Feet / Legs
  const footGeo = new THREE.SphereGeometry(0.3, 24, 24)
  const leftFoot = new THREE.Mesh(footGeo, bodyMat)
  leftFoot.scale.set(0.9, 0.75, 1.25)
  leftFoot.position.set(-0.46, -1.18, 0.12)
  leftFoot.castShadow = true
  charGroup.add(leftFoot)

  const rightFoot = new THREE.Mesh(footGeo, bodyMat)
  rightFoot.scale.set(0.9, 0.75, 1.25)
  rightFoot.position.set(0.46, -1.18, 0.12)
  rightFoot.castShadow = true
  charGroup.add(rightFoot)
}
