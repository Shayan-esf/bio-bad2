import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { Section, getCoachSocialsList } from '@domains/coaching/features/profile/CoachProfileSections.jsx'

export function CoachProfileContact({ isFa, coach }) {
  return <>
        {/* Direct Contact & Social Channels Hub */}
        {(coach.email || coach.phone || getCoachSocialsList(coach, isFa).length > 0) && (
          <Section
            icon="envelope"
            title={isFa ? 'ارتباط مستقیم با مربی' : 'Direct contact & channels'}
            hint={isFa ? 'ایمیل، شماره تماس و پیام‌رسان‌های فعال جهت پاسخگویی' : 'Direct email, phone and active messaging'}
            tone="amber"
          >
            <div className="space-y-3">
              {/* Primary Email & Phone Contacts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {coach.email && (
                  <a
                    href={`mailto:${coach.email}`}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] hover:border-amber-500/40 transition-colors"
                  >
                    <span className="w-8 h-8 rounded-lg bg-amber-500/12 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
                      <Icon name="envelope" size={14} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[9.5px] text-[var(--label-3)] font-bold">{isFa ? 'ایمیل مربی' : 'Coach email'}</div>
                      <div className="text-[11.5px] font-black text-[var(--label)] truncate" style={{ unicodeBidi: 'isolate' }}>
                        {coach.email}
                      </div>
                    </div>
                    <Icon name="arrowUp" size={11} className="rotate-45 text-[var(--label-3)] shrink-0" />
                  </a>
                )}

                {coach.phone && (
                  <a
                    href={`tel:${coach.phone}`}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] hover:border-emerald-500/40 transition-colors"
                  >
                    <span className="w-8 h-8 rounded-lg bg-emerald-500/12 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
                      <Icon name="phone" size={14} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[9.5px] text-[var(--label-3)] font-bold">{isFa ? 'تماس مستقیم / تلفن' : 'Phone'}</div>
                      <div className="text-[11.5px] font-black text-[var(--label)] truncate font-mono" dir="ltr">
                        {toPersianDigits(coach.phone)}
                      </div>
                    </div>
                    <Icon name="arrowUp" size={11} className="rotate-45 text-[var(--label-3)] shrink-0" />
                  </a>
                )}
              </div>

              {/* Direct Messaging and Social Media Quick Access */}
              {getCoachSocialsList(coach, isFa).length > 0 && (
                <div className="pt-2.5 border-t border-[var(--sep)] space-y-2">
                  <div className="text-[10.5px] font-bold text-[var(--label-2)] flex items-center gap-1.5">
                    <Icon name="link" size={12} className="text-amber-500" />
                    <span>{isFa ? 'شبکه‌های اجتماعی و پیام‌رسان‌های مربی:' : 'Social media & messaging channels:'}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {getCoachSocialsList(coach, isFa).map(s => (
                      <a
                        key={s.key}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 p-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] hover:border-amber-500/50 hover:bg-[var(--surface-3)] transition-all group"
                      >
                        <span className="w-7 h-7 rounded-lg bg-[var(--surface)] flex items-center justify-center shrink-0 border border-[var(--sep)] text-[var(--label)]">
                          <Icon name={s.icon} size={14} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-[10px] font-black text-[var(--label)] truncate">{s.platform}</div>
                          <div className="text-[9px] text-[var(--label-3)] truncate font-mono" dir="ltr">{s.handle}</div>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Section>
        )}
  </>
}