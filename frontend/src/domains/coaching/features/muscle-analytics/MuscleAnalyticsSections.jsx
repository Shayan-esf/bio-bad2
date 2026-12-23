import { motion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import DossierCard from '@domains/coaching/components/ui/DossierCard.jsx'
import MetricTile from '@domains/coaching/components/ui/MetricTile.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'

export function TraineeBioPadStrip({ selectedTrainee, biopad, notes, hasInjuriesOrWarnings, reduce, ease }) {
  if (!biopad && !hasInjuriesOrWarnings) return null

  return (
    <DossierCard
      icon="heart"
      title={<>وضعیت فیزیولوژیک و پایش زنده شاگرد ({selectedTrainee?.name})</>}
      subtitle="همگام‌سازی تلمتری سلامت، باتری ریکاوری و موارد احتیاطی حین چینش برنامه"
      status={
        biopad?.recoveryBattery != null ? (
          <StatusPill
            icon="battery"
            tone={biopad.recoveryBattery >= 75 ? 'ok' : biopad.recoveryBattery >= 50 ? 'amber' : 'rose'}
          >
            باتری ریکاوری: {toPersianDigits(biopad.recoveryBattery)}٪
          </StatusPill>
        ) : null
      }
    >
      {biopad && (
        <div className="grid grid-cols-2 gap-2 min-[560px]:grid-cols-4">
          <MetricTile
            icon="moon"
            label="میانگین خواب شبانه"
            value={toPersianDigits(biopad.sleepAvgHours || 0)}
            unit="ساعت"
          />
          <MetricTile
            icon="drop"
            label="مصرف آب روزانه"
            value={toPersianDigits(biopad.waterAvgLiters || 0)}
            unit="لیتر"
          />
          <MetricTile
            icon="gauge"
            label="فشار تمرین اخیر (RPE)"
            value={toPersianDigits(biopad.strainAvgRpe || 0)}
            unit="از ۱۰"
          />
          <MetricTile
            icon="bolt"
            label="آمادگی سیستم عصبی"
            value={biopad.recoveryBattery >= 75 ? 'عالی (Full Drive)' : biopad.recoveryBattery >= 50 ? 'متوسط (معمولی)' : 'نیازمند کاهش بار'}
            valueClassName="!text-[13px]"
            tone={biopad.recoveryBattery >= 75 ? 'ok' : biopad.recoveryBattery >= 50 ? 'amber' : 'danger'}
          />
        </div>
      )}

      {hasInjuriesOrWarnings && (
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.26, delay: reduce ? 0 : 0.04, ease }}
          className="flex flex-col gap-1.5 rounded-xl border border-[var(--amber)]/25 bg-[var(--amber)]/10 p-3"
        >
          <div className="flex items-center gap-1.5 text-xs font-black text-[var(--amber)]">
            <Icon name="warning" size={14} />
            <span>محدودیت‌های پاتولوژیک و حرکات ممنوعه شاگرد:</span>
          </div>
          {notes?.injuries && (
            <div className="text-[11px] leading-relaxed text-[var(--label)]">
              <span className="font-bold text-[var(--amber)]">آسیب‌دیدگی: </span>
              {notes.injuries}
            </div>
          )}
          {notes?.prohibitedExercises && (
            <div className="text-[11px] leading-relaxed text-[var(--label)]">
              <span className="font-bold text-[var(--red)]">حرکات ممنوعه: </span>
              {notes.prohibitedExercises}
            </div>
          )}
        </motion.div>
      )}
    </DossierCard>
  )
}
