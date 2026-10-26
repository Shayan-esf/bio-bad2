import React from 'react'
import { motion } from 'framer-motion'
import Icon from '../../../../components/ui/Icon.jsx'
import Cute3dMascotSvg from '../../../../components/ui/Cute3dMascotSvg.jsx'
import { useUI } from '../../../../store/ui/useUI.js'
import ComprehensiveBodyAnalysisSheet from '../../../../views/settings/ComprehensiveBodyAnalysisSheet.jsx'

export default function BodyAnalysisCtaBanner({
  S,
  update,
  isFa = true,
  latestWeight = null,
}) {
  const profile = S?.profile || {}
  const isDone = Boolean(profile.fullAnalysisDone)
  const gender = profile.gender || 'female'

  const openSheet = (stepIndex = null) => {
    useUI.getState().openSheet(close => (
      <ComprehensiveBodyAnalysisSheet
        S={S}
        update={update}
        close={close}
        isFa={isFa}
        startAtStep={stepIndex}
      />
    ))
  }

  const perks = isFa
    ? [
        { icon: 'flame', text: 'محاسبه دقیق BMR و TDEE (کالری مصرفی روزانه)', tone: 'amber' },
        { icon: 'speedometer', text: 'درصد چربی (BFP) و توده خالص عضلانی (LBM)', tone: 'emerald' },
        { icon: 'target', text: 'پیش‌بینی هوشمند زمان و تاریخ رسیدن به وزن هدف', tone: 'sky' },
        { icon: 'sparkles', text: 'فعال‌سازی کاراکتر ۳بعدی اختصاصی متناسب با جنسیت', tone: 'purple' },
      ]
    : [
        { icon: 'flame', text: 'Accurate BMR & TDEE metabolic energy breakdown', tone: 'amber' },
        { icon: 'speedometer', text: 'Precise Body Fat (BFP) & Lean Muscle Mass (LBM)', tone: 'emerald' },
        { icon: 'target', text: 'Smart timeline forecast to reach your target weight', tone: 'sky' },
        { icon: 'sparkles', text: '3D personalized companion bot reflecting your body', tone: 'purple' },
      ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.05 }}
      className="w-full rounded-3xl p-4 sm:p-5 mb-5 bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-sky-500/10 dark:from-amber-500/10 dark:via-stone-900/60 dark:to-sky-500/10 border border-amber-500/30 dark:border-amber-400/20 shadow-sm relative overflow-hidden text-start"
    >
      {/* Decorative Radial Soft Light */}
      <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-amber-400/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full bg-sky-400/15 blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6">
        {/* Left/Main Column: Pitch & Value Props */}
        <div className="flex-1 space-y-3 w-full">
          {/* Header Tag & Title */}
          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-black bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                {isFa ? 'آنالیز اختصاصی و کارنامه هوشمند' : 'Exclusive VIP Metabolic Report'}
              </span>
              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md border ${
                isDone
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                  : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25'
              }`}>
                {isDone
                  ? (isFa ? '✓ آنالیز فعال است' : '✓ Analysis Active')
                  : (isFa ? 'نیاز به تکمیل پروفایل' : 'Profile Incomplete')}
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-black text-[var(--label)] m-0 leading-tight">
              {isFa
                ? 'کارنامه اختصاصی فیزیولوژی و آنالیز متابولیسم بدن شما'
                : 'Your Personalized Physiological & Metabolic Report'}
            </h3>
            <p className="text-xs sm:text-[12.5px] text-[var(--label-2)] mt-1.5 leading-relaxed font-medium m-0">
              {isFa
                ? 'با تکمیل مشخصات و پاسخ به پرسشنامه جامع، ریپورت عمیق درصد چربی، کالری پایه، تناسب عضلانی و پیش‌بینی هوشمند وزنتان فعال می‌شود.'
                : 'Complete your 18-step biometric profile to unlock precise body fat, metabolic rate, muscle composition, and smart goal forecasting.'}
            </p>
          </div>

          {/* Perks Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            {perks.map((p, i) => (
              <div
                key={i}
                className="flex items-center gap-2 p-2 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/5 text-[11px] font-bold text-[var(--label)]"
              >
                <div
                  className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                    p.tone === 'amber'
                      ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
                      : p.tone === 'emerald'
                        ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                        : p.tone === 'purple'
                          ? 'bg-purple-500/20 text-purple-600 dark:text-purple-400'
                          : 'bg-sky-500/20 text-sky-600 dark:text-sky-400'
                  }`}
                >
                  <Icon name={p.icon} style={{ fontSize: 12 }} />
                </div>
                <span className="truncate">{p.text}</span>
              </div>
            ))}
          </div>

          {/* CTA Action Button */}
          <div className="pt-2 flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={() => openSheet()}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-stone-950 font-black text-[13px] flex items-center gap-2 shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] cursor-pointer transition-all shrink-0"
            >
              <Icon name={isDone ? 'refresh' : 'sparkles'} style={{ fontSize: 15 }} />
              <span>
                {isDone
                  ? (isFa ? 'ویرایش و به‌روزرسانی آنالیز' : 'Update Analysis')
                  : (isFa ? 'شروع آنالیز و دریافت ریپورت اختصاصی' : 'Start Biometric Analysis')}
              </span>
            </button>

            <span className="text-[11px] text-[var(--label-3)] font-medium">
              {isFa ? '⏱ مدت پاسخگویی: کمتر از ۲ دقیقه' : '⏱ Takes under 2 minutes'}
            </span>
          </div>
        </div>

        {/* Right Column: 3D Cute Mascot Teaser */}
        <div className="shrink-0 flex flex-col items-center justify-center p-2 rounded-2xl bg-white/50 dark:bg-white/5 border border-amber-500/20 dark:border-white/5 backdrop-blur-xs">
          <Cute3dMascotSvg
            gender={gender === 'female' ? 'female' : 'male'}
            state={isDone ? 'athletic' : 'athletic'}
            size={110}
            className="filter drop-shadow-[0_6px_12px_rgba(0,0,0,0.1)]"
          />
          <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 mt-1">
            {isFa ? 'همراه اختصاصی شما' : 'Your 3D Companion'}
          </span>
        </div>
      </div>
    </motion.div>
  )
}
