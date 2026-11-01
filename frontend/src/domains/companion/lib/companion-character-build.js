import { buildCompanionAccessories } from './companion-character-accessories.js'
import { buildCompanionBody } from './companion-character-body.js'
import { buildCompanionLimbs, buildCompanionPlacard } from './companion-character-props.js'
import { createPlacardTexture } from './companion-scene-textures.js'

/**
 * Assembles the whole clay character into one group: body, accessories, name placard, limbs.
 * The group is positioned by the animation loop, so it is returned un-parented.
 */
export function buildCompanionCharacter(THREE, { palette, name, pose, morph, gender }) {
  const charGroup = new THREE.Group()
  charGroup.position.set(0, -0.15, 0)

  // Clay Materials
  const clayColor = new THREE.Color(palette.primary)
  const bodyMat = new THREE.MeshStandardMaterial({
    color: clayColor,
    roughness: 0.32,
    metalness: 0.04,
  })

  const { cheeksGroup, cheekMat } = buildCompanionBody(THREE, { charGroup, bodyMat, morph })
  const accessories = buildCompanionAccessories(THREE, {
    charGroup,
    morph,
    gender,
    cheeksGroup,
    cheekMat,
  })

  // White Name Placard
  const placardTexture = createPlacardTexture(THREE, name)
  buildCompanionPlacard(THREE, { charGroup, texture: placardTexture.texture, pose })

  buildCompanionLimbs(THREE, { charGroup, bodyMat, pose })

  return { charGroup, accessories, placardTexture }
}
