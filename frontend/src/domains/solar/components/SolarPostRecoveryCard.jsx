import { useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { solarPostRecoveryStatus } from '../lib/solar-model.js'

const AMBER = '#F59E0B'
const n = value => toPersianDigits(value)

export default function SolarPostRecoveryCard({
  latestVisit = null,
  isFa = true,
  showerDelayHours = 3,
}) {
  const [now, setNow] = useState(() => new Date().toISOString())
  const [waterDrank, setWaterDrank] = useState(false)
  const [lotionApplied, setLotionApplied] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date().toISOString()), 60000)
    return () => clearInterval(timer)
  }, [])

  if (!latestVisit || !latestVisit.d) return null

  // Check if session was today or within 12 hours
  const status = solarPostRecoveryStatus({
    sessionDate: latestVisit.d,
    sessionTime: latestVisit.time || '12:00',
    nowISO: now,
    showerDelayHours,
  })

  // Only render if within the active recovery window or recently finished
  if (status.elapsedMinutes > 360) return null

  const hoursLeft = Math.floor(status.remainingMinutes / 60)
  const minsLeft = status.remainingMinutes % 60

  return (
    <section className="mb-4 rounded-2xl border border-amber-500/30 bg-linear-to-br from-amber-500/10 via-[var(--surface)] to-[var(--surface)] p-4 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="grid h-8 w-8 place-items-center rounded-xl"
            style={{ background: 'rgba(245,158,11,0.18)', color: '#B45309' }}
          >
            <Icon name="sparkles" size={16} />
          </span>
          <div>
            <div className="text-[13px] font-black text-[var(--label)]">
              {isFa ? 'ریکاوری و تثبیت رنگ بعد از جلسه' : 'Post-Tan Recovery & Color Lock'}
            </div>
            <div className="text-[10px] font-medium text-[var(--label-3)]">
              {isFa ? 'دستورالعمل حیاتی تثبیت ملانین پوست' : 'Melanin stabilization protocols'}
            </div>
          </div>
        </div>

        <span
          className={`rounded-full px-2.5 py-0.5 text-[10px] font-black border ${
            status.showerReady
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
              : 'border-amber-500/30 bg-amber-500/15 text-[#B45309]'
          }`}
        >
          {status.showerReady
            ? isFa ? 'دوش مجاز است' : 'Shower allowed'
            : isFa ? `${n(hoursLeft)} ساعت و ${n(minsLeft)} دقیقه تا دوش` : `${hoursLeft}h ${minsLeft}m to shower`}
        </span>
      </div>

      {/* Countdown progress / message */}
      <div className="mt-3 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="text-[11px] font-bold text-[var(--label)] flex items-center gap-1.5">
            <Icon name="drop" size={13} className="text-blue-500" />
            <span>{isFa ? 'تاخیر در دوش گرفتن (حداقل ۳ ساعت):' : 'Shower delay protocol (min 3 hours):'}</span>
          </div>
          <span className="font-mono text-[12px] font-black text-amber-500">
            {status.showerReady ? '۱۰۰٪ تثبیت' : `${n(status.remainingMinutes)} دقیقه مانده`}
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--sep)]">
          <div
            className="h-full bg-linear-to-r from-amber-500 to-amber-400 transition-all duration-500"
            style={{
              width: `${Math.min(100, Math.round((status.elapsedMinutes / (showerDelayHours * 60)) * 100))}%`,
            }}
          />
        </div>
        <p className="m-0 mt-2 text-[9.5px] leading-relaxed text-[var(--label-3)]">
          {isFa
            ? 'رنگ برنزه تا چند ساعت پس از دستگاه در حال اکسیداسیون و واکنش با اسیدهای آمینه است؛ دوش زودهنگام رنگ را می‌شوید.'
            : 'Melanin continues oxidizing for hours after exposure. Premature hot showers rinse away tone.'}
        </p>
      </div>

      {/* Checklist items */}
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
        <button
          type="button"
          onClick={() => setWaterDrank(prev => !prev)}
          className={`flex items-center justify-between rounded-xl border p-2.5 text-start transition-colors ${
            waterDrank
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 font-black'
              : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] font-bold'
          }`}
        >
          <div className="flex items-center gap-2">
            <Icon name="cup" size={14} className={waterDrank ? 'text-emerald-500' : 'text-blue-500'} />
            <span>{isFa ? 'نوشیدن ۵۰۰ml آب الکترولیت' : 'Drink 500ml water'}</span>
          </div>
          <Icon name={waterDrank ? 'checkCircle' : 'circle'} size={15} />
        </button>

        <button
          type="button"
          onClick={() => setLotionApplied(prev => !prev)}
          className={`flex items-center justify-between rounded-xl border p-2.5 text-start transition-colors ${
            lotionApplied
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 font-black'
              : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] font-bold'
          }`}
        >
          <div className="flex items-center gap-2">
            <Icon name="sparkles" size={14} className={lotionApplied ? 'text-emerald-500' : 'text-amber-500'} />
            <span>{isFa ? 'لوسیون آبرسان فاقد عطر (After-Sun)' : 'Apply fragrance-free After-Sun'}</span>
          </div>
          <Icon name={lotionApplied ? 'checkCircle' : 'circle'} size={15} />
        </button>
      </div>
    </section>
  )
}
