import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export default function HydrationShareCard({ vm, cardRef }) {
  const { isDark, dateFormatted, isMet, clampedPct, target, total, remaining, intraTotal, electrolytesCount } = vm
  return (
    <>
      {/* ===================== THE DEDICATED UGC HYDRATION STORY CARD ===================== */}
      <div
        ref={cardRef}
        className={`relative rounded-[32px] overflow-hidden p-5 transition-colors duration-300 shadow-2xl border ${
          isDark
            ? 'bg-gradient-to-b from-[#091522] via-[#060E18] to-[#03080E] text-sky-100 border-sky-500/30'
            : 'bg-gradient-to-b from-white via-[#F7FAFD] to-[#EEF6FC] text-gray-900 border-sky-500/25'
        } ring-1 ring-black/10`}
      >
        {/* Subtle Ambient Lighting Orbs */}
        <div
          className={`absolute -top-20 -right-20 w-48 h-48 rounded-full blur-3xl pointer-events-none ${
            isDark ? 'bg-sky-500/25' : 'bg-sky-500/15'
          }`}
        />
        <div
          className={`absolute -bottom-20 -left-20 w-48 h-48 rounded-full blur-3xl pointer-events-none ${
            isDark ? 'bg-blue-600/15' : 'bg-blue-500/10'
          }`}
        />

        {/* Top Header Row */}
        <div className={`relative z-10 flex items-center justify-between pb-3 border-b ${isDark ? 'border-white/10' : 'border-black/5'}`}>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-md shadow-sky-500/25">
              <Icon name="drop" size={16} className="text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className={`text-xs font-black tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>بیوپاد</span>
                <span className="w-1 h-1 rounded-full bg-sky-500" />
                <span className={`text-[10px] font-bold ${isDark ? 'text-sky-400' : 'text-sky-600'}`}>هیدراتاسیون و الکترولیت</span>
              </div>
              <span className={`text-[9.5px] block font-medium mt-0.5 ${isDark ? 'text-sky-300/70' : 'text-gray-500'}`}>{dateFormatted}</span>
            </div>
          </div>

          <div
            className={`px-2.5 py-1 rounded-full text-[10.5px] font-black flex items-center gap-1 border ${
              isMet
                ? isDark
                  ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                  : 'bg-emerald-50 border-emerald-500/30 text-emerald-800'
                : isDark
                  ? 'bg-sky-950/60 border-sky-500/40 text-sky-300'
                  : 'bg-sky-50 border-sky-500/30 text-sky-800'
            }`}
          >
            <span>{isMet ? 'تکمیل هدف 🎉' : `${toPersianDigits(clampedPct)}٪ تکمیل`}</span>
            <span className="text-sky-500">💧</span>
          </div>
        </div>

        {/* Hero Intake Lockup */}
        <div className="relative z-10 my-4">
          <div
            className={`p-3.5 rounded-2xl border transition-colors ${
              isDark ? 'bg-white/4 border-sky-500/30' : 'bg-white/80 border-sky-500/20 shadow-2xs'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-[10.5px] font-bold ${isDark ? 'text-sky-300' : 'text-sky-700'}`}>
                حجم کل مایعات مصرفی روز
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-400 font-black">
                تارگت: {toPersianDigits(target)} ml
              </span>
            </div>

            <div className="mt-1 flex items-baseline gap-2">
              <span className={`text-4xl font-black font-mono tracking-tight leading-none ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {toPersianDigits(total)}
              </span>
              <span className={`text-xs font-bold ${isDark ? 'text-sky-400' : 'text-sky-600'}`}>میلی‌لیتر آب و الکترولیت</span>
              <span className={`text-[11px] font-mono mr-auto ${isDark ? 'text-sky-300/70' : 'text-gray-500'}`}>
                {toPersianDigits(clampedPct)}٪ تارگت
              </span>
            </div>

            <div className="mt-2.5 flex items-center gap-1.5 text-[10.5px] font-bold">
              <span className={`w-2 h-2 rounded-full ${isMet ? 'bg-emerald-500' : 'bg-sky-500'} animate-pulse`} />
              <span className={isMet ? (isDark ? 'text-emerald-400' : 'text-emerald-700') : (isDark ? 'text-sky-300' : 'text-sky-800')}>
                {isMet ? 'تارگت آبرسانی روزانه به طور کامل تأمین شد ✓' : `${toPersianDigits(remaining)} میلی‌لیتر مانده تا جبران کامل تعریق`}
              </span>
            </div>
          </div>
        </div>

        {/* Specialized Fluid Dynamic Reservoir Tank */}
        <div
          className={`relative z-10 p-3 rounded-2xl border mb-4 ${
            isDark ? 'bg-black/30 border-white/10' : 'bg-sky-50/70 border-sky-500/20'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className={`text-[11px] font-black ${isDark ? 'text-sky-200' : 'text-sky-900'}`}>
              مخزن زیستی توازن مایعات و تعریق
            </span>
            <span className="text-[9.5px] font-mono text-sky-500 font-bold">Cellular Osmotic Wave</span>
          </div>

          {/* Graduated reservoir chamber */}
          <div className="relative h-20 w-full rounded-xl overflow-hidden bg-black/10 dark:bg-white/5 border border-sky-500/20">
            {/* Fluid wave */}
            <div
              className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-sky-600 via-sky-500 to-sky-400 transition-all duration-700 ease-out"
              style={{ height: `${clampedPct}%` }}
            >
              {/* Wave crest */}
              <svg className="absolute -top-2 inset-x-0 w-full h-3 text-sky-400 fill-current opacity-80" preserveAspectRatio="none" viewBox="0 0 100 12">
                <path d="M0 6 C 25 12, 75 0, 100 6 L 100 12 L 0 12 Z" />
              </svg>
            </div>

            {/* Inside label */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="text-xs font-black font-mono text-white drop-shadow-sm px-3 py-1 rounded-full bg-black/25 backdrop-blur-xs">
                {toPersianDigits(clampedPct)}٪ توازن اشباع هیدراتاسیون
              </span>
            </div>
          </div>
        </div>

        {/* 3 Specialized Biometric Tiles */}
        <div className="relative z-10 grid grid-cols-3 gap-2 mb-4">
          <div
            className={`p-2.5 rounded-2xl border text-center ${
              isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-sky-500/20 shadow-2xs'
            }`}
          >
            <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-sky-300' : 'text-sky-700'}`}>
              آب حین تمرین
            </span>
            <span className={`text-sm font-black font-mono block ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {toPersianDigits(intraTotal)}
              <span className="text-[9.5px] font-normal text-gray-500"> ml</span>
            </span>
            <span className="text-[8.5px] text-gray-500 block mt-0.5">Intra-workout</span>
          </div>

          <div
            className={`p-2.5 rounded-2xl border text-center ${
              isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-sky-500/20 shadow-2xs'
            }`}
          >
            <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-sky-300' : 'text-sky-700'}`}>
              مکمل الکترولیت
            </span>
            <span className={`text-sm font-black font-mono block ${isDark ? 'text-amber-400' : 'text-amber-700'}`}>
              {toPersianDigits(electrolytesCount)}
              <span className="text-[9.5px] font-normal text-gray-500"> نوبت</span>
            </span>
            <span className="text-[8.5px] text-gray-500 block mt-0.5">سدیم و پتاسیم</span>
          </div>

          <div
            className={`p-2.5 rounded-2xl border text-center ${
              isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-sky-500/20 shadow-2xs'
            }`}
          >
            <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-sky-300' : 'text-sky-700'}`}>
              مانده تا هدف
            </span>
            <span className={`text-sm font-black font-mono block ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
              {toPersianDigits(remaining)}
              <span className="text-[9.5px] font-normal text-gray-500"> ml</span>
            </span>
            <span className="text-[8.5px] text-gray-500 block mt-0.5">توازن اسمزی</span>
          </div>
        </div>

        {/* Bottom Watermark */}
        <div className={`relative z-10 pt-3 border-t flex items-center justify-between text-[10px] ${isDark ? 'border-white/10 text-sky-300/70' : 'border-black/5 text-gray-500'}`}>
          <div className="flex items-center gap-1.5 font-medium">
            <Icon name="checkCircle" size={12} className="text-sky-500" />
            <span>توازن اسمزی و شادابی بافت سلولی</span>
          </div>
          <span className="font-mono tracking-wider font-bold opacity-75">BIOPAD HYDRATION</span>
        </div>
      </div>
    </>
  )
}