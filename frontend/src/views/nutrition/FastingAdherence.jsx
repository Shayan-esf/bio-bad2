import CardIcon from '@shared/ui/CardIcon.jsx'

export default function FastingAdherence({ sessions, goalCount, knownGoals, isFa, days }) {
  const finished = sessions.filter(session => session.status !== 'pending')
  const completed = finished.filter(session => session.status === 'met').length
  const short = finished.filter(session => session.status === 'short').length
  const pending = sessions.length - finished.length
  const locale = isFa ? 'fa-IR' : 'en'
  const number = new Intl.NumberFormat(locale)
  const percent = new Intl.NumberFormat(locale, { style: 'percent' })
  const ratio = finished.length ? completed / finished.length : null
  const title = isFa ? 'پایبندی به برنامه' : 'Plan adherence'

  return (
    <section className="card mb-4 p-4">
      <div className="flex items-center gap-2">
        <CardIcon name="target" tone="blue" size="sm" />
        <h2 className="m-0 text-sm font-black">{title} · {number.format(days)} {isFa ? 'روز' : 'days'}</h2>
      </div>
      {ratio !== null ? (
        <>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span>{isFa ? `${number.format(completed)} از ${number.format(finished.length)} ناشتایی برنامه‌ریزی‌شده به هدف رسید`
              : `${completed} of ${finished.length} planned fasts reached their target`}</span>
            <strong className="text-xl text-blue-700 dark:text-blue-300">{percent.format(ratio)}</strong>
          </div>
          <div role="progressbar" aria-label={title} aria-valuenow={Math.round(ratio * 100)} className="mt-1 h-2 overflow-hidden rounded-full bg-blue-500/15">
            <div className="h-full rounded-full bg-blue-600 dark:bg-blue-400" style={{ width: ratio * 100 + '%' }} />
          </div>
          <p className="mb-0 mt-2 text-xs text-[var(--label-2)]">
            {isFa ? `${number.format(short)} پایان پیش از هدف · ${number.format(finished.length - completed - short)} بدون ثبت`
              : `${short} ended early · ${finished.length - completed - short} unlogged`}
          </p>
        </>
      ) : (
        <p className="mb-0 mt-3 text-xs text-[var(--label-2)]">
          {isFa ? 'در این بازه هنوز برنامه‌ای برای ارزیابی وجود ندارد.' : 'There are no plans to evaluate in this period yet.'}
        </p>
      )}
      {pending > 0 && <p className="mb-0 mt-2 text-xs text-[var(--label-2)]">
        {isFa ? `${number.format(pending)} برنامه در انتظار نتیجه` : `${pending} plans awaiting a result`}
      </p>}
      {knownGoals > 0 && (
        <div className="mt-3 flex justify-between gap-2 rounded-xl bg-blue-500/10 p-3 text-xs">
          <span>{isFa ? 'تکمیل هدف در همه ناشتایی‌های ثبت‌شده' : 'Goals reached across all logged fasts'}</span>
          <strong className="shrink-0 text-blue-700 dark:text-blue-300">{number.format(goalCount)} / {number.format(knownGoals)}</strong>
        </div>
      )}
    </section>
  )
}
