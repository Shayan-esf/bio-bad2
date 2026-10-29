import React from 'react'

/**
 * Beautiful SVG vector illustration representing morning kitchen sunlight,
 * fields and nutrition palette, ported from Flutter _CaloriesTablePainter.
 */
export default function CaloriesTableBackground({ className = '' }) {
  return (
    <div
      className={`absolute inset-0 pointer-events-none overflow-hidden select-none ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 400 320"
        preserveAspectRatio="xMidYMin slice"
        className="w-full h-full opacity-90"
      >
        <defs>
          {/* Sky Gradient */}
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2E8B36" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#7FD08A" stopOpacity="0.65" />
            <stop offset="78%" stopColor="#DDF3C8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#F5F7FB" stopOpacity="0" />
          </linearGradient>

          {/* Sun Glow */}
          <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFBEF" stopOpacity="0.9" />
            <stop offset="60%" stopColor="#FFF5D6" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#FFF" stopOpacity="0" />
          </radialGradient>

          {/* Table Gradient */}
          <linearGradient id="tableGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E7C79B" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#C69A66" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        {/* Sky */}
        <rect x="0" y="0" width="400" height="240" fill="url(#skyGrad)" />

        {/* Sun */}
        <circle cx="200" cy="110" r="50" fill="url(#sunGlow)" />
        <circle cx="200" cy="110" r="28" fill="#FFFBEF" opacity="0.8" />

        {/* Clouds */}
        <g opacity="0.35" fill="#FFFFFF">
          <path d="M70,85 Q85,75 100,85 Q115,75 125,85 Q135,95 125,100 Q105,105 75,100 Q65,95 70,85 Z" />
          <path d="M260,70 Q275,60 290,70 Q305,62 315,70 Q325,80 315,86 Q295,90 265,86 Q255,80 260,70 Z" />
        </g>

        {/* Distant Fields */}
        <path
          d="M0,170 Q100,150 200,165 Q300,175 400,160 L400,220 L0,220 Z"
          fill="#9AD98A"
          opacity="0.35"
        />

        {/* Mid Fields */}
        <path
          d="M0,185 Q120,170 240,185 Q330,195 400,180 L400,240 L0,240 Z"
          fill="#63C06B"
          opacity="0.3"
        />

        {/* Near Fields with subtle furrows */}
        <path
          d="M0,205 Q120,195 230,202 Q330,210 400,200 L400,260 L0,260 Z"
          fill="#2F8E42"
          opacity="0.2"
        />
        <path
          d="M0,210 Q120,200 230,207 Q330,215 400,205"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.2"
          strokeDasharray="4 6"
          opacity="0.3"
        />

        {/* Kitchen table edge */}
        <path
          d="M0,240 L400,240 L400,320 L0,320 Z"
          fill="url(#tableGrad)"
        />
        <line
          x1="0"
          y1="240"
          x2="400"
          y2="240"
          stroke="#C69A66"
          strokeWidth="2.5"
          opacity="0.5"
        />
      </svg>
    </div>
  )
}
