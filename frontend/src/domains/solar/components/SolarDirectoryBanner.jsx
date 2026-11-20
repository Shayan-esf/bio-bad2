import Icon from '@shared/ui/Icon.jsx'

const AMBER = '#F59E0B'

// The shelf door on /solar: shown only when the trainee has no coach-approved solar package.
// It advertises the admin-approved solar directory rather than a self-service package.
export default function SolarDirectoryBanner({ isFa = true, status = 'none', coachName = '', onOpen }) {
  const pending = status === 'pending'
  const rejected = status === 'rejected'

  const title = pending
    ? isFa
      ? 'درخواست پکیج سولار تو در صف تایید است'
      : 'Your solar package request is awaiting approval'
    : rejected
      ? isFa
        ? 'درخواست قبلی تایید نشد؛ یک مرکز دیگر انتخاب کن'
        : 'The last request was not accepted — try another centre'
      : isFa
        ? 'از سولارهای تحت پوشش بیوپاد استفاده کن'
        : 'Use a BioPad-approved solarium'

  const body = pending
    ? isFa
      ? `${coachName ? `درخواست «${coachName}» ` : 'درخواست تو '}ثبت شده و پس از تایید مربی، پکیج و جلسات همین‌جا فعال می‌شود.`
      : `${coachName ? `${coachName}'s request ` : 'Your request '}is submitted; the package activates here once the coach approves it.`
    : rejected
      ? isFa
        ? 'می‌توانی پروفایل سولار مراکز دیگر را ببینی و پکیج جدید ثبت کنی.'
        : 'Browse the other solar profiles and send a new package request.'
      : isFa
        ? 'مربیان و مراکزی که پروفایل سولارشان توسط بیوپاد تایید شده است؛ پکیج، دستگاه و زمان‌بندی مشخص.'
        : 'Coaches and centres whose solar profile BioPad has approved — packages, devices and hours.'

  const cta = isFa ? 'مشاهده خدمات سولار' : 'Browse solar services'

  return (
    <section
      className="relative mb-4 overflow-hidden rounded-2xl border p-4"
      style={{
        borderColor: `color-mix(in srgb, ${AMBER} 38%, var(--sep))`,
        background: 'linear-gradient(140deg, rgba(245,158,11,0.2), rgba(251,191,36,0.06) 55%, var(--surface) 100%)',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-5 -top-6 grid h-28 w-28 place-items-center rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.22), transparent 68%)' }}
      >
        <Icon name="sun" size={54} style={{ color: 'rgba(180,83,9,0.28)' }} />
      </div>

      <div className="relative">
        <span
          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-black"
          style={{ background: 'rgba(245,158,11,0.18)', color: '#B45309' }}
        >
          <Icon name="shieldCheck" size={11} />
          {isFa ? 'سولار تاییدشده بیوپاد' : 'BioPad-approved solar'}
        </span>
        <h2 className="m-0 mt-2 max-w-[260px] text-[14.5px] font-black leading-snug text-[var(--label)]">
          {title}
        </h2>
        <p className="m-0 mt-1 max-w-[320px] text-[11px] font-medium leading-relaxed text-[var(--label-2)]">
          {body}
        </p>
        <button
          type="button"
          onClick={onOpen}
          className="mt-3 inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-4 text-[12px] font-black text-white transition-transform active:scale-[0.98]"
          style={{ background: `linear-gradient(135deg, ${AMBER}, #FBBF24)` }}
        >
          <Icon name="list" size={14} />
          <span>{cta}</span>
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={13} />
        </button>
      </div>
    </section>
  )
}
