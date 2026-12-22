import { useMemo, useState } from 'react'
import { CardHeader } from '@shared/ui'
import Icon from '@shared/ui/Icon.jsx'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatConditionsSummary, formatDrugAllergiesSummary } from '@shared/lib/profile/health-options.js'
import { syncProfileFields } from '@shared/lib/profile/profile-sync.js'
import { ProfileFieldEditSheet } from '@domains/settings/index.js'
import { MedicationInsightTools } from '@domains/nutrition/index.js'
import {
  SIDE_EFFECT_TAGS,
  buildDoctorBriefText,
  buildSmartScheduleHints,
  getSportMedAlerts,
  loadSideEffectsForDate,
  toggleSideEffectForDate,
} from '@domains/nutrition/lib/medication/sport-med-insights.js'

const SELECTED_TONES = {
  emerald: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200',
  rose: 'border-rose-500/40 bg-rose-500/15 text-rose-800 dark:text-rose-200',
  amber: 'border-amber-500/40 bg-amber-500/15 text-amber-900 dark:text-amber-100',
}

const ACTION_STYLES = 'flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-center text-xs font-bold leading-relaxed transition-colors'

export default function MedicationDailyInsightsCard({ medications = [], date = '' }) {
  const profile = useStore(s => s.S?.profile) || {}
  const update = useStore(s => s.update)
  const openSheet = useUI(s => s.openSheet)
  const toast = useUI(s => s.toast)

  const [sideEffects, setSideEffects] = useState(() => loadSideEffectsForDate(date))

  const allMedNames = useMemo(() => {
    const fromDaily = (Array.isArray(medications) ? medications : []).map(m => m?.name).filter(Boolean)
    const fromProfile = Array.isArray(profile.medications) ? profile.medications.filter(id => id && id !== 'none' && id !== 'other') : []
    return [...new Set([...fromDaily, ...fromProfile])]
  }, [medications, profile.medications])

  const sportAlerts = useMemo(() => getSportMedAlerts(allMedNames), [allMedNames])
  const scheduleHints = useMemo(
    () => buildSmartScheduleHints(allMedNames, profile.wakeTime || '07:30', profile.sleepTime || '23:00'),
    [allMedNames, profile.wakeTime, profile.sleepTime],
  )

  const drugAllergiesSummary = formatDrugAllergiesSummary(profile.drugAllergies, profile.drugAllergiesOther)
  const conditionsSummary = formatConditionsSummary(profile.medicalConditions, profile.medicalConditionsOther)
  const hasDrugAllergy = Array.isArray(profile.drugAllergies) && profile.drugAllergies.some(id => id && id !== 'none')

  if (allMedNames.length === 0 && !hasDrugAllergy) return null

  const handleToggleSideEffect = (tagId) => {
    setSideEffects(toggleSideEffectForDate(date, tagId))
  }

  const openDrugAllergyEditor = () => {
    openSheet(close => (
      <ProfileFieldEditSheet
        fieldKey="drugAllergies"
        title="حساسیت‌های دارویی"
        subtitle="برای هشدار خودکار هنگام ثبت دارو و کارت خلاصه پزشک"
        initialValue={{
          list: profile.drugAllergies || [],
          otherText: profile.drugAllergiesOther || '',
        }}
        profile={profile}
        onSave={newVal => {
          if (newVal && typeof newVal === 'object') {
            syncProfileFields({
              drugAllergies: newVal.list,
              drugAllergiesOther: newVal.otherText,
            }, update)
            toast('حساسیت‌های دارویی ذخیره شد')
          }
        }}
        close={close}
      />
    ))
  }

  const openDoctorBriefSheet = () => {
    const briefText = buildDoctorBriefText({
      medications,
      drugAllergiesSummary,
      conditionsSummary,
      sideEffects,
      date,
    })
    openSheet(close => (
      <div className="p-5 max-w-lg mx-auto text-start" dir="rtl">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-black/5 dark:border-white/10">
          <div>
            <h2 className="text-[16px] font-black text-[var(--label)] m-0">خلاصه دارویی برای پزشک / اورژانس</h2>
            <p className="text-[11px] text-[var(--label-2)] mt-0.5 m-0">آماده برای نمایش هنگام ویزیت یا ارسال</p>
          </div>
          <button
            type="button"
            onClick={close}
            className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <Icon name="x" size={14} />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div className={`p-3 rounded-2xl border ${hasDrugAllergy ? 'bg-rose-500/10 border-rose-500/35 text-rose-900 dark:text-rose-200' : 'bg-[var(--surface-2)] border-black/5 dark:border-white/10'}`}>
            <div className="font-black text-[11.5px] mb-0.5">حساسیت‌های دارویی</div>
            <div className="font-bold">{drugAllergiesSummary}</div>
          </div>

          <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10">
            <div className="font-black text-[11.5px] text-[var(--label)] mb-0.5">شرایط سلامت ثبت‌شده</div>
            <div className="text-[var(--label-2)]">{conditionsSummary}</div>
          </div>

          <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10">
            <div className="font-black text-[11.5px] text-[var(--label)] mb-1.5">داروهای فعلی ({toPersianDigits(medications.length)})</div>
            {medications.length > 0 ? (
              <ul className="m-0 ps-4 space-y-1 text-[var(--label)]">
                {medications.map(m => (
                  <li key={m.id || m.name} className="font-bold">
                    {m.name}{m.time ? ` · ${toPersianDigits(m.time)}` : ''}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-[var(--label-2)]">داروی روزانه‌ای ثبت نشده است.</div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText?.(briefText).then(() => toast('متن خلاصه دارویی کپی شد')).catch(() => {})
          }}
          className="mt-4 w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Icon name="check" size={14} />
          <span>کپی متن خلاصه برای پزشک</span>
        </button>
      </div>
    ))
  }

  return (
    <section className="card blue relative isolate mb-4 overflow-hidden rounded-2xl p-4 text-start" data-tone="blue" dir="rtl" aria-label="هوش دارویی و ایمنی">
      <CardHeader title="هوش دارویی و ایمنی" icon="shieldCheck" tone="blue" />

      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={openDrugAllergyEditor}
            className={`${ACTION_STYLES} ${hasDrugAllergy
              ? 'border-rose-500/30 bg-rose-500/10 text-rose-800 hover:bg-rose-500/15 dark:text-rose-200'
              : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label)] hover:border-sky-500/40'
            }`}
          >
            <Icon name={hasDrugAllergy ? 'shieldExclamation' : 'shield'} size={16} className="shrink-0" />
            <span>{hasDrugAllergy ? 'حساسیت دارویی' : 'ثبت حساسیت دارویی'}</span>
          </button>
          <button
            type="button"
            onClick={openDoctorBriefSheet}
            className={`${ACTION_STYLES} border-sky-500/20 bg-sky-500/10 text-sky-900 hover:bg-sky-500/15 dark:text-sky-200`}
          >
            <Icon name="clipboard" size={16} className="shrink-0" />
            <span>خلاصه پزشک</span>
          </button>
        </div>

        {sportAlerts.length > 0 && (
          <ul className="m-0 list-none space-y-2 p-0">
            {sportAlerts.map(alert => {
              const warning = alert.severity === 'warn'
              return (
                <li
                  key={alert.id}
                  className={`flex items-start gap-2.5 rounded-2xl border p-3 text-xs leading-relaxed ${warning
                    ? 'border-amber-500/30 bg-amber-500/10 text-amber-950 dark:text-amber-100'
                    : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label)]'
                  }`}
                >
                  <span className={`grid size-7 shrink-0 place-items-center rounded-lg ${warning ? 'bg-amber-500/15' : 'bg-sky-500/10 text-sky-700 dark:text-sky-300'}`}>
                    <Icon name={warning ? 'warning' : 'info'} size={16} />
                  </span>
                  <div className="min-w-0">
                    <h4 className="m-0 font-bold">{alert.titleFa}</h4>
                    <p className={`m-0 mt-1 ${warning ? '' : 'text-[var(--label-2)]'}`}>{alert.tipFa}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        )}

        <MedicationInsightTools scheduleHints={scheduleHints} />

        <div className="border-t border-[var(--sep)] pt-3">
          <h4 className="m-0 mb-2 text-xs font-bold text-[var(--label)]">احساس و عوارض امروز پس از مصرف</h4>
          <div className="flex flex-wrap gap-2">
            {SIDE_EFFECT_TAGS.map(tag => {
              const active = sideEffects.includes(tag.id)
              return (
                <button
                  key={tag.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleToggleSideEffect(tag.id)}
                  className={`inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-full border px-3 text-xs font-bold transition-colors ${
                    active ? SELECTED_TONES[tag.tone] : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                  }`}
                >
                  {active && <Icon name="check" size={14} />}
                  {tag.labelFa}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
