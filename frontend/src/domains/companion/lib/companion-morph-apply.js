/**
 * Live updates of the already-built character accessories. The name and gender effects call
 * these instead of rebuilding the scene, so they only touch visibility and cheek colour.
 */

/** Applies a character morph (cheeks + optional accessory) to the mounted accessories. */
export function applyMorphToAccessories(accessories, morph) {
  const acc = accessories
  if (acc.cheeks) {
    acc.cheeks.visible = !!morph.cheeks
    if (morph.cheekColor && acc.cheekMat) {
      acc.cheekMat.color.set(morph.cheekColor)
    }
  }
  if (acc.lionEars) {
    acc.lionEars.visible = morph.accessory === 'lion_ears'
  }
  if (acc.headband) {
    acc.headband.visible = morph.accessory === 'headband'
  }
  if (acc.sprout) {
    acc.sprout.visible = morph.accessory === 'sprout'
  }
  if (acc.pistachioCap) {
    acc.pistachioCap.visible = morph.accessory === 'pistachio_cap'
  }
}

/** Shows/hides the female bow hairpin and eyelashes. */
export function applyGenderToAccessories(accessories, gender) {
  const isFem = gender === 'female'
  if (accessories.femaleBow) {
    accessories.femaleBow.visible = isFem
  }
  if (accessories.femaleLashes) {
    accessories.femaleLashes.visible = isFem
  }
}
