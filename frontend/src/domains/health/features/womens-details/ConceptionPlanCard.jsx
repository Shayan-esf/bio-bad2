import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CardHeader from '@shared/ui/CardHeader.jsx'

/**
 * ConceptionPlanCard («مسیر بارداری»)
 * 1:1 port of Delband `ConceptionPlanCard` & `_AttemptDay` from `cycle_mode_cards.dart`.
 */
export default function ConceptionPlanCard({
  day = 12,
  cycleLength = 28,
  cyclesTrying = 4,
  attempts,
  attemptDays,
  onToggleAttempt = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const ovulationDay = cycleLength - 14
  const from = Math.max(1, ovulationDay - 5)
  const to = Math.min(cycleLength, ovulationDay + 1)

  const inWindow = day >= from && day <= to
  const attemptSet = new Set(attempts ?? attemptDays ?? [])
  const loggedInWindow = Array.from(attemptSet).filter((v) => v >= from && v <= to).length

  const windowDays = []
  for (let d = from; d <= to; d += 1) {
    windowDays.push(d)
  }

  const thresholdText = cyclesTrying >= 12
    ? (isFa
        ? 'یک سال تلاش کرده‌ای. این همان نقطه‌ای است که مراجعه به متخصص ناباروری توصیه می‌شود — نه به این معنا که مشکلی هست.'
        : 'You have been trying for a year. That is the usual threshold to consult a fertility specialist — not a sign something is wrong.')
    : (isFa
        ? 'اگر زیر ۳۵ سالی، ۱۲ چرخه و اگر بالای ۳۵، ۶ چرخه نقطه‌ی مراجعه به متخصص است. تا آنجا، عدد طبیعی است.'
        : 'Under 35, 12 cycles — and over 35, 6 cycles — is the usual point to consult a specialist. Until then, the timeline is normal.')

  return (
    <div className="rounded-[24px] bg-gradient-to-bl from-white to-[#F2FBFF] dark:from-slate-900 dark:to-cyan-950/25 border border-black/[0.04] dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <CardHeader
        title={isFa ? 'مسیر بارداری' : 'Conception Path'}
        icon="heart"
        tone="cyan"
        showOpen={false}
        className="mb-3!"
        actions={
          <span className="px-[9px] py-[5px] rounded-full bg-[#00B4D8]/12 text-[#00B4D8] text-[9.5px] font-extrabold shrink-0">
            {isFa ? `چرخه‌ی ${toPersianDigits(cyclesTrying)} تلاش` : `Cycle ${cyclesTrying} trying`}
          </span>
        }
      />

      {/* 2. Window Heading */}
      <p className="text-[11px] font-bold text-[#0A090A] dark:text-white m-0 mb-2.5">
        {inWindow
          ? (isFa ? 'پنجره باز است — روزهای اقدام را ثبت کن' : 'Window is open — log attempt days')
          : (isFa ? `پنجره از روز ${toPersianDigits(from)} باز می‌شود` : `Window opens on day ${from}`)}
      </p>

      {/* 3. Interactive 7-day _AttemptDay strip */}
      <div className="grid gap-[5px] mb-3" style={{ gridTemplateColumns: `repeat(${windowDays.length}, minmax(0, 1fr))` }}>
        {windowDays.map((index) => {
          const isToday = index === day
          const isPeak = index === ovulationDay
          const isLogged = attemptSet.has(index)

          return (
            <button
              key={index}
              type="button"
              onClick={() => onToggleAttempt(index)}
              aria-pressed={isLogged}
              aria-label={isFa ? `روز ${toPersianDigits(index)}` : `Day ${index}`}
              className="flex flex-col items-center gap-[5px] cursor-pointer select-none focus:outline-none active:scale-95 transition-transform"
            >
              <div
                className="w-full h-[34px] rounded-[11px] flex items-center justify-center transition-all duration-200"
                style={{
                  backgroundColor: isLogged
                    ? '#00B4D8'
                    : isPeak
                    ? 'rgba(0, 180, 216, 0.22)'
                    : 'rgba(0, 180, 216, 0.10)',
                  border: isToday ? '1.5px solid rgba(10, 9, 10, 0.5)' : '1.5px solid transparent'
                }}
              >
                <Icon
                  name={isLogged ? 'heart' : 'plus'}
                  size={14}
                  style={{ color: isLogged ? '#FFFFFF' : '#00B4D8' }}
                />
              </div>
              <span
                className={`text-[8.5px] tabular-nums ${
                  isToday
                    ? 'font-extrabold text-[#0A090A] dark:text-white'
                    : 'font-medium text-[#777677] dark:text-slate-400'
                }`}
              >
                {toPersianDigits(index)}
              </span>
            </button>
          )
        })}
      </div>

      {/* 4. Coverage Guidance Box */}
      <div className="p-3 rounded-[16px] bg-[#F7F7F7] dark:bg-slate-800/70 flex items-start gap-2 mb-2.5">
        <div
          className="shrink-0 mt-0.5"
          style={{ color: loggedInWindow >= 3 ? '#10B981' : '#777677' }}
        >
          <Icon name={loggedInWindow >= 3 ? 'checkCircle' : 'info'} size={14} />
        </div>
        <p className="text-[10px] leading-[1.85] text-[#0A090A] dark:text-slate-200 m-0">
          {loggedInWindow === 0
            ? (isFa
                ? 'مؤثرترین الگو، یک روز در میان در طول پنجره است — نه هر روز و نه فقط روز تخمک‌گذاری.'
                : 'The most effective pattern is every other day across the window — not every day and not only ovulation day.')
            : (isFa
                ? `${toPersianDigits(loggedInWindow)} روز از این پنجره ثبت شده. ${
                    loggedInWindow >= 3
                      ? 'پوشش این چرخه خوب بوده.'
                      : 'یک روز در میان تا پایان پنجره ادامه بده.'
                  }`
                : `${loggedInWindow} days logged in this window. ${
                    loggedInWindow >= 3
                      ? 'Coverage for this cycle is strong.'
                      : 'Continue every other day until the window closes.'
                  }`)}
        </p>
      </div>

      {/* 5. Specialist Threshold Note */}
      <div className="flex items-start gap-[7px]">
        <div className="text-[#777677] dark:text-slate-400 shrink-0 mt-0.5">
          <Icon name="clock" size={13} />
        </div>
        <p className="text-[9.5px] leading-[1.85] text-[#777677] dark:text-slate-400 m-0">
          {thresholdText}
        </p>
      </div>
    </div>
  )
}
