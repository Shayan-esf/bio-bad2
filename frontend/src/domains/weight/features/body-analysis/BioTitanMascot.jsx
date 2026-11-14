import { useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { useStore } from '@store/core/useStore.js'
import BioTitanCharacterSvg from './BioTitanCharacterSvg.jsx'

export const MASCOT_STATES = {
  underweight: {
    id: 'underweight',
    labelFa: 'سبک و کم‌انرژی', labelEn: 'Light & low reserve',
    subLabelFa: 'ذخیره انرژی پایین', subLabelEn: 'Low energy reserve',
    accent: '#0ea5e9', tone: 'cyan', icon: 'battery',
    femaleSpeech: 'بدنمون سبک و ظریفه و ذخیره انرژیمون پایینه. با وعده‌های مقوی، پروتئین کافی و تمرین مقاومتی ملایم، کم‌کم عضله و انرژی می‌سازیم.',
    maleSpeech: 'رفیق، شاسی بدن سبکه و باتری انرژی پایینه. با کالری مازاد سالم، پروتئین کافی و تمرین مقاومتی منظم، پایه عضلانی می‌سازیم.',
    speechEn: 'Your frame is light and energy reserves are low. Steady, nutrient-dense meals and gentle resistance training will build a stronger base.',
    nudgeFa: 'یک وعده پروتئین‌دار به روزت اضافه کن و تمرین مقاومتی را با وزنه سبک شروع کن.',
    nudgeEn: 'Add one protein-rich meal and start light resistance training.',
    reactionsFa: ['انرژی می‌سازیم!', 'قدم‌های کوچک، پایه قوی.', 'با هم شروع می‌کنیم.'],
    reactionsEn: ['Building energy!', 'Small steps, strong base.', 'Let’s start together.'],
  },
  lean_fit: {
    id: 'lean_fit',
    labelFa: 'کات و چابک', labelEn: 'Lean & agile',
    subLabelFa: 'تفکیک عضلانی بالا', subLabelEn: 'High definition',
    accent: '#10b981', tone: 'mint', icon: 'bolt',
    femaleSpeech: 'تفکیک بدنی عالیه و چربی در محدوده چابک قرار داره. سوخت تمرین، آب کافی و ریکاوری رو حفظ کن تا این فرم پایدار بمونه.',
    maleSpeech: 'کات عضلانی تمیزه رفیق! درصد چربی پایینه و بدن چابکه. سوخت تمرینی و خواب کافی رو جدی بگیر تا افت انرژی نکنی.',
    speechEn: 'Great definition and agile body-fat range. Keep training fuel, hydration and recovery consistent to hold this form.',
    nudgeFa: 'قبل و بعد تمرین کربوهیدرات و پروتئین کافی بخور؛ مراقب کمبود انرژی باش.',
    nudgeEn: 'Fuel before and after training; watch for low energy availability.',
    reactionsFa: ['چابک و آماده!', 'این فرم رو حفظ کن.', 'انرژی بالا!'],
    reactionsEn: ['Agile and ready!', 'Hold this form.', 'High energy!'],
  },
  athletic: {
    id: 'athletic',
    labelFa: 'فیت و متوازن', labelEn: 'Fit & balanced',
    subLabelFa: 'تعادل متابولیک خوب', subLabelEn: 'Balanced metabolism',
    accent: '#155dfc', tone: 'blue', icon: 'shield',
    femaleSpeech: 'وضعیت بدن متعادله و انرژی و ترکیب بدنی هماهنگن. همین روند تمرین، تغذیه و خواب باکیفیت رو ادامه بده.',
    maleSpeech: 'ایول رفیق! بدن در تعادل خوبیه. استمرار در تمرین و ریکاوری، این فرم رو پایدار نگه می‌داره.',
    speechEn: 'Your body is in a good balance. Consistent training, nutrition and sleep will keep it there.',
    nudgeFa: 'برای پایداری، هفته‌ای چند جلسه تمرین متنوع و خواب منظم داشته باش.',
    nudgeEn: 'Keep varied training sessions and regular sleep each week.',
    reactionsFa: ['تعادل عالیه!', 'ادامه بده!', 'آماده رکورد تازه!'],
    reactionsEn: ['Great balance!', 'Keep going!', 'Ready for a new PR!'],
  },
  bulking: {
    id: 'bulking',
    labelFa: 'عضلانی و قدرتی', labelEn: 'Muscular & strong',
    subLabelFa: 'تراکم عضلانی بالا', subLabelEn: 'High muscle density',
    accent: '#8b5cf6', tone: 'purple', icon: 'dumbbell',
    femaleSpeech: 'بالاتنه قوی و تراکم عضلانی بالاست. در کنار تمرین قدرتی، موبیلیتی و کشش رو فراموش نکن تا دامنه حرکتی حفظ شه.',
    maleSpeech: 'تراکم عضلانی بالا و شاسی قدرتمنده! کنار وزنه‌ها، موبیلیتی و ریکاوری رو جدی بگیر تا بدن خشک و آماده بمونه.',
    speechEn: 'Strong upper body and high muscle density. Pair lifting with mobility and recovery to stay supple.',
    nudgeFa: 'بعد از تمرین سنگین، ۵ تا ۱۰ دقیقه کشش و موبیلیتی اضافه کن.',
    nudgeEn: 'Add 5–10 minutes of mobility after heavy sessions.',
    reactionsFa: ['قدرت بالا!', 'شاسی محکم!', 'آماده وزنه سنگین!'],
    reactionsEn: ['Strong!', 'Solid frame!', 'Ready to lift!'],
  },
  soft_bulk: {
    id: 'soft_bulk',
    labelFa: 'درشت و توپر', labelEn: 'Solid & soft',
    subLabelFa: 'پایه عضلانی با لایه چربی', subLabelEn: 'Muscle base with soft layer',
    accent: '#f59e0b', tone: 'amber', icon: 'drop',
    femaleSpeech: 'پایه بدنی محکمی داری و کمی لایه چربی روی آن نشسته. با تنظیم وعده‌ها و تمرین منظم، می‌تونی فرم رو تمیزتر کنی.',
    maleSpeech: 'پایه عضلانی خوبی داری و یک لایه چربی مازاد روی آن هست. کسری کالری ملایم و حفظ وزنه‌ها، کات خوبی می‌سازه.',
    speechEn: 'You have a solid base with a modest fat layer. Gentle calorie control while keeping lifts will sharpen the form.',
    nudgeFa: 'قند و نوشیدنی شیرین را کم کن؛ پروتئین و تمرین مقاومتی را حفظ کن.',
    nudgeEn: 'Cut sugary drinks; keep protein and resistance training.',
    reactionsFa: ['پایه‌ات قویه!', 'تمیزتر می‌شیم.', 'قدم بعدی کوچیکه.'],
    reactionsEn: ['Solid base!', 'Let’s refine.', 'Next step is small.'],
  },
  overweight: {
    id: 'overweight',
    labelFa: 'نیازمند تحرک', labelEn: 'Needs more movement',
    subLabelFa: 'ذخیره انرژی مازاد', subLabelEn: 'Extra energy reserve',
    accent: '#f97316', tone: 'peach', icon: 'walk',
    femaleSpeech: 'بدن کمی ذخیره انرژی اضافه داره. لازم نیست سخت بگذره؛ پیاده‌روی روزانه و وعده‌های ساده‌تر، سبک‌تر شدن رو شروع می‌کنه.',
    maleSpeech: 'رفیق، موتور بدن کمی بار اضافه داره. با چند تغییر ساده در غذا و تحرک روزانه، مسیر سبک‌تر شدن شروع می‌شه.',
    speechEn: 'There is some extra energy reserve. Daily walks and simpler meals are enough to start feeling lighter.',
    nudgeFa: 'از روزی ۲۰ تا ۳۰ دقیقه پیاده‌روی تند شروع کن و نوشیدنی شیرین را حذف کن.',
    nudgeEn: 'Start with 20–30 minutes of brisk walking and drop sugary drinks.',
    reactionsFa: ['قدم‌به‌قدم!', 'سبک‌تر می‌شیم.', 'حرکت کوچک، اثر بزرگ.'],
    reactionsEn: ['Step by step!', 'Getting lighter.', 'Small move, big effect.'],
  },
  obese: {
    id: 'obese',
    labelFa: 'مراقبت فعال', labelEn: 'Active care',
    subLabelFa: 'قدم‌های کوچک و پیوسته', subLabelEn: 'Small, steady steps',
    accent: '#155dfc', tone: 'blue', icon: 'heart',
    femaleSpeech: 'بهتره با مراقبت و قدم‌های کوچک شروع کنیم. فعالیت کم‌برخورد، آب کافی و وعده‌های متعادل، بدون فشار ناگهانی، بدن رو همراهی می‌کنه.',
    maleSpeech: 'رفیق، بیا با مراقبت و قدم‌های کوچک شروع کنیم. پیاده‌روی روی سطح صاف، شنا یا دوچرخه ثابت و تغذیه ملایم، مسیر امن‌تریه.',
    speechEn: 'Let’s start with care and small steps. Low-impact activity, hydration and balanced meals move you forward safely.',
    nudgeFa: 'فعالیت کم‌برخورد مثل شنا یا پیاده‌روی صاف را انتخاب کن؛ در صورت درد یا بیماری با پزشک مشورت کن.',
    nudgeEn: 'Choose low-impact activity; consult a clinician if you have pain or conditions.',
    reactionsFa: ['من کنارتم.', 'آروم و پیوسته.', 'هر قدم حساب می‌شه.'],
    reactionsEn: ['I’m with you.', 'Calm and steady.', 'Every step counts.'],
  },
}

export const TITAN_STATES = MASCOT_STATES

export function resolveTitanState(bmi = 22, bfp = 18, isMale = true) {
  const b = Number.isFinite(Number(bmi)) ? Number(bmi) : 22
  const f = Number.isFinite(Number(bfp)) ? Number(bfp) : 18
  if (b < 18.5) return 'underweight'
  const isLean = isMale ? f <= 16 : f <= 23
  if (b >= 30) return isLean ? 'bulking' : 'obese'
  if (b >= 25) {
    if (isLean) return 'bulking'
    const isModerateFat = isMale ? f <= 22 : f <= 28
    if (isModerateFat && b < 28.5) return 'soft_bulk'
    return 'overweight'
  }
  const isCut = isMale ? f < 12 : f < 19
  if (isCut) return 'lean_fit'
  const isHighFat = isMale ? f >= 22 : f >= 30
  if (isHighFat) return 'overweight'
  return 'athletic'
}

export const resolveMascotState = resolveTitanState

const ALL_STATE_KEYS = ['underweight', 'lean_fit', 'athletic', 'bulking', 'soft_bulk', 'overweight', 'obese']
const TREND_CLASS = {
  good: 'bg-[var(--status-good-bg)] text-[var(--status-good-text)]',
  warn: 'bg-[var(--status-medium-bg)] text-[var(--status-medium-text)]',
  neutral: 'bg-[var(--surface-3)] text-[var(--label-2)]',
}

export default function BioTitanMascot({
  bmi = 22,
  bfp = 18,
  gender = 'female',
  isFa = true,
  rateAnalysis = null,
  targetW = null,
  currentW = null,
}) {
  const isFemale = gender === 'female'
  const calculatedKey = resolveTitanState(bmi, bfp, !isFemale)
  const user = useStore(s => s.user)
  const isAdmin = Boolean(user?.admin || user?.role === 'admin' || user?.isAdmin || user?.is_admin)
  const [adminPreviewKey, setAdminPreviewKey] = useState(null)
  const [reactionCount, setReactionCount] = useState(0)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })
  const reduceMotion = useReducedMotion()

  const activeKey = isAdmin && adminPreviewKey ? adminPreviewKey : calculatedKey
  const current = MASCOT_STATES[activeKey] || MASCOT_STATES.athletic
  const baseSpeech = isFa ? (isFemale ? current.femaleSpeech : current.maleSpeech) : current.speechEn
  const metric = v => (isFa ? toPersianDigits(fmtNum(v)) : fmtNum(v))

  const trend = (() => {
    const delta = rateAnalysis?.avgWeeklyDelta
    if (delta == null || !Number.isFinite(Number(delta))) return null
    const d = Number(delta)
    const abs = metric(Math.abs(d))
    const unit = isFa ? 'کیلوگرم' : 'kg'
    if (Math.abs(d) < 0.1) {
      return { tone: 'neutral', icon: 'minus', text: isFa ? 'میانگین هفتگی باثبات' : 'Stable weekly average' }
    }
    const hasGoal = targetW != null && currentW != null && Number(targetW) !== Number(currentW)
    const wantsGain = hasGoal && Number(targetW) > Number(currentW)
    const toward = hasGoal && ((d < 0 && !wantsGain) || (d > 0 && wantsGain))
    if (hasGoal) {
      return toward
        ? { tone: 'good', icon: d > 0 ? 'trendingUp' : 'trendingDown', text: isFa ? `هفته‌ای حدود ${abs} ${unit} به هدف نزدیک‌تر` : `~${abs} ${unit}/week closer to goal` }
        : { tone: 'warn', icon: d > 0 ? 'trendingUp' : 'trendingDown', text: isFa ? `هفته‌ای حدود ${abs} ${unit} از هدف دورتر` : `~${abs} ${unit}/week away from goal` }
    }
    return {
      tone: 'neutral',
      icon: d > 0 ? 'trendingUp' : 'trendingDown',
      text: isFa ? `میانگین هفتگی: ${d > 0 ? '+' : '−'}${abs} ${unit}` : `Weekly avg: ${d > 0 ? '+' : '−'}${abs} ${unit}`,
    }
  })()

  const reactionLine = reactionCount === 0
    ? (isFa ? 'برای واکنش تایتان ضربه بزن' : 'Tap Titan for a reaction')
    : (isFa ? current.reactionsFa : current.reactionsEn)[(reactionCount - 1) % 3]

  const handlePointerMove = e => {
    if (reduceMotion || e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({ rx: -y * 12, ry: x * 16 })
  }

  return (
    <section
      className="relative overflow-hidden rounded-[24px] border border-[var(--sep)] bg-[var(--surface-2)] p-3 sm:p-4 mb-4"
      data-state={activeKey}
      aria-label={isFa ? 'تایتان بیومتریک' : 'BioTitan companion'}
    >
      <div
        className="pointer-events-none absolute -top-20 -end-20 h-56 w-56 rounded-full blur-3xl opacity-20 transition-colors duration-700"
        style={{ backgroundColor: current.accent }}
        aria-hidden="true"
      />

      <div className="relative z-10 mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="sparkles" tone={current.tone} size="sm" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="m-0 truncate text-[13.5px] font-black text-[var(--label)]">
                {isFa ? 'تایتان بیومتریک' : 'BioTitan Companion'}
              </h3>
              <span className="rounded-full border border-[var(--sep)] bg-[var(--surface-card)] px-2 py-0.5 text-[9.5px] font-extrabold text-[var(--label-3)] whitespace-nowrap">
                {isFemale ? (isFa ? 'دخترانه' : 'Female') : (isFa ? 'پسرانه' : 'Male')}
              </span>
            </div>
            <p className="m-0 mt-0.5 text-[10.5px] font-medium text-[var(--label-3)]">
              {isFa ? 'همراه سه‌بعدی متناسب با فرم بدن و روند تو' : 'A 3D companion tuned to your body and trend'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-black whitespace-nowrap"
            style={{ backgroundColor: `${current.accent}14`, borderColor: `${current.accent}35`, color: current.accent }}
          >
            <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ backgroundColor: current.accent }} />
            {isFa ? current.labelFa : current.labelEn}
          </span>
          {isAdmin && adminPreviewKey && adminPreviewKey !== calculatedKey && (
            <button
              type="button"
              onClick={() => { setAdminPreviewKey(null); setReactionCount(0) }}
              className="h-8 rounded-lg border border-[var(--sep)] bg-[var(--surface-card)] px-2 text-[10px] font-bold text-[var(--label-2)] cursor-pointer"
            >
              {isFa ? 'داده واقعی' : 'Live'}
            </button>
          )}
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 gap-3 sm:grid-cols-[190px_minmax(0,1fr)]">
        <div
          className="relative mx-auto flex w-full max-w-[240px] flex-col items-center rounded-2xl border border-[var(--sep)] p-3 sm:max-w-none"
          style={{ background: `radial-gradient(circle at 50% 32%, ${current.accent}1f 0%, var(--surface-card) 72%)` }}
        >
          <motion.button
            type="button"
            data-testid="titan-character-button"
            onClick={() => setReactionCount(c => c + 1)}
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
            whileTap={reduceMotion ? undefined : { scale: 0.95 }}
            className="cursor-pointer rounded-2xl border-0 bg-transparent p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-blue)]"
            style={{ perspective: 700 }}
            aria-label={isFa ? 'ضربه به تایتان برای واکنش' : 'Tap Titan for a reaction'}
          >
            <motion.div
              animate={reduceMotion ? undefined : { rotateX: tilt.rx, rotateY: tilt.ry }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              style={{ transformStyle: 'preserve-3d' }}
            >
              <BioTitanCharacterSvg
                key={activeKey}
                state={activeKey}
                gender={isFemale ? 'female' : 'male'}
                size={168}
                reactionKey={reduceMotion ? 0 : reactionCount}
              />
            </motion.div>
          </motion.button>

          <div className="mt-1 flex w-full items-center justify-center gap-1.5">
            <span className="rounded-lg border border-[var(--sep)] bg-[var(--surface-card)] px-2 py-0.5 text-[9.5px] font-black text-[var(--label-2)] tabular-nums whitespace-nowrap">
              BMI {metric(bmi)}
            </span>
            <span className="rounded-lg border border-[var(--sep)] bg-[var(--surface-card)] px-2 py-0.5 text-[9.5px] font-black text-[var(--label-2)] tabular-nums whitespace-nowrap">
              {isFa ? `چربی ${metric(bfp)}٪` : `BFP ${metric(bfp)}%`}
            </span>
          </div>

          <div className="mt-2 min-h-[18px] w-full text-center">
            <AnimatePresence mode="wait">
              <motion.p
                key={reactionCount}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="m-0 text-[10px] font-extrabold"
                style={{ color: reactionCount ? current.accent : 'var(--label-3)' }}
                aria-live="polite"
              >
                {reactionLine}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>

        <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-[var(--sep)] bg-[var(--surface-card)] p-3.5 text-start">
          <div>
            <div className="mb-1.5 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: current.accent }} />
              <span className="text-[10.5px] font-bold text-[var(--label-2)]">
                {isFa ? `پیام بایو-تایتان · ${current.subLabelFa}` : `BioTitan Voice · ${current.subLabelEn}`}
              </span>
            </div>
            <p className="m-0 text-[12px] font-medium leading-relaxed text-[var(--label)] sm:text-[12.5px]">
              «{baseSpeech}»
            </p>
            {trend && (
              <span className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-black whitespace-nowrap ${TREND_CLASS[trend.tone]}`}>
                <Icon name={trend.icon} size={12} />
                {trend.text}
              </span>
            )}
          </div>

          <div className="mt-3 flex items-start gap-2.5 border-t border-[var(--sep)] pt-2.5">
            <CardIcon name={current.icon} tone={current.tone} size="sm" className="!w-7 !h-7 !text-[14px] !rounded-[9px] mt-0.5" />
            <div className="min-w-0">
              <div className="text-[10px] font-black text-[var(--label-2)]">
                {isFa ? 'تلنگر زیستی و انگیزه برای اقدام:' : 'Biometric action nudge:'}
              </div>
              <p className="m-0 mt-0.5 text-[11px] leading-relaxed text-[var(--label-2)]">
                {isFa ? current.nudgeFa : current.nudgeEn}
              </p>
            </div>
          </div>
        </div>
      </div>

      {isAdmin && (
        <div className="relative z-10 mt-3 border-t border-[var(--sep)] pt-3">
          <div className="mb-2 flex items-center justify-between gap-2 text-[10.5px] font-bold text-[var(--label-2)]">
            <span className="flex items-center gap-1.5">
              <span className="rounded border border-[var(--sep)] bg-[var(--surface-card)] px-1.5 py-0.5 text-[9px] font-black text-[var(--label-3)]">
                {isFa ? 'پنل تست ادمین' : 'Admin test'}
              </span>
              {isFa ? 'پیش‌نمایش ۷ استیت کاراکتر' : 'Preview 7 character states'}
            </span>
            <span className="text-[9.5px] text-[var(--label-3)]">{isFa ? 'فقط ادمین' : 'Admin only'}</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-7">
            {ALL_STATE_KEYS.map(key => {
              const st = MASCOT_STATES[key]
              const selected = activeKey === key
              const live = calculatedKey === key
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => { setAdminPreviewKey(key); setReactionCount(0) }}
                  aria-pressed={selected}
                  className={`min-h-11 rounded-xl border px-2 py-1.5 text-center cursor-pointer transition-colors ${
                    selected ? 'bg-[var(--surface-card)] font-black text-[var(--label)]' : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-3)] hover:text-[var(--label)]'
                  }`}
                  style={selected ? { borderColor: st.accent } : undefined}
                >
                  <span className="block truncate text-[10px] font-bold">{isFa ? st.labelFa : st.labelEn}</span>
                  {live && <span className="mt-0.5 block text-[8.5px] font-bold text-[var(--status-good-text)]">{isFa ? 'واقعی' : 'Live'}</span>}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}