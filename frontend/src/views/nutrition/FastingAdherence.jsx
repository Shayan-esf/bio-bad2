import CardIcon from '@shared/ui/CardIcon.jsx'

export default function FastingAdherence({ sessions = [], goalCount = 0, knownGoals = 0, isFa, days }) {
  const finished = sessions.filter(session => session.status !== 'pending')
  const completed = finished.filter(session => session.status === 'met').length
  const short = finished.filter(session => session.status === 'short').length
  const unlogged = finished.filter(session => session.status === 'unlogged').length
  const pending = sessions.length - finished.length
  const number = new Intl.NumberFormat(isFa ? 'fa-IR' : 'en')
  const percent = new Intl.NumberFormat(isFa ? 'fa-IR' : 'en', { style: 'percent' })
  const planRatio = finished.length ? completed / finished.length : null
  const goalRatio = knownGoals ? goalCount / knownGoals : null
  const title = isFa ? 'پایبندی به برنامه' : 'Plan adherence'

  return (
    <section className="card mb-4 p-4" aria-label={title}>
      <div className="flex items-center gap-2">
        <CardIcon name="target" tone="blue" size="sm" />
        <h2 className="m-0 text-sm font-black">{title} · {number.format(days)} {isFa ? 'روز' : 'days'}</h2>
      </div>
      {planRatio !== null ? <>
        <div className="mt-3 flex items-center justify-between gap-3 text-xs">
          <span className="text-[var(--label-2)]">{isFa ? `${number.format(completed)} از ${number.format(finished.length)} نوبت برنامه‌ریزی‌شده به هدف رسید` : `${completed} of ${finished.length} planned fasts reached their target`}</span>
          <strong className="shrink-0 text-xl text-blue-700 dark:text-blue-300">{percent.format(planRatio)}</strong>
        </div>
        <div role="progressbar" aria-label={title} aria-valuenow={Math.round(planRatio * 100)} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-2 overflow-hidden rounded-full bg-blue-500/15">
          <div className="h-full rounded-full bg-blue-600 dark:bg-blue-400" style={{ width: `${planRatio * 100}%` }} />
        </div>
        {(short > 0 || unlogged > 0) && <p className="mb-0 mt-2 text-xs text-[var(--label-2)]">{isFa ? `${number.format(short)} نوبت کوتاه‌تر از هدف · ${number.format(unlogged)} نوبت بدون ثبت` : `${short} ended early · ${unlogged} without a log`}</p>}
      </> : <p className="mb-0 mt-3 rounded-xl bg-blue-500/[0.07] p-3 text-xs text-[var(--label-2)]">
        {pending > 0
          ? (isFa ? 'برنامهٔ بعدی ثبت شده است؛ نتیجهٔ پایبندی بعد از زمان آن نمایش داده می‌شود.' : 'Your next fast is planned. Adherence will appear after it is due.')
          : goalRatio !== null
            ? (isFa ? 'برنامهٔ زمان‌دار ثبت نشده است؛ نتیجهٔ ناشتایی‌های آزاد در ادامه آمده است.' : 'No scheduled fasts yet. Your logged fasts are shown below.')
            : (isFa ? 'هنوز ناشتایی یا برنامه‌ای برای سنجش پایبندی ثبت نشده است.' : 'No fast or plan has been logged yet.')}
      </p>}
      {pending > 0 && <p className="mb-0 mt-2 text-xs text-[var(--label-2)]">{isFa ? `${number.format(pending)} نوبت در انتظار نتیجه` : `${pending} plans awaiting a result`}</p>}
      {goalRatio !== null && <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-blue-500/10 p-3 text-xs">
        <span className="text-[var(--label-2)]">{isFa ? 'رسیدن به هدف در ناشتایی‌های ثبت‌شده' : 'Goal reached across logged fasts'}</span>
        <strong className="shrink-0 text-blue-700 dark:text-blue-300">{number.format(goalCount)} / {number.format(knownGoals)} · {percent.format(goalRatio)}</strong>
      </div>}
    </section>
  )
}
