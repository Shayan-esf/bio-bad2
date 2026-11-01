import Icon from '@shared/ui/Icon.jsx'
import { getCoachSocialsList } from './coach-socials.js'
import { Section } from './Section.jsx'

export function CoachSocialShowcase({ coach, isFa = true, toast }) {
  if (!coach) return null
  const socials = getCoachSocialsList(coach, isFa)
  if (!socials.length) return null

  const handleCopy = (handle, platform) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(handle)
      toast?.(isFa ? `آیدی ${platform} کپی شد: ${handle}` : `Copied ${platform} handle`)
    }
  }

  return (
    <Section
      icon="link"
      title={isFa ? 'ویترین شبکه‌های اجتماعی مربی' : 'Social Channels'}
      hint={isFa ? 'ارتباط مستقیم، محتوای آموزشی روزانه و نمونه شاگردان' : 'Direct contact & video tutorials'}
      tone="sky"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {socials.map(s => (
          <div
            key={s.key}
            className={`p-3 rounded-2xl border transition-all ${s.accent} flex flex-col justify-between gap-3`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[var(--surface-3)] flex items-center justify-center shrink-0 border border-[var(--sep)]">
                  <Icon name={s.icon} size={18} />
                </span>
                <div className="min-w-0">
                  <div className="text-[12px] font-black text-[var(--label)] truncate flex items-center gap-1.5">
                    <span>{s.platform}</span>
                    <Icon name="checkCircle" size={11} className="text-emerald-500 shrink-0" />
                  </div>
                  <div className="text-[10.5px] font-bold text-[var(--label-2)] mt-0.5 truncate font-mono" dir="ltr">
                    {s.handle}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(s.handle, s.platform)}
                title={isFa ? 'کپی آیدی' : 'Copy'}
                className="w-7 h-7 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-[var(--label-2)] flex items-center justify-center cursor-pointer hover:bg-[var(--surface-3)] active:scale-95 transition-all shrink-0"
              >
                <Icon name="bookmark" size={12} />
              </button>
            </div>
            <div className="text-[10px] text-[var(--label-3)] font-medium leading-relaxed">
              {s.hint}
            </div>
            <a
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`w-full py-2 px-3 rounded-xl text-[11px] font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-[0.98] transition-all ${s.btnTone}`}
            >
              <span>{s.actionLabel}</span>
              <Icon name="arrowUp" size={11} className="rotate-45" />
            </a>
          </div>
        ))}
      </div>
    </Section>
  )
}
