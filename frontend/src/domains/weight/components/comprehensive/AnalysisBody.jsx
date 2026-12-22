import { motion, AnimatePresence } from 'framer-motion'
import { useLayoutEffect, useRef } from 'react'
import { getLang, RTL_LANGS, t, useLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import Cute3dMascotSvg from '@shared/ui/Cute3dMascotSvg.jsx'
import { ADDONS_STEP_INDEX, DEFERRED_STEPS } from './step-presets.js'
import { renderStep0, renderStep1, renderStep2, renderStep3, renderStep4, renderStep5 } from './steps-a.jsx'
import { renderStep6, renderStep8, renderStep9, renderStep10, renderStep11 } from './steps-b.jsx'
import { renderStep12, renderStep13, renderStep14, renderStep15, renderStep16 } from './steps-c.jsx'
import { renderStep17 } from './OnboardingAddonsStep.jsx'

// The scrollable question area: the hint for a deferrable step, the mascot reaction that replaces
// the question after a list choice, and the seventeen steps themselves.
export function AnalysisBody({ step, stepScope, activeReaction, dismissReactionNow, handleNext }) {
  useLang()
  const dir = RTL_LANGS.has(getLang()) ? 'rtl' : 'ltr'
  const scrollRef = useRef(null)
  useLayoutEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }, [step, activeReaction])
  return (
    <main ref={scrollRef} className="analysis-body flex-1 min-h-0 overflow-y-auto px-1 pb-2">
      {/* Deferred step helper alert */}
      {!activeReaction && DEFERRED_STEPS[step] && (
        <div className="mb-3 p-2.5 rounded-2xl bg-[#0284C7]/10 border border-[#0284C7]/25 flex items-center justify-between text-start text-[11px] font-bold text-[#0284C7] dark:text-sky-300">
          <div className="flex items-center gap-1.5 min-w-0">
            <Icon name="info" style={{ fontSize: 13 }} className="shrink-0" />
            <span className="leading-relaxed">
              {t('This field is for “{0}”; you can skip it for now.', DEFERRED_STEPS[step].name)}
            </span>
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="analysis-defer-shortcut shrink-0 px-2.5 py-1 rounded-xl bg-[#0284C7]/15 hover:bg-[#0284C7]/25 text-[#0284C7] dark:text-sky-200 text-[10.5px] font-black cursor-pointer transition-all"
          >
            {t('Skip this step')}
          </button>
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* Reaction Screen overlay on list option selection */}
        {activeReaction && (
          <motion.div
            key="active-selection-reaction"
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -12 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={dismissReactionNow}
            className="analysis-reaction w-full flex-1 min-h-[360px] flex flex-col items-center justify-center text-center p-6 cursor-pointer select-none space-y-4 my-auto"
            dir={dir}
          >
            {/* Mascot 3D badge */}
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-sky-400/20 via-[#0284C7]/15 to-blue-500/25 border border-[#0284C7]/30 flex items-center justify-center shadow-md relative">
              <Cute3dMascotSvg size={52} mood="happy" idPrefix="choiceReactionMascot" />
              <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#0284C7]" />
              </span>
            </div>

            {/* Tag */}
            {activeReaction.tag && (
              <span className="text-[12px] font-black px-3.5 py-1 rounded-full bg-[#0284C7]/15 text-[#0284C7] dark:text-sky-300 border border-[#0284C7]/25 shadow-xs">
                {activeReaction.tag}
              </span>
            )}

            {/* Title & Subtitle */}
            <div className="space-y-1.5 max-w-sm">
              <h3 className="text-[22px] sm:text-[25px] font-black text-[var(--label)] leading-snug tracking-tight m-0">
                {activeReaction.title}
              </h3>
              {activeReaction.subtitle && (
                <div className="text-[15px] sm:text-[16.5px] font-bold text-[var(--label-2)] leading-normal">
                  {activeReaction.subtitle}
                </div>
              )}
            </div>

            {/* Description */}
            {activeReaction.desc && (
              <p className="text-[12.5px] text-[var(--label-3)] leading-relaxed max-w-xs font-medium m-0">
                {activeReaction.desc}
              </p>
            )}

            {/* Auto-advance progress indicator */}
            <div className="pt-3 flex flex-col items-center gap-1.5">
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#0284C7]/10 text-[11px] text-[#0284C7] dark:text-sky-400 font-black">
                <span>{t('Moving to next step')}</span>
                <Icon name="arrowLeft" style={{ fontSize: 11 }} className="ltr:rotate-180" />
              </div>
              <span className="text-[9.5px] text-[var(--label-3)] opacity-70">
                {t('(Tap anywhere to continue quickly)')}
              </span>
            </div>
          </motion.div>
        )}

        {/* STEP 1 / 17: شغل و سبک زندگی شما (کارت چیه؟) */}
        {!activeReaction && step === 0 && renderStep0(stepScope)}

        {/* STEP 2 / 18: مشخصات فردی و هویت */}
        {!activeReaction && step === 1 && renderStep1(stepScope)}

        {/* STEP 3 / 18: بزرگترین چالش برای رسیدن به هدفتان */}
        {!activeReaction && step === 2 && renderStep2(stepScope)}

        {/* STEP 4 / 17: چقدر تجربه تمرین دارید؟ */}
        {!activeReaction && step === 3 && renderStep3(stepScope)}

        {/* STEP 5 / 17: هدف اصلی تمرین */}
        {!activeReaction && step === 4 && renderStep4(stepScope)}

        {/* STEP 6 / 17: قد و استایل بدنی */}
        {!activeReaction && step === 5 && renderStep5(stepScope)}

        {/* STEP 7 / 17: وزن، وزن هدف، گروه خونی و شاخص BMI */}
        {!activeReaction && step === 6 && renderStep6(stepScope)}

        {/* STEP 9 / 17: ریتم خواب و بیداری با فیلدهای بازشونده و استپر زمان */}
        {!activeReaction && step === 8 && renderStep8(stepScope)}

        {/* STEP 10 / 17: آیا رژیم غذایی خاصی دارید؟ */}
        {!activeReaction && step === 9 && renderStep9(stepScope)}

        {/* STEP 11 / 17: کجا می‌توانید تمرین کنید؟ */}
        {!activeReaction && step === 10 && renderStep10(stepScope)}

        {/* STEP 12 / 17: کدوم دستگاه‌ها کار می‌کنی؟ (با فعال‌سازی خودکار تجهیزات) */}
        {!activeReaction && step === 11 && renderStep11(stepScope)}

        {/* STEP 13 / 17: چند روز در هفته می‌توانید تمرین کنید؟ (۱ تا ۷ روز) */}
        {!activeReaction && step === 12 && renderStep12(stepScope)}

        {/* STEP 14 / 17: مدت زمان هر جلسه تمرین با کرونومتر گردان */}
        {!activeReaction && step === 13 && renderStep13(stepScope)}

        {/* STEP 15 / 17: کدام عضلات تمرکز اصلی شماست؟ (تب‌بندی نقشه تصویری بدن / فهرست عضلات) */}
        {!activeReaction && step === 14 && renderStep14(stepScope)}

        {/* STEP 16 / 17: آیا آسیب دیدگی خاصی دارید؟ (بله/خیر با کارت‌های تصویری، مطابق عکس ۴) */}
        {!activeReaction && step === 15 && renderStep15(stepScope)}

        {/* STEP 17 / 17: مکمل‌ها و ذخیره پرونده جامع */}
        {!activeReaction && step === 16 && renderStep16(stepScope)}

        {/* STEP 18: انتخاب افزودنی‌های کاربردی (غیر از صفحه سلامت) */}
        {!activeReaction && step === ADDONS_STEP_INDEX && renderStep17(stepScope)}
      </AnimatePresence>
    </main>
  )
}
