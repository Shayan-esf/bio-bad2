import { useId, useState } from 'react'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { isoOf, toPersianDigits as fa } from '@shared/lib/i18n/format.js'
import { INJECTION_SITES, calculateActiveDrugLevel } from '../../lib/glp1/glp1-model.js'

const PANEL = 'card flex flex-col gap-3 p-4 sm:p-5'
const shortDate = day => new Date(day + 'T12:00:00').toLocaleDateString('fa-IR', { day: 'numeric', month: 'short' })
const fullDate = day => new Date(day + 'T12:00:00').toLocaleDateString('fa-IR', { day: 'numeric', month: 'long', year: 'numeric' })

export function Glp1DrugLevelChart({ injections = [], date }) {
  const gradId = useId()
  const [selectedOffset, setSelectedOffset] = useState(0)

  const baseMs = Date.parse(date + 'T12:00:00')
  const offsets = Array.from({ length: 22 }, (_, i) => i - 14) // -14 days to +7 days
  const points = offsets.map(offset => {
    const t = new Date(baseMs + offset * 86400000)
    const iso = isoOf(t)
    const level = calculateActiveDrugLevel(injections, t)
    return { offset, iso, level }
  })
  const maxLevel = Math.max(0.1, ...points.map(p => p.level))
  const hasAny = points.some(p => p.level > 0)

  const W = 320
  const H = 112
  const padX = 14
  const topY = 14
  const bottomY = 92

  const plotted = points.map((pt, idx) => {
    const x = padX + (idx / (points.length - 1)) * (W - padX * 2)
    const y = bottomY - (pt.level / maxLevel) * (bottomY - topY)
    return { ...pt, x, y }
  })
  const todayPt = plotted.find(p => p.offset === 0)
  const activePt = plotted.find(p => p.offset === selectedOffset) || todayPt

  const linePath = plotted.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(' ')
  const areaPath = `${linePath} L ${plotted.at(-1).x.toFixed(1)} ${bottomY} L ${plotted[0].x.toFixed(1)} ${bottomY} Z`

  return (
    <section className={PANEL} aria-label="نمودار سطح تخمینی فعال دارو">
      <header className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="sparkles" tone="blue" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">سطح تخمینی فعال دارو</h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">برآورد نیمه‌عمر دارو از ۱۴ روز قبل تا ۷ روز آینده</p>
          </div>
        </div>
        {hasAny && todayPt && (
          <span className="shrink-0 rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[11px] font-black text-blue-700 dark:text-blue-300">
            امروز ≈ {fa(todayPt.level)} mg
          </span>
        )}
      </header>

      {!hasAny ? (
        <p className="m-0 rounded-xl bg-blue-500/[0.06] p-3 text-xs leading-relaxed text-(--label-2)">
          پس از ثبت اولین تزریق، منحنی سطح تخمینی دارو در بدن و پیش‌بینی ۷ روز آینده اینجا رسم می‌شود.
        </p>
      ) : (
        <div className="flex flex-col gap-2 rounded-2xl bg-blue-500/[0.06] p-3">
          <svg role="img" aria-label="منحنی سطح تخمینی فعال دارو" viewBox={`0 0 ${W} ${H}`} className="h-32 w-full overflow-visible">
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgb(37, 99, 235)" stopOpacity="0.3" />
                <stop offset="100%" stopColor="rgb(37, 99, 235)" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {[0, 0.5, 1].map(step => {
              const y = topY + step * (bottomY - topY)
              return <line key={step} x1={padX} x2={W - padX} y1={y} y2={y} stroke="currentColor" strokeOpacity="0.08" strokeDasharray="3 3" />
            })}

            {todayPt && (
              <line
                x1={todayPt.x}
                x2={todayPt.x}
                y1={topY - 4}
                y2={bottomY}
                stroke="rgb(37, 99, 235)"
                strokeOpacity="0.45"
                strokeDasharray="3 3"
              />
            )}

            <path d={areaPath} fill={`url(#${gradId})`} />
            <path d={linePath} fill="none" stroke="rgb(37, 99, 235)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />

            {plotted.map(pt => {
              const isSelected = activePt?.offset === pt.offset
              const isToday = pt.offset === 0
              return (
                <g
                  key={pt.offset}
                  role="button"
                  tabIndex={0}
                  aria-label={`${shortDate(pt.iso)}، سطح تخمینی ${fa(pt.level)} میلی‌گرم`}
                  onClick={() => setSelectedOffset(pt.offset)}
                  onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedOffset(pt.offset) } }}
                  className="cursor-pointer outline-none"
                >
                  <circle cx={pt.x} cy={pt.y} r="9" fill="transparent" />
                  {(isSelected || isToday) && (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? 4.5 : 3.5}
                      fill={isToday ? 'rgb(29, 78, 216)' : 'rgb(59, 130, 246)'}
                      stroke="white"
                      strokeWidth="1.5"
                    />
                  )}
                </g>
              )
            })}

            <text x={padX} y={H - 2} textAnchor="start" className="fill-(--label-2) text-[9px]">{shortDate(plotted[0].iso)}</text>
            {todayPt && <text x={todayPt.x} y={H - 2} textAnchor="middle" className="fill-blue-700 text-[9px] font-bold dark:fill-blue-300">امروز</text>}
            <text x={W - padX} y={H - 2} textAnchor="end" className="fill-(--label-2) text-[9px]">{shortDate(plotted.at(-1).iso)}</text>
          </svg>

          {activePt && (
            <div className="flex items-center justify-between rounded-xl bg-(--surface-card) px-3 py-2 text-xs" aria-live="polite">
              <span className="font-bold text-(--label)">
                {activePt.offset === 0 ? 'امروز' : activePt.offset > 0 ? `${fa(activePt.offset)} روز آینده (${shortDate(activePt.iso)})` : shortDate(activePt.iso)}
              </span>
              <strong className="font-black text-blue-700 dark:text-blue-300">≈ {fa(activePt.level)} میلی‌گرم</strong>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export function Glp1SiteRotationCard({ injections = [], suggestedNextSite }) {
  const counts = new Map()
  for (const shot of injections) {
    if (shot?.site) counts.set(shot.site, (counts.get(shot.site) || 0) + 1)
  }
  const maxCount = Math.max(1, ...counts.values())

  return (
    <section className={PANEL} aria-label="سابقه چرخش محل تزریق">
      <header className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="target" tone="blue" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">سابقه چرخش محل تزریق</h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">پراکندگی تزریق‌ها برای پیشگیری از حساسیت موضعی</p>
          </div>
        </div>
        {suggestedNextSite && (
          <span className="shrink-0 rounded-full bg-blue-500/12 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:text-blue-300">
            بعدی: {suggestedNextSite.labelFa}
          </span>
        )}
      </header>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {INJECTION_SITES.map(site => {
          const count = counts.get(site.id) || 0
          const isNext = suggestedNextSite?.id === site.id
          return (
            <div key={site.id} className={`rounded-xl px-3 py-2 text-xs ${isNext ? 'bg-blue-500/12 ring-1 ring-inset ring-blue-500/40' : 'bg-blue-500/[0.06]'}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-(--label)">{site.labelFa}</span>
                <strong className="font-black text-blue-700 dark:text-blue-300">{fa(count)} بار</strong>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-blue-500/15">
                <div
                  className="h-full rounded-full bg-blue-600 dark:bg-blue-400"
                  style={{ width: count > 0 ? `${Math.max(12, (count / maxCount) * 100)}%` : '0%' }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export function Glp1DoctorReportCard({ overview, injections = [], symptoms = [], weights = [], unit, onCopyToast }) {
  const { courseProgress, dose } = overview
  const sortedWeights = (weights || [])
    .filter(w => Number(w?.w) > 0 && (w?.d || w?.date))
    .sort((a, b) => (a.d || a.date).localeCompare(b.d || b.date))
  const firstW = sortedWeights[0]
  const lastW = sortedWeights.at(-1)
  const weightDelta = sortedWeights.length > 1 ? Math.round((Number(lastW.w) - Number(firstW.w)) * 10) / 10 : null
  const unitLabel = unit === 'lb' ? 'پوند' : 'کیلوگرم'
  const nauseaDays = symptoms.filter(s => Number(s?.nausea) > 0).length
  const foodNoiseVals = symptoms.map(s => s?.foodNoiseScore).filter(v => Number.isFinite(Number(v)))
  const avgFoodNoise = foodNoiseVals.length
    ? Math.round((foodNoiseVals.reduce((sum, v) => sum + Number(v), 0) / foodNoiseVals.length) * 10) / 10
    : null

  const buildReportText = () => [
    `گزارش دوره GLP-1 (${courseProgress.courseTitle || 'پرونده فعال'})`,
    `دارو: ${courseProgress.displayDrugName}`,
    `دوز فعلی: ${dose ? `${fa(dose)} میلی‌گرم` : 'ثبت نشده'}`,
    courseProgress.courseStartDate ? `تاریخ شروع: ${fullDate(courseProgress.courseStartDate)}` : null,
    `تعداد تزریق‌های ثبت‌شده: ${fa(injections.length)}${courseProgress.plannedShots ? ` از ${fa(courseProgress.plannedShots)}` : ''}`,
    weightDelta != null ? `تغییر وزن ثبت‌شده: ${weightDelta > 0 ? '+' : ''}${fa(weightDelta)} ${unitLabel} (${fa(firstW.w)} به ${fa(lastW.w)})` : null,
    avgFoodNoise != null ? `میانگین شدت هوس غذایی: ${fa(avgFoodNoise)} از ۱۰` : null,
    `روزهای گزارش تهوع: ${fa(nauseaDays)} روز از ${fa(symptoms.length)} روز ثبت حال`,
    courseProgress.prescriberNote ? `یادداشت نسخه: ${courseProgress.prescriberNote}` : null,
  ].filter(Boolean).join('\n')

  const copyReport = async () => {
    const text = buildReportText()
    try {
      await navigator.clipboard?.writeText(text)
      onCopyToast?.('خلاصه گزارش پزشک کپی شد')
    } catch {
      onCopyToast?.('گزارش آماده اشتراک‌گذاری است')
    }
  }

  return (
    <section className={PANEL} aria-label="خلاصه گزارش برای ویزیت پزشک">
      <header className="flex items-start gap-2.5">
        <CardIcon name="notes" tone="blue" size="sm" />
        <div className="min-w-0">
          <h3 className="m-0 text-sm font-black text-(--label)">گزارش ویزیت پزشک</h3>
          <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">خلاصه آماده کپی برای ارائه در جلسه ویزیت</p>
        </div>
      </header>

      <dl className="m-0 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-xl bg-blue-500/[0.06] p-2.5">
          <dt className="text-[11px] text-(--label-2)">دارو و دوز</dt>
          <dd className="m-0 mt-1 font-bold text-(--label)">{courseProgress.displayDrugName}{dose ? ` · ${fa(dose)} mg` : ''}</dd>
        </div>
        <div className="rounded-xl bg-blue-500/[0.06] p-2.5">
          <dt className="text-[11px] text-(--label-2)">تزریق / عوارض</dt>
          <dd className="m-0 mt-1 font-bold text-(--label)">{fa(injections.length)} تزریق · {fa(nauseaDays)} روز تهوع</dd>
        </div>
      </dl>

      <button
        type="button"
        onClick={copyReport}
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-3 text-xs font-bold text-white transition-colors hover:bg-blue-800"
      >
        <Icon name="copy" size={15} />
        کپی خلاصه گزارش برای پزشک
      </button>
    </section>
  )
}
