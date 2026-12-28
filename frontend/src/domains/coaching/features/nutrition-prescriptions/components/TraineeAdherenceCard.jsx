import React, { useMemo } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'
import DossierCard from '@domains/coaching/components/ui/DossierCard.jsx'

const NOT_LOGGED = 'ثبت نشده'
const dash = value => (value == null ? '–' : toPersianDigits(value))
const positiveOrNull = value => {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : null
}

const TONE = {
  emerald: { pill: 'ok', bar: 'bg-[var(--green)]', value: 'text-[var(--green)]' },
  amber: { pill: 'amber', bar: 'bg-[var(--amber)]', value: 'text-[var(--amber)]' },
  rose: { pill: 'rose', bar: 'bg-[var(--red)]', value: 'text-[var(--red)]' },
  neutral: { pill: 'neutral', bar: 'bg-[var(--label-3)]', value: 'text-[var(--label-2)]' },
}

function AdherenceMeter({ label, ratio, value, hint, tone, icon, delay }) {
  const reduce = useReducedMotion()
  const palette = TONE[tone] || TONE.neutral
  const width = Math.max(0, Math.min(100, ratio ?? 0))

  return (
    <div className="flex min-w-0 flex-col gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-2.5">
      <div className="flex items-center gap-1.5">
        <Icon name={icon} size={13} className="shrink-0 text-[var(--label-3)]" />
        <span className="min-w-0 flex-1 truncate text-[10.5px] font-extrabold text-[var(--label-2)]">{label}</span>
        <span className={`shrink-0 text-[11px] font-black tabular-nums ${palette.value}`}>
          {dash(ratio)}٪
        </span>
      </div>

      <div className="truncate text-[13px] font-black tabular-nums text-[var(--label)]">{value}</div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-3)]">
        <motion.div
          className={`h-full rounded-full ${palette.bar}`}
          initial={reduce ? false : { width: 0 }}
          animate={{ width: `${width}%` }}
          transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>

      {hint ? <span className="text-[10px] font-semibold text-[var(--label-3)]">{hint}</span> : null}
    </div>
  )
}

export default function TraineeAdherenceCard({
  trainee,
  prescribedKcal = null,
  prescribedProtein = null,
  prescribedCarbs = null,
  prescribedFat = null,
}) {
  const adherence = useMemo(() => {
    const logs = trainee?.nutritionLogs || {}
    const loggedProtein = positiveOrNull(logs.proteinAvg)
    const loggedKcal = positiveOrNull(logs.kcalAvg)
    const loggedDays = Number.isFinite(Number(logs.loggedDaysCount)) ? Number(logs.loggedDaysCount) : null

    const pRatio =
      loggedProtein != null && prescribedProtein != null
        ? Math.min(100, Math.round((loggedProtein / prescribedProtein) * 100))
        : null
    const kRatio =
      loggedKcal != null && prescribedKcal != null
        ? Math.min(100, Math.round((loggedKcal / prescribedKcal) * 100))
        : null

    const overallScore =
      pRatio != null && kRatio != null ? Math.round(pRatio * 0.6 + kRatio * 0.4) : null

    return {
      loggedProtein,
      loggedKcal,
      loggedDays,
      pRatio,
      kRatio,
      overallScore,
      rating: overallScore == null ? NOT_LOGGED : overallScore >= 85 ? 'عالی و پیوسته' : overallScore >= 70 ? 'مطلوب با نوسان' : 'نیاز به پیگیری مربی',
      colorTone: overallScore == null ? 'neutral' : overallScore >= 85 ? 'emerald' : overallScore >= 70 ? 'amber' : 'rose',
    }
  }, [trainee, prescribedKcal, prescribedProtein])

  const palette = TONE[adherence.colorTone] || TONE.neutral

  return (
    <DossierCard
      icon="chart"
      title={`شاخص پایبندی و انطباق واقعی تغذیه ${trainee?.name || 'شاگرد'} (هفته اخیر)`}
      status={
        <StatusPill tone={palette.pill}>
          انطباق: {dash(adherence.overallScore)}٪ ({adherence.rating})
        </StatusPill>
      }
    >
      <div className="grid grid-cols-1 gap-2 min-[520px]:grid-cols-3">
        <AdherenceMeter
          icon="flame"
          label="پروتئین واقعی لاگ‌شده:"
          ratio={adherence.pRatio}
          value={`${dash(adherence.loggedProtein)}g / ${dash(prescribedProtein)}g`}
          tone={adherence.pRatio == null ? 'neutral' : 'emerald'}
          delay={0.1}
        />
        <AdherenceMeter
          icon="bolt"
          label="کالری واقعی مصرفی:"
          ratio={adherence.kRatio}
          value={`${dash(adherence.loggedKcal)} / ${dash(prescribedKcal)} kcal`}
          tone={adherence.kRatio == null ? 'neutral' : 'amber'}
          delay={0.16}
        />
        <AdherenceMeter
          icon="checkCircle"
          label="ثبت منظم لاگ:"
          ratio={adherence.loggedDays == null ? null : Math.round((adherence.loggedDays / 7) * 100)}
          value={`${dash(adherence.loggedDays)} از ۷ روز`}
          hint="۷ روز اخیر"
          tone={adherence.loggedDays == null ? 'neutral' : 'emerald'}
          delay={0.22}
        />
      </div>

      <div className="flex items-start gap-2 rounded-xl bg-[var(--surface-2)] px-3 py-2.5 text-[10.5px] font-semibold leading-5 text-[var(--label-2)]">
        <Icon name="info" size={13} className="mt-0.5 shrink-0 text-[var(--label-3)]" />
        <span>
          {adherence.overallScore == null
            ? 'برای این شاگرد لاگ غذایی ثبت نشده است؛ انطباق قابل محاسبه نیست.'
            : adherence.overallScore >= 85
            ? 'انطباق بالای شاگرد با پروتئین و کالری نسخه؛ برنامه به صورت منظم اثربخشی فیزیولوژیک دارد.'
            : 'تفاوت در ثبت کالری یا پروتئین مشاهده شده است؛ ارسال یادآوری در واتساپ به ثبات شاگرد کمک می‌کند.'}
        </span>
      </div>
    </DossierCard>
  )
}
