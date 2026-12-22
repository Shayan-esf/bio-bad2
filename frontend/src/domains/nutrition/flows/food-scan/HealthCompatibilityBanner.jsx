import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { syncProfileFields } from '@shared/lib/profile/profile-sync.js'
import { ProfileFieldEditSheet } from '@domains/settings/index.js'

const VERDICT_STYLES = {
  safe: {
    wrap: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-200',
    badge: 'bg-emerald-600 text-white',
    labelFa: 'مناسب برای پروفایل شما',
    icon: 'check',
  },
  caution: {
    wrap: 'bg-amber-500/10 border-amber-500/35 text-amber-950 dark:text-amber-100',
    badge: 'bg-amber-500 text-white',
    labelFa: 'مصرف با احتیاط',
    icon: 'alert',
  },
  avoid: {
    wrap: 'bg-rose-500/10 border-rose-500/35 text-rose-950 dark:text-rose-100',
    badge: 'bg-rose-600 text-white',
    labelFa: 'مغایرت احتمالی سلامت',
    icon: 'alert',
  },
  unknown: {
    wrap: 'bg-slate-500/10 border-slate-400/25 text-[var(--label-2)]',
    badge: 'bg-slate-600 text-white',
    labelFa: 'پروفایل سلامت ثبت نشده',
    icon: 'info',
  },
}

const CATEGORY_LABELS = {
  allergy: 'حساسیت غذایی',
  drug_food: 'تداخل با دارو',
  condition: 'شرایط سلامت',
}

export function HealthCompatibilityBanner({ compatibility, compact = false }) {
  const [expanded, setExpanded] = useState(compatibility?.verdict === 'avoid')

  if (!compatibility) return null

  const style = VERDICT_STYLES[compatibility.verdict] || VERDICT_STYLES.unknown
  const flags = Array.isArray(compatibility.flags) ? compatibility.flags : []

  const openQuickAllergySetup = () => {
    const store = useStore.getState()
    const profile = store.S?.profile || {}
    const { openSheet, toast } = useUI.getState()
    openSheet(close => (
      <ProfileFieldEditSheet
        fieldKey="foodAllergies"
        title="حساسیت‌های غذایی"
        subtitle="برای فعال‌سازی هشدارهای انتخاب آگاهانه در اسکنر خوراکی"
        initialValue={{
          list: profile.foodAllergies || [],
          otherText: profile.foodAllergiesOther || '',
          severityMap: profile.foodAllergySeverity || {},
        }}
        profile={profile}
        onSave={newVal => {
          if (newVal && typeof newVal === 'object') {
            syncProfileFields({
              foodAllergies: newVal.list,
              foodAllergiesOther: newVal.otherText,
              ...(newVal.severityMap ? { foodAllergySeverity: newVal.severityMap } : {}),
            }, store.update)
            toast('حساسیت‌های غذایی ذخیره شد')
          }
        }}
        close={close}
      />
    ))
  }

  return (
    <div className={`rounded-2xl border p-3 mb-3 transition-all text-start ${style.wrap}`} dir="rtl">
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${style.badge}`}>
            <Icon name={style.icon} size={13} />
          </div>
          <div className="min-w-0">
            <div className="text-[12.5px] font-black leading-snug">{style.labelFa}</div>
            <p className="text-[11px] opacity-85 mt-0.5 leading-relaxed">
              {compatibility.summaryFa}
            </p>
          </div>
        </div>

        {flags.length > 0 && (
          <button
            type="button"
            onClick={() => setExpanded(prev => !prev)}
            className="text-[11px] font-black px-2 py-1 rounded-lg bg-black/5 dark:bg-white/10 shrink-0 cursor-pointer"
          >
            {expanded ? 'بستن' : `جزئیات (${flags.length})`}
          </button>
        )}
      </div>

      {flags.length > 0 && (expanded || !compact) && (
        <div className="mt-2.5 pt-2.5 border-t border-black/10 dark:border-white/10 space-y-2">
          {flags.map(flag => (
            <div
              key={flag.id || flag.titleFa}
              className="p-2.5 rounded-xl bg-white/70 dark:bg-black/25 border border-black/5 dark:border-white/5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-black text-[var(--label)]">
                  {flag.titleFa}
                </span>
                <span className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full ${
                  flag.severity === 'high'
                    ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                    : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                }`}>
                  {CATEGORY_LABELS[flag.category] || 'هشدار'}
                </span>
              </div>
              <p className="text-[11px] text-[var(--label-2)] mt-1 leading-relaxed">
                {flag.reasonFa}
              </p>
              {flag.actionFa && (
                <p className="text-[10.5px] font-bold text-[var(--label)] mt-1">
                  توصیه: {flag.actionFa}
                </p>
              )}
              {flag.alternativeFa && (
                <p className="text-[10.5px] font-bold text-emerald-700 dark:text-emerald-300 mt-1">
                  جایگزین پیشنهادی: {flag.alternativeFa}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {compatibility.verdict === 'unknown' && (
        <button
          type="button"
          onClick={openQuickAllergySetup}
          className="mt-2.5 w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-[11.5px] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
        >
          <Icon name="shield" size={13} />
          <span>تنظیم حساسیت‌ها در ۱ دقیقه</span>
        </button>
      )}

      {compatibility.disclaimerFa && (
        <p className="text-[9.5px] opacity-70 mt-2 leading-relaxed">
          {compatibility.disclaimerFa}
        </p>
      )}
    </div>
  )
}
