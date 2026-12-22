import { t } from '@shared/lib/i18n/i18n.js'
import { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import CoachGalleryBento from '@domains/coaching/components/CoachGalleryBento.jsx'
import {
  CoachHonorsShowcase,
  CoachAboutStructuredShowcase,
  Section,
} from '@domains/coaching/features/profile/CoachProfileSections.jsx'

export function CoachProfileStats({ isFa, activeTrainees, onlineTrainees = 0, capacity, capacityFull, freeSeats, usedPct, stats, gallery, coach, certificates, category, services = [] }) {
  const [servicesExpanded, setServicesExpanded] = useState(false)
  const INITIAL_SERVICES_LIMIT = 3
  const hasMoreServices = services.length > INITIAL_SERVICES_LIMIT
  const visibleServices = servicesExpanded || !hasMoreServices ? services : services.slice(0, INITIAL_SERVICES_LIMIT)
  const hasRemote = Number(onlineTrainees) > 0
  const hasCapacity = Number(capacity) > 0
  const statsGridCols = stats.length <= 1
    ? 'grid-cols-1'
    : stats.length === 2
    ? 'grid-cols-2'
    : stats.length === 3
    ? 'grid-cols-2 sm:grid-cols-3'
    : 'grid-cols-2 sm:grid-cols-4'

  return <>
        {/* Remote & Virtual Trainees Spotlight & Capacity */}
        {(hasRemote || hasCapacity || stats.length > 0) && (
        <div className="rounded-2xl sm:rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs overflow-hidden">
          {(hasRemote || hasCapacity) && (
          <div className="p-3 sm:p-5">
            <div className="flex items-start justify-between gap-2.5">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[10.5px] sm:text-[11px] font-bold text-amber-600 dark:text-amber-400">
                  <Icon name={hasRemote ? 'sparkles' : 'users'} size={13} className="shrink-0" />
                  <span>
                    {hasRemote
                      ? (t("Remote & Virtual Coaching Trainees"))
                      : (t("Dedicated coaching intake"))}
                  </span>
                </div>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-2xl sm:text-3xl font-black text-[var(--label)] tabular-nums">
                    {hasRemote ? `+${toPersianDigits(onlineTrainees)}` : toPersianDigits(capacity)}
                  </span>
                  <span className="text-[11px] sm:text-xs font-bold text-[var(--label-3)]">
                    {hasRemote
                      ? (t("active athletes"))
                      : (t("seats available in total"))}
                  </span>
                </div>
              </div>

              {hasRemote && (
                <span className="shrink-0 text-[10px] font-black px-2.5 py-1 rounded-full bg-emerald-500/12 text-emerald-600 dark:text-emerald-300 inline-flex items-center gap-1">
                  <Icon name="checkCircle" size={11} />
                  {t("AI Coach Ready")}
                </span>
              )}
            </div>

            {hasRemote && (
              <p className="mt-1.5 text-[11px] sm:text-xs text-[var(--label-2)] leading-relaxed m-0 font-medium">
                {isFa
                  ? 'ورزشکارانی که از طراحی برنامه آنلاین، پایش هوشمند بیومتریک و همراهی مربی مجازی بیوپاد با متد اختصاصی این استاد استفاده کرده‌اند.'
                  : 'Athletes trained through remote customized programming, biometric sync, and AI virtual coaching.'}
              </p>
            )}

            {/* Dedicated Remote Intake progress bar — shown only when capacity is actually defined */}
            {hasCapacity && (
              <div className="mt-3 pt-2.5 border-t border-[var(--sep)]/70">
                <div className="flex items-center justify-between text-[10.5px] font-bold text-[var(--label-3)]">
                  <span>{t("1-on-1 Remote Intake")}</span>
                  <span className="text-[var(--label)] tabular-nums">
                    {toPersianDigits(activeTrainees)} / {toPersianDigits(capacity)} {t("seats")}
                    <span className={`ms-1.5 ${capacityFull ? 'text-rose-600 dark:text-rose-400' : 'text-amber-600 dark:text-amber-400'}`}>
                      ({capacityFull ? (t("Full")) : (isFa ? `${toPersianDigits(freeSeats)} جای خالی` : `${freeSeats} open`)})
                    </span>
                  </span>
                </div>
                <div
                  className="mt-1.5 h-1.5 sm:h-2 rounded-full bg-[var(--surface-3)] overflow-hidden"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={capacity}
                  aria-valuenow={Math.min(activeTrainees, capacity)}
                  aria-label={t("Online Capacity used")}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      capacityFull
                        ? 'bg-gradient-to-r from-rose-500 to-amber-500'
                        : 'bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500'
                    }`}
                    style={{ width: `${usedPct}%` }}
                  />
                </div>
              </div>
            )}
          </div>
          )}

          {stats.length > 0 && (
          <div className={`grid ${statsGridCols} ${(hasRemote || hasCapacity) ? 'border-t border-[var(--sep)]' : ''} bg-[var(--surface-2)]/40`}>
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className={`px-1.5 py-2.5 sm:py-3 flex flex-col items-center text-center gap-1 min-w-0 ${index % 2 !== 0 ? 'border-s border-[var(--sep)]' : ''} sm:border-s sm:first:border-s-0`}
              >
                <span className="w-7 h-7 rounded-lg bg-amber-500/12 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
                  <Icon name={stat.icon} size={14} />
                </span>
                <div className="text-[11px] sm:text-[12px] font-black text-[var(--label)] leading-none tabular-nums">
                  {stat.value}
                </div>
                <div className="text-[9px] sm:text-[9.5px] text-[var(--label-3)] font-bold leading-tight">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
          )}
        </div>
        )}

        {/* Bento gallery — the coach's own portrait leads the grid */}
        {gallery.length > 0 && (
          <Section
            icon="image"
            title={t("Coach gallery")}
            hint={isFa ? `${toPersianDigits(gallery.length)} تصویر از تمرین و شاگردان` : `${gallery.length} training photos`}
          >
            <CoachGalleryBento images={gallery} isFa={isFa} />
          </Section>
        )}

        {/* About — the coach's own introduction & structured cards */}
        {(coach.bio || coach.aboutStructured) && (
          <div id="coach-about" className="scroll-mt-16">
            <Section
              icon="note"
              title={t("About the coach")}
              hint={coach.joinDate ? (isFa ? `عضویت در بیوپاد از ${toPersianDigits(coach.joinDate)}` : `With BioPad since ${coach.joinDate}`) : undefined}
            >
              {coach.bio && (
                <p className="text-[12.5px] sm:text-sm text-[var(--label)] leading-7 font-medium m-0">
                  {coach.bio}
                </p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full">
                  <Icon name="shieldCheck" size={11} />
                  {t("BioPad verified")}
                </span>
                {category && (
                  <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold text-amber-700 dark:text-amber-300 bg-amber-500/10 px-2.5 py-1 rounded-full">
                    <Icon name="dumbbell" size={11} />
                    {category}
                  </span>
                )}
              </div>

              {/* Structured Profile Cards (Experience, Methodology, Target Audience, Commitments) */}
              <CoachAboutStructuredShowcase
                aboutStructured={coach.aboutStructured}
                isFa={isFa}
              />
            </Section>
          </div>
        )}

        {/* Honors, Medals & Championships Showcase */}
        <CoachHonorsShowcase
          honors={coach.honors || []}
          certificates={certificates}
          isFa={isFa}
        />

        {/* Services & Specialties */}
        {services.length > 0 && (
          <Section
            icon="sparkles"
            title={t("Services & specialties")}
            hint={isFa ? `${toPersianDigits(services.length)} خدمت ارائه می‌شود` : `${services.length} services`}
            tone="sky"
          >
            <div className="space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {visibleServices.map((service, index) => (
                  <div
                    key={`${service}-${index}`}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]"
                  >
                    <span className="w-7 h-7 rounded-lg bg-amber-500/12 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
                      <Icon name="dumbbell" size={13} />
                    </span>
                    <span className="text-[11.5px] font-bold text-[var(--label)] leading-snug">{service}</span>
                    <Icon name="check" size={12} className="text-emerald-500 shrink-0 ms-auto" />
                  </div>
                ))}
              </div>

              {hasMoreServices && (
                <button
                  type="button"
                  onClick={() => setServicesExpanded(prev => !prev)}
                  className="w-full py-2 px-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--sep)] text-xs font-bold text-[var(--label)] flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.99]"
                >
                  <span>
                    {servicesExpanded
                      ? (t("Show less"))
                      : (isFa
                          ? `مشاهده بیشتر (${toPersianDigits(services.length - INITIAL_SERVICES_LIMIT)} خدمت دیگر)`
                          : `Show more (${services.length - INITIAL_SERVICES_LIMIT} more)`)}
                  </span>
                  <Icon
                    name={servicesExpanded ? 'chevronUp' : 'chevronDown'}
                    size={13}
                    className="text-sky-500"
                  />
                </button>
              )}
            </div>
          </Section>
        )}
  </>
}