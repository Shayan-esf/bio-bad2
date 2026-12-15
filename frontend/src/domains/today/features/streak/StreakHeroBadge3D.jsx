import React, { useRef, useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import StreakMilestoneBadge3D from './StreakMilestoneBadge3D.jsx'
import { STARTER_MILESTONE, streakBadgeAssetUrl } from './streak-milestones.js'

const RIM_SEGMENTS = Array.from({ length: 48 }, (_, index) => {
  const angle = index * 360 / 48
  const sheen = (1 + Math.cos((angle + 38) * Math.PI / 180)) / 2
  return { angle, light: Math.round(sheen * 48) }
})

// Each relief follows its flame outlines in the original 304px artwork.
const EMBLEM_FRAME = 304
const FLAME_RELIEFS = {
  first_step: {
    plate: ['#92a7b6', '#677d91', '#43556b'],
    metal: ['#60300e', '#ffbe50', '#a65316', '#51270c'],
    lobes: [{
      outline: 'M 151 82 C 171 86 185 104 187 125 C 189 142 182 154 177 166 C 174 174 179 180 188 173 C 193 169 196 162 196 156 C 204 169 205 181 203 192 C 199 214 181 230 156 231 C 131 232 109 217 107 192 C 104 172 116 156 128 144 C 142 129 157 115 158 101 C 158 93 155 87 151 82 Z',
      height: 0.1,
    }],
  },
  streak_7: {
    plate: ['#636eaa', '#3b467d', '#232950'],
    metal: ['#241043', '#c793ff', '#3c186d', '#22103f'],
    lobes: [
      {
        outline: 'M 153 59 C 171 64 191 86 191 110 C 189 143 154 164 144 188 C 136 208 145 236 159 247 C 128 244 99 230 86 201 C 76 176 85 149 101 132 C 119 111 145 105 156 92 C 165 82 166 72 153 59 Z',
        height: 0.088,
      },
      {
        outline: 'M 207 123 C 225 136 231 157 223 178 C 215 198 193 206 175 219 C 164 227 159 238 159 247 C 143 239 132 223 133 207 C 134 184 147 173 167 165 C 186 157 216 147 207 123 Z',
        height: 0.104,
      },
    ],
  },
}
const RELIEF_DEPTHS = Array.from({ length: 13 }, (_, index) => index / 12)

function FlameRelief({ tierId, relief, size, baseZ, unlocked }) {
  const scale = size / EMBLEM_FRAME
  const offset = (size - EMBLEM_FRAME) / 2
  const texture = streakBadgeAssetUrl(tierId)
  const [plateLight, plateMid, plateDark] = relief.plate
  const [metalBase, metalLight, metalMid, metalDark] = relief.metal
  const emblemFrame = { top: offset, left: offset, width: EMBLEM_FRAME, height: EMBLEM_FRAME }

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[11.5%] rounded-full"
        style={{
          backfaceVisibility: 'hidden',
          transform: `translateZ(${baseZ}px)`,
          background: `radial-gradient(ellipse at 30% 23%, ${plateLight}, ${plateMid} 43%, ${plateDark} 83%)`,
          boxShadow: 'inset 0 2px 6px rgb(7 10 34 / 72%), inset 0 0 0 1px rgb(167 176 240 / 36%)',
        }}
      />
      {relief.lobes.map(({ outline, height }) => {
        const clipPath = `path('${outline}')`
        return (
          <React.Fragment key={outline}>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute"
              style={{
                ...emblemFrame,
                backfaceVisibility: 'hidden',
                transform: `translate3d(${size * 0.026}px, ${size * 0.035}px, ${baseZ + 0.25}px) scale(${scale})`,
                filter: 'blur(8px)',
              }}
            >
              <div className="h-full w-full bg-[#08051e]/85" style={{ clipPath }} />
            </div>
            {RELIEF_DEPTHS.map(depth => (
              <div
                key={depth}
                aria-hidden="true"
                className="pointer-events-none absolute"
                style={{
                  ...emblemFrame,
                  clipPath,
                  backfaceVisibility: 'hidden',
                  transform: `translateZ(${baseZ + 0.6 + size * height * depth}px) scale(${scale})`,
                  backgroundImage: depth === 1
                    ? `linear-gradient(131deg, rgb(255 255 255 / 27%), transparent 57%, rgb(32 11 76 / 14%)), url("${texture}")`
                    : `linear-gradient(135deg, color-mix(in srgb, ${metalBase}, ${metalLight} ${36 + depth * 44}%), ${metalMid} 72%, ${metalDark})`,
                  backgroundSize: 'cover',
                  filter: unlocked ? undefined : 'saturate(0.7)',
                }}
              />
            ))}
          </React.Fragment>
        )
      })}
    </>
  )
}

