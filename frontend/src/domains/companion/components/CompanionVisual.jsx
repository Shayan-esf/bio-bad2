import { useState, useEffect } from 'react'
import Companion3DCanvas from './Companion3DCanvas.jsx'
import CompanionSvgRenderer from './CompanionSvgRenderer.jsx'
import { getThree } from '../lib/three-loader.js'

export default function CompanionVisual({
  name = 'فندق',
  colorKey = 'blue',
  gender = null,
  occupation = null,
  size = 310,
  prefer3D = true,
  interactive = true,
  mood = 'happy',
  pose = 'holding_card', // 'holding_card' | 'shy_thinking'
  onTap,
  className = '',
}) {
  const [canUse3D, setCanUse3D] = useState(false)
  const [hasChecked, setHasChecked] = useState(false)

  useEffect(() => {
    let mounted = true
    if (!prefer3D) {
      setHasChecked(true)
      return
    }

    // Check WebGL support & Three.js loading
    try {
      const canvas = document.createElement('canvas')
      const gl =
        canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
      if (!gl) {
        setHasChecked(true)
        return
      }
    } catch {
      setHasChecked(true)
      return
    }

    getThree()
      .then((three) => {
        if (mounted) {
          setCanUse3D(!!three)
          setHasChecked(true)
        }
      })
      .catch(() => {
        if (mounted) {
          setCanUse3D(false)
          setHasChecked(true)
        }
      })

    return () => {
      mounted = false
    }
  }, [prefer3D])

  const specialSvgPoses = [
    'shadow_monster',
    'holding_heart',
    'coach_kneeling',
    'coach_meditation',
    'coach_pushups',
    'thinking_bubble',
    'wearing_glasses',
  ]

  if (!hasChecked || !canUse3D || specialSvgPoses.includes(pose) || occupation) {
    return (
      <CompanionSvgRenderer
        name={name}
        colorKey={colorKey}
        gender={gender}
        occupation={occupation}
        size={size}
        mood={mood}
        pose={pose}
        onTap={onTap}
        interactive={interactive}
        className={className}
      />
    )
  }

  return (
    <Companion3DCanvas
      name={name}
      colorKey={colorKey}
      gender={gender}
      size={size}
      mood={mood}
      pose={pose}
      onTap={onTap}
      interactive={interactive}
      className={className}
    />
  )
}
