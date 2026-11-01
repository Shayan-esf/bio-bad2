import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { Section } from './Section.jsx'

export function CoachHonorsShowcase({ honors = [], certificates = [], isFa = true }) {
  const allHonors = [
    ...honors,
    ...certificates.map(c => ({
      id: c.id || c.title,
      title: c.title,
      issuer: c.issuer,
      year: c.year,
      type: 'certified',
      rank: isFa ? 'مدرک رسمی' : 'Certified',
    })),
  ]

  if (!allHonors.length) return null

  const typeConfig = {
    gold_medal: {
      tone: 'border-amber-500/40 bg-gradient-to-br from-amber-500/15 via-[var(--surface-2)] to-transparent',
      iconBg: 'bg-amber-500/20 text-amber-500',
      icon: 'medal',
      label: isFa ? 'مدال طلا' : 'Gold Medal',
    },
    silver_medal: {
      tone: 'border-slate-400/40 bg-gradient-to-br from-slate-400/15 via-[var(--surface-2)] to-transparent',
      iconBg: 'bg-slate-400/20 text-slate-300',
      icon: 'medal',
      label: isFa ? 'مدال نقره' : 'Silver Medal',
    },
    bronze_medal: {
      tone: 'border-orange-600/40 bg-gradient-to-br from-orange-600/15 via-[var(--surface-2)] to-transparent',
      iconBg: 'bg-orange-600/20 text-orange-400',
      icon: 'medal',
      label: isFa ? 'مدال برنز' : 'Bronze Medal',
    },
    trophy: {
      tone: 'border-purple-500/40 bg-gradient-to-br from-purple-500/15 via-[var(--surface-2)] to-transparent',
      iconBg: 'bg-purple-500/20 text-purple-400',
      icon: 'trophy',
      label: isFa ? 'تندیس و کاپ' : 'Trophy',
    },
    certified: {
      tone: 'border-emerald-500/40 bg-gradient-to-br from-emerald-500/15 via-[var(--surface-2)] to-transparent',
      iconBg: 'bg-emerald-500/20 text-emerald-400',
      icon: 'shieldCheck',
      label: isFa ? 'گواهی رسمی' : 'Accredited',
    },
    federation: {
      tone: 'border-sky-500/40 bg-gradient-to-br from-sky-500/15 via-[var(--surface-2)] to-transparent',
      iconBg: 'bg-sky-500/20 text-sky-400',
      icon: 'shield',
      label: isFa ? 'حکم فدراسیون' : 'Federation',
    },
  }

  return (
    <Section
      icon="trophy"
      title={isFa ? 'ویترین افتخارات و مدارک قهرمانی' : 'Honors & Achievements'}
      hint={isFa ? `${toPersianDigits(allHonors.length)} دستاورد و افتخار ثبت‌شده و تاییدشده` : `${allHonors.length} verified achievements`}
      tone="amber"
    >
      <div className="space-y-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {allHonors.map((item, index) => {
            const conf = typeConfig[item.type] || typeConfig.gold_medal
            return (
              <div
                key={item.id || `${item.title}-${index}`}
                className={`relative p-3 rounded-2xl border transition-all ${conf.tone}`}
              >
                <div className="flex items-start gap-2.5">
                  <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${conf.iconBg} shadow-xs`}>
                    <Icon name={conf.icon} size={18} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[9.5px] font-black px-2 py-0.5 rounded-full bg-[var(--surface-3)] text-[var(--label)] border border-[var(--sep)] truncate">
                        {item.rank || conf.label}
                      </span>
                      {item.year && (
                        <span className="text-[10px] font-bold text-[var(--label-3)] shrink-0">
                          {toPersianDigits(item.year)}
                        </span>
                      )}
                    </div>
                    <div className="text-[12px] font-black text-[var(--label)] mt-1.5 leading-snug">
                      {item.title}
                    </div>
                    {item.issuer && (
                      <div className="text-[10px] text-[var(--label-3)] font-medium mt-1 flex items-center gap-1 truncate">
                        <Icon name="shield" size={11} className="shrink-0 text-amber-500" />
                        <span className="truncate">{item.issuer}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Official verification banner */}
        <div className="p-3 rounded-2xl bg-emerald-500/[0.08] border border-emerald-500/25 flex items-center justify-between gap-2.5 flex-wrap">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
              <Icon name="checkCircle" size={14} />
            </span>
            <div className="min-w-0">
              <div className="text-[11px] font-black text-emerald-700 dark:text-emerald-300">
                {isFa ? 'صحت‌سنجی رسمی مدارک و احکام' : 'Verified credentials'}
              </div>
              <div className="text-[9.5px] text-[var(--label-2)] mt-0.5">
                {isFa ? 'تمامی افتخارات و احکام این مربی توسط واحد بازرسی و نظارت بیوپاد استعلام گردیده است.' : 'All titles and certifications have been verified by BioPad compliance.'}
              </div>
            </div>
          </div>
          <span className="text-[9.5px] font-black px-2.5 py-1 rounded-full bg-emerald-500 text-stone-950 shrink-0">
            {isFa ? 'استعلام معتبر' : 'Verified'}
          </span>
        </div>
      </div>
    </Section>
  )
}
