import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Cute3dMascotSvg from '../../../../components/ui/Cute3dMascotSvg.jsx'
import { useStore } from '../../../../store/core/useStore.js'

/**
 * Mascot State Configuration
 * 7 Biometrically fine-grained metabolic states:
 * - underweight: low body fat & low BMI, lightweight chassis
 * - lean_fit: low body fat & normal BMI, high muscle definition, shredded
 * - athletic: balanced normal BMI & healthy body fat, 100% metabolic efficiency
 * - bulking: high BMI & lean body fat, heavy muscular density
 * - soft_bulk: high/mid BMI & moderate body fat, solid chassis with soft layer
 * - overweight: high body fat, soft volume, surplus energy reserve
 * - obese: very high BMI & fat, overload on joints, maximum volume
 */
export const MASCOT_STATES = {
  underweight: {
    id: 'underweight',
    labelFa: 'لاغر / کم‌وزن',
    subLabelFa: 'ذخیره انرژی حداقلی',
    accent: '#0284C7',
    badgeBg: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25',
    femaleSpeech:
      'سلام دوست قشنگم! شاسی بدنمون خیلی سبک و ظریفه و شارژ ذخیره پایینه. با یکم کالری‌های مقوی، پروتئین خوشمزه و ورزش، بیا انرژی و عضلات قشنگت رو بسازیم!',
    maleSpeech:
      'سلام رفیق! باتری انرژیمون پایینه و وزن سبکه؛ برای ساختن یه فرم پرانرژی و عضلانی به کالری مازاد سالم و پروتئین نیاز داریم. بیا بدنت رو تقویت کنیم!',
    nudgeFa: 'شاسی سبکه؛ با تغذیه مقوی باکیفیت و تمرینات مقاومتی پیوسته، عضله خالص اضافه کن.',
  },
  lean_fit: {
    id: 'lean_fit',
    labelFa: 'کات و چابک',
    subLabelFa: 'تفکیک عضلانی بالا',
    accent: '#059669',
    badgeBg: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
    femaleSpeech:
      'عجب آمادگی و تفکیک بدنی بی‌نظیری! چربی پایینه و فیبر عضلاتت مثل کریستال می‌درخشه. تغذیه باکیفیت و هیدراتاسیون رو بالا نگه دار تا همیشه بدرخشی!',
    maleSpeech:
      'کات عضلانی شاهکاره رفیق! درصد چربی پایینه و بدنت در اوج چابکی و تفکیک قرار داره. سوخت تمرینی رو کامل بهش برسون تا این فرم حفظ شه.',
    nudgeFa: 'درصد چربی بسیار چابک و پایینه؛ مراقب کمبود انرژی نباشی و ریزمغذی‌ها و استراحت کافی رو جدی بگیر.',
  },
  athletic: {
    id: 'athletic',
    labelFa: 'فیت و متوازن',
    subLabelFa: 'راندمان ۱۰۰٪ انرژی',
    accent: '#0EA5E9',
    badgeBg: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/25',
    femaleSpeech:
      'وای فوق‌العاده‌ست! وضعیت فیزیولوژی و انرژیمون در اوج تعادله! متابولیسم مثل ساعت کار می‌کنه و بدنت کاملاً فیت و خوش‌فرمه. بیا همین روند رو پرقدرت ادامه بدیم!',
    maleSpeech:
      'ایول رفیق! هماهنگی متابولیک و فیزیک بدن در بهترین حالت کالیبره شده. انرژی بالاست و بدنت در اوج آمادگیه. وقت ثبت رکوردهای تازه در تمرینه!',
    nudgeFa: 'تعادل متابولیک عالی؛ استمرار در تمرین و خواب باکیفیت، این فرم ایده‌آل رو پایدار نگه می‌داره.',
  },
  bulking: {
    id: 'bulking',
    labelFa: 'عضلانی / تانکی',
    subLabelFa: 'تراکم و قدرت بالا',
    accent: '#8B5CF6',
    badgeBg: 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/25',
    femaleSpeech:
      'فرم عضلانی پرقدرت و پرانرژی! بالاتنه قوی و تراکم بافت عضلانی عالیه. روی حرکات کششی و ریکاوری تمرکز کن تا انعطاف‌پذیری فوق‌العاده بمونه.',
    maleSpeech:
      'تراکم عضلانی بالا و قدرت تانکی! بدنت شبیه یه ورزشکار سنگین‌وزن پرقدرته و شاسی آماده جابه‌جا کردن سنگین‌ترین وزنه‌ها در تمرینه.',
    nudgeFa: 'حجم و فیبر عضلانی بالاست؛ حرکات کششی، موبیلیتی و خواب عمیق رو جدی بگیر تا ریکاوری کامل شه.',
  },
  soft_bulk: {
    id: 'soft_bulk',
    labelFa: 'درشت و توپر',
    subLabelFa: 'شاسی قوی با لایه چربی',
    accent: '#F59E0B',
    badgeBg: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25',
    femaleSpeech:
      'بدنمون شاسی محکم و پرانرژی داره اما یکم چربی و حجم اضافه ذخیره کرده. با کمی تمرینات هیت (HIIT) و تنظیم وعده‌ها، فیت فیت میشیم!',
    maleSpeech:
      'پایه عضلانی و اسکلتی خوبی داری، اما یک لایه چربی مازاد روش سوار شده. با یک کسری کالری ملایم و حفظ وزنه‌ها، کات فوق‌العاده‌ای می‌سازی.',
    nudgeFa: 'پتانسیل عضلانی عالی داری؛ با کاهش تدریجی قند و فست‌فود، شاسی بدنت رو به سمت کات هدایت کن.',
  },
  overweight: {
    id: 'overweight',
    labelFa: 'اضافه‌وزن / نرم',
    subLabelFa: 'انباشت کالری مازاد',
    accent: '#EA580C',
    badgeBg: 'bg-orange-500/10 text-orange-700 dark:text-orange-300 border-orange-500/25',
    femaleSpeech:
      'دوست عزیزم، بدنمون نرم و تپل شده و کالری مازاد انباشته کرده! نگران نباش، با ۳۰ دقیقه پیاده‌روی روزانه و غذای سالم خیلی زود سبکی رو حس می‌کنی.',
    maleSpeech:
      'رفیق، موتور بدنمون یکم بار اضافه حمل می‌کنه ولی نگران نباش! با چند تا تغییر ساده در برنامه غذایی و ورزش منظم، چربی‌ها محو و عضلاتت آزاد میشن.',
    nudgeFa: 'کسری کالری ملایم و تحرک روزانه سریع‌ترین مسیر برای رسیدن به سبکی و تناسب اندامه!',
  },
  obese: {
    id: 'obese',
    labelFa: 'سنگین‌وزن / اورلود',
    subLabelFa: 'هشدار بار مازاد مفاصل',
    accent: '#E11D48',
    badgeBg: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25',
    femaleSpeech:
      'دوست من، فشار زیادی روی مفاصل و پمپ قلبمونه. بیا از همین امروز با چند قدم ساده، نوشیدن آب بیشتر و رژیم ملایم بدنمون رو نجات بدیم!',
    maleSpeech:
      'آلارم انرژی! وزن اضافی روی مفاصل زانو و کمره؛ وقت شروع تمرینات هوازی سبک و رژیم کم‌کالریه. قدم‌به‌قدم با هم بدنت رو می‌سازیم!',
    nudgeFa: 'ورزش‌های کم‌برخورد مثل شنا یا پیاده‌روی روی سطح صاف بهترین گزینه‌ان تا مفاصلت آسیب نبینن.',
  },
}

