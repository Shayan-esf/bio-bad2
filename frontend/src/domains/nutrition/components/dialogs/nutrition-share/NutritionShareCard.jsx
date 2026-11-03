import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export default function NutritionShareCard({ vm, cardRef }) {
  const { isDark, dateFormatted, pct, totalProtein, targetProtein, creatineTotal, targetCreatine, vitaminsCount, isMpsTriggered } = vm
  return (
    <>
      {/* ===================== THE DEDICATED UGC NUTRITION STORY CARD ===================== */}
      <div
        ref={cardRef}
        className={`relative rounded-[32px] overflow-hidden p-5 transition-colors duration-300 shadow-2xl border ${
          isDark
            ? 'bg-gradient-to-b from-[#1C1304] via-[#120D03] to-[#080501] text-amber-100 border-amber-500/30'
            : 'bg-gradient-to-b from-white via-[#FFFDF7] to-[#FFF7ED] text-stone-900 border-amber-500/25'
        } ring-1 ring-black/10`}
      >
        {/* Subtle Ambient Lighting Orbs */}
        <div
          className={`absolute -top-20 -right-20 w-48 h-48 rounded-full blur-3xl pointer-events-none ${
            isDark ? 'bg-amber-500/20' : 'bg-amber-500/12'
          }`}
        />
        <div
          className={`absolute -bottom-20 -left-20 w-48 h-48 rounded-full blur-3xl pointer-events-none ${
            isDark ? 'bg-orange-600/15' : 'bg-orange-500/10'
          }`}
        />

        {/* Top Header Row */}
        <div className={`relative z-10 flex items-center justify-between pb-3 border-b ${isDark ? 'border-white/10' : 'border-black/5'}`}>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-md shadow-amber-500/25">
              <Icon name="flame" size={16} className="text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className={`text-xs font-black tracking-tight ${isDark ? 'text-white' : 'text-stone-900'}`}>بیوپاد</span>
                <span className="w-1 h-1 rounded-full bg-amber-500" />
                <span className={`text-[10px] font-bold ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>سنتز پروتئین و هایپرتروفی</span>
              </div>
              <span className={`text-[9.5px] block font-medium mt-0.5 ${isDark ? 'text-amber-300/70' : 'text-stone-500'}`}>{dateFormatted}</span>
            </div>
          </div>

          <div
            className={`px-2.5 py-1 rounded-full text-[10.5px] font-black flex items-center gap-1 border ${
              isDark
                ? 'bg-amber-950/60 border-amber-500/40 text-amber-300'
                : 'bg-amber-50 border-amber-500/30 text-amber-800'
            }`}
          >
            <span>{toPersianDigits(pct)}٪ پروتئین</span>
            <span className="text-amber-400">🔥</span>
          </div>
        </div>

        {/* Hero Protein Intake Lockup */}
        <div className="relative z-10 my-4">
          <div
            className={`p-3.5 rounded-2xl border transition-colors ${
              isDark ? 'bg-white/4 border-amber-500/30' : 'bg-white/80 border-amber-500/20 shadow-2xs'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-[10.5px] font-bold ${isDark ? 'text-amber-300' : 'text-amber-700'}`}>
                بارگیری اسیدهای آمینه روزانه
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-400 font-black">
                {toPersianDigits(pct)}٪ تکمیل
              </span>
            </div>

            <div className="mt-1 flex items-baseline gap-2">
              <span className={`text-4xl font-black font-mono tracking-tight leading-none ${isDark ? 'text-white' : 'text-stone-900'}`}>
                {toPersianDigits(totalProtein)}g
              </span>
              <span className={`text-xs font-bold ${isDark ? 'text-amber-300' : 'text-amber-600'}`}>پروتئین خالص</span>
              <span className={`text-[11px] font-mono mr-auto ${isDark ? 'text-amber-300/70' : 'text-stone-500'}`}>
                هدف {toPersianDigits(targetProtein)}g
              </span>
            </div>

            <div className="mt-2.5 flex items-center gap-1.5 text-[10.5px] font-bold">
              <span className={`w-2 h-2 rounded-full ${isMpsTriggered ? 'bg-emerald-500' : 'bg-amber-500'} animate-pulse`} />
              <span className={isMpsTriggered ? (isDark ? 'text-emerald-400' : 'text-emerald-700') : (isDark ? 'text-amber-300' : 'text-amber-800')}>
                {isMpsTriggered ? 'آستانه لوسین فعال • ترشح حداکثری MPS عضلانی ✓' : 'در حال بارگیری اسیدهای آمینه شاخه‌دار BCAA'}
              </span>
            </div>
          </div>
        </div>

        {/* Specialized Anabolic Matrix Indicators */}
        <div
          className={`relative z-10 p-3 rounded-2xl border mb-4 ${
            isDark ? 'bg-black/30 border-white/10' : 'bg-amber-50/70 border-amber-500/20'
          }`}
        >
          <div className="flex items-center justify-between mb-2.5">
            <span className={`text-[11px] font-black ${isDark ? 'text-amber-200' : 'text-amber-900'}`}>
              ماتریس سنتز بافت و بارگیری سلولی
            </span>
            <span className="text-[9.5px] font-mono text-amber-400 font-bold">MPS & Phosphocreatine</span>
          </div>

          <div className="space-y-2">
            <div>
              <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                <span className={isDark ? 'text-amber-200' : 'text-amber-900'}>سنتز پروتئین عضلانی (MPS)</span>
                <span className="text-amber-400 text-[9px]">{toPersianDigits(pct)}٪ فعال‌سازی</span>
              </div>
              <div className="w-full h-2 rounded-full bg-black/15 dark:bg-white/10 overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-amber-600 to-amber-500" style={{ width: `${pct}%` }} />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                <span className={isDark ? 'text-orange-200' : 'text-orange-900'}>اشباع کراتین فسفات</span>
                <span className="text-orange-400 text-[9px]">{toPersianDigits(creatineTotal)}g از {toPersianDigits(targetCreatine)}g</span>
              </div>
              <div className="w-full h-2 rounded-full bg-black/15 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-orange-600 to-orange-500"
                  style={{ width: `${Math.min(100, (creatineTotal / targetCreatine) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                <span className={isDark ? 'text-emerald-200' : 'text-emerald-900'}>حفاظ ریزمغذی‌ها (Micro-Shield)</span>
                <span className="text-emerald-400 text-[9px]">{toPersianDigits(vitaminsCount)} ریزمغذی فعال</span>
              </div>
              <div className="w-full h-2 rounded-full bg-black/15 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-500"
                  style={{ width: `${Math.min(100, vitaminsCount * 25)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 3 Specialized Biometric Tiles */}
        <div className="relative z-10 grid grid-cols-3 gap-2 mb-4">
          <div
            className={`p-2.5 rounded-2xl border text-center ${
              isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-amber-500/20 shadow-2xs'
            }`}
          >
            <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-amber-300' : 'text-amber-700'}`}>
              کراتین روزانه
            </span>
            <span className={`text-xs font-black font-mono block ${isDark ? 'text-orange-400' : 'text-orange-700'}`}>
              {toPersianDigits(creatineTotal)}g
            </span>
            <span className="text-[8.5px] text-stone-500 block mt-0.5">اشباع سلولی</span>
          </div>

          <div
            className={`p-2.5 rounded-2xl border text-center ${
              isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-amber-500/20 shadow-2xs'
            }`}
          >
            <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-amber-300' : 'text-amber-700'}`}>
              ریزمغذی‌ها
            </span>
            <span className={`text-xs font-black font-mono block ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
              {toPersianDigits(vitaminsCount)} قلم
            </span>
            <span className="text-[8.5px] text-stone-500 block mt-0.5">ویتامین‌های روز</span>
          </div>

          <div
            className={`p-2.5 rounded-2xl border text-center ${
              isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-amber-500/20 shadow-2xs'
            }`}
          >
            <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-amber-300' : 'text-amber-700'}`}>
              تراز نیتروژن
            </span>
            <span className={`text-xs font-black font-mono block ${isDark ? 'text-amber-400' : 'text-amber-700'}`}>
              {isMpsTriggered ? 'مثبت +' : 'نرمال'}
            </span>
            <span className="text-[8.5px] text-stone-500 block mt-0.5">Anabolic State</span>
          </div>
        </div>

        {/* Bottom Watermark */}
        <div className={`relative z-10 pt-3 border-t flex items-center justify-between text-[10px] ${isDark ? 'border-white/10 text-amber-300/70' : 'border-black/5 text-stone-500'}`}>
          <div className="flex items-center gap-1.5 font-medium">
            <Icon name="checkCircle" size={12} className="text-amber-500" />
            <span>تأمین اسیدهای آمینه ضروری و هایپرتروفی</span>
          </div>
          <span className="font-mono tracking-wider font-bold opacity-75">BIOPAD NUTRITION LAB</span>
        </div>
      </div>
    </>
  )
}