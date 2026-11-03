import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { CoachGalleryBento } from '@domains/coaching/components/CoachGalleryBento.jsx'
import { CoachHonorsShowcase, Section } from '@domains/coaching/features/profile/CoachProfileSections.jsx'

export function CoachProfileStats({ isFa, activeTrainees, capacity, capacityFull, freeSeats, usedPct, stats, gallery, coach, certificates, category, services }) {
  return <>
        {/* Capacity and the coach's working numbers */}
        <div className="rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs overflow-hidden">
          <div className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[10.5px] font-bold text-[var(--label-3)]">
                  {isFa ? 'ظرفیت پذیرش شاگرد' : 'Trainee capacity'}
                </div>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="text-2xl sm:text-3xl font-black text-[var(--label)] tabular-nums">
                    {toPersianDigits(activeTrainees)}
                  </span>
                  <span className="text-[11px] font-bold text-[var(--label-3)]">
                    / {toPersianDigits(capacity)} {isFa ? 'نفر' : 'trainees'}
                  </span>
                </div>
              </div>
              <span
                className={`shrink-0 text-[10px] font-black px-2.5 py-1.5 rounded-full inline-flex items-center gap-1 ${
                  capacityFull
                    ? 'bg-[var(--surface-2)] text-[var(--label-2)] border border-[var(--sep)]'
                    : 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300'
                }`}
              >
                <Icon name={capacityFull ? 'users' : 'checkCircle'} size={11} />
                {capacityFull
                  ? (isFa ? 'ظرفیت تکمیل' : 'Full')
                  : (isFa ? `${toPersianDigits(freeSeats)} جای خالی` : `${freeSeats} spots open`)}
              </span>
            </div>

            <div
              className="mt-3 h-2 rounded-full bg-[var(--surface-3)] overflow-hidden"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={capacity}
              aria-valuenow={Math.min(activeTrainees, capacity)}
              aria-label={isFa ? 'درصد پر شدن ظرفیت' : 'Capacity used'}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all"
                style={{ width: `${usedPct}%` }}
              />
            </div>
            <div className="mt-1.5 text-[9.5px] font-bold text-[var(--label-3)]">
              {isFa ? `${toPersianDigits(usedPct)}٪ ظرفیت پر شده` : `${usedPct}% filled`}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-[var(--sep)]">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className={`px-1.5 py-3 flex flex-col items-center text-center gap-1 min-w-0 ${index % 2 !== 0 ? 'border-s border-[var(--sep)]' : ''} sm:border-s sm:first:border-s-0`}
              >
                <span className="w-7 h-7 rounded-lg bg-amber-500/12 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
                  <Icon name={stat.icon} size={14} />
                </span>
                <div className="text-[11px] sm:text-[12px] font-black text-[var(--label)] leading-none truncate max-w-full">
                  {stat.value}
                </div>
                <div className="text-[8.5px] sm:text-[9.5px] text-[var(--label-3)] font-bold leading-tight">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bento gallery — the coach's own portrait leads the grid */}
        {gallery.length > 0 && (
          <Section
            icon="image"
            title={isFa ? 'گالری تصاویر مربی' : 'Coach gallery'}
            hint={isFa ? `${toPersianDigits(gallery.length)} تصویر از تمرین و شاگردان` : `${gallery.length} training photos`}
          >
            <CoachGalleryBento images={gallery} isFa={isFa} />
          </Section>
        )}

        {/* About — the coach's own introduction */}
        {coach.bio && (
          <Section
            icon="note"
            title={isFa ? 'درباره مربی' : 'About the coach'}
            hint={coach.joinDate ? (isFa ? `عضویت در بیوپاد از ${toPersianDigits(coach.joinDate)}` : `With BioPad since ${coach.joinDate}`) : undefined}
          >
            <p className="text-[12.5px] sm:text-sm text-[var(--label)] leading-7 font-medium m-0">
              {coach.bio}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full">
                <Icon name="shieldCheck" size={11} />
                {isFa ? 'مدرک رسمی فدراسیون و تایید بیوپاد' : 'Federation-certified and BioPad verified'}
              </span>
              {category && (
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold text-amber-700 dark:text-amber-300 bg-amber-500/10 px-2.5 py-1 rounded-full">
                  <Icon name="dumbbell" size={11} />
                  {category}
                </span>
              )}
            </div>
          </Section>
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
            title={isFa ? 'خدمات و تخصص‌های مربی' : 'Services & specialties'}
            hint={isFa ? `${toPersianDigits(services.length)} خدمت ارائه می‌شود` : `${services.length} services`}
            tone="sky"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {services.map((service, index) => (
                <div
                  key={`${service}-${index}`}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]"
                >
                  <span className="w-7 h-7 rounded-lg bg-amber-500/12 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
                    <Icon name="dumbbell" size={13} />
                  </span>
                  <span className="text-[11.5px] font-bold text-[var(--label)] truncate">{service}</span>
                  <Icon name="check" size={12} className="text-emerald-500 shrink-0 ms-auto" />
                </div>
              ))}
            </div>
          </Section>
        )}
  </>
}