export const TITAN_STATES = MASCOT_STATES

/**
 * Determine Mascot / Titan State from BMI and BFP
 */
export function resolveTitanState(bmi = 22, bfp = 18, isMale = true) {
  if (bmi < 18.5) return 'underweight'
  if (bmi >= 30) return 'obese'

  if (bmi >= 25) {
    const isLean = isMale ? bfp <= 16 : bfp <= 23
    if (isLean) return 'bulking'
    const isModerateFat = isMale ? bfp <= 22 : bfp <= 28
    if (isModerateFat && bmi < 28.5) return 'soft_bulk'
    return 'overweight'
  }

  // BMI 18.5 - 24.9
  const isCut = isMale ? bfp < 12 : bfp < 19
  if (isCut) return 'lean_fit'
  const isHighFat = isMale ? bfp >= 22 : bfp >= 30
  if (isHighFat) return 'overweight'
  return 'athletic'
}

export const resolveMascotState = resolveTitanState

export default function BioTitanMascot({
  bmi = 22,
  bfp = 18,
  gender = 'female',
  isFa = true,
  rateAnalysis = null,
}) {
  const isFemale = gender === 'female'
  const isMale = !isFemale
  const calculatedKey = resolveTitanState(bmi, bfp, isMale)

  // Admin Check
  const user = useStore(s => s.user)
  const isAdmin = Boolean(
    user?.admin ||
    user?.role === 'admin' ||
    user?.isAdmin ||
    user?.is_admin
  )

  // Preview state strictly for admin testing
  const [adminPreviewKey, setAdminPreviewKey] = useState(null)
  const activeKey = (isAdmin && adminPreviewKey) ? adminPreviewKey : calculatedKey
  const current = MASCOT_STATES[activeKey] || MASCOT_STATES.athletic

  const baseSpeech = isFemale ? current.femaleSpeech : current.maleSpeech

  // Dynamic weekly trend awareness line
  const trendSpeechSuffix = (() => {
    if (!rateAnalysis || rateAnalysis.avgWeeklyDelta == null) return ''
    const delta = rateAnalysis.avgWeeklyDelta
    if (delta <= -0.3) {
      return isFa
        ? ` 🔥 در ۴ هفته اخیر میانگین هفتگیت ${toPersianDigits(Math.abs(delta))} کیلوگرم کاهش داشته؛ عالی پیش میری!`
        : ` 🔥 Dropping avg ~${Math.abs(delta)}kg/week recently; fantastic rhythm!`
    }
    if (delta >= 0.3) {
      return isFa
        ? ` 📈 میانگین وزنت در هفته‌های اخیر حدود ${toPersianDigits(Math.abs(delta))} کیلوگرم رو به رشد بوده.`
        : ` 📈 Gaining ~${Math.abs(delta)}kg/week on rolling average.`
    }
    return isFa
      ? ' ⚖️ میانگین وزنت در هفته‌های اخیر کاملاً باثبات بوده.'
      : ' ⚖️ Weekly weight average has been rock-solid and stable.'
  })()

  const speechText = `${baseSpeech}${trendSpeechSuffix}`

  // All 7 States for Admin Switcher
  const ALL_STATE_KEYS = [
    'underweight',
    'lean_fit',
    'athletic',
    'bulking',
    'soft_bulk',
    'overweight',
    'obese',
  ]

  return (
    <div className="w-full rounded-3xl p-4 sm:p-5 mb-5 bg-[var(--surface-card)] border border-[var(--sep)] text-[var(--label)] shadow-xs relative overflow-hidden transition-all duration-300">
      {/* Dynamic Ambient Glow Keyed to State Accent */}
      <div
        className="absolute -top-16 -right-16 w-56 h-56 rounded-full blur-3xl pointer-events-none opacity-15 dark:opacity-20 transition-all duration-700"
        style={{ backgroundColor: current.accent }}
        aria-hidden="true"
      />

      {/* Top Header Bar: Clean Title & Biometric Status Chip */}
      <div className="flex items-center justify-between gap-3 mb-3.5 relative z-10 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center border transition-colors duration-500 shadow-2xs"
            style={{
              backgroundColor: `${current.accent}12`,
              borderColor: `${current.accent}25`,
            }}
          >
            <Icon name="sparkles" style={{ fontSize: 14, color: current.accent }} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-[14px] font-black tracking-tight text-[var(--label)] m-0">
                {isFa ? 'تایتان بیومتریک' : 'BioTitan Companion'}
              </h3>
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--label-3)] border border-[var(--sep)]/50">
                {isFemale ? (isFa ? 'دخترانه' : 'Female') : (isFa ? 'پسرانه' : 'Male')}
              </span>
            </div>
            <p className="text-[11px] text-[var(--label-3)] font-medium m-0 mt-0.5">
              {isFa
                ? 'همراه هوشمند سه‌بعدی متناسب با فرم بدنی و متابولیسم شما'
                : '3D companion dynamically morphing with your metabolism'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 text-[11px] font-black px-3 py-1 rounded-full border shadow-2xs ${current.badgeBg}`}>
            <span
              className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{ backgroundColor: current.accent }}
            />
            <span>{current.labelFa}</span>
          </span>
          {isAdmin && adminPreviewKey && adminPreviewKey !== calculatedKey && (
            <button
              type="button"
              onClick={() => setAdminPreviewKey(null)}
              className="text-[10.5px] font-bold px-2 py-1 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] cursor-pointer transition-all border border-[var(--sep)]"
              title={isFa ? 'بازگشت به داده واقعی' : 'Reset to Live'}
            >
              {isFa ? 'داده واقعی' : 'Live'}
            </button>
          )}
        </div>
      </div>

      {/* Main Content Stage: Mascot Podium & Speech Dialogue */}
      <div className="flex flex-col sm:flex-row items-center sm:items-stretch gap-3 sm:gap-4 relative z-10">
        {/* Left: Mascot Podium */}
        <div className="w-full sm:w-44 shrink-0 flex flex-col items-center justify-center p-3 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--sep)]/60 relative overflow-hidden">
          <div
            className="absolute inset-0 bg-radial from-transparent to-transparent opacity-40 pointer-events-none"
            style={{
              backgroundImage: `radial-gradient(circle at center, ${current.accent}20 0%, transparent 70%)`,
            }}
          />
          <Cute3dMascotSvg
            gender={isFemale ? 'female' : 'male'}
            state={activeKey}
            size={120}
            className="filter drop-shadow-[0_6px_14px_rgba(0,0,0,0.1)] relative z-10"
          />

          {/* Quick Metrics Badges */}
          <div className="mt-2 flex items-center justify-center gap-1.5 w-full relative z-10">
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg bg-[var(--surface-card)] text-[var(--label-2)] border border-[var(--sep)]/70 shadow-2xs">
              BMI: {toPersianDigits(bmi)}
            </span>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg bg-[var(--surface-card)] text-[var(--label-2)] border border-[var(--sep)]/70 shadow-2xs">
              BFP: {toPersianDigits(bfp)}٪
            </span>
          </div>
        </div>

        {/* Right: Integrated Dialogue Bubble & Biometric Nudge */}
        <div className="w-full flex-1 flex flex-col justify-between rounded-2xl bg-[var(--surface-2)]/40 border border-[var(--sep)]/60 p-3.5 sm:p-4 text-start">
          <div>
            {/* Dialogue Header */}
            <div className="flex items-center gap-1.5 mb-1.5">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: current.accent }} />
              <span className="text-[11px] font-bold text-[var(--label-2)]">
                {isFa ? `پیام بایو-تایتان (${current.subLabelFa})` : 'BioTitan Voice'}
              </span>
            </div>

            {/* Mascot Speech */}
            <p className="text-[12.5px] sm:text-[13px] text-[var(--label)] leading-relaxed font-medium m-0">
              «{speechText}»
            </p>
          </div>

          {/* Integrated Action Nudge */}
          <div className="mt-3 pt-2.5 border-t border-[var(--sep)]/60 flex items-start gap-2.5">
            <div
              className="w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5"
              style={{
                backgroundColor: `${current.accent}14`,
                color: current.accent,
              }}
            >
              <Icon name="heart" style={{ fontSize: 11 }} />
            </div>
            <div>
              <div className="text-[10.5px] font-black" style={{ color: current.accent }}>
                {isFa ? 'تلنگر زیستی و انگیزه برای اقدام:' : 'Biometric Action Nudge:'}
              </div>
              <p className="text-[11.5px] text-[var(--label-2)] font-normal mt-0.5 leading-relaxed m-0">
                {current.nudgeFa}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Admin-Only: 7-State Morph Preview Bar */}
      {isAdmin && (
        <div className="mt-4 pt-3 border-t border-black/6 dark:border-white/8 relative z-10">
          <div className="text-[11px] text-[var(--label-2)] font-bold mb-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[9.5px] font-black border border-amber-500/25">
                {isFa ? 'پنل تست ادمین' : 'Admin Test'}
              </span>
              <span>{isFa ? 'پیش‌نمایش استیت‌ها و مورف کاراکتر (۷ حالت):' : 'Preview 7 Morph States:'}</span>
            </div>
            <span className="text-[10px] text-[var(--label-3)]">
              {isFa ? '(فقط برای ادمین قابل مشاهده است)' : '(Admin only)'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-1.5">
            {ALL_STATE_KEYS.map(key => {
              const st = MASCOT_STATES[key]
              const isSelected = activeKey === st.id
              const isCalculated = calculatedKey === st.id
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setAdminPreviewKey(st.id)}
                  className={`p-1.5 rounded-xl text-center border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-black/5 dark:bg-white/10 text-[var(--label)] font-black shadow-2xs'
                      : 'bg-black/[0.02] dark:bg-white/[0.03] border-black/5 dark:border-white/5 text-[var(--label-3)] hover:text-[var(--label)]'
                  }`}
                  style={{
                    borderColor: isSelected ? st.accent : undefined,
                  }}
                >
                  <div className="text-[10.5px] font-bold truncate">
                    {st.labelFa}
                  </div>
                  {isCalculated && (
                    <span className="text-[8.5px] text-emerald-600 dark:text-emerald-400 block mt-0.5 font-bold">
                      {isFa ? '● واقعی' : '● Live'}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
