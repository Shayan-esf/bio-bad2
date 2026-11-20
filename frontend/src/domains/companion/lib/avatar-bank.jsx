import React, { useRef, useState, useEffect, useLayoutEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

/**
 * Character Avatar Bank (بانک کاراکتری آواتار ورزشی بیوپاد)
 * 16 stylized athletic characters for user identity & gamification
 */
export const AVATAR_CHARACTERS = [
  {
    id: 'lion_beast',
    nameFa: 'شیر میدان',
    titleEn: 'Apex Lion',
    category: 'beast',
    categoryFa: 'نمادین و قدرت',
    accent: '#F59E0B',
    bgGradient: 'from-amber-500 via-orange-600 to-amber-700',
    mottoFa: 'سلطان اراده و وزنه‌های سنگین',
  },
  {
    id: 'gym_titan',
    nameFa: 'تایتان بدنسازی',
    titleEn: 'Gym Titan',
    category: 'strength',
    categoryFa: 'بدنسازی و هایپرتروفی',
    accent: '#0284C7',
    bgGradient: 'from-sky-500 via-blue-600 to-indigo-700',
    mottoFa: 'ساخت عضلات پولادین تکرار به تکرار',
  },
  {
    id: 'fitness_valkyrie',
    nameFa: 'والکیری فیتنس',
    titleEn: 'Fitness Valkyrie',
    category: 'strength',
    categoryFa: 'فیتنس و تناسب اندام',
    accent: '#EC4899',
    bgGradient: 'from-pink-500 via-rose-600 to-purple-700',
    mottoFa: 'ترکیب ظرافت، استقامت و اراده آهنین',
  },
  {
    id: 'iron_power',
    nameFa: 'غول پاورلیفتینگ',
    titleEn: 'Iron Lifter',
    category: 'strength',
    categoryFa: 'پاورلیفتینگ و رکورد',
    accent: '#EF4444',
    bgGradient: 'from-red-600 via-rose-700 to-neutral-900',
    mottoFa: 'جابجایی مرزهای قدرت مطلق',
  },
  {
    id: 'thunder_runner',
    nameFa: 'دونده صاعقه',
    titleEn: 'Thunder Runner',
    category: 'speed',
    categoryFa: 'سرعت و دویدن',
    accent: '#06B6D4',
    bgGradient: 'from-cyan-400 via-teal-500 to-blue-600',
    mottoFa: 'بادپا تا آخرین گام خط پایان',
  },
  {
    id: 'shadow_boxer',
    nameFa: 'مبارز رینگ',
    titleEn: 'Shadow Boxer',
    category: 'combat',
    categoryFa: 'بوکس و رزمی',
    accent: '#991B1B',
    bgGradient: 'from-red-700 via-neutral-800 to-black',
    mottoFa: 'تمرکز بی‌رحمانه در قلب رینگ',
  },
  {
    id: 'calisthenics_god',
    nameFa: 'استاد وزن بدن',
    titleEn: 'Calisthenics Master',
    category: 'strength',
    categoryFa: 'کالیستنیکس و بارفیکس',
    accent: '#10B981',
    bgGradient: 'from-emerald-500 via-teal-600 to-cyan-700',
    mottoFa: 'غلبه بر جاذبه با قدرت تن',
  },
  {
    id: 'crossfit_gladiator',
    nameFa: 'گلادیاتور کراس‌فیت',
    titleEn: 'CrossFit Gladiator',
    category: 'strength',
    categoryFa: 'کراس‌فیت و آمادگی جسمانی',
    accent: '#EA580C',
    bgGradient: 'from-orange-500 via-amber-600 to-red-700',
    mottoFa: 'آماده برای هر چالش و هر ست شدید',
  },
  {
    id: 'zen_lotus',
    nameFa: 'استاد ذن و یوگا',
    titleEn: 'Zen Lotus',
    category: 'mind_body',
    categoryFa: 'یوگا و پیلاتس',
    accent: '#8B5CF6',
    bgGradient: 'from-violet-500 via-purple-600 to-indigo-800',
    mottoFa: 'هماهنگی نفس، ذهن و مفاصل منعطف',
  },
  {
    id: 'mountain_cyclist',
    nameFa: 'رکاب‌زن کوهستان',
    titleEn: 'Mountain Cyclist',
    category: 'speed',
    categoryFa: 'دوچرخه‌سواری و استقامت',
    accent: '#EAB308',
    bgGradient: 'from-yellow-400 via-amber-500 to-orange-600',
    mottoFa: 'فتح قله‌ها پدال به پدال',
  },
  {
    id: 'ocean_diver',
    nameFa: 'شناگر اقیانوس',
    titleEn: 'Ocean Swimmer',
    category: 'speed',
    categoryFa: 'شنا و ورزش‌های آبی',
    accent: '#3B82F6',
    bgGradient: 'from-blue-400 via-sky-600 to-indigo-800',
    mottoFa: 'شنا در جریان امواج و ریه‌های پرتوان',
  },
  {
    id: 'coach_legend',
    nameFa: 'سرمربی ارشد',
    titleEn: 'Master Coach',
    category: 'mind_body',
    categoryFa: 'مربیگری و تاکتیک',
    accent: '#475569',
    bgGradient: 'from-slate-600 via-slate-800 to-slate-950',
    mottoFa: 'هدایت هوشمند و تبدیل شاگرد به قهرمان',
  },
  {
    id: 'alpha_wolf',
    nameFa: 'گرگ پیشاهنگ',
    titleEn: 'Alpha Wolf',
    category: 'beast',
    categoryFa: 'نمادین و تداوم',
    accent: '#94A3B8',
    bgGradient: 'from-slate-400 via-slate-600 to-zinc-800',
    mottoFa: 'استمرار و پایبندی سرسختانه به روتین',
  },
  {
    id: 'falcon_strike',
    nameFa: 'شاهین تیزبین',
    titleEn: 'Falcon Eye',
    category: 'speed',
    categoryFa: 'تمرکز و سرعت واکنش',
    accent: '#14B8A6',
    bgGradient: 'from-teal-400 via-emerald-600 to-slate-900',
    mottoFa: 'هدف‌گیری دقیق رکوردهای شخصی',
  },
  {
    id: 'cyber_gladiator',
    nameFa: 'سایبورگ بیونیک',
    titleEn: 'Cyber Athlete',
    category: 'mind_body',
    categoryFa: 'هوش بیومتریک و آینده',
    accent: '#A855F7',
    bgGradient: 'from-fuchsia-500 via-purple-700 to-cyan-600',
    mottoFa: 'تمرین بهینه با اتکا به داده‌های حیاتی',
  },
  {
    id: 'spartan_warrior',
    nameFa: 'سلحشور اسپارتان',
    titleEn: 'Spartan Spirit',
    category: 'combat',
    categoryFa: 'انضباط و اراده جنگنده',
    accent: '#B45309',
    bgGradient: 'from-amber-700 via-red-800 to-stone-900',
    mottoFa: 'تسلیم نشدن حتی در خستگی مفرط',
  },
]

/**
 * Character Graphic SVG Renderer
 */
function CharacterSvgArtwork({ id, size = 64 }) {
  switch (id) {
    case 'lion_beast':
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="46" fill="url(#lion-grad)" />
          {/* Mane */}
          <path d="M22 36C20 48 24 64 36 76C44 84 56 84 64 76C76 64 80 48 78 36C74 20 62 16 50 16C38 16 26 20 22 36Z" fill="#B45309" />
          <path d="M26 40C24 50 28 62 38 72C46 78 54 78 62 72C72 62 76 50 74 40C70 26 60 22 50 22C40 22 30 26 26 40Z" fill="#D97706" />
          {/* Face */}
          <path d="M34 46C34 60 40 70 50 70C60 70 66 60 66 46C66 38 58 34 50 34C42 34 34 38 34 46Z" fill="#FBBF24" />
          {/* Ears */}
          <circle cx="32" cy="30" r="7" fill="#B45309" />
          <circle cx="32" cy="30" r="4" fill="#FDE68A" />
          <circle cx="68" cy="30" r="7" fill="#B45309" />
          <circle cx="68" cy="30" r="4" fill="#FDE68A" />
          {/* Eyes */}
          <ellipse cx="43" cy="46" rx="3.5" ry="4.5" fill="#1E293B" />
          <circle cx="44" cy="44" r="1.5" fill="#FFF" />
          <ellipse cx="57" cy="46" rx="3.5" ry="4.5" fill="#1E293B" />
          <circle cx="58" cy="44" r="1.5" fill="#FFF" />
          {/* Nose & Mouth */}
          <polygon points="50,53 46,59 54,59" fill="#78350F" />
          <path d="M50 59V63M46 64C48 65 50 65 50 63C50 65 52 65 54 64" stroke="#78350F" strokeWidth="1.8" strokeLinecap="round" />
          {/* Whiskers */}
          <line x1="38" y1="58" x2="28" y2="56" stroke="#78350F" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="38" y1="61" x2="29" y2="62" stroke="#78350F" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="62" y1="58" x2="72" y2="56" stroke="#78350F" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="62" y1="61" x2="71" y2="62" stroke="#78350F" strokeWidth="1.5" strokeLinecap="round" />
          <defs>
            <linearGradient id="lion-grad" x1="0" y1="0" x2="100" y2="100">
              <stop stopColor="#F59E0B" />
              <stop offset="1" stopColor="#B45309" />
            </linearGradient>
          </defs>
        </svg>
      )

    case 'gym_titan':
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="48" fill="url(#titan-bg)" />
          {/* Subtle glow / halo */}
          <circle cx="50" cy="38" r="32" fill="url(#titan-glow)" opacity="0.45" />
          {/* Broad athletic shoulders & traps */}
          <path d="M12 92C14 74 28 66 50 66C72 66 86 74 88 92" fill="#0F172A" />
          {/* Muscular Neck & Collarbones */}
          <path d="M38 52V68C38 72 44 76 50 76C56 76 62 72 62 68V52H38Z" fill="#FDBA74" />
          <path d="M38 54C42 62 48 65 50 65C52 65 58 62 62 54" stroke="#EA580C" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
          {/* Athletic Tank Top Strap */}
          <path d="M34 68L26 92H74L66 68C62 74 56 78 50 78C44 78 38 74 34 68Z" fill="#0284C7" />
          <path d="M40 76C44 80 47 82 50 82C53 82 56 80 60 76" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
          {/* Sculpted Head & Jaw */}
          <path d="M33 36C33 24 40 18 50 18C60 18 67 24 67 36C67 48 59 56 50 56C41 56 33 48 33 36Z" fill="#FED7AA" />
          {/* Ears */}
          <ellipse cx="32" cy="38" rx="2.5" ry="4.5" fill="#FDBA74" />
          <ellipse cx="68" cy="38" rx="2.5" ry="4.5" fill="#FDBA74" />
          {/* Athletic Headband */}
          <path d="M32 28C38 25 62 25 68 28V33C62 30 38 30 32 33V28Z" fill="#0284C7" />
          <line x1="33" y1="30.5" x2="67" y2="30.5" stroke="#38BDF8" strokeWidth="1.5" />
          {/* Stylish Hair tuft above headband */}
          <path d="M36 26C38 18 46 16 50 16C55 16 62 18 64 26C58 23 42 23 36 26Z" fill="#1E293B" />
          {/* Determined Confident Eyebrows */}
          <path d="M38 36L46 34" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M62 36L54 34" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
          {/* Focused Eyes */}
          <ellipse cx="42" cy="39" rx="2.5" ry="2.2" fill="#0F172A" />
          <circle cx="43" cy="38.5" r="0.8" fill="#FFF" />
          <ellipse cx="58" cy="39" rx="2.5" ry="2.2" fill="#0F172A" />
          <circle cx="59" cy="38.5" r="0.8" fill="#FFF" />
          {/* Nose */}
          <path d="M50 38V44L48 45" stroke="#EA580C" strokeWidth="1.4" strokeLinecap="round" />
          {/* Confident Athletic Smile */}
          <path d="M44 48C46 51 54 51 56 48" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />
          <defs>
            <linearGradient id="titan-bg" x1="0" y1="0" x2="100" y2="100">
              <stop stopColor="#0284C7" />
              <stop offset="0.6" stopColor="#0369A1" />
              <stop offset="1" stopColor="#075985" />
            </linearGradient>
            <radialGradient id="titan-glow" cx="50" cy="38" r="32" gradientUnits="userSpaceOnUse">
              <stop stopColor="#38BDF8" stopOpacity="0.8" />
              <stop offset="1" stopColor="#0284C7" stopOpacity="0" />
            </radialGradient>
          </defs>
        </svg>
      )

    case 'fitness_valkyrie':
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="46" fill="url(#valk-grad)" />
          {/* High Ponytail */}
          <path d="M50 20C62 14 78 22 82 34C78 38 68 34 58 30Z" fill="#9333EA" />
          {/* Athletic Torso */}
          <path d="M26 90C28 76 36 72 50 72C64 72 72 76 74 90" fill="#BE185D" />
          {/* Face */}
          <path d="M36 34C36 50 42 62 50 62C58 62 64 50 64 34C64 26 58 24 50 24C42 24 36 26 36 34Z" fill="#FBBF24" />
          {/* Sport Headband */}
          <path d="M35 34C44 31 56 31 65 34V39C56 36 44 36 35 39Z" fill="#F43F5E" />
          {/* Expressive Eyes */}
          <ellipse cx="44" cy="44" rx="3.5" ry="4" fill="#1E293B" />
          <circle cx="45.5" cy="42.5" r="1.5" fill="#FFF" />
          <ellipse cx="56" cy="44" rx="3.5" ry="4" fill="#1E293B" />
          <circle cx="57.5" cy="42.5" r="1.5" fill="#FFF" />
          {/* Confident Smile */}
          <path d="M46 54C48 56 52 56 54 54" stroke="#BE123C" strokeWidth="2" strokeLinecap="round" />
          <defs>
            <linearGradient id="valk-grad" x1="0" y1="0" x2="100" y2="100">
              <stop stopColor="#F43F5E" />
              <stop offset="1" stopColor="#7E22CE" />
            </linearGradient>
          </defs>
        </svg>
      )

    case 'iron_power':
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="46" fill="url(#iron-grad)" />
          {/* Heavy Neck & Shoulders */}
          <path d="M16 90C16 70 30 64 50 64C70 64 84 70 84 90" fill="#18181B" />
          <circle cx="50" cy="44" r="18" fill="#FCA5A5" />
          {/* Beard */}
          <path d="M34 44C34 60 40 70 50 70C60 70 66 60 66 44C62 50 56 52 50 52C44 52 38 50 34 44Z" fill="#991B1B" />
          {/* Lifting Strap / Belt Accent */}
          <rect x="30" y="80" width="40" height="10" rx="3" fill="#DC2626" />
          <circle cx="50" cy="85" r="3" fill="#FEF08A" />
          {/* Intense Eyes */}
          <rect x="41" y="40" width="5" height="3" rx="1.5" fill="#09090B" />
          <rect x="54" y="40" width="5" height="3" rx="1.5" fill="#09090B" />
          <defs>
            <linearGradient id="iron-grad" x1="0" y1="0" x2="100" y2="100">
              <stop stopColor="#DC2626" />
              <stop offset="1" stopColor="#18181B" />
            </linearGradient>
          </defs>
        </svg>
      )

    case 'thunder_runner':
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="46" fill="url(#run-grad)" />
          {/* Speed Sunglasses */}
          <path d="M32 40H68L62 52H38L32 40Z" fill="#0F172A" />
          <path d="M34 42L66 42" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
          {/* Aerodynamic Cap */}
          <path d="M32 38C32 24 44 20 50 20C56 20 68 24 68 38H32Z" fill="#0284C7" />
          <path d="M68 38H80L76 34H66L68 38Z" fill="#0369A1" />
          {/* Lightning Bolt */}
          <path d="M52 56L44 68H52L48 78L60 64H50L56 56Z" fill="#FACC15" />
          <defs>
            <linearGradient id="run-grad" x1="0" y1="0" x2="100" y2="100">
              <stop stopColor="#38BDF8" />
              <stop offset="1" stopColor="#0D9488" />
            </linearGradient>
          </defs>
        </svg>
      )

    case 'shadow_boxer':
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="46" fill="url(#box-grad)" />
          <circle cx="50" cy="40" r="16" fill="#F87171" />
          {/* Boxing Gloves guarding chin */}
          <rect x="26" y="52" width="20" height="24" rx="8" fill="#B91C1C" transform="rotate(-12 26 52)" />
          <rect x="56" y="52" width="20" height="24" rx="8" fill="#B91C1C" transform="rotate(12 56 52)" />
          {/* Glove Straps */}
          <rect x="25" y="66" width="16" height="5" rx="1.5" fill="#FEF2F2" transform="rotate(-12 25 66)" />
          <rect x="59" y="66" width="16" height="5" rx="1.5" fill="#FEF2F2" transform="rotate(12 59 66)" />
          {/* Focused eyes */}
          <ellipse cx="44" cy="38" rx="2.5" ry="3" fill="#18181B" />
          <ellipse cx="56" cy="38" rx="2.5" ry="3" fill="#18181B" />
          <defs>
            <linearGradient id="box-grad" x1="0" y1="0" x2="100" y2="100">
              <stop stopColor="#991B1B" />
              <stop offset="1" stopColor="#09090B" />
            </linearGradient>
          </defs>
        </svg>
      )

    case 'calisthenics_god':
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="46" fill="url(#calis-grad)" />
          {/* Pullup Bar */}
          <line x1="14" y1="24" x2="86" y2="24" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
          {/* Hands gripping bar */}
          <rect x="30" y="20" width="8" height="8" rx="2" fill="#FDE047" />
          <rect x="62" y="20" width="8" height="8" rx="2" fill="#FDE047" />
          {/* Muscular V-Taper Torso */}
          <path d="M30 46L36 78H64L70 46Z" fill="#047857" />
          <circle cx="50" cy="36" r="10" fill="#FDE047" />
          <defs>
            <linearGradient id="calis-grad" x1="0" y1="0" x2="100" y2="100">
              <stop stopColor="#10B981" />
              <stop offset="1" stopColor="#047857" />
            </linearGradient>
          </defs>
        </svg>
      )

    case 'crossfit_gladiator':
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="46" fill="url(#cf-grad)" />
          {/* Kettlebell Silhouette */}
          <path d="M42 32C42 26 46 22 50 22C54 22 58 26 58 32H64C72 32 76 40 76 50C76 66 66 78 50 78C34 78 24 66 24 50C24 40 28 32 36 32H42Z" fill="#EA580C" />
          <circle cx="50" cy="27" r="4.5" fill="#431407" />
          {/* Spartan Helmet Crest overlay */}
          <path d="M50 36V66M42 46H58M40 56H60" stroke="#FFF" strokeWidth="2.5" strokeLinecap="round" />
          <defs>
            <linearGradient id="cf-grad" x1="0" y1="0" x2="100" y2="100">
              <stop stopColor="#F97316" />
              <stop offset="1" stopColor="#9A3412" />
            </linearGradient>
          </defs>
        </svg>
      )

    case 'zen_lotus':
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="46" fill="url(#zen-grad)" />
          {/* Meditating Figure */}
          <circle cx="50" cy="34" r="9" fill="#E9D5FF" />
          <path d="M36 50C36 44 42 42 50 42C58 42 64 44 64 50L68 66C68 72 58 74 50 74C42 74 32 72 32 66L36 50Z" fill="#A855F7" />
          {/* Lotus Petals Base */}
          <path d="M50 66C38 66 28 72 24 76C36 80 64 80 76 76C72 72 62 66 50 66Z" fill="#C084FC" />
          <path d="M50 62C44 68 36 72 30 76C42 78 58 78 70 76C64 72 56 68 50 62Z" fill="#F3E8FF" opacity="0.8" />
          <defs>
            <linearGradient id="zen-grad" x1="0" y1="0" x2="100" y2="100">
              <stop stopColor="#8B5CF6" />
              <stop offset="1" stopColor="#4C1D95" />
            </linearGradient>
          </defs>
        </svg>
      )

    case 'mountain_cyclist':
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="46" fill="url(#bike-grad)" />
          {/* Aero Bike Helmet */}
          <path d="M26 40C26 26 40 22 54 22C68 22 78 28 80 40H26Z" fill="#CA8A04" />
          {/* Vent slats */}
          <line x1="38" y1="28" x2="44" y2="36" stroke="#FEF08A" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="50" y1="26" x2="56" y2="36" stroke="#FEF08A" strokeWidth="2.5" strokeLinecap="round" />
          {/* Cycling Visor & Goggles */}
          <path d="M30 42H76L70 52H36L30 42Z" fill="#18181B" />
          <path d="M34 46L72 46" stroke="#FACC15" strokeWidth="2" strokeLinecap="round" />
          <defs>
            <linearGradient id="bike-grad" x1="0" y1="0" x2="100" y2="100">
              <stop stopColor="#FACC15" />
              <stop offset="1" stopColor="#854D0E" />
            </linearGradient>
          </defs>
        </svg>
      )

    case 'ocean_swimmer':
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="46" fill="url(#swim-grad)" />
          {/* Swim Cap */}
          <path d="M30 42C30 28 40 24 50 24C60 24 70 28 70 42H30Z" fill="#1D4ED8" />
          {/* Swim Goggles with Reflection */}
          <ellipse cx="42" cy="46" rx="7" ry="5.5" fill="#0284C7" />
          <ellipse cx="58" cy="46" rx="7" ry="5.5" fill="#0284C7" />
          <line x1="48" y1="46" x2="52" y2="46" stroke="#1E293B" strokeWidth="2" />
          <ellipse cx="41" cy="44" rx="2" ry="1.5" fill="#FFF" />
          <ellipse cx="57" cy="44" rx="2" ry="1.5" fill="#FFF" />
          {/* Water Waves */}
          <path d="M20 74C28 70 34 76 42 72C50 68 56 74 64 70C72 66 78 72 84 68" stroke="#BAE6FD" strokeWidth="3" strokeLinecap="round" />
          <defs>
            <linearGradient id="swim-grad" x1="0" y1="0" x2="100" y2="100">
              <stop stopColor="#38BDF8" />
              <stop offset="1" stopColor="#1E40AF" />
            </linearGradient>
          </defs>
        </svg>
      )

    case 'coach_legend':
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="46" fill="url(#coach-grad)" />
          {/* Coach Baseball Cap */}
          <path d="M30 40C30 26 42 22 50 22C58 22 70 26 70 40H30Z" fill="#334155" />
          <path d="M24 40H74L78 36H28L24 40Z" fill="#1E293B" />
          {/* Face & Confident Stubble */}
          <circle cx="50" cy="46" r="14" fill="#FCA5A5" />
          {/* Coach Whistle Hanging */}
          <path d="M42 64L48 76H54L58 64" stroke="#CBD5E1" strokeWidth="2" fill="none" />
          <rect x="46" y="74" width="8" height="6" rx="2" fill="#E2E8F0" />
          <defs>
            <linearGradient id="coach-grad" x1="0" y1="0" x2="100" y2="100">
              <stop stopColor="#475569" />
              <stop offset="1" stopColor="#0F172A" />
            </linearGradient>
          </defs>
        </svg>
      )

    case 'alpha_wolf':
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="46" fill="url(#wolf-grad)" />
          {/* Pointy Wolf Ears */}
          <polygon points="26,18 42,38 24,42" fill="#475569" />
          <polygon points="74,18 76,42 58,38" fill="#475569" />
          {/* Wolf Snout & Face */}
          <polygon points="50,74 34,44 66,44" fill="#CBD5E1" />
          <polygon points="50,30 36,44 64,44" fill="#94A3B8" />
          {/* Piercing Cyan Eyes */}
          <polygon points="38,42 46,45 42,47" fill="#06B6D4" />
          <polygon points="62,42 54,45 58,47" fill="#06B6D4" />
          {/* Black Nose */}
          <polygon points="50,70 46,65 54,65" fill="#0F172A" />
          <defs>
            <linearGradient id="wolf-grad" x1="0" y1="0" x2="100" y2="100">
              <stop stopColor="#64748B" />
              <stop offset="1" stopColor="#1E293B" />
            </linearGradient>
          </defs>
        </svg>
      )

    case 'falcon_strike':
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="46" fill="url(#falcon-grad)" />
          {/* Falcon Feathers Head */}
          <path d="M28 40C28 24 40 18 52 18C68 18 76 28 76 42C72 46 68 44 64 42L72 58C62 56 56 50 54 44H46L48 58C40 54 36 48 34 44L28 40Z" fill="#0F766E" />
          {/* Sharp Beak */}
          <polygon points="52,44 68,52 52,58" fill="#F59E0B" />
          {/* Fierce Eye */}
          <circle cx="44" cy="38" r="4.5" fill="#FEF08A" />
          <circle cx="44" cy="38" r="2.5" fill="#042F2E" />
          <defs>
            <linearGradient id="falcon-grad" x1="0" y1="0" x2="100" y2="100">
              <stop stopColor="#14B8A6" />
              <stop offset="1" stopColor="#115E59" />
            </linearGradient>
          </defs>
        </svg>
      )

    case 'cyber_gladiator':
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="46" fill="url(#cyber-grad)" />
          {/* Cyber Visor / Helmet */}
          <polygon points="30,34 70,34 78,50 68,64 32,64 22,50" fill="#18181B" />
          {/* Neon Glow Visor Bar */}
          <rect x="28" y="44" width="44" height="6" rx="3" fill="#A855F7" />
          <line x1="30" y1="47" x2="70" y2="47" stroke="#22D3EE" strokeWidth="2" strokeLinecap="round" />
          {/* Circuit Lines */}
          <path d="M50 20V34M38 64V76M62 64V76" stroke="#22D3EE" strokeWidth="2" strokeLinecap="round" />
          <circle cx="50" cy="20" r="2" fill="#22D3EE" />
          <circle cx="38" cy="76" r="2" fill="#22D3EE" />
          <circle cx="62" cy="76" r="2" fill="#22D3EE" />
          <defs>
            <linearGradient id="cyber-grad" x1="0" y1="0" x2="100" y2="100">
              <stop stopColor="#9333EA" />
              <stop offset="1" stopColor="#06B6D4" />
            </linearGradient>
          </defs>
        </svg>
      )

    case 'spartan_warrior':
    default:
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="46" fill="url(#spartan-grad)" />
          {/* Corinthian Bronze Helmet */}
          <path d="M30 38C30 22 42 18 50 18C58 18 70 22 70 38V56L62 68H56V48H44V68H38L30 56V38Z" fill="#B45309" />
          {/* Helmet Crest */}
          <path d="M48 10C48 10 52 10 52 10C52 18 50 22 50 22C50 22 48 18 48 10Z" fill="#DC2626" />
          <path d="M38 12C44 8 56 8 62 12L52 20H48L38 12Z" fill="#DC2626" />
          {/* Eye Slits */}
          <line x1="36" y1="42" x2="44" y2="44" stroke="#18181B" strokeWidth="3" strokeLinecap="round" />
          <line x1="64" y1="42" x2="56" y2="44" stroke="#18181B" strokeWidth="3" strokeLinecap="round" />
          <defs>
            <linearGradient id="spartan-grad" x1="0" y1="0" x2="100" y2="100">
              <stop stopColor="#D97706" />
              <stop offset="1" stopColor="#78350F" />
            </linearGradient>
          </defs>
        </svg>
      )
  }
}

