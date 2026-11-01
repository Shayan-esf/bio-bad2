import { useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { formatToman } from '@shared/lib/i18n/format.js'
import { Section } from '../gym-profile/Section.jsx'
import { buildTuitionPlans, statusConfigFor } from './tuition-model.js'

/* ==========================================================================
   Gym Tuition Models & Multi-State Membership Plans (Digital Sport Pass UI)
   ========================================================================== */
export function GymTuitionAndPlansSection({
  gym = {},
  isCurrent = false,
  membershipState = null, // 'active' | 'pending' | 'expired' | 'none'
  onSelectPlan,
}) {
  const [selectedPlanId, setSelectedPlanId] = useState('monthly')
  const [activeTabState, setActiveTabState] = useState(
    membershipState || (isCurrent ? 'active' : 'none')
  )

  useEffect(() => {
    if (membershipState) setActiveTabState(membershipState)
    else if (isCurrent) setActiveTabState('active')
  }, [membershipState, isCurrent])

  const plans = buildTuitionPlans(gym)

  const selectedPlan = plans.find(p => p.id === selectedPlanId) || plans[0]

  const curStatus = statusConfigFor(activeTabState)

  return (
    <Section
      icon="creditCard"
      title="پلن‌های شهریه و وضعیت‌های عضویت"
      hint="انتخاب مدت دوره، بسته‌های تخفیف‌دار و پیگیری اعتبار گیت"
      tone="blue"
    >
      {/* State Switcher Tabs */}
      <div className="flex items-center justify-between gap-2 mb-3.5 flex-wrap">
        <span className="text-[11px] font-black text-[var(--label)]">وضعیت عضویت شما:</span>
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] shadow-inner">
          {[
            { key: 'active', label: 'فعال' },
            { key: 'pending', label: 'در انتظار' },
            { key: 'expired', label: 'منقضی' },
            { key: 'none', label: 'مهمان' },
          ].map(st => (
            <button
              key={st.key}
              type="button"
              onClick={() => setActiveTabState(st.key)}
              className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black transition-all cursor-pointer ${
                activeTabState === st.key
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-[var(--label-3)] hover:text-[var(--label)]'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Digital NFC Membership Pass Card Shell */}
      <div className={`relative rounded-3xl overflow-hidden border bg-gradient-to-br ${curStatus.cardGradient} p-4 sm:p-5 shadow-md`}>
        {/* Holographic light sheen */}
        <span className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
        <span className="pointer-events-none absolute -top-16 -end-12 w-44 h-44 rounded-full bg-blue-500/10 blur-3xl" />

        <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3.5">
          <div className="flex items-start gap-3.5 min-w-0">
            <span className={`w-12 h-12 rounded-2xl ${curStatus.iconTone} flex items-center justify-center shrink-0 shadow-md mt-0.5`}>
              <Icon name={curStatus.icon} size={22} />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="text-[13.5px] font-black text-[var(--label)] m-0">
                  {curStatus.label}
                </h4>
                <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-xs ${curStatus.pill}`}>
                  {curStatus.daysLeft}
                </span>
              </div>
              <p className="text-[11px] text-[var(--label-2)] font-medium m-0 mt-1 leading-relaxed">
                {curStatus.desc}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            <span className="text-[10.5px] font-black text-[var(--label)] bg-[var(--surface)]/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-[var(--sep)] shadow-xs">
              کمد: {curStatus.locker}
            </span>
            <span className={`inline-flex items-center gap-1.5 text-[10.5px] font-black px-3 py-1.5 rounded-xl border shadow-xs ${
              activeTabState === 'active'
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                : activeTabState === 'expired'
                  ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30'
                  : 'bg-[var(--surface)] text-[var(--label-3)] border-[var(--sep)]'
            }`}>
              <Icon name={activeTabState === 'active' ? 'shieldCheck' : 'lock'} size={13} />
              <span>{curStatus.gateStatus}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Plans Selection Matrix */}
      <div className="mt-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-black text-[var(--label)]">طرح‌های متنوع عضویت در این مجموعه:</span>
          <span className="text-[10px] text-[var(--label-3)] font-semibold">انتخاب با یک کلیک</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {plans.map(p => {
            const isSelected = selectedPlanId === p.id
            return (
              <div
                key={p.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedPlanId(p.id)}
                onKeyDown={e => { if (e.key === 'Enter') setSelectedPlanId(p.id) }}
                className={`group relative p-4 rounded-2xl border transition-all duration-300 cursor-pointer flex flex-col justify-between gap-3.5 text-start overflow-hidden ${
                  isSelected
                    ? 'border-blue-500 bg-blue-500/[0.09] shadow-xl shadow-blue-500/15 ring-2 ring-blue-500/40 scale-[1.01]'
                    : `border-[var(--sep)] bg-[var(--surface-2)]/85 hover:bg-[var(--surface-2)] hover:border-blue-500/40 hover:shadow-lg hover:-translate-y-0.5 ${p.borderClass || ''}`
                }`}
              >
                {/* VIP / Metallic Accent Line */}
                {p.isVip && (
                  <span className="pointer-events-none absolute inset-x-4 top-0 h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
                )}

                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h5 className="text-[13px] font-black text-[var(--label)] m-0 leading-tight truncate">
                          {p.name}
                        </h5>
                        {p.isVip && <Icon name="crown" size={13} className="text-amber-500 shrink-0" />}
                      </div>
                      <div className="text-[10px] text-[var(--label-3)] font-semibold mt-1">
                        {p.duration} · {p.sessions}
                      </div>
                    </div>
                    {p.discount ? (
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500 text-white shadow-xs shrink-0">
                        {p.discount}
                      </span>
                    ) : (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${p.badgeTone}`}>
                        {p.badge}
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex items-baseline gap-1.5 flex-wrap">
                    <span className="text-xl font-black text-[var(--label)] tabular-nums">
                      {formatToman(p.price)}
                    </span>
                    {p.monthlyEquivalent && (
                      <span className="text-[9.5px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-md">
                        معادل ماهانه {formatToman(p.monthlyEquivalent)}
                      </span>
                    )}
                  </div>

                  {/* Punch Pass Tokens Visualization */}
                  {p.isPunch && (
                    <div className="mt-2.5 p-2 rounded-xl bg-[var(--surface)]/70 border border-[var(--sep)] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 6 }).map((_, i) => (
                          <span
                            key={i}
                            className="w-2.5 h-2.5 rounded-full border border-sky-500/50 bg-sky-500/20 flex items-center justify-center text-[7px] text-sky-600 font-bold"
                          >
                            ✓
                          </span>
                        ))}
                        <span className="text-[9px] text-[var(--label-3)] font-bold">+۶</span>
                      </div>
                      <span className="text-[9.5px] font-bold text-sky-600 dark:text-sky-400">
                        ۱۲ ورود آزاد گیت
                      </span>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[var(--sep)] space-y-1.5">
                  {p.features.map((feat, fi) => (
                    <div key={fi} className="flex items-center gap-1.5 text-[10.5px] text-[var(--label-2)] font-medium">
                      <Icon name="check" size={12} className="text-emerald-500 shrink-0" />
                      <span className="truncate">{feat}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-1 flex items-center justify-between">
                  <span className={`text-[11px] font-black flex items-center gap-1.5 transition-colors ${
                    isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--label-3)] group-hover:text-[var(--label-2)]'
                  }`}>
                    <Icon name={isSelected ? 'checkCircle' : 'plus'} size={14} />
                    {isSelected ? 'طرح انتخابی شما' : 'انتخاب این طرح'}
                  </span>
                  <span className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                    isSelected
                      ? 'bg-blue-600 border-blue-600 text-white shadow-xs scale-110'
                      : 'border-[var(--sep)] bg-[var(--surface)] group-hover:border-blue-400'
                  }`}>
                    {isSelected && <Icon name="check" size={10} />}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Selected Plan Action Footer */}
      <div className="mt-4 p-4 rounded-2xl bg-gradient-to-r from-blue-600/10 via-indigo-600/10 to-transparent border border-blue-500/30 flex items-center justify-between gap-3 flex-wrap shadow-sm">
        <div className="min-w-0">
          <div className="text-[10.5px] font-bold text-[var(--label-3)]">طرح فعال جهت پرداخت و ثبت:</div>
          <div className="text-[14px] font-black text-[var(--label)] truncate flex items-center gap-2 mt-0.5">
            <span>{selectedPlan.name}</span>
            <span className="text-blue-600 dark:text-blue-400 tabular-nums">({formatToman(selectedPlan.price)})</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onSelectPlan?.(selectedPlan)}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-[12px] font-black shadow-lg shadow-blue-600/25 active:scale-95 transition-all cursor-pointer flex items-center gap-2"
        >
          <Icon name="creditCard" size={16} />
          <span>ثبت سفارش و فعال‌سازی این طرح</span>
        </button>
      </div>
    </Section>
  )
}
