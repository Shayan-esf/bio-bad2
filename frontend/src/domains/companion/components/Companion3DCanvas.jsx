import { useEffect, useRef, useState } from 'react'
import { getThree } from '../lib/three-loader.js'
import { COMPANION_PALETTES } from '../store/companion-store.js'
import { getCharacterMorph } from '../lib/character-morphs.js'

/**
 * Creates dynamic high-res placard texture with Persian name
 */
function createPlacardTexture(THREE, name = 'فندق') {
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
  ctx.font = '900 68px "IRANYekanX", "IRANYekan", "Vazirmatn", Tahoma, sans-serif'
  ctx.direction = 'rtl'
  ctx.fillText(name || 'فندق', canvas.width / 2, canvas.height / 2 + 6)

  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return { texture, canvas, ctx }
}

export default function Companion3DCanvas({
  name = 'فندق',
  colorKey = 'blue',
  gender = null,
  interactive = true,
  size = 320,
  mood = 'happy',
  pose = 'holding_card', // 'holding_card' | 'shy_thinking'
  onTap,
  className = '',
}) {
  const containerRef = useRef(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const placardRef = useRef(null)
  const characterGroupRef = useRef(null)
  const animFrameRef = useRef(null)
  const pointerRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 })
  const jumpRef = useRef(0)
  const morphRef = useRef(getCharacterMorph(name))
  const genderRef = useRef(gender)
  const accessoriesRef = useRef(null)

  const palette = COMPANION_PALETTES[colorKey] || COMPANION_PALETTES.blue

  // Handle name update on existing placard texture and morph accessories
  useEffect(() => {
    const currentMorph = getCharacterMorph(name)
    morphRef.current = currentMorph

    if (placardRef.current) {
      const { texture, canvas, ctx } = placardRef.current
      ctx.fillStyle = '#FFFFFF'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.strokeStyle = '#E2E8F0'
      ctx.lineWidth = 8
      ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8)

      ctx.fillStyle = '#0F172A'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = '900 68px "IRANYekanX", "IRANYekan", "Vazirmatn", Tahoma, sans-serif'
      ctx.direction = 'rtl'
      ctx.fillText(name || 'فندق', canvas.width / 2, canvas.height / 2 + 6)
      texture.needsUpdate = true

      // Trigger happy mini-jump
      jumpRef.current = 1.0
    }

    if (accessoriesRef.current) {
      const acc = accessoriesRef.current
      if (acc.cheeks) {
        acc.cheeks.visible = !!currentMorph.cheeks
        if (currentMorph.cheekColor && acc.cheekMat) {
          acc.cheekMat.color.set(currentMorph.cheekColor)
        }
      }
      if (acc.lionEars) {
        acc.lionEars.visible = currentMorph.accessory === 'lion_ears'
      }
      if (acc.headband) {
        acc.headband.visible = currentMorph.accessory === 'headband'
      }
      if (acc.sprout) {
        acc.sprout.visible = currentMorph.accessory === 'sprout'
      }
      if (acc.pistachioCap) {
        acc.pistachioCap.visible = currentMorph.accessory === 'pistachio_cap'
      }
    }
  }, [name])

  // Handle dynamic gender updates for female bow and lashes
  useEffect(() => {
    genderRef.current = gender
    if (accessoriesRef.current) {
      const isFem = gender === 'female'
      if (accessoriesRef.current.femaleBow) {
        accessoriesRef.current.femaleBow.visible = isFem
      }
      if (accessoriesRef.current.femaleLashes) {
        accessoriesRef.current.femaleLashes.visible = isFem
      }
    }
  }, [gender])

  useEffect(() => {
    let isMounted = true
    let renderer = null
    let scene = null
    let camera = null

    getThree().then((THREE) => {
      if (!isMounted) return
      if (!THREE) {
        setLoadFailed(true)
        return
      }

      const container = containerRef.current
      if (!container) return

      const width = container.clientWidth || size
      const height = container.clientHeight || size

      // Scene
      scene = new THREE.Scene()

      // Camera
      camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100)
      camera.position.set(0, 0.2, 5.8)

      // Renderer
      renderer = new THREE.WebGLRenderer({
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

      // Character Group
      const charGroup = new THREE.Group()
      characterGroupRef.current = charGroup
      charGroup.position.set(0, -0.15, 0)
      scene.add(charGroup)

      // Clay Materials
      const clayColor = new THREE.Color(palette.primary)
      const bodyMat = new THREE.MeshStandardMaterial({
        color: clayColor,
        roughness: 0.32,
        metalness: 0.04,
      })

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
      const initialMorph = morphRef.current || getCharacterMorph(name)
      const cheekMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(initialMorph.cheekColor || '#F472B6'),
        roughness: 0.4,
        transparent: true,
        opacity: initialMorph.cheekOpacity || 0.6,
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
      cheeksGroup.visible = !!initialMorph.cheeks
      charGroup.add(cheeksGroup)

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
      lionEarsGroup.visible = initialMorph.accessory === 'lion_ears'
      charGroup.add(lionEarsGroup)

      const headbandMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 })
      const headbandGeo = new THREE.TorusGeometry(0.92, 0.08, 16, 32)
      const headbandMesh = new THREE.Mesh(headbandGeo, headbandMat)
      headbandMesh.rotation.x = Math.PI / 2 + 0.1
      headbandMesh.position.set(0, 1.05, 0.08)
      headbandMesh.visible = initialMorph.accessory === 'headband'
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
      sproutGroup.visible = initialMorph.accessory === 'sprout'
      charGroup.add(sproutGroup)

      const capMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.4 })
      const capGeo = new THREE.ConeGeometry(0.65, 0.38, 24)
      const pistachioCapMesh = new THREE.Mesh(capGeo, capMat)
      pistachioCapMesh.position.set(0, 1.62, 0)
      pistachioCapMesh.rotation.z = -0.15
      pistachioCapMesh.visible = initialMorph.accessory === 'pistachio_cap'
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

      femaleBowGroup.visible = genderRef.current === 'female'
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

      femaleLashesGroup.visible = genderRef.current === 'female'
      charGroup.add(femaleLashesGroup)

      accessoriesRef.current = {
        cheeks: cheeksGroup,
        cheekMat,
        lionEars: lionEarsGroup,
        headband: headbandMesh,
        sprout: sproutGroup,
        pistachioCap: pistachioCapMesh,
        femaleBow: femaleBowGroup,
        femaleLashes: femaleLashesGroup,
      }

      // 4. White Name Placard
      const placardTextureObj = createPlacardTexture(THREE, name)
      placardRef.current = placardTextureObj

      const cardMatFront = new THREE.MeshStandardMaterial({
        map: placardTextureObj.texture,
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

      // 5. Hands Gripping the Placard, Covering Cheeks, or Relaxed by Sides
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

      // 6. Stubby Feet / Legs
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

      // 7. Realistic Soft Contact Shadow on Ground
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

      const shadowTex = new THREE.CanvasTexture(shadowCanvas)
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

      // Animation Loop
      let startTime = performance.now()
      const animate = (time) => {
        const elapsed = (time - startTime) * 0.001

        if (charGroup) {
          // Bouncy idle breathing
          const breath = Math.sin(elapsed * 2.4) * 0.025
          const floatBob = Math.sin(elapsed * 1.8) * 0.04

          // Smooth pointer tracking (subtle head/body tilt)
          const p = pointerRef.current
          p.x += (p.targetX - p.x) * 0.08
          p.y += (p.targetY - p.y) * 0.08

          // Jump impulse (decay)
          if (jumpRef.current > 0.01) {
            jumpRef.current *= 0.88
          } else {
            jumpRef.current = 0
          }
          const jumpOffset = Math.sin(jumpRef.current * Math.PI) * 0.35

          const m = morphRef.current || { scaleX: 1, scaleY: 1 }
          charGroup.position.y = -0.15 + floatBob + jumpOffset
          charGroup.scale.set(
            (1.0 - breath * 0.6 + jumpOffset * 0.15) * (m.scaleX || 1),
            (1.0 + breath + jumpOffset * 0.25) * (m.scaleY || 1),
            (1.0 - breath * 0.6) * (m.scaleX || 1)
          )

          // Tilt with pointer
          charGroup.rotation.y = p.x * 0.45
          charGroup.rotation.x = -p.y * 0.25 + 0.04
        }

        renderer.render(scene, camera)
        animFrameRef.current = requestAnimationFrame(animate)
      }
      animFrameRef.current = requestAnimationFrame(animate)

      // Resize observer
      const ro = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const nw = entry.contentRect.width
          const nh = entry.contentRect.height
          if (nw && nh && camera && renderer) {
            camera.aspect = nw / nh
            camera.updateProjectionMatrix()
            renderer.setSize(nw, nh)
          }
        }
      })
      ro.observe(container)

      return () => {
        ro.disconnect()
      }
    })

    // Pointer tracking handlers
    const handlePointerMove = (e) => {
      if (!interactive || !containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1)
      pointerRef.current.targetX = Math.max(-1, Math.min(1, x))
      pointerRef.current.targetY = Math.max(-1, Math.min(1, y))
    }

    const handlePointerLeave = () => {
      pointerRef.current.targetX = 0
      pointerRef.current.targetY = 0
    }

    const handleClick = () => {
      jumpRef.current = 1.0
      if (onTap) onTap()
    }

    const el = containerRef.current
    if (el) {
      el.addEventListener('pointermove', handlePointerMove)
      el.addEventListener('pointerleave', handlePointerLeave)
      el.addEventListener('click', handleClick)
    }

    return () => {
      isMounted = false
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
      if (el) {
        el.removeEventListener('pointermove', handlePointerMove)
        el.removeEventListener('pointerleave', handlePointerLeave)
        el.removeEventListener('click', handleClick)
      }
      if (renderer) {
        renderer.dispose()
      }
    }
  }, [palette.primary, interactive, size, onTap])

  return (
    <div
      ref={containerRef}
      className={`relative flex items-center justify-center select-none ${className}`}
      style={{
        width: size,
        height: size * 1.15,
        touchAction: 'none',
      }}
    />
  )
}