/**
 * Character Avatar Visual Badge Component
 */
export function CharacterAvatar({
  id = 'gym_titan',
  src = null,
  size = 48,
  className = '',
  ring = true,
  interactive = false,
  onClick,
}) {
  if (src) {
    return (
      <div
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        onClick={onClick}
        onKeyDown={interactive ? e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.() } } : undefined}
        className={`relative inline-flex items-center justify-center shrink-0 rounded-full select-none ${
          interactive ? 'cursor-pointer hover:scale-105 active:scale-95 transition-transform' : ''
        } ${className}`}
        style={{ width: size, height: size }}
        title="تصویر پروفایل"
      >
        <div
          className={`w-full h-full rounded-full overflow-hidden flex items-center justify-center shadow-xs ${
            ring ? 'ring-2 ring-offset-2 ring-offset-[var(--surface-card)]' : ''
          }`}
          style={{
            boxShadow: ring ? '0 0 10px rgba(2, 132, 199, 0.3)' : undefined,
            borderColor: ring ? '#0284C7' : undefined,
          }}
        >
          <img src={src} alt="Avatar" className="w-full h-full object-cover" />
        </div>
      </div>
    )
  }

  const char = AVATAR_CHARACTERS.find(c => c.id === id) || AVATAR_CHARACTERS[1]

  return (
    <div
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={onClick}
      onKeyDown={interactive ? e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.() } } : undefined}
      className={`relative inline-flex items-center justify-center shrink-0 rounded-full select-none ${
        interactive ? 'cursor-pointer hover:scale-105 active:scale-95 transition-transform' : ''
      } ${className}`}
      style={{ width: size, height: size }}
      title={char.nameFa}
    >
      <div
        className={`w-full h-full rounded-full overflow-hidden flex items-center justify-center shadow-xs ${
          ring ? 'ring-2 ring-offset-2 ring-offset-[var(--surface-card)]' : ''
        }`}
        style={{
          boxShadow: ring ? `0 0 10px ${char.accent}30` : undefined,
          borderColor: ring ? char.accent : undefined,
        }}
      >
        <CharacterSvgArtwork id={char.id} size={size} />
      </div>
    </div>
  )
}

