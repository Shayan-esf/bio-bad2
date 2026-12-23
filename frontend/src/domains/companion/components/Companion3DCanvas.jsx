import { useEffect, useRef, useState } from 'react'
import { getThree } from '../lib/three-loader.js'
import { COMPANION_PALETTES } from '../store/companion-store.js'
import { getCharacterMorph } from '../lib/character-morphs.js'
import {
  createCompanionCamera,
  createCompanionRenderer,
  populateCompanionScene,
} from '../lib/companion-scene-build.js'
import { redrawPlacardTexture } from '../lib/companion-scene-textures.js'
import { applyGenderToAccessories, applyMorphToAccessories } from '../lib/companion-morph-apply.js'
import { applyCompanionFrame, decayCompanionJump } from '../lib/companion-animation.js'

/**
 * WebGL companion mascot. Owns the React lifecycle only: the scene graph, materials and
 * geometry live in ../lib/companion-*; this file mounts a renderer, keeps it resized and
 * feeds the animation loop.
 */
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
      redrawPlacardTexture(placardRef.current, name)

      // Trigger happy mini-jump
      jumpRef.current = 1.0
    }

    if (accessoriesRef.current) {
      applyMorphToAccessories(accessoriesRef.current, currentMorph)
    }
  }, [name])

  // Handle dynamic gender updates for female bow and lashes
  useEffect(() => {
    genderRef.current = gender
    if (accessoriesRef.current) {
      applyGenderToAccessories(accessoriesRef.current, gender)
    }
  }, [gender])

  useEffect(() => {
    let isMounted = true
    let renderer = null
    let scene = null
    let camera = null
    let ro = null
    let io = null
    let inView = true
    let loopRunning = false
    let startTime = 0
    let lastRenderTime = 0
    let animateFn = null

    const shouldRun = () => isMounted && inView && (typeof document === 'undefined' || !document.hidden)

    const startLoop = () => {
      if (loopRunning || !animateFn || !shouldRun()) return
      loopRunning = true
      animFrameRef.current = requestAnimationFrame(animateFn)
    }

    const stopLoop = () => {
      loopRunning = false
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current)
        animFrameRef.current = null
      }
    }

    const onVisibility = () => {
      if (shouldRun()) startLoop()
      else stopLoop()
    }

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVisibility)
    }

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
      camera = createCompanionCamera(THREE, width, height)

      // Renderer
      renderer = createCompanionRenderer(THREE, { container, width, height })

      // Lights, character and contact shadow
      const initialMorph = morphRef.current || getCharacterMorph(name)
      const { charGroup, accessories, placardTexture } = populateCompanionScene(THREE, {
        scene,
        palette,
        name,
        pose,
        morph: initialMorph,
        gender: genderRef.current,
      })
      characterGroupRef.current = charGroup
      accessoriesRef.current = accessories
      placardRef.current = placardTexture

      // Animation Loop (capped to ~30fps to save mobile GPU/battery)
      startTime = performance.now()
      lastRenderTime = 0
      animateFn = (time) => {
        if (!shouldRun()) {
          loopRunning = false
          animFrameRef.current = null
          return
        }
        animFrameRef.current = requestAnimationFrame(animateFn)
        if (lastRenderTime && time - lastRenderTime < 32) return
        lastRenderTime = time

        const elapsed = (time - startTime) * 0.001

        if (charGroup) {
          jumpRef.current = decayCompanionJump(jumpRef.current)
          applyCompanionFrame(charGroup, {
            elapsed,
            pointer: pointerRef.current,
            jump: jumpRef.current,
            morph: morphRef.current,
          })
        }

        renderer.render(scene, camera)
      }

      if (typeof IntersectionObserver !== 'undefined') {
        io = new IntersectionObserver((entries) => {
          inView = entries.some((entry) => entry.isIntersecting)
          if (shouldRun()) startLoop()
          else stopLoop()
        }, { threshold: 0.05 })
        io.observe(container)
      }

      // Render one initial frame immediately, then run loop only while visible.
      renderer.render(scene, camera)
      startLoop()

      // Resize observer (properly tracked for unmount cleanup)
      ro = new ResizeObserver((entries) => {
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
      stopLoop()
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisibility)
      }
      if (ro) ro.disconnect()
      if (io) io.disconnect()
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
