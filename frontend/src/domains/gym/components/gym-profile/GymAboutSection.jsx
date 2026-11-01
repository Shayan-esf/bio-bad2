import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { Section } from './Section.jsx'

export function GymAboutSection({ gym = {} }) {
  const managerName = gym.managerName || ''
  const description = gym.description || ''
  const contractUntil = gym.contractUntil || ''
  const establishedYear = gym.establishedYear || gym.established || ''
  const hallArea = gym.hallArea || gym.area || ''
  const managerQuote = gym.managerQuote || gym.managerBio || ''

  const highlights = [
    {
      icon: 'clock',
      title: establishedYear ? `تأسیس ${toPersianDigits(establishedYear)}` : 'سابقه معتبر',
      sub: 'فعالیت مستمر و رسمی',
      tone: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20',
    },
    {
      icon: 'sparkles',
      title: hallArea ? `${toPersianDigits(hallArea)} مترمربع سالن` : 'فضای تخصصی و استاندارد',
      sub: 'تهویه و زون‌های مجزا',
      tone: 'text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20',
    },
    {
      icon: 'shieldCheck',
      title: gym.licensed ? 'دارای پروانه رسمی وزارت ورزش' : 'عضو رسمی شبکه بیوپاد',
      sub: 'استاندارد ایمنی و نظارت',
      tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    },
    {
      icon: 'users',
      title: `${toPersianDigits(gym.hallCapacity || 85)} نفر ظرفیت`,
      sub: 'مانیتورینگ بلادرنگ تراکم',
      tone: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
    },
  ]

  return (
    <Section
      icon="note"
      title="درباره مجموعه"
      hint={managerName ? `مدیریت: ${managerName}` : undefined}
      tone="blue"
    >
      <div className="space-y-3">
        {/* Structured Highlights Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {highlights.map((h, i) => (
            <div
              key={i}
              className={`p-2.5 rounded-2xl border flex flex-col justify-between gap-1 shadow-2xs ${h.tone}`}
            >
              <div className="flex items-center gap-1.5">
                <Icon name={h.icon} size={14} className="shrink-0" />
                <span className="text-[11px] font-black truncate">{h.title}</span>
              </div>
              <span className="text-[9.5px] opacity-80 font-medium truncate">{h.sub}</span>
            </div>
          ))}
        </div>

        {/* Main Description Body */}
        {description && (
          <div className="p-3.5 rounded-2xl bg-[var(--surface-2)]/70 border border-[var(--sep)]">
            <p className="text-[12.5px] sm:text-sm text-[var(--label)] leading-7 font-medium m-0 text-justify">
              {description}
            </p>
          </div>
        )}

        {/* Manager Note Card */}
        {managerName && (
          <div className="p-3 rounded-2xl bg-gradient-to-r from-blue-500/[0.08] via-[var(--surface-2)] to-transparent border border-blue-500/20 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Icon name="person" size={17} />
              </span>
              <div className="min-w-0">
                <div className="text-[12px] font-black text-[var(--label)] truncate">
                  مدیریت: {managerName}
                </div>
                <div className="text-[10px] text-[var(--label-3)] font-medium truncate mt-0.5">
                  {managerQuote || 'نظارت مستقیم بر کیفیت آموزش، بهداشت و تجهیزات سالن'}
                </div>
              </div>
            </div>

            {contractUntil && (
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 rounded-full shrink-0">
                <Icon name="checkCircle" size={12} />
                قرارداد فعال با بیوپاد تا {contractUntil}
              </span>
            )}
          </div>
        )}
      </div>
    </Section>
  )
}
