import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'

/* ==========================================================================
   Gym Promotions and Exclusive BioPad Perks (Voucher Ticket Aesthetic)
   ========================================================================== */
export function GymPromotionsCard({ gymName, promotions }) {
  const [copiedIndex, setCopiedIndex] = useState(null)

  const defaultPerks = [
    { icon: 'tag', label: '۱۵٪ تخفیف شهریه ماه اول', sub: 'کد تخفیف اختصاصی اعضای بیوپاد', tone: 'text-amber-500' },
    { icon: 'sparkles', label: 'آنالیز بیومکانیک و پاسچر رایگان', sub: 'یک جلسه اسکن با هوش مصنوعی', tone: 'text-emerald-500' },
    { icon: 'creditCard', label: 'صدور کارت دیجیتال بدون کارمزد', sub: 'تحویل آنی روی گوشی شما', tone: 'text-blue-500' },
  ]

  const perks = Array.isArray(promotions) && promotions.length > 0 ? promotions : defaultPerks

  return (
    <section className="relative rounded-3xl overflow-hidden border border-amber-500/35 bg-gradient-to-br from-amber-500/15 via-[var(--surface)] to-orange-500/10 p-4 sm:p-5 shadow-sm">
      <span className="pointer-events-none absolute -top-14 -end-10 w-48 h-48 rounded-full bg-amber-500/20 blur-3xl" />
      <span className="pointer-events-none absolute -bottom-10 -start-10 w-36 h-36 rounded-full bg-orange-500/15 blur-2xl" />

      {/* Ticket Header */}
      <div className="relative flex items-center justify-between gap-3 flex-wrap pb-3.5 border-b border-dashed border-amber-500/30">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-amber-500/30">
            <Icon name="gift" size={20} />
          </span>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-black text-amber-600 dark:text-amber-400 tracking-wider uppercase">VOUCHER PASS</span>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              <span className="text-[10px] font-bold text-[var(--label-3)]">پیشنهاد اختصاصی اعضا</span>
            </div>
            <h3 className="text-[15px] font-black text-[var(--label)] m-0 mt-0.5">
              مزایای عضویت بیوپاد در {gymName || 'این باشگاه'}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-black text-amber-700 dark:text-amber-300 bg-amber-500/15 border border-amber-500/30 px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-2xs">
            <Icon name="award" size={13} className="text-amber-500" />
            <span>تخفیف و امتیاز ویژه</span>
          </span>
        </div>
      </div>

      {/* Ticket Perks Bento */}
      <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-3.5">
        {perks.map((p, idx) => (
          <div
            key={idx}
            className="flex items-start gap-3 p-3 rounded-2xl bg-[var(--surface)]/80 backdrop-blur-sm border border-white/10 shadow-xs hover:border-amber-500/30 transition-all"
          >
            <span className={`w-8 h-8 rounded-xl bg-amber-500/12 ${p.tone || 'text-amber-500'} flex items-center justify-center shrink-0 border border-amber-500/20 shadow-2xs`}>
              <Icon name={p.icon || 'gift'} size={15} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[12px] font-black text-[var(--label)] truncate">{p.label}</div>
              <div className="text-[10px] text-[var(--label-3)] font-medium truncate mt-0.5">{p.sub}</div>
              {p.code && (
                <button
                  type="button"
                  onClick={async () => {
                    if (navigator.clipboard?.writeText) {
                      await navigator.clipboard.writeText(p.code)
                      setCopiedIndex(idx)
                      setTimeout(() => setCopiedIndex(null), 2000)
                    }
                  }}
                  className="mt-1.5 inline-flex items-center gap-1 text-[9px] font-black px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 cursor-pointer hover:bg-amber-500/25 transition-colors"
                >
                  <Icon name={copiedIndex === idx ? 'check' : 'tag'} size={10} />
                  <span>{copiedIndex === idx ? 'کپی شد' : `کد: ${p.code}`}</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