export default function StreakHeroBadge3D({
  tier = STARTER_MILESTONE,
  streakCount = 0,
  unlocked = true,
  size = 156,
  showRays = true,
  isFa = true,
  className = '',
}) {
  const [rot, setRot] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const dragRef = useRef(null)

  const onPointerDown = e => {
    e.currentTarget.setPointerCapture?.(e.pointerId)
    dragRef.current = { x: e.clientX, y: e.clientY, startY: rot.y, startX: rot.x }
    setDragging(true)
  }

  const onPointerMove = e => {
    if (!dragRef.current) return
    const dx = e.clientX - dragRef.current.x
    const dy = e.clientY - dragRef.current.y
    setRot({
      y: dragRef.current.startY + dx * 1.15,
      x: Math.max(-26, Math.min(26, dragRef.current.startX - dy * 0.4)),
    })
  }

  const onPointerUp = () => {
    if (!dragRef.current) return
    dragRef.current = null
    setDragging(false)
    setRot({ x: 0, y: 0 })
  }

  const tierTitle = isFa ? tier.titleFa : tier.titleEn
  const countText = isFa ? toPersianDigits(streakCount) : String(streakCount)
  const stageSize = Math.round(size * 1.38)
  const rimRadius = size * (tier.id === STARTER_MILESTONE.id ? 0.415 : 0.44)
  const rimThickness = Math.round(size * 0.14)
  const halfThickness = rimThickness / 2
  const flameRelief = FLAME_RELIEFS[tier.id]
  const segmentWidth = 2 * rimRadius * Math.tan(Math.PI / RIM_SEGMENTS.length) + 0.5
  const rimLight = unlocked ? tier.rimLight : '#CBD5E1'
  const rimMid = unlocked ? tier.rimMid : '#64748B'
  const rimDark = unlocked ? tier.rimDark : '#334155'
  const faceMid = unlocked ? tier.faceMid : '#334155'
  const faceBottom = unlocked ? tier.faceBottom : '#0F172A'
  const facePlacement = {
    inset: size / 2 - rimRadius,
    backfaceVisibility: 'hidden',
  }

  return (
    <div
      className={`relative mx-auto flex flex-col items-center justify-center select-none ${className}`}
      style={{ width: stageSize, height: stageSize }}
    >
      {/* Subtle Sunburst Rays (refined for both light & dark Ever Health surfaces) */}
      {showRays && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full opacity-25 dark:opacity-55 motion-safe:animate-[spin_60s_linear_infinite]"
          style={{
            background: unlocked
              ? `repeating-conic-gradient(from 0deg, ${tier.accent}22 0deg 7deg, transparent 7deg 22.5deg)`
              : 'repeating-conic-gradient(from 0deg, rgba(148,163,184,0.12) 0deg 7deg, transparent 7deg 22.5deg)',
            maskImage: 'radial-gradient(circle, black 22%, transparent 68%)',
            WebkitMaskImage: 'radial-gradient(circle, black 22%, transparent 68%)',
          }}
        />
      )}

      {/* Soft Pastel Atmospheric Halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-8 rounded-full blur-3xl opacity-30 dark:opacity-45 transition-colors duration-500"
        style={{ background: unlocked ? tier.glow : 'rgba(148, 163, 184, 0.14)' }}
      />

      {/* Interactive 3D Medallion Perspective Stage */}
      <div
        role="img"
        aria-label={tierTitle}
        className="relative touch-none cursor-grab active:cursor-grabbing"
        style={{ width: size, height: size, perspective: size * 4.5 }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onLostPointerCapture={onPointerUp}
      >
        {/* Smooth 360° Auto-Spin Wrapper (pauses while dragging) */}
        <div
          className={`relative w-full h-full ${flameRelief
            ? 'motion-safe:animate-[streakReliefSpin3d_18s_linear_infinite]'
            : 'motion-safe:animate-[streakHeroSpin3d_16s_linear_infinite]'}`}
          style={{
            transformStyle: 'preserve-3d',
            transform: flameRelief ? 'rotateX(13deg) rotateY(-27deg)' : 'rotateX(7deg) rotateY(-12deg)',
            animationPlayState: dragging ? 'paused' : 'running',
          }}
        >
          {/* Manual Drag Offset Wrapper */}
          <div
            className="relative w-full h-full"
            style={{
              transformStyle: 'preserve-3d',
              transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`,
              transition: dragging ? 'none' : 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {/* Tangent planes form the sidewall around the two faces. */}
            {RIM_SEGMENTS.map(({ angle, light }) => (
              <div
                key={angle}
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2"
                style={{
                  width: segmentWidth,
                  height: rimThickness,
                  marginLeft: -segmentWidth / 2,
                  marginTop: -halfThickness,
                  backfaceVisibility: 'hidden',
                  transform: `rotateZ(${angle}deg) translateY(-${rimRadius}px) rotateX(90deg)`,
                  background: [
                    'repeating-linear-gradient(90deg, transparent 0 1.1px, rgb(0 0 0 / 18%) 1.1px 1.6px, rgb(255 255 255 / 13%) 1.6px 2px)',
                    `linear-gradient(180deg, ${rimLight} 0%, ${rimMid} 9%, ${rimDark} 19%, ${rimMid} 26%, color-mix(in srgb, ${rimMid}, white ${light}%) 55%, ${rimDark} 78%, ${rimLight} 94%, ${rimMid} 100%)`,
                  ].join(', '),
                }}
              />
            ))}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute rounded-full"
              style={{ ...facePlacement, background: rimDark, transform: `translateZ(${halfThickness - 0.5}px)` }}
            />
            <div
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
              style={{
                backfaceVisibility: 'hidden',
                transform: `translateZ(${halfThickness + 0.4}px)`,
              }}
            >
              <StreakMilestoneBadge3D tier={tier} unlocked={unlocked} size={size} compact />
            </div>
            {flameRelief && (
              <FlameRelief tierId={tier.id} relief={flameRelief} size={size} baseZ={halfThickness + 0.9} unlocked={unlocked} />
            )}

            <div
              className="pointer-events-none absolute rounded-full"
              style={{
                ...facePlacement,
                transform: `rotateY(180deg) translateZ(${halfThickness}px)`,
                transformStyle: 'preserve-3d',
                background: `conic-gradient(from 25deg, ${rimDark}, ${rimLight} 14%, ${rimMid} 23%, ${rimDark} 44%, ${rimLight} 58%, ${rimMid} 69%, ${rimDark})`,
                boxShadow: 'inset 0 0 0 1px rgb(255 255 255 / 32%), inset 0 0 0 3px rgb(0 0 0 / 28%)',
              }}
            >
              <div
                className="absolute inset-[8%] flex flex-col items-center justify-center rounded-full px-3 text-center"
                style={{
                  transformStyle: 'preserve-3d',
                  backfaceVisibility: 'hidden',
                  background: [
                    'repeating-radial-gradient(circle at center, transparent 0 1.4px, rgb(255 255 255 / 5%) 1.4px 2px, rgb(0 0 0 / 12%) 2px 2.6px)',
                    `radial-gradient(ellipse at 38% 24%, ${faceMid}, ${faceBottom} 72%)`,
                  ].join(', '),
                  boxShadow: `inset 0 0 0 1px ${rimDark}, inset 0 0 0 4px rgb(0 0 0 / 20%), 0 0 0 1px rgb(255 255 255 / 40%)`,
                  textShadow: '0 -1px 1px rgb(0 0 0 / 90%)',
                }}
              >
                <span className="text-[8.5px] font-extrabold uppercase tracking-[0.24em]" style={{ color: rimLight }}>
                  BIOPAD
                </span>
                <span
                  className="mt-1 font-black leading-none tabular-nums"
                  style={{
                    fontSize: Math.round(size * (countText.length >= 4 ? 0.175 : 0.2)),
                    transform: 'translateZ(1.5px)',
                    backfaceVisibility: 'hidden',
                    color: `color-mix(in srgb, white 80%, ${rimLight})`,
                    textShadow: `0 -0.5px 0 white, 0 1px 0 ${rimMid}, 0 2px 0 ${rimDark}, 0 3px 4px rgb(0 0 0 / 70%)`,
                  }}
                >
                  {countText}
                </span>
                <span className="mt-2 line-clamp-2 max-w-[88%] text-[9.5px] font-semibold leading-tight text-white/70">
                  {tierTitle}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Soft Realistic Floating Ground Shadow */}
      <div
        aria-hidden="true"
        className="pointer-events-none mt-1 h-3 rounded-full blur-md bg-black/15 dark:bg-black/55"
        style={{ width: Math.round(size * 0.56) }}
      />
    </div>
  )
}
