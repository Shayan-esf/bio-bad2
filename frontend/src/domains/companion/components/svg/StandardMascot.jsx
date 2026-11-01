import { motion } from 'framer-motion'
import MascotCore from './MascotCore.jsx'
import MascotAccessories from './MascotAccessories.jsx'
import MascotOutfits from './MascotOutfits.jsx'
import MascotFace from './MascotFace.jsx'

// The standard mascot body shared by standing / holding_card / shy_thinking / holding_heart /
// wearing_glasses / thinking_bubble (and stacked behind the shadow_monster silhouette).
export default function StandardMascot({ name, palette, morph, isFemale, occupation, pose, isMonster, isThinking }) {
  return (
    <g transform={isMonster ? 'translate(10, 80) scale(0.92)' : isThinking ? 'translate(0, 40)' : undefined}>
      {/* 1. Floor Ambient Occlusion Shadow */}
      <ellipse cx="160" cy="358" rx="82" ry="14" fill="url(#compGroundShadow)" />

      {/* Thought Bubble for 'thinking_bubble' (Image 16) */}
      {isThinking && (
        <g transform="translate(0, -35)">
          <ellipse cx="160" cy="40" rx="46" ry="32" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" filter="url(#compCardShadow)" />
          <circle cx="180" cy="85" r="7" fill="#60A5FA" />
          <circle cx="176" cy="100" r="4.5" fill="#60A5FA" />
        </g>
      )}

      {/* Mascot Scaled Core Body and Accessories via morph */}
      <motion.g
        animate={{
          scaleX: morph.scaleX,
          scaleY: morph.scaleY,
        }}
        transition={{ type: 'spring', stiffness: 280, damping: 22 }}
        style={{ transformOrigin: '160px 220px' }}
      >
        <MascotCore palette={palette} />
        <MascotAccessories morph={morph} isFemale={isFemale} palette={palette} />
        <MascotOutfits occupation={occupation} pose={pose} />
        <MascotFace
          pose={pose}
          palette={palette}
          isFemale={isFemale}
          isMonster={isMonster}
          isThinking={isThinking}
          name={name}
        />
      </motion.g>
    </g>
  )
}
