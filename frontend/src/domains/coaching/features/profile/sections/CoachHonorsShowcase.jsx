import { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { Section } from './Section.jsx'

export function CoachHonorsShowcase({ honors = [], certificates = [], isFa = true }) {
  const [expanded, setExpanded] = useState(false)
  const INITIAL_LIMIT = 3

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

  const hasMore = allHonors.length > INITIAL_LIMIT
  const visibleHonors = expanded || !hasMore ? allHonors : allHonors.slice(0, INITIAL_LIMIT)

  return (
    <Section
      icon="trophy"
      title={isFa ? 'ویترین افتخارات و مدارک قهرمانی' : 'Honors & Achievements'}
      hint={isFa ? `${toPersianDigits(allHonors.length)} دستاورد و افتخار ثبت‌شده و تاییدشده` : `${allHonors.length} verified achievements`}
      tone="amber"
    >
      <div className="space-y-3 sm:space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {visibleHonors.map((item, index) => {
            const conf = typeConfig[item.type] || typeConfig.gold_medal
            const isLastOdd = visibleHonors.length % 2 === 1 && index === visibleHonors.length - 1
            return (
              <div
                key={item.id || `${item.title}-${index}`}
                className={`relative p-4 sm:p-4.5 rounded-2xl sm:rounded-3xl border transition-all ${conf.tone} ${
                  isLastOdd ? 'sm:col-span-2' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2 min-w-0 flex-wrap">
                    <span className="text-[10.5px] sm:text-[11px] font-black px-2.5 py-1 rounded-full bg-[var(--surface-3)] text-[var(--label)] border border-[var(--sep)] shadow-2xs shrink-0">
                      {item.rank || conf.label}
                    </span>
                    {item.year && (
                      <span className="text-[10.5px] sm:text-[11px] font-bold text-[var(--label-3)] bg-[var(--surface)]/80 dark:bg-black/20 px-2 py-0.5 rounded-lg border border-[var(--sep)] shrink-0">
                        {toPersianDigits(item.year)}
                      </span>
                    )}
                  </div>
                  <span className={`w-9.5 h-9.5 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 ${conf.iconBg} shadow-xs`}>
                    <Icon name={conf.icon} size={19} />
                  </span>
                </div>

                <div className="mt-3 sm:mt-3.5">
                  <h4 className="text-[13px] sm:text-sm font-black text-[var(--label)] leading-relaxed m-0">
                    {item.title}
                  </h4>
                  {item.issuer && (
                    <div className="text-[11px] text-[var(--label-3)] font-medium mt-2 flex items-center gap-1.5 leading-normal">
                      <Icon name="shield" size={12} className="shrink-0 text-amber-500" />
                      <span className="break-words line-clamp-2">{item.issuer}</span>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Show More / Show Less Toggle Button */}
        {hasMore && (
          <button
            type="button"
            onClick={() => setExpanded(prev => !prev)}
            className="w-full py-2.5 px-4 rounded-xl sm:rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--sep)] text-xs font-bold text-[var(--label)] flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.99]"
          >
            <span>
              {expanded
                ? (isFa ? 'نمایش کمتر' : 'Show less')
                : (isFa
                    ? `مشاهده بیشتر (${toPersianDigits(allHonors.length - INITIAL_LIMIT)} مورد دیگر)`
                    : `Show more (${allHonors.length - INITIAL_LIMIT} more)`)}
            </span>
            <Icon
              name={expanded ? 'chevronUp' : 'chevronDown'}
              size={13}
              className="text-amber-500"
            />
          </button>
        )}

      
      </div>
    </Section>
  )
}