/* ---------- profile photo crop ---------- */

const CROP_MIN_STAGE = 208
const CROP_MAX_STAGE = 288
const CROP_MAX_ZOOM = 3
const CROP_EXPORT_SIZE = 512

// The scale at which a rotated image exactly fills the square stage.
function cropFillScale(img, rotation, stage) {
  if (!img) return 1
  const turned = Math.abs(rotation) % 180 === 90
  const w = turned ? img.naturalHeight : img.naturalWidth
  const h = turned ? img.naturalWidth : img.naturalHeight
  return Math.max(stage / w, stage / h)
}

/**
 * Canvas-based photo crop editor shown after upload.
 * Drag to reposition; pinch, scroll or the slider to zoom; rotate in 90° steps.
 *
 * Rendered in a portal on purpose: it opens from inside a `.sheet`, and that
 * sheet sets `will-change: transform`, which makes it the containing block for
 * `fixed` children. Rendered in place, the `fixed inset-0` backdrop would cover
 * only the sheet and the dialog would centre on the sheet instead of the screen.
 */
export function PhotoCropModal({ src, onConfirm, onCancel, isFa = true }) {
  const canvasRef = useRef(null)
  const imgRef = useRef(null)
  const stageRef = useRef(CROP_MAX_STAGE)
  // pan/zoom/rotation live in a ref: pointer moves redraw every frame and must
  // not wait for a React render (the slider is the only stateful mirror).
  const viewRef = useRef({ zoom: 1, rotation: 0, x: 0, y: 0 })
  const pointersRef = useRef(new Map())
  const gestureRef = useRef(null)
  const [stage, setStage] = useState(CROP_MAX_STAGE)
  const [zoom, setZoom] = useState(1)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState(null)

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    const img = imgRef.current
    if (!canvas || !img) return
    const size = stageRef.current
    const dpr = canvas.width / size || 1
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const v = viewRef.current
    const scale = cropFillScale(img, v.rotation, size) * v.zoom
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, size, size)
    ctx.save()
    ctx.translate(size / 2 + v.x, size / 2 + v.y)
    ctx.rotate((v.rotation * Math.PI) / 180)
    ctx.scale(scale, scale)
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2)
    ctx.restore()
    ctx.save()
    ctx.globalCompositeOperation = 'destination-in'
    ctx.beginPath()
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }, [])

  const clampPan = useCallback(() => {
    const img = imgRef.current
    if (!img) return
    const size = stageRef.current
    const v = viewRef.current
    const scale = cropFillScale(img, v.rotation, size) * v.zoom
    const turned = Math.abs(v.rotation) % 180 === 90
    const halfW = ((turned ? img.naturalHeight : img.naturalWidth) * scale) / 2
    const halfH = ((turned ? img.naturalWidth : img.naturalHeight) * scale) / 2
    const maxX = Math.max(0, halfW - size / 2)
    const maxY = Math.max(0, halfH - size / 2)
    v.x = Math.min(maxX, Math.max(-maxX, v.x))
    v.y = Math.min(maxY, Math.max(-maxY, v.y))
  }, [])

  const applyZoom = useCallback((nextZoom) => {
    const v = viewRef.current
    v.zoom = Math.min(CROP_MAX_ZOOM, Math.max(1, nextZoom))
    clampPan()
    setZoom(v.zoom)
    draw()
  }, [clampPan, draw])

  const zoomByRef = useRef(applyZoom)
  zoomByRef.current = applyZoom

  const resetView = () => {
    viewRef.current = { zoom: 1, rotation: 0, x: 0, y: 0 }
    setZoom(1)
    draw()
  }

  const rotate = () => {
    const v = viewRef.current
    v.rotation = (v.rotation + 90) % 360
    clampPan()
    draw()
  }

  useEffect(() => {
    setReady(false)
    setError(null)
    setZoom(1)
    viewRef.current = { zoom: 1, rotation: 0, x: 0, y: 0 }
    imgRef.current = null
    const img = new Image()
    img.onload = () => {
      imgRef.current = img
      setReady(true)
    }
    img.onerror = () => setError(isFa ? 'این فایل تصویری خوانده نشد. عکس دیگری انتخاب کن.' : 'Could not read this image. Try another one.')
    img.src = src
    return () => { img.onload = null; img.onerror = null }
  }, [src, isFa])

  // Fit the stage to the viewport: the dialog is 32px of page padding and
  // 32px of its own padding per side, and the ring adds 8px.
  useEffect(() => {
    const measure = () => {
      const vw = Math.min(window.innerWidth || CROP_MAX_STAGE, 560)
      const next = Math.max(CROP_MIN_STAGE, Math.min(CROP_MAX_STAGE, vw - 72))
      stageRef.current = next
      setStage(next)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  // A layout effect: the backing store must be sized (and redrawn) before the
  // browser paints, otherwise resizing flashes an empty 300×150 canvas.
  useLayoutEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dpr = Math.min(3, window.devicePixelRatio || 1)
    canvas.width = Math.round(stage * dpr)
    canvas.height = Math.round(stage * dpr)
    if (imgRef.current) {
      clampPan()
      draw()
    }
  }, [stage, ready, clampPan, draw])

  // Escape has to win over the sheet stack's own window handler while cropping.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      e.stopPropagation()
      onCancel?.()
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [onCancel])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const onWheel = (e) => {
      e.preventDefault()
      zoomByRef.current(viewRef.current.zoom * (e.deltaY < 0 ? 1.08 : 0.93))
    }
    canvas.addEventListener('wheel', onWheel, { passive: false })
    return () => canvas.removeEventListener('wheel', onWheel)
  }, [])

  const pointOf = e => ({ x: e.clientX, y: e.clientY })
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
  const stop = e => e.stopPropagation()

  const onPointerDown = (e) => {
    e.preventDefault()
    e.stopPropagation()
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch {}
    pointersRef.current.set(e.pointerId, pointOf(e))
    const pts = [...pointersRef.current.values()]
    if (pts.length === 1) {
      gestureRef.current = { mode: 'pan', lastX: pts[0].x, lastY: pts[0].y }
    } else if (pts.length === 2) {
      gestureRef.current = { mode: 'pinch', startDist: distance(pts[0], pts[1]) || 1, startZoom: viewRef.current.zoom }
    }
  }

  const onPointerMove = (e) => {
    if (!pointersRef.current.has(e.pointerId)) return
    e.preventDefault()
    e.stopPropagation()
    pointersRef.current.set(e.pointerId, pointOf(e))
    const pts = [...pointersRef.current.values()]
    const gesture = gestureRef.current
    if (pts.length >= 2) {
      const dist = distance(pts[0], pts[1])
      if (gesture?.mode !== 'pinch' || !gesture.startDist) {
        gestureRef.current = { mode: 'pinch', startDist: dist || 1, startZoom: viewRef.current.zoom }
        return
      }
      applyZoom(gesture.startZoom * (dist / gesture.startDist))
      return
    }
    if (gesture?.mode !== 'pan') return
    const v = viewRef.current
    v.x += e.clientX - gesture.lastX
    v.y += e.clientY - gesture.lastY
    gesture.lastX = e.clientX
    gesture.lastY = e.clientY
    clampPan()
    draw()
  }

  const onPointerUp = (e) => {
    e.stopPropagation()
    pointersRef.current.delete(e.pointerId)
    const pts = [...pointersRef.current.values()]
    gestureRef.current = pts.length === 1
      ? { mode: 'pan', lastX: pts[0].x, lastY: pts[0].y }
      : null
  }

  const handleConfirm = () => {
    const img = imgRef.current
    if (!img) return
    // Export the full square frame WITHOUT the circular mask: JPEG has no
    // alpha, so a baked-in mask renders as black corners in any non-circular
    // container. The square keeps the chosen scale/offset and every display
    // site shapes it via CSS object-cover. 512px covers the 80px avatar at 3x
    // without carrying a multi-megabyte camera file into storage.
    const out = document.createElement('canvas')
    out.width = CROP_EXPORT_SIZE
    out.height = CROP_EXPORT_SIZE
    const ctx = out.getContext('2d')
    if (!ctx) return
    const k = CROP_EXPORT_SIZE / stageRef.current
    const v = viewRef.current
    const scale = cropFillScale(img, v.rotation, stageRef.current) * v.zoom
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, CROP_EXPORT_SIZE, CROP_EXPORT_SIZE)
    ctx.save()
    ctx.translate(CROP_EXPORT_SIZE / 2 + v.x * k, CROP_EXPORT_SIZE / 2 + v.y * k)
    ctx.rotate((v.rotation * Math.PI) / 180)
    ctx.scale(scale * k, scale * k)
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2)
    ctx.restore()
    onConfirm(out.toDataURL('image/jpeg', 0.9))
  }

  const ctlBtn = 'w-9 h-9 shrink-0 rounded-xl bg-(--surface-2) text-(--label-2) flex items-center justify-center hover:bg-(--surface-3) active:scale-95 transition-all cursor-pointer disabled:opacity-40 disabled:pointer-events-none'

  const modal = (
    <div
      dir="rtl"
      className="fixed inset-0 z-[300] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overscroll-contain"
      onClick={(e) => { if (e.target === e.currentTarget) onCancel?.() }}
      onPointerDown={stop} onPointerMove={stop} onPointerUp={stop}
      onTouchStart={stop} onTouchMove={stop} onTouchEnd={stop}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isFa ? 'تنظیم تصویر پروفایل' : 'Crop profile photo'}
        className="w-full max-w-[360px] max-h-[calc(100dvh-32px)] overflow-y-auto bg-(--surface-card) rounded-[28px] p-4 shadow-2xl flex flex-col items-center gap-3"
        onClick={stop}
      >
        <div className="w-full flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-[15px] font-black text-(--label) leading-tight">
              {isFa ? 'تنظیم تصویر پروفایل' : 'Crop Profile Photo'}
            </h3>
            <p className="mt-1 text-[10.5px] leading-relaxed text-(--label-3)">
              {isFa ? 'بکش، زوم کن و بچرخان تا کادر دلخواهت آماده شود.' : 'Drag, zoom and rotate to frame your photo.'}
            </p>
          </div>
          <button type="button" onClick={onCancel} aria-label={isFa ? 'بستن' : 'Close'}
            className="w-8 h-8 shrink-0 rounded-full bg-(--surface-2) text-(--label-2) flex items-center justify-center hover:bg-(--surface-3) active:scale-95 transition-colors cursor-pointer">
            <Icon name="xmark" style={{ fontSize: 13 }} />
          </button>
        </div>

        <div className="relative rounded-full ring-4 ring-[#0284C7]/25 bg-(--surface-2) shadow-lg"
          style={{ width: stage, height: stage }}>
          <div className="absolute inset-0 rounded-full overflow-hidden">
            <canvas
              ref={canvasRef}
              style={{ width: stage, height: stage, touchAction: 'none' }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              className="block cursor-grab active:cursor-grabbing touch-none"
            />
          </div>
          {!ready && !error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-(--label-3)">
              <span className="w-6 h-6 rounded-full border-2 border-[#0284C7]/25 border-t-[#0284C7] animate-spin" />
              <span className="text-[10.5px]">{isFa ? 'در حال آماده‌سازی…' : 'Preparing…'}</span>
            </div>
          )}
          {error && (
            <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
              <span className="text-[11px] font-bold leading-relaxed text-(--label-2)">{error}</span>
            </div>
          )}
        </div>

        <div className={`w-full flex items-center gap-1.5 ${ready && !error ? '' : 'opacity-40 pointer-events-none'}`}>
          <button type="button" className={ctlBtn} onClick={resetView}
            title={isFa ? 'بازنشانی' : 'Reset'} aria-label={isFa ? 'بازنشانی' : 'Reset'}>
            <Icon name="undo" style={{ fontSize: 15 }} />
          </button>
          <button type="button" className={ctlBtn} onClick={rotate}
            title={isFa ? 'چرخش ۹۰ درجه' : 'Rotate 90°'} aria-label={isFa ? 'چرخش ۹۰ درجه' : 'Rotate 90°'}>
            <Icon name="rotateCcw" style={{ fontSize: 15 }} />
          </button>
          <input
            type="range" min={1} max={CROP_MAX_ZOOM} step={0.01} value={zoom}
            onChange={e => applyZoom(Number(e.target.value))}
            aria-label={isFa ? 'زوم' : 'Zoom'}
            className="flex-1 h-1.5 accent-[#0284C7] cursor-pointer"
          />
          <span className="w-9 shrink-0 text-center text-[10.5px] font-bold tabular-nums text-(--label-2)" dir="ltr">
            {zoom.toFixed(1)}×
          </span>
        </div>

        <div className="flex gap-2 w-full pt-0.5">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-2xl border border-black/10 dark:border-white/10 text-[13px] font-bold text-(--label-2) hover:bg-(--surface-2) active:scale-[0.98] transition-all cursor-pointer"
          >
            {isFa ? 'انصراف' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!ready || !!error}
            className="flex-1 py-2.5 rounded-2xl bg-[#0284C7] text-white text-[13px] font-black hover:bg-[#0369A1] active:scale-[0.98] transition-all shadow-sm cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
          >
            {isFa ? 'تأیید' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  )

  return typeof document !== 'undefined' ? createPortal(modal, document.body) : modal
}

