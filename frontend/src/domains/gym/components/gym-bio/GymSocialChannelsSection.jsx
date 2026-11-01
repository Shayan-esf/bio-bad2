import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { Section } from '../gym-profile/Section.jsx'
import { cleanHandle, toAsciiDigits, withProtocol } from './helpers.js'

/* ==========================================================================
   Gym Social Networks & Direct Communication Channels (Minimal & Clean)
   ========================================================================== */
export function GymSocialChannelsSection({ gym = {} }) {
  const phone = gym.phone || ''
  const mobile = gym.mobile || ''
  const instagram = gym.instagram || ''
  const telegram = gym.telegram || ''
  const website = gym.website || ''
  const cleanPhone = toAsciiDigits(mobile || phone)

  const channels = [
    {
      key: 'instagram',
      name: 'اینستاگرام رسمی',
      handle: instagram ? `@${cleanHandle(instagram)}` : '@biopad_gyms',
      icon: 'instagram',
      href: instagram
        ? (instagram.startsWith('http') ? instagram : `https://instagram.com/${cleanHandle(instagram)}`)
        : `https://instagram.com/biopad_gyms`,
      tone: 'text-pink-600 dark:text-pink-400 bg-pink-500/[0.06] border-pink-500/20 hover:border-pink-500/50',
      iconBg: 'bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white',
    },
    {
      key: 'telegram',
      name: 'کانال تلگرام',
      handle: telegram ? `@${cleanHandle(telegram)}` : '@biopad_support',
      icon: 'telegram',
      href: telegram
        ? (telegram.startsWith('http') ? telegram : `https://t.me/${cleanHandle(telegram)}`)
        : `https://t.me/biopad_support`,
      tone: 'text-sky-600 dark:text-sky-400 bg-sky-500/[0.06] border-sky-500/20 hover:border-sky-500/50',
      iconBg: 'bg-sky-500 text-white',
    },
    {
      key: 'whatsapp',
      name: 'پشتیبانی واتساپ',
      handle: cleanPhone ? toPersianDigits(cleanPhone) : '۰۹۱۲۱۱۱۰۰۹۹',
      icon: 'whatsapp',
      href: cleanPhone
        ? `https://wa.me/98${cleanPhone.replace(/^0/, '')}`
        : 'https://wa.me/989121110099',
      tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/[0.06] border-emerald-500/20 hover:border-emerald-500/50',
      iconBg: 'bg-emerald-500 text-white',
    },
    {
      key: 'website',
      name: 'وب‌سایت رسمی',
      handle: website ? website.replace(/^https?:\/\//i, '').replace(/\/$/, '') : 'biopad.ir',
      icon: 'globe',
      href: website ? withProtocol(website) : 'https://biopad.ir',
      tone: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/[0.06] border-indigo-500/20 hover:border-indigo-500/50',
      iconBg: 'bg-indigo-600 text-white',
    },
  ]

  return (
    <Section
      icon="globe"
      title="شبکه‌های اجتماعی و کانال‌های ارتباطی"
      hint="راه‌های ارتباط مستقیم و اطلاع‌رسانی"
      tone="sky"
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {channels.map(ch => (
          <a
            key={ch.key}
            href={ch.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${ch.name} - ${ch.handle}`}
            className={`group p-2.5 rounded-2xl border bg-[var(--surface-2)]/90 hover:bg-[var(--surface-2)] flex items-center justify-between gap-2 transition-all duration-200 cursor-pointer shadow-xs hover:-translate-y-0.5 ${ch.tone}`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${ch.iconBg} group-hover:scale-105 transition-transform`}>
                <Icon name={ch.icon} size={15} />
              </span>
              <div className="min-w-0">
                <div className="text-[11.5px] font-black text-[var(--label)] truncate leading-tight">
                  {ch.name}
                </div>
                <div className="text-[10px] text-[var(--label-3)] font-mono truncate ltr-text text-start mt-0.5">
                  {ch.handle}
                </div>
              </div>
            </div>
            <Icon
              name="arrowUpRight"
              size={12}
              className="text-[var(--label-3)] group-hover:text-[var(--label)] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </a>
        ))}
      </div>
    </Section>
  )
}
