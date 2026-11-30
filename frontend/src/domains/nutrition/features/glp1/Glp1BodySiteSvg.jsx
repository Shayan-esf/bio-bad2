import React from 'react'

/**
 * Clean SVG Anatomical Body Outline with Subcutaneous Injection Sites:
 * - Abdomen (Left / Right)
 * - Thigh (Left / Right)
 * - Upper Arm (Left / Right)
 */
export default function Glp1BodySiteSvg({ selectedSite, lastSite, onSelectSite }) {
  const sites = [
    { id: 'arm_right', label: 'بازوی راست', cx: 38, cy: 68, r: 7 },
    { id: 'arm_left', label: 'بازوی چپ', cx: 122, cy: 68, r: 7 },
    { id: 'abdomen_right', label: 'شکم راست', cx: 70, cy: 92, r: 8 },
    { id: 'abdomen_left', label: 'شکم چپ', cx: 90, cy: 92, r: 8 },
    { id: 'thigh_right', label: 'ران راست', cx: 68, cy: 140, r: 9 },
    { id: 'thigh_left', label: 'ران چپ', cx: 92, cy: 140, r: 9 },
  ]

  return (
    <div className="flex flex-col items-center justify-center p-2 bg-(--surface-2) rounded-2xl border border-(--sep)">
      <svg
        viewBox="0 0 160 210"
        className="w-40 h-52 select-none"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Head */}
        <circle cx="80" cy="24" r="14" className="stroke-(--label-3) fill-(--surface-1)" />

        {/* Neck */}
        <path d="M76 38v8M84 38v8" className="stroke-(--label-3)" />

        {/* Torso & Arms Outline */}
        <path
          d="M76 46H52c-6 0-14 8-16 16l-8 42c-1 5 3 9 7 9s7-3 8-7l5-32h4v54c0 6 3 12 7 16l-4 44c-1 6 4 12 10 12h2c6 0 10-6 10-12l4-56h2l4 56c0 6 4 12 10 12h2c6 0 11-6 10-12l-4-44c4-4 7-10 7-16V86h4l5 32c1 4 4 7 8 7s8-4 7-9l-8-42c-2-8-10-16-16-16H84"
          className="stroke-(--label-3) fill-(--surface-1)/40"
        />

        {/* Injection Site Targets */}
        {sites.map(s => {
          const isSelected = selectedSite === s.id
          const isLast = lastSite === s.id

          return (
            <g
              key={s.id}
              onClick={() => onSelectSite?.(s.id)}
              className="cursor-pointer transition-transform hover:scale-110"
            >
              <circle
                cx={s.cx}
                cy={s.cy}
                r={s.r}
                className={`transition-colors ${
                  isSelected
                    ? 'fill-purple-500 stroke-purple-700 dark:stroke-purple-300'
                    : isLast
                    ? 'fill-amber-500/30 stroke-amber-500 stroke-dashed'
                    : 'fill-purple-500/20 stroke-purple-500/50 hover:fill-purple-500/40'
                }`}
              />
              {isSelected && (
                <circle cx={s.cx} cy={s.cy} r={2.5} className="fill-white stroke-none" />
              )}
            </g>
          )
        })}
      </svg>

      {/* Legend & Rotation Alert */}
      <div className="flex items-center gap-4 mt-2 text-[10px] text-(--label-2)">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
          <span>انتخاب فعلی</span>
        </div>
        {lastSite && (
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full border border-amber-500 bg-amber-500/30" />
            <span>موضع قبلی (چرخش دهید)</span>
          </div>
        )}
      </div>
    </div>
  )
}
