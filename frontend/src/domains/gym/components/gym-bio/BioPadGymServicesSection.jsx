import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { Section } from '../gym-profile/Section.jsx'
import { DEFAULT_CONTRACT_SERVICES, withCoverage } from './services-data.js'

/* ==========================================================================
   BioPad Gym Services Ecosystem Component
   What services BioPad delivers to the gym, coaches, and members
   ========================================================================== */
export function BioPadGymServicesSection({ gym = {} }) {
  const [activeTab, setActiveTab] = useState('members')

  const coveredServices = Array.isArray(gym?.contractServices) ? gym.contractServices : DEFAULT_CONTRACT_SERVICES

  const contractTier = gym?.contractTier || 'standard'

  const servicesData = withCoverage(coveredServices)

  const tabs = [
    { key: 'members', label: 'برای ورزشکاران و اعضا', icon: 'personCircle', count: `${toPersianDigits(servicesData.members.filter(s => s.isCovered).length)} خدمت فعال` },
    { key: 'coaches', label: 'برای مربیان سالن', icon: 'award', count: `${toPersianDigits(servicesData.coaches.filter(s => s.isCovered).length)} ابزار تخصصی` },
    { key: 'gym', label: 'برای مدیریت باشگاه', icon: 'building', count: `${toPersianDigits(servicesData.gym.filter(s => s.isCovered).length)} زیرساخت` },
  ]

  const items = servicesData[activeTab] || []

  return (
    <Section
      icon="shieldCheck"
      title="خدمات هوشمند بیوپاد در این مجموعه"
      hint="یکپارچه‌سازی سخت‌افزاری و نرم‌افزاری برای ورزشکار، مربی و باشگاه"
      tone="blue"
    >
      {/* Target Audience Segmented Control */}
      <div className="relative p-1.5 rounded-2xl bg-[var(--surface-2)]/90 backdrop-blur-md border border-[var(--sep)] shadow-inner flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {tabs.map(tab => {
          const isActive = activeTab === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`relative flex-1 min-w-[120px] sm:min-w-0 py-2.5 px-3 rounded-xl text-center flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25 font-black text-[11.5px]'
                  : 'text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface)]/50 font-bold text-[11px]'
              }`}
            >
              <Icon name={tab.icon} size={14} className={isActive ? 'text-white' : 'text-[var(--label-3)]'} />
              <span className="truncate">{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* Services Grid with Visual Glow Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3.5">
        {items.map((svc, i) => (
          <div
            key={i}
            className={`group relative p-4 rounded-2xl border transition-all duration-200 flex flex-col justify-between gap-3 overflow-hidden ${
              svc.isCovered
                ? 'bg-[var(--surface-2)]/85 hover:bg-[var(--surface-2)] border-[var(--sep)] hover:border-blue-500/40 shadow-xs hover:shadow-lg hover:-translate-y-0.5'
                : 'bg-[var(--surface-2)]/40 border-[var(--sep)]/60 opacity-60'
            }`}
          >
            {svc.isCovered && (
              <span className={`pointer-events-none absolute -top-12 -end-12 w-32 h-32 rounded-full bg-gradient-to-br ${svc.glow} blur-2xl group-hover:scale-125 transition-transform duration-500`} />
            )}
            <div className="relative flex items-start justify-between gap-2.5">
              <div className="flex items-center gap-3 min-w-0">
                <span className={`w-10 h-10 rounded-2xl border flex items-center justify-center shrink-0 transition-all ${
                  svc.isCovered
                    ? 'bg-[var(--surface)] text-blue-600 dark:text-blue-400 border-[var(--sep)] shadow-xs group-hover:border-blue-500/40 group-hover:scale-105'
                    : 'bg-[var(--surface-3)] text-[var(--label-3)] border-[var(--sep)]/50'
                }`}>
                  <Icon name={svc.icon} size={18} />
                </span>
                <div className="min-w-0">
                  <h4 className="text-[13px] font-black text-[var(--label)] m-0 leading-tight truncate">
                    {svc.title}
                  </h4>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className={`inline-block text-[9.5px] font-black px-2 py-0.5 rounded-full border ${
                      svc.isCovered ? svc.badgeColor : 'bg-[var(--surface-3)] text-[var(--label-3)] border-[var(--sep)]'
                    }`}>
                      {svc.badge}
                    </span>
                    <span className={`text-[8.5px] font-bold px-1.5 py-0.5 rounded-md ${
                      svc.isCovered ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-[var(--surface-3)] text-[var(--label-3)]'
                    }`}>
                      {svc.isCovered ? 'تحت پوشش قرارداد' : 'در دسترس در پلن Pro'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <p className="relative text-[11px] text-[var(--label-2)] leading-relaxed m-0 font-medium">
              {svc.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Network Verification Tag with Live Pulse */}
      <div className="mt-3.5 p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/[0.12] via-blue-500/[0.08] to-transparent border border-emerald-500/30 flex items-center justify-between gap-3 flex-wrap shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <span className="relative flex h-3 w-3 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 shadow-sm shadow-emerald-500/50" />
          </span>
          <div className="min-w-0">
            <div className="text-[11.5px] font-black text-[var(--label)] flex items-center gap-1.5">
              <span>زیرساخت متصل BioPad Connected</span>
              <Icon name="shieldCheck" size={13} className="text-emerald-500 shrink-0" />
            </div>
            <div className="text-[10px] text-[var(--label-3)] font-medium truncate mt-0.5">
              گیت‌های ضدجعل، اپلیکیشن یکپارچه ورزشکار و پنل پایش زنده سالن
            </div>
          </div>
        </div>
        <span className="text-[10px] font-black text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 rounded-full shrink-0">
          فعال در سالن
        </span>
      </div>
    </Section>
  )
}
