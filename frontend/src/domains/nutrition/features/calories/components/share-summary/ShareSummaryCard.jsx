import { toFaNum } from '../../calorie-data.js'
import Icon from '@shared/ui/Icon.jsx'

export default function ShareSummaryCard({ vm, cardRef }) {
  const { isDark, dateFormatted, pct, eatenKcal, targetKcal, remaining, protein, carbs, fat, proteinPct, carbsPct, fatPct, itemCount } = vm
  return (
    <>
      {/* ===================== THE DEDICATED UGC CALORIE STORY CARD ===================== */}
      <div
        ref={cardRef}
        className={`relative rounded-[32px] overflow-hidden p-5 transition-colors duration-300 shadow-2xl border ${
          isDark
            ? 'bg-gradient-to-b from-[#041B15] via-[#03140F] to-[#020A07] text-emerald-100 border-emerald-500/30'
            : 'bg-gradient-to-b from-white via-[#F7FCF9] to-[#EDFAF2] text-gray-900 border-emerald-500/25'
        } ring-1 ring-black/10`}
      >
        {/* Subtle Ambient Lighting Orbs */}
        <div
          className={`absolute -top-20 -right-20 w-48 h-48 rounded-full blur-3xl pointer-events-none ${
            isDark ? 'bg-emerald-500/20' : 'bg-emerald-500/12'
          }`}
        />
        <div
          className={`absolute -bottom-20 -left-20 w-48 h-48 rounded-full blur-3xl pointer-events-none ${
            isDark ? 'bg-teal-600/15' : 'bg-teal-500/10'
          }`}
        />

        {/* Top Header Row */}
        <div className={`relative z-10 flex items-center justify-between pb-3 border-b ${isDark ? 'border-white/10' : 'border-black/5'}`}>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md shadow-emerald-500/25">
              <Icon name="apple" size={16} className="text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className={`text-xs font-black tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>بیوپاد</span>
                <span className="w-1 h-1 rounded-full bg-emerald-500" />
                <span className={`text-[10px] font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>تراز متابولیک و کالری</span>
              </div>
              <span className={`text-[9.5px] block font-medium mt-0.5 ${isDark ? 'text-emerald-300/70' : 'text-gray-500'}`}>{dateFormatted}</span>
            </div>
          </div>

          <div
            className={`px-2.5 py-1 rounded-full text-[10.5px] font-black flex items-center gap-1 border ${
              isDark
                ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                : 'bg-emerald-50 border-emerald-500/30 text-emerald-800'
            }`}
          >
            <span>{toFaNum(pct)}٪ تکمیل</span>
            <span className="text-emerald-400">✦</span>
          </div>
        </div>

        {/* Hero Calorie Intake Lockup */}
        <div className="relative z-10 my-4">
          <div
            className={`p-3.5 rounded-2xl border transition-colors ${
              isDark ? 'bg-white/4 border-emerald-500/30' : 'bg-white/80 border-emerald-500/20 shadow-2xs'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-[10.5px] font-bold ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`}>
                انرژی دریافتی امروز
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 font-black">
                Metabolic Load
              </span>
            </div>

            <div className="mt-1 flex items-baseline gap-2">
              <span className={`text-4xl font-black font-mono tracking-tight leading-none ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {toFaNum(eatenKcal)}
              </span>
              <span className={`text-xs font-bold ${isDark ? 'text-emerald-300' : 'text-emerald-600'}`}>kcal</span>
              <span className={`text-[11px] font-mono mr-auto ${isDark ? 'text-emerald-300/70' : 'text-gray-500'}`}>
                از سقف {toFaNum(targetKcal)} kcal
              </span>
            </div>

            <div className="mt-2.5 flex items-center gap-1.5 text-[10.5px] font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className={isDark ? 'text-emerald-300' : 'text-emerald-800'}>
                {remaining > 0 ? `${toFaNum(remaining)} کیلوکالری مانده تا سقف بودجه مجاز` : 'تکمیل دقیق بودجه کالری روزانه ✓'}
              </span>
            </div>
          </div>
        </div>

        {/* Specialized Macro Triad Spectrum */}
        <div
          className={`relative z-10 p-3 rounded-2xl border mb-4 ${
            isDark ? 'bg-black/30 border-white/10' : 'bg-emerald-50/70 border-emerald-500/20'
          }`}
        >
          <div className="flex items-center justify-between mb-2.5">
            <span className={`text-[11px] font-black ${isDark ? 'text-emerald-200' : 'text-emerald-900'}`}>
              منشور توازن درشت‌مغذی‌ها
            </span>
            <span className="text-[9.5px] font-mono text-emerald-400 font-bold">Protein • Carbs • Fat</span>
          </div>

          <div className="space-y-2">
            <div>
              <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                <span className={isDark ? 'text-sky-200' : 'text-sky-900'}>پروتئین (Protein)</span>
                <span className="text-sky-400 text-[9px]">{toFaNum(protein)}g • {toFaNum(proteinPct)}٪ کالری</span>
              </div>
              <div className="w-full h-2 rounded-full bg-black/15 dark:bg-white/10 overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-sky-600 to-sky-500" style={{ width: `${proteinPct}%` }} />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                <span className={isDark ? 'text-amber-200' : 'text-amber-900'}>کربوهیدرات (Carbohydrates)</span>
                <span className="text-amber-400 text-[9px]">{toFaNum(carbs)}g • {toFaNum(carbsPct)}٪ کالری</span>
              </div>
              <div className="w-full h-2 rounded-full bg-black/15 dark:bg-white/10 overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-amber-600 to-amber-500" style={{ width: `${carbsPct}%` }} />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                <span className={isDark ? 'text-purple-200' : 'text-purple-900'}>چربی سالم (Fat)</span>
                <span className="text-purple-400 text-[9px]">{toFaNum(fat)}g • {toFaNum(fatPct)}٪ کالری</span>
              </div>
              <div className="w-full h-2 rounded-full bg-black/15 dark:bg-white/10 overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-purple-600 to-purple-500" style={{ width: `${fatPct}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* 3 Specialized Biometric Tiles */}
        <div className="relative z-10 grid grid-cols-3 gap-2 mb-4">
          <div
            className={`p-2.5 rounded-2xl border text-center ${
              isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-emerald-500/20 shadow-2xs'
            }`}
          >
            <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`}>
              وعده‌های ثبت‌شده
            </span>
            <span className={`text-xs font-black font-mono block ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {toFaNum(itemCount)} وعده
            </span>
            <span className="text-[8.5px] text-gray-500 block mt-0.5">ثبت دقیق</span>
          </div>

          <div
            className={`p-2.5 rounded-2xl border text-center ${
              isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-emerald-500/20 shadow-2xs'
            }`}
          >
            <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`}>
              پروتئین خالص
            </span>
            <span className={`text-xs font-black font-mono block ${isDark ? 'text-sky-400' : 'text-sky-700'}`}>
              {toFaNum(protein)}g
            </span>
            <span className="text-[8.5px] text-gray-500 block mt-0.5">{toFaNum(proteinPct)}٪ کل کالری</span>
          </div>

          <div
            className={`p-2.5 rounded-2xl border text-center ${
              isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-emerald-500/20 shadow-2xs'
            }`}
          >
            <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`}>
              مانده تا سقف
            </span>
            <span className={`text-xs font-black font-mono block ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
              {toFaNum(remaining)}
            </span>
            <span className="text-[8.5px] text-gray-500 block mt-0.5">kcal بودجه آزاد</span>
          </div>
        </div>

        {/* Bottom Watermark */}
        <div className={`relative z-10 pt-3 border-t flex items-center justify-between text-[10px] ${isDark ? 'border-white/10 text-emerald-300/70' : 'border-black/5 text-gray-500'}`}>
          <div className="flex items-center gap-1.5 font-medium">
            <Icon name="checkCircle" size={12} className="text-emerald-500" />
            <span>پایش هوشمند تراز انرژی و درشت‌مغذی‌ها</span>
          </div>
          <span className="font-mono tracking-wider font-bold opacity-75">BIOPAD METABOLIC LAB</span>
        </div>
      </div>
    </>
  )
}