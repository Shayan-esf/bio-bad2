import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export default function CaffeineShareCard({ vm, cardRef }) {
  const {
    isDark,
    dateFormatted,
    isWindowOpen,
    entriesCount,
    roundedCurrent,
    totalMg,
    targetMg,
    isSleepSafe,
    cutoffTimeStr,
    pct,
    adenosineOccupancy,
  } = vm

  return (
    <>
      {/* ===================== THE DEDICATED UGC CAFFEINE STORY CARD ===================== */}
      <div
        ref={cardRef}
        className={`relative rounded-[32px] overflow-hidden p-5 transition-colors duration-300 shadow-2xl border ${
          isDark
            ? 'bg-gradient-to-b from-[#1C1512] via-[#150F0D] to-[#0C0908] text-stone-100 border-[#C48A5D]/30'
            : 'bg-gradient-to-b from-white via-[#FCFAF8] to-[#F7F1EB] text-stone-900 border-[#A77450]/25'
        } ring-1 ring-black/10`}
      >
        {/* Atmospheric Category Glows */}
        <div
          className={`absolute -top-20 -right-20 w-48 h-48 rounded-full blur-3xl pointer-events-none ${
            isDark ? 'bg-[#C48A5D]/25' : 'bg-[#A77450]/15'
          }`}
        />
        <div
          className={`absolute -bottom-20 -left-20 w-48 h-48 rounded-full blur-3xl pointer-events-none ${
            isDark ? 'bg-amber-600/15' : 'bg-amber-500/10'
          }`}
        />

        {/* Top Header Row */}
        <div className={`relative z-10 flex items-center justify-between pb-3 border-b ${isDark ? 'border-white/10' : 'border-black/5'}`}>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#A77450] to-[#784728] flex items-center justify-center shadow-md shadow-[#A77450]/25">
              <Icon name="coffee" size={16} className="text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className={`text-xs font-black tracking-tight ${isDark ? 'text-white' : 'text-stone-900'}`}>بیوپاد</span>
                <span className="w-1 h-1 rounded-full bg-[#A77450]" />
                <span className={`text-[10px] font-bold ${isDark ? 'text-[#C48A5D]' : 'text-[#8C5835]'}`}>پنجره و نیمه‌عمر کافئین</span>
              </div>
              <span className={`text-[9.5px] block font-medium mt-0.5 ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{dateFormatted}</span>
            </div>
          </div>

          <div
            className={`px-2.5 py-1 rounded-full text-[10.5px] font-black flex items-center gap-1 border ${
              isWindowOpen
                ? isDark
                  ? 'bg-amber-950/60 border-amber-600/40 text-amber-300'
                  : 'bg-amber-50 border-amber-500/30 text-amber-900'
                : isDark
                  ? 'bg-stone-900 border-stone-700 text-stone-300'
                  : 'bg-stone-100 border-stone-300 text-stone-700'
            }`}
          >
            <span>{isWindowOpen ? 'پنجره باز است' : 'پایان پنجره'}</span>
            <span className="text-amber-500">☕</span>
          </div>
        </div>

        {/* Hero Active Concentration Lockup */}
        <div className="relative z-10 my-4">
          <div
            className={`p-3.5 rounded-2xl border transition-colors ${
              isDark ? 'bg-white/4 border-[#C48A5D]/30' : 'bg-white/80 border-[#A77450]/20 shadow-2xs'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-[10.5px] font-bold ${isDark ? 'text-stone-400' : 'text-[#8C5835]'}`}>
                کافئین فعال خون هم‌اکنون (نیمه‌عمر)
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#A77450]/15 text-[#C48A5D] font-black">
                {toPersianDigits(entriesCount)} نوبت ثبت
              </span>
            </div>

            <div className="mt-1 flex items-baseline gap-2">
              <span className={`text-4xl font-black font-mono tracking-tight leading-none ${isDark ? 'text-white' : 'text-stone-900'}`}>
                {toPersianDigits(roundedCurrent)}
              </span>
              <span className={`text-xs font-bold ${isDark ? 'text-[#C48A5D]' : 'text-[#8C5835]'}`}>میلی‌گرم در پلاسما</span>
              <span className={`text-[11px] font-mono mr-auto ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
                کل: {toPersianDigits(totalMg)} / {toPersianDigits(targetMg)} mg
              </span>
            </div>

            <div className="mt-2.5 flex items-center gap-1.5 text-[10.5px] font-bold">
              <span className={`w-2 h-2 rounded-full ${isSleepSafe ? 'bg-emerald-500' : 'bg-amber-500'} animate-pulse`} />
              <span className={isSleepSafe ? (isDark ? 'text-emerald-400' : 'text-emerald-700') : (isDark ? 'text-amber-400' : 'text-amber-800')}>
                {isSleepSafe ? 'غلظت ایمن برای امواج عمیق خواب (زیر ۵۰ mg)' : 'بالای سقف خواب؛ نیازمند گذر نیمه‌عمر کبد'}
              </span>
            </div>
          </div>
        </div>

        {/* Pharmacokinetic Decay Curve Wave Visualizer */}
        <div
          className={`relative z-10 p-3 rounded-2xl border mb-4 ${
            isDark ? 'bg-black/30 border-white/10' : 'bg-[#FAF5F0]/90 border-[#A77450]/20'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className={`text-[11px] font-black ${isDark ? 'text-stone-200' : 'text-[#78350F]'}`}>
              منحنی فارماکوکینتیک و آستانه خواب عمیق
            </span>
            <span className="text-[9.5px] font-mono text-[#A77450] font-bold">Sleep Threshold: 50mg</span>
          </div>

          <div className="relative h-20 w-full">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 300 80">
              {/* 50mg Clinical Threshold Line */}
              <line
                x1="0"
                y1="52"
                x2="300"
                y2="52"
                stroke={isDark ? '#10B981' : '#059669'}
                strokeWidth="1.2"
                strokeDasharray="4 4"
                opacity="0.6"
              />
              <text x="4" y="47" fill={isDark ? '#34D399' : '#059669'} fontSize="8" fontWeight="bold">
                آستانه بالینی خواب (۵۰mg)
              </text>

              {/* Shaded Area under curve */}
              <path
                d="M 10 65 Q 75 10 150 38 T 290 68 L 290 76 L 10 76 Z"
                fill={isDark ? 'url(#caffAreaDark)' : 'url(#caffAreaLight)'}
                opacity="0.4"
              />

              {/* Exponential Clearance Curve */}
              <path
                d="M 10 65 Q 75 10 150 38 T 290 68"
                fill="none"
                stroke="url(#caffCurveGrad)"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {/* Peak Consumption Indicator */}
              <circle cx="85" cy="18" r="4.5" fill="#C48A5D" stroke="#FFFFFF" strokeWidth="1.5" />
              <circle cx="150" cy="38" r="3.5" fill="#A77450" />

              <defs>
                <linearGradient id="caffCurveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#C49B7A" />
                  <stop offset="40%" stopColor="#A77450" />
                  <stop offset="80%" stopColor="#D97706" />
                  <stop offset="100%" stopColor="#10B981" />
                </linearGradient>
                <linearGradient id="caffAreaLight" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#A77450" />
                  <stop offset="100%" stopColor="#FFFFFF" />
                </linearGradient>
                <linearGradient id="caffAreaDark" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#C48A5D" />
                  <stop offset="100%" stopColor="#000000" />
                </linearGradient>
              </defs>
            </svg>

            {/* Time stamps */}
            <div className="flex items-center justify-between text-[9px] font-mono text-stone-500 mt-1">
              <span>۰۸:۰۰ صبح</span>
              <span className="font-bold text-[#A77450]">قطع مصرف: ساعت {cutoffTimeStr}</span>
              <span>۲۳:۰۰ خواب شبانه</span>
            </div>
          </div>
        </div>

        {/* 3 Specialized Biometric Sub-Cards */}
        <div className="relative z-10 grid grid-cols-3 gap-2 mb-4">
          <div
            className={`p-2.5 rounded-2xl border text-center ${
              isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-[#A77450]/20 shadow-2xs'
            }`}
          >
            <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-stone-400' : 'text-[#8C5835]'}`}>
              ساعت قطع مصرف
            </span>
            <span className={`text-sm font-black font-mono block ${isDark ? 'text-amber-400' : 'text-amber-800'}`}>
              {cutoffTimeStr}
            </span>
            <span className="text-[8.5px] text-stone-500 block mt-0.5">سقف محافظتی</span>
          </div>

          <div
            className={`p-2.5 rounded-2xl border text-center ${
              isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-[#A77450]/20 shadow-2xs'
            }`}
          >
            <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-stone-400' : 'text-[#8C5835]'}`}>
              دریافت کل روز
            </span>
            <span className={`text-sm font-black font-mono block ${isDark ? 'text-white' : 'text-stone-900'}`}>
              {toPersianDigits(totalMg)}
              <span className="text-[9.5px] font-normal text-stone-500"> mg</span>
            </span>
            <span className="text-[8.5px] text-stone-500 block mt-0.5">{toPersianDigits(pct)}٪ از مجاز</span>
          </div>

          <div
            className={`p-2.5 rounded-2xl border text-center ${
              isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-[#A77450]/20 shadow-2xs'
            }`}
          >
            <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-stone-400' : 'text-[#8C5835]'}`}>
              اشغال آدنوزین
            </span>
            <span className={`text-sm font-black font-mono block ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
              {toPersianDigits(adenosineOccupancy)}٪
            </span>
            <span className="text-[8.5px] text-stone-500 block mt-0.5">گیرنده خواب</span>
          </div>
        </div>

        {/* Bottom Watermark / Biometric Seal */}
        <div className={`relative z-10 pt-3 border-t flex items-center justify-between text-[10px] ${isDark ? 'border-white/10 text-stone-400' : 'border-black/5 text-stone-500'}`}>
          <div className="flex items-center gap-1.5 font-medium">
            <Icon name="checkCircle" size={12} className={isDark ? 'text-[#C48A5D]' : 'text-[#A77450]'} />
            <span>پایش نیمه‌عمر و امواج دلتای خواب</span>
          </div>
          <span className="font-mono tracking-wider font-bold opacity-75">BIOPAD PHARMACOKINETICS</span>
        </div>
      </div>
    </>
  )
}