/**
 * Modal Sheet to pick an Avatar Character or upload photo
 */
const AVATAR_CATEGORY_LABELS = {
  beast: 'نمادین',
  strength: 'قدرت',
  speed: 'سرعت',
  combat: 'رزمی',
  mind_body: 'ذهن و بدن',
}

const AVATAR_MAX_BYTES = 20 * 1024 * 1024

export function AvatarPickerSheet({ selectedId, currentPhoto, onSelect, onSelectPhoto, onRemovePhoto, close, isFa = true }) {
  const [cropSrc, setCropSrc] = useState(null)
  const [error, setError] = useState('')
  const [category, setCategory] = useState('all')

  const characters = AVATAR_CHARACTERS
  const categories = [...new Set(characters.map(c => c.category))]
  const visible = category === 'all' ? characters : characters.filter(c => c.category === category)
  const current = characters.find(c => c.id === selectedId)

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError(isFa ? 'فقط فایل تصویری (JPG یا PNG) انتخاب کن.' : 'Choose an image file (JPG or PNG).')
      return
    }
    if (file.size > AVATAR_MAX_BYTES) {
      setError(isFa ? 'حجم عکس باید کمتر از ۲۰ مگابایت باشد.' : 'The photo must be under 20 MB.')
      return
    }
    setError('')
    const reader = new FileReader()
    reader.onload = () => setCropSrc(reader.result)
    reader.onerror = () => setError(isFa ? 'خواندن تصویر ممکن نشد. دوباره تلاش کن.' : 'Could not read that photo. Try again.')
    reader.readAsDataURL(file)
  }

  const handleCropConfirm = (dataUrl) => {
    setCropSrc(null)
    onSelectPhoto?.(dataUrl)
    if (close) close()
  }

  const removePhoto = () => {
    if (onRemovePhoto) onRemovePhoto()
    else onSelectPhoto?.('')
    setError('')
  }

  const pickCharacter = (id) => {
    onSelect(id)
    if (close) close()
  }

  return (
    <>
      {cropSrc && (
        <PhotoCropModal
          src={cropSrc}
          onConfirm={handleCropConfirm}
          onCancel={() => setCropSrc(null)}
          isFa={isFa}
        />
      )}
    <div className="w-full max-w-[500px] mx-auto px-4 pt-3 pb-4 text-start select-none flex flex-col max-h-[85vh]">
      <div className="flex items-center justify-between pb-3 border-b border-black/5 dark:border-white/10 mb-3">
        <div>
          <h2 className="text-[16px] font-black text-[var(--label)] leading-tight">
            {isFa ? 'انتخاب آواتار و تصویر پروفایل' : 'Choose Avatar & Profile Picture'}
          </h2>
          <p className="text-[11px] text-[var(--label-3)] mt-0.5">
            {isFa ? 'کاراکتر ورزشی خود را انتخاب کنید یا تصویر شخصی بارگذاری نمایید' : 'Pick an athletic avatar or upload your custom photo'}
          </p>
        </div>
        <button
          type="button"
          onClick={close}
          aria-label={isFa ? 'بستن' : 'Close'}
          className="w-8 h-8 shrink-0 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-2)] hover:bg-[var(--surface-3)] cursor-pointer"
        >
          ✕
        </button>
      </div>

      {/* Current avatar + custom-photo removal */}
      <div className="flex items-center gap-3 p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 mb-3">
        <CharacterAvatar id={selectedId} src={currentPhoto} size={52} ring />
        <div className="min-w-0 flex-1">
          <div className="text-[10.5px] text-[var(--label-3)]">{isFa ? 'آواتار فعلی' : 'Current avatar'}</div>
          <div className="text-[13px] font-black text-[var(--label)] truncate">
            {currentPhoto
              ? (isFa ? 'تصویر شخصی' : 'Custom photo')
              : (current?.nameFa || (isFa ? 'انتخاب نشده' : 'Not chosen'))}
          </div>
        </div>
        {currentPhoto && (
          <button
            type="button"
            onClick={removePhoto}
            className="shrink-0 px-2.5 py-1.5 rounded-xl text-[10.5px] font-bold text-[var(--label-2)] bg-[var(--surface-card)] border border-black/5 dark:border-white/10 hover:bg-[var(--surface-3)] active:scale-95 transition-all cursor-pointer"
          >
            {isFa ? 'حذف عکس' : 'Remove'}
          </button>
        )}
      </div>

      {/* Upload Custom Photo Option */}
      <label className="p-3 rounded-2xl border-2 border-dashed border-[#0284C7]/40 hover:border-[#0284C7] bg-[#0284C7]/5 hover:bg-[#0284C7]/10 flex items-center gap-3 cursor-pointer transition-all mb-2 shadow-2xs">
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handlePhotoUpload}
        />
        <div className="w-11 h-11 shrink-0 rounded-2xl bg-[#0284C7] text-white flex items-center justify-center shadow-xs">
          <Icon name="camera" size={20} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-black text-[#0284C7]">
            {currentPhoto
              ? (isFa ? 'تغییر تصویر شخصی' : 'Change custom photo')
              : (isFa ? 'بارگذاری تصویر شخصی' : 'Upload custom photo')}
          </div>
          <div className="text-[10.5px] text-[var(--label-2)] font-medium mt-0.5">
            {isFa ? 'از گالری یا دوربین · JPG یا PNG تا ۲۰ مگابایت' : 'From gallery or camera · JPG or PNG up to 20 MB'}
          </div>
        </div>
        <Icon name="chevronLeft" style={{ fontSize: 14 }} className="text-[#0284C7] shrink-0" />
      </label>

      {error && (
        <div className="mb-2 px-1 text-[10.5px] font-bold text-[var(--orange)] leading-relaxed">
          {error}
        </div>
      )}

      <div className="flex items-center justify-between gap-2 mb-1.5 px-1">
        <span className="text-[11px] font-bold text-[var(--label-3)]">
          {isFa ? 'یا یکی از کاراکترهای ورزشی:' : 'Or an athletic character:'}
        </span>
        <span className="text-[10px] font-bold text-[var(--label-3)] bg-[var(--surface-2)] px-2 py-0.5 rounded-full tabular-nums">
          {isFa ? `${toPersianDigits(visible.length)} کاراکتر` : `${visible.length} characters`}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-1.5 pb-1" data-nodrag>
        {['all', ...categories].map(id => {
          const active = category === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => setCategory(id)}
              className={`px-2 py-1.5 rounded-full text-[11px] font-bold border transition-colors cursor-pointer truncate ${
                active
                  ? 'bg-[#0284C7] text-white border-[#0284C7]'
                  : 'bg-[var(--surface-card)] text-[var(--label-2)] border-black/5 dark:border-white/10 hover:bg-[var(--surface-2)]'
              }`}
            >
              {id === 'all' ? (isFa ? 'همه' : 'All') : (AVATAR_CATEGORY_LABELS[id] || id)}
            </button>
          )
        })}
      </div>

      <div className="flex-1 overflow-y-auto grid grid-cols-3 gap-2 py-1">
        {visible.map(c => {
          const isSelected = selectedId === c.id && !currentPhoto
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => pickCharacter(c.id)}
              className={`relative p-2.5 rounded-2xl border flex flex-col items-center gap-1.5 cursor-pointer transition-all active:scale-[0.97] ${
                isSelected
                  ? 'bg-[#0284C7]/12 border-[#0284C7] ring-2 ring-[#0284C7]/60 shadow-sm'
                  : 'bg-[var(--surface-card)] hover:bg-[var(--surface-2)] border-black/5 dark:border-white/10'
              }`}
            >
              <CharacterAvatar id={c.id} size={50} ring={false} />
              <span className={`w-full line-clamp-2 leading-4 min-h-8 text-center text-[10.5px] font-black ${isSelected ? 'text-[#0284C7]' : 'text-[var(--label)]'}`}>
                {c.nameFa}
              </span>
              {isSelected && (
                <span className="absolute top-1.5 end-1.5 w-4.5 h-4.5 rounded-full bg-[#0284C7] text-white flex items-center justify-center shadow-sm">
                  <Icon name="check" style={{ fontSize: 9 }} />
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
    </>
  )
}

export default CharacterAvatar
