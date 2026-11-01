import { motion } from 'framer-motion'
import { COMPANION_PALETTES } from '../store/companion-store.js'
import { getCharacterMorph } from '../lib/character-morphs.js'
import { describeCompanionPose } from '../lib/companion-svg-layout.js'
import CompanionSvgDefs from './svg/CompanionSvgDefs.jsx'
import CoachKneelingPose from './svg/CoachKneelingPose.jsx'
import CoachMeditationPose from './svg/CoachMeditationPose.jsx'
import CoachPushupsPose from './svg/CoachPushupsPose.jsx'
import ShadowMonster from './svg/ShadowMonster.jsx'
import StandardMascot from './svg/StandardMascot.jsx'

// Thin composer: the shared frame and defs live here, each pose is its own module under ./svg.
export default function CompanionSvgRenderer({
  name = 'فندق',
  colorKey = 'blue',
  gender = null,
  occupation = null,
  size = 300,
  mood = 'happy',
  pose = 'holding_card', // 'holding_card' | 'shy_thinking' | 'standing' | 'holding_heart' | 'shadow_monster' | 'coach_kneeling' | 'coach_meditation' | 'coach_pushups' | 'thinking_bubble' | 'wearing_glasses'
  onTap,
  interactive = true,
  className = '',
}) {
  const palette = COMPANION_PALETTES[colorKey] || COMPANION_PALETTES.blue
  const morph = getCharacterMorph(name)
  const isFemale = gender === 'female'
  const { isMonster, isCoachKneel, isCoachMeditate, isCoachPushups, isThinking, viewBox, height } = describeCompanionPose(pose, size)

  return (
    <div
      onClick={onTap}
      className={`relative inline-flex items-center justify-center select-none cursor-pointer ${className}`}
      style={{ width: size, height }}
    >
      <motion.svg
        viewBox={viewBox}
        width={size}
        height={height}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        animate={{
          y: [0, -6, 0],
          scaleY: [1, 1.02, 1],
          scaleX: [1, 0.985, 1],
        }}
        transition={{
          duration: 3.2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        whileTap={interactive ? { scale: 0.95, y: 4 } : undefined}
        whileHover={interactive ? { scale: 1.02 } : undefined}
      >
        <CompanionSvgDefs palette={palette} />

        {/* 1. Coach kneeling pose — smart AI coach + the user's chosen companion */}
        {isCoachKneel && <CoachKneelingPose palette={palette} morph={morph} />}

        {/* 2. Coach meditation pose — levitating coach + dumbbell + apple + brain */}
        {isCoachMeditate && <CoachMeditationPose />}

        {/* 2.5 Coach pushups pose — plank with the companion riding on the coach's back */}
        {isCoachPushups && <CoachPushupsPose palette={palette} morph={morph} isFemale={isFemale} />}

        {/* 3. Shadow monster */}
        {isMonster && <ShadowMonster />}

        {/* 4. Standard mascot body — standing, card, shy, heart, glasses, thinking */}
        {!isCoachKneel && !isCoachMeditate && !isCoachPushups && (
          <StandardMascot
            name={name}
            palette={palette}
            morph={morph}
            isFemale={isFemale}
            occupation={occupation}
            pose={pose}
            isMonster={isMonster}
            isThinking={isThinking}
          />
        )}
      </motion.svg>
    </div>
  )
}
