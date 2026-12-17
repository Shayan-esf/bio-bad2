import { useState } from 'react'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CardHeader from '@shared/ui/CardHeader.jsx'
import { CYCLE_RED_FLAGS } from '../../lib/womens/womens-model.js'

/**
 * CycleRedFlagsCard
 * Critical medical caution checklist and clinical consultation guide.
 */
export default function CycleRedFlagsCard() {
  const isFa = baseLang(getLang()) === 'fa'
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="rounded-[22px] bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-white/5 p-3.5 text-start mb-4 transition-all">
      <button
        type="button"
        onClick={() => setIsOpen((p) => !p)}
        className="w-full text-start cursor-pointer"
      >
        <CardHeader
          title={isFa ? 'کِی باید به پزشک مراجعه کنی؟' : 'When to see a doctor?'}
          icon="alertCircle"
          tone="rose"
          showOpen={false}
          className="mb-0!"
          actions={
            <div className="text-slate-400">
              <Icon name={isOpen ? 'chevronUp' : 'chevronDown'} size={15} />
            </div>
          }
        />
      </button>

      {isOpen && (
        <div className="pt-3 mt-2 border-t border-slate-200/60 dark:border-white/5 space-y-2.5">
          <p className="text-[10.5px] font-medium text-slate-600 dark:text-slate-300 leading-relaxed m-0 bg-rose-50/50 dark:bg-rose-950/20 p-2.5 rounded-xl border border-rose-100 dark:border-rose-900/30">
            {isFa
              ? 'درد شدید قاعدگی «طبیعی» نیست که باید به تنهایی تحملش کرد. اگر یک یا چند مورد از این علائم را تجربه می‌کنی، حتماً با متخصص زنان مشورت کن:'
              : 'Severe pain is not normal. If experiencing any of these red flags, consider clinical consultation:'}
          </p>

          <div className="space-y-2">
            {CYCLE_RED_FLAGS.map((flag) => (
              <div key={flag.id} className="flex items-start gap-2.5 text-start">
                <div className="mt-0.5 text-rose-500 shrink-0">
                  <Icon name={flag.icon} size={13} />
                </div>
                <span className="text-[11px] font-medium text-[#0A090A] dark:text-slate-200 leading-snug">
                  {flag.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
