import { useId, useMemo } from 'react'

/**
 * DietPlate3dSvg
 * 3D volumetric sports nutrition plate vector illustration.
 * Features a ceramic macro bowl, fresh avocado slice, seared salmon steak,
 * fresh greens, cherry tomato, and glowing biometric macro rings (Protein, Carbs, Fats).
 */
export default function DietPlate3dSvg({
  size = 96,
  className = '',
}) {
  const rawId = useId()
  const uid = useMemo(() => rawId.replace(/[^a-zA-Z0-9]/g, ''), [rawId])

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 110 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none overflow-visible ${className}`}
      aria-hidden="true"
    >
      <defs>
        {/* Ground ambient occlusion & emerald nutrition glow */}
        <radialGradient id={`dp-ground-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#10B981" stopOpacity="0.35" />
          <stop offset="50%" stopColor="#059669" stopOpacity="0.12" />
          <stop offset="85%" stopColor="#047857" stopOpacity="0.03" />
          <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
        </radialGradient>

        {/* Outer Ceramic Plate Rim */}
        <linearGradient id={`dp-rim-${uid}`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="25%" stopColor="#F1F5F9" />
          <stop offset="70%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>

        {/* Inner Bowl Recess */}
        <radialGradient id={`dp-inner-${uid}`} cx="45%" cy="40%" r="55%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#F8FAFC" />
          <stop offset="88%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </radialGradient>

        {/* Avocado Flesh Gradient */}
        <linearGradient id={`dp-avo-flesh-${uid}`} x1="0.1" y1="0.1" x2="0.9" y2="0.9">
          <stop offset="0%" stopColor="#BEF264" />
          <stop offset="50%" stopColor="#84CC16" />
          <stop offset="100%" stopColor="#4D7C0F" />
        </linearGradient>

        {/* Avocado Seed 3D Sphere */}
        <radialGradient id={`dp-avo-seed-${uid}`} cx="38%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#A16207" />
          <stop offset="30%" stopColor="#78350F" />
          <stop offset="85%" stopColor="#451A03" />
          <stop offset="100%" stopColor="#291002" />
        </radialGradient>

        {/* Seared High-Protein Salmon Fillet */}
        <linearGradient id={`dp-salmon-${uid}`} x1="0" y1="0.3" x2="1" y2="0.7">
          <stop offset="0%" stopColor="#FB923C" />
          <stop offset="45%" stopColor="#F97316" />
          <stop offset="80%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#C2410C" />
        </linearGradient>

        {/* Fresh Salad Basil Leaf */}
        <linearGradient id={`dp-leaf-${uid}`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="60%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>

        {/* Secondary Leaf */}
        <linearGradient id={`dp-leaf2-${uid}`} x1="0" y1="0.2" x2="1" y2="0.8">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="55%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#065F46" />
        </linearGradient>

        {/* Ripe Cherry Tomato */}
        <radialGradient id={`dp-tomato-${uid}`} cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#FCA5A5" />
          <stop offset="25%" stopColor="#EF4444" />
          <stop offset="80%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#991B1B" />
        </radialGradient>

        {/* Glowing Macro Rings: Protein (Emerald), Carbs (Amber), Fats (Teal) */}
        <linearGradient id={`dp-ring-p-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>

        <linearGradient id={`dp-ring-c-${uid}`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>

        <linearGradient id={`dp-ring-f-${uid}`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>

        {/* Ambient Specular Highlight */}
        <linearGradient id={`dp-specular-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.7" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* 1. Ground Drop Shadow */}
      <ellipse cx="55" cy="88" rx="46" ry="14" fill={`url(#dp-ground-${uid})`} />

      {/* 2. Biometric Glowing Outer Macro Energy Rings */}
      {/* Protein Ring Arc (Top-Right) */}
      <path
        d="M55 7 A48 48 0 0 1 101 44"
        stroke={`url(#dp-ring-p-${uid})`}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray="4 3"
        opacity="0.85"
      />
      {/* Carbs Ring Arc (Bottom-Right to Bottom-Left) */}
      <path
        d="M97 68 A48 48 0 0 1 23 79"
        stroke={`url(#dp-ring-c-${uid})`}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray="5 3.5"
        opacity="0.85"
      />
      {/* Fats Ring Arc (Top-Left) */}
      <path
        d="M14 60 A48 48 0 0 1 45 8"
        stroke={`url(#dp-ring-f-${uid})`}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray="3 3"
        opacity="0.8"
      />

      {/* 3. Outer Ceramic Plate Base */}
      <circle cx="55" cy="54" r="41" fill={`url(#dp-rim-${uid})`} />
      <circle cx="55" cy="54" r="41" stroke="#94A3B8" strokeWidth="0.8" opacity="0.3" />

      {/* Rim Bevel Light */}
      <ellipse cx="55" cy="22" rx="26" ry="6" fill={`url(#dp-specular-${uid})`} opacity="0.45" />

      {/* 4. Inner Ceramic Bowl Cavity */}
      <circle cx="55" cy="54" r="33.5" fill={`url(#dp-inner-${uid})`} />
      <circle cx="55" cy="54" r="33.5" stroke="#CBD5E1" strokeWidth="0.75" />

      {/* 5. Food Elements: Healthy Athletic Nutritious Composition */}

      {/* Quinoa / Healthy Carb Base Texture (Subtle dots) */}
      <g opacity="0.45" fill="#D97706">
        <circle cx="48" cy="62" r="1.1" />
        <circle cx="53" cy="66" r="1.2" />
        <circle cx="58" cy="63" r="1.1" />
        <circle cx="63" cy="67" r="1.2" />
        <circle cx="52" cy="71" r="1.1" />
        <circle cx="57" cy="73" r="1.2" />
        <circle cx="62" cy="71" r="1.1" />
        <circle cx="67" cy="65" r="1.1" />
      </g>

      {/* Fresh Green Salad Leaf 1 */}
      <path
        d="M33 46 C32 35 44 32 50 37 C54 41 50 49 43 49 C37 49 33 48 33 46 Z"
        fill={`url(#dp-leaf-${uid})`}
      />
      {/* Leaf Spine */}
      <path
        d="M35 46 Q43 43 49 38"
        stroke="#A7F3D0"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.8"
      />

      {/* Fresh Green Salad Leaf 2 (Overlapping) */}
      <path
        d="M44 36 C45 28 56 27 61 32 C65 37 60 44 54 44 C48 44 44 39 44 36 Z"
        fill={`url(#dp-leaf2-${uid})`}
      />
      <path
        d="M46 37 Q53 35 60 32"
        stroke="#D1FAE5"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.75"
      />

      {/* High-Protein Seared Salmon Steak (Right Side) */}
      <g>
        {/* Salmon Drop Shadow */}
        <path
          d="M56 46 C57 41 73 39 80 47 C85 54 78 65 69 66 C60 67 55 53 56 46 Z"
          fill="#000000"
          opacity="0.12"
        />
        {/* Salmon Body */}
        <path
          d="M55 45 C56 40 72 38 79 46 C84 53 77 64 68 65 C59 66 54 52 55 45 Z"
          fill={`url(#dp-salmon-${uid})`}
        />
        {/* Salmon Grill Seared Stripes */}
        <path d="M60 44 L66 52" stroke="#7C2D12" strokeWidth="1.7" strokeLinecap="round" opacity="0.7" />
        <path d="M66 45 L73 54" stroke="#7C2D12" strokeWidth="1.7" strokeLinecap="round" opacity="0.7" />
        <path d="M72 48 L77 57" stroke="#7C2D12" strokeWidth="1.7" strokeLinecap="round" opacity="0.65" />
        {/* Meat Flake Light Highlights */}
        <path d="M59 47 Q65 49 71 47" stroke="#FED7AA" strokeWidth="0.9" opacity="0.7" />
        <path d="M63 53 Q69 55 75 53" stroke="#FED7AA" strokeWidth="0.9" opacity="0.7" />
      </g>

      {/* Avocado Half (Left / Center Bottom) */}
      <g>
        {/* Avocado Dark Outer Skin */}
        <path
          d="M31 52 C31 43 43 41 49 48 C54 55 52 69 44 71 C36 73 31 62 31 52 Z"
          fill="#14532D"
        />
        {/* Avocado Creamy Lime Flesh */}
        <path
          d="M32.5 52.5 C32.5 44.5 42.5 42.8 47.5 49 C52 55.5 50.5 67.5 43.5 69.5 C37 71.2 32.5 61.5 32.5 52.5 Z"
          fill={`url(#dp-avo-flesh-${uid})`}
        />
        {/* Avocado Seed Cavity & 3D Seed */}
        <circle cx="41.5" cy="58.5" r="7.5" fill={`url(#dp-avo-seed-${uid})`} />
        {/* Seed Specular Gloss */}
        <ellipse cx="39.5" cy="56" rx="2.4" ry="1.4" fill="#FFFFFF" opacity="0.65" />
      </g>

      {/* Cherry Tomato Half (Center Front) */}
      <g>
        {/* Tomato Red Body */}
        <circle cx="56" cy="60" r="6.2" fill={`url(#dp-tomato-${uid})`} />
        {/* Specular Highlight */}
        <ellipse cx="54" cy="57.5" rx="2" ry="1.2" fill="#FFFFFF" opacity="0.7" />
        {/* Tiny Green Stem Calyx */}
        <path
          d="M56 54.5 L56 52.5 M54.5 53.5 L57.5 53.5"
          stroke="#4ADE80"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>

      {/* Sparkles / Freshness Accents */}
      <circle cx="88" cy="28" r="1.5" fill="#34D399" />
      <path d="M88 24 V32 M84 28 H92" stroke="#34D399" strokeWidth="0.8" strokeLinecap="round" opacity="0.6" />

      <circle cx="20" cy="38" r="1.3" fill="#FBBF24" />
      <path d="M20 35 V41 M17 38 H23" stroke="#FBBF24" strokeWidth="0.7" strokeLinecap="round" opacity="0.5" />
    </svg>
  )
}
