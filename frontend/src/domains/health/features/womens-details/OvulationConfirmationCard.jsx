import { useState, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CardHeader from '@shared/ui/CardHeader.jsx'
import {
  bbtBaseline,
  CYCLE_SIGNALS_DATA,
  signalsForDay,
  ovulationReadingFor,
  fertilityBandFor
} from '../../lib/womens/womens-model.js'

/**
 * OvulationConfirmationCard («تأیید تخمک‌گذاری از روی دما»)
 * 1:1 port of Flutter `OvulationConfirmationCard` from `cycle_program_cards.dart`.
 * Evaluates the 3-day sustained BBT shift above 6-day coverline,
 * renders an interactive SVG temperature chart with scrub/pick selection,
 * daily readout, fertility verdict, and clinical guidance.
 */
export default function OvulationConfirmationCard({
  day = 16,
  mode = 'track'
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [pickedDay, setPickedDay] = useState(null)

  const selectedDay = pickedDay ?? day

  const reading = useMemo(() => ovulationReadingFor(day), [day])
  const band = useMemo(() => fertilityBandFor(day, reading), [day, reading])
  const confirmed = reading.state === 'confirmed'
  const accent = confirmed ? '#10B981' : '#00B4D8'

  const pickedSignal = signalsForDay(selectedDay)
  const aboveLine = pickedSignal.tempDelta - reading.coverline
  const isAbove = aboveLine >= 0.1

  // Chart layout calculations
  const days = CYCLE_SIGNALS_DATA.filter((e) => e.day <= day)
  const temps = days.map((e) => bbtBaseline + e.tempDelta)
  const lineTemp = bbtBaseline + reading.coverline

  const rawLow = Math.min(lineTemp, ...temps)
  const rawHigh = Math.max(lineTemp, ...temps)
  const low = Math.floor((rawLow - 0.06) * 10) / 10
  const high = Math.ceil((rawHigh + 0.06) * 10) / 10
  const span = Math.max(0.1, high - low)

  const gutter = 36
  const plotWidth = 320
  const plotHeight = 110
  const axisBottom = 20

  const xFor = (index) => {
    if (days.length <= 1) return gutter
    // RTL: Day 1 at right, Day N at left
    return gutter + plotWidth - (plotWidth * index) / (days.length - 1)
  }

  const yFor = (temp) => {
    return 10 + plotHeight - ((temp - low) / span) * plotHeight
  }

  const gridStep = span > 0.8 ? 0.2 : 0.1
  const gridTemps = []
  for (let t = low; t <= high + 0.001; t += gridStep) {
    gridTemps.push(Number(t.toFixed(1)))
  }

  const shiftIndex = reading.shiftDay > 0 ? days.findIndex((e) => e.day === reading.shiftDay) : -1
  const selectedIndex = Math.max(0, Math.min(days.length - 1, selectedDay - 1))

  // Verdict line adapted per mode
  const verdictLine = (() => {
    if (mode === 'prevent') {
      switch (band.id) {
        case 'closed':
          return isFa ? 'پنجره‌ی باروری این چرخه بسته شده — روزهای کم‌خطر شروع شده‌اند.' : 'Fertile window closed for this cycle — lower risk window started.'
        case 'peak':
          return isFa ? 'پرخطرترین روزهای چرخه. امروز حتماً از روش دوم استفاده کن.' : 'Highest risk days. Secondary barrier method mandatory today.'
        case 'opening':
          return isFa ? 'پنجره در حال باز شدن است؛ از امروز محتاط باش.' : 'Window opening; exercise caution from today.'
        default:
          return isFa ? 'احتمال بارداری امروز پایین است، اما صفر نیست.' : 'Pregnancy probability is low, but not zero.'
      }
    }
    if (mode === 'conceive') {
      switch (band.id) {
        case 'closed':
          return isFa ? 'پنجره‌ی این چرخه بسته شد. چرخه‌ی بعد از روز نهم شروع کن.' : 'Window closed for this cycle. Prepare from Day 9 next cycle.'
        case 'peak':
          return isFa ? 'بهترین روزهای اقدام. یک روز در میان، مؤثرترین الگو است.' : 'Peak conception days. Intercourse every other day is most effective.'
        case 'opening':
          return isFa ? 'پنجره باز شده — از امروز تا پنج روز آینده بیشترین شانس است.' : 'Window is open — highest probability over the next 5 days.'
        default:
          return isFa ? 'هنوز فاصله داری؛ از روز نهم آماده باش.' : 'Still ahead; prepare from Day 9.'
      }
    }
    switch (band.id) {
      case 'closed':
        return isFa ? 'نیمه‌ی دوم چرخه. پریود بعدی حدود دو هفته پس از این پرش است.' : 'Second half of cycle. Next period expected ~2 weeks after shift.'
      case 'peak':
        return isFa ? 'روزهای تخمک‌گذاری؛ اوج انرژی چرخه.' : 'Ovulation window; peak cycle energy.'
      case 'opening':
        return isFa ? 'استروژن رو به بالا — انرژی بیشتر می‌شود.' : 'Estrogen rising — stamina improving.'
      default:
        return isFa ? 'نیمه‌ی اول چرخه، پیش از پنجره‌ی باروری.' : 'First half of cycle, prior to fertile window.'
    }
  })()

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <CardHeader
        title={isFa ? 'تأیید تخمک‌گذاری از روی دما' : 'Ovulation Confirmation'}
        icon="thermometer"
        tone={confirmed ? 'mint' : 'cyan'}
        showOpen={false}
        className="mb-1.5!"
        actions={
          <div
            className="px-2.5 py-1 rounded-full text-[9.5px] font-extrabold flex items-center gap-1"
            style={{ backgroundColor: `${accent}1F`, color: accent }}
          >
            <Icon name={confirmed ? 'verified' : 'hourglass'} size={12} />
            <span>
              {isFa ? `اطمینان ${toPersianDigits(reading.confidence)}٪` : `${reading.confidence}% confidence`}
            </span>
          </div>
        }
      />

      <p className="text-[9.5px] leading-relaxed text-[#777677] dark:text-slate-400 m-0 mb-3">
        {isFa
          ? `دمای پایه‌ی بدن هر صبح، نسبت به خط پایه‌ی ${toPersianDigits(lineTemp.toFixed(2))} درجه`
          : `Morning BBT measured against the ${lineTemp.toFixed(2)}°C coverline`}
      </p>

      {/* 2. Headline Stat Row */}
      <div className="flex items-baseline gap-2 mb-3">
        <span className="text-[22px] font-black leading-tight text-[#0A090A] dark:text-white">
          {confirmed
            ? (isFa ? `روز ${toPersianDigits(reading.shiftDay)}` : `Day ${reading.shiftDay}`)
            : reading.state === 'rising'
            ? (isFa ? 'در حال تأیید' : 'Confirming')
            : (isFa ? 'هنوز نه' : 'Not yet')}
        </span>

        <span className="text-[9.5px] text-[#777677] dark:text-slate-400">
          {confirmed
            ? (isFa
                ? `پرش ${toPersianDigits(reading.rise.toFixed(2))} درجه، ${toPersianDigits(reading.sustainedDays)} روز پایدار`
                : `${reading.rise.toFixed(2)}° shift, ${reading.sustainedDays} days sustained`)
            : (isFa
                ? 'در انتظار سه روز پایدار بالای خط پایه'
                : 'Awaiting 3 sustained days above coverline')}
        </span>
      </div>

      {/* 3. Selected Morning Readout */}
      <div className="px-3 py-2.5 rounded-[14px] bg-[var(--surface-2,#F7F7F7)] dark:bg-slate-800/60 flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-1.5">
          <span className="text-[10.5px] font-extrabold text-[#0A090A] dark:text-white">
            {isFa ? `روز ${toPersianDigits(selectedDay)}` : `Day ${selectedDay}`}
          </span>
          {selectedDay === day && (
            <span className="px-1.5 py-0.5 rounded-[6px] bg-[#FF4D6D]/12 text-[#FF4D6D] text-[8.5px] font-extrabold">
              {isFa ? 'امروز' : 'Today'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-extrabold text-[#0A090A] dark:text-white dir-ltr font-mono">
            {toPersianDigits((bbtBaseline + pickedSignal.tempDelta).toFixed(2))}°C
          </span>

          <div
            className="px-2 py-0.5 rounded-[9px] text-[9px] font-extrabold flex items-center gap-1"
            style={{
              backgroundColor: isAbove ? 'rgba(16, 185, 129, 0.12)' : 'rgba(0, 180, 216, 0.12)',
              color: isAbove ? '#10B981' : '#00B4D8'
            }}
          >
            <span>
              {isAbove
                ? (isFa ? `${toPersianDigits(aboveLine.toFixed(2))} بالای خط پایه` : `+${aboveLine.toFixed(2)} above line`)
                : (isFa ? 'زیر خط پایه' : 'Below line')}
            </span>
            {confirmed && selectedDay >= reading.shiftDay && (
              <Icon name="verified" size={11} className="text-[#10B981]" />
            )}
          </div>
        </div>
      </div>

      {/* 4. Interactive SVG Temperature Chart */}
      <div className="w-full overflow-hidden rounded-[14px] bg-slate-50/50 dark:bg-slate-800/30 p-1 mb-2 select-none">
        <svg
          viewBox={`0 0 ${gutter + plotWidth + 10} ${plotHeight + axisBottom + 20}`}
          className="w-full h-[148px]"
        >
          {/* Confirmed region shading */}
          {shiftIndex >= 0 && (
            <rect
              x={gutter}
              y={10}
              width={Math.max(0, xFor(shiftIndex) - gutter)}
              height={plotHeight}
              fill="rgba(16, 185, 129, 0.07)"
            />
          )}

          {/* Value Axis gridlines & labels (left gutter) */}
          {gridTemps.map((gt) => {
            const y = yFor(gt)
            return (
              <g key={gt}>
                <line
                  x1={gutter}
                  y1={y}
                  x2={gutter + plotWidth}
                  y2={y}
                  stroke="rgba(236, 236, 238, 0.8)"
                  strokeWidth="1"
                />
                <text
                  x={gutter - 6}
                  y={y + 3}
                  textAnchor="end"
                  fill="#777677"
                  fontSize="8"
                  fontFamily="sans-serif"
                >
                  {toPersianDigits(gt.toFixed(1))}
                </text>
              </g>
            )
          })}
          <text
            x={gutter - 6}
            y={8}
            textAnchor="end"
            fill="#777677"
            fontSize="7.5"
            fontFamily="sans-serif"
          >
            °C
          </text>

          {/* Coverline Dashed Line */}
          <line
            x1={gutter}
            y1={yFor(lineTemp)}
            x2={gutter + plotWidth}
            y2={yFor(lineTemp)}
            stroke="#777677"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            opacity="0.6"
          />

          {/* Temperature trend line graph */}
          {days.length > 1 && (
            <path
              d={days
                .map((dItem, idx) => {
                  const x = xFor(idx)
                  const y = yFor(bbtBaseline + dItem.tempDelta)
                  return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`
                })
                .join(' ')}
              fill="none"
              stroke="#FF4D6D"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Shift Marker Vertical Line */}
          {shiftIndex >= 0 && (
            <g>
              <line
                x1={xFor(shiftIndex)}
                y1={10}
                x2={xFor(shiftIndex)}
                y2={10 + plotHeight}
                stroke="#10B981"
                strokeWidth="1.4"
                opacity="0.65"
              />
              <text
                x={xFor(shiftIndex)}
                y={8}
                textAnchor="middle"
                fill="#10B981"
                fontSize="8"
                fontWeight="bold"
                fontFamily="sans-serif"
              >
                {isFa ? 'پرش' : 'Shift'}
              </text>
            </g>
          )}

          {/* Data Points */}
          {days.map((dItem, idx) => {
            const x = xFor(idx)
            const y = yFor(bbtBaseline + dItem.tempDelta)
            const ptAbove = bbtBaseline + dItem.tempDelta - lineTemp >= 0.1

            return (
              <circle
                key={dItem.day}
                cx={x}
                cy={y}
                r="2.5"
                fill={ptAbove ? '#10B981' : '#FF4D6D'}
                className="cursor-pointer"
                onClick={() => setPickedDay(dItem.day)}
              />
            )
          })}

          {/* Selected Day Indicator */}
          {selectedIndex >= 0 && selectedIndex < days.length && (
            <g>
              <line
                x1={xFor(selectedIndex)}
                y1={10}
                x2={xFor(selectedIndex)}
                y2={10 + plotHeight}
                stroke="#0A090A"
                strokeWidth="1"
                opacity="0.25"
              />
              <circle
                cx={xFor(selectedIndex)}
                cy={yFor(bbtBaseline + days[selectedIndex].tempDelta)}
                r="9"
                fill="rgba(255, 77, 109, 0.16)"
              />
              <circle
                cx={xFor(selectedIndex)}
                cy={yFor(bbtBaseline + days[selectedIndex].tempDelta)}
                r="4"
                fill="#FFFFFF"
                stroke="#FF4D6D"
                strokeWidth="2"
              />
            </g>
          )}

          {/* X Axis Baseline */}
          <line
            x1={gutter}
            y1={10 + plotHeight}
            x2={gutter + plotWidth}
            y2={10 + plotHeight}
            stroke="#ECECEE"
            strokeWidth="1"
          />

          {/* Click hotspots for days */}
          {days.map((dItem, idx) => {
            const x = xFor(idx)
            return (
              <rect
                key={dItem.day}
                x={x - 8}
                y={10}
                width={16}
                height={plotHeight + 20}
                fill="transparent"
                className="cursor-pointer"
                onClick={() => setPickedDay(dItem.day)}
              />
            )
          })}
        </svg>
      </div>

      {/* 5. Legend */}
      <div className="flex items-center justify-between text-[8.5px] text-[#777677] dark:text-slate-400 mb-3 px-1 flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D6D]" />
            <span>{isFa ? 'دمای هر صبح' : 'Daily temp'}</span>
          </div>

          <div className="flex items-center gap-1">
            <span className="w-2.5 h-[1.5px] bg-[#777677]/60 rounded-xs" />
            <span>{isFa ? 'خط پایه' : 'Coverline'}</span>
          </div>

          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
            <span>{isFa ? 'پس از پرش' : 'Post-shift'}</span>
          </div>
        </div>

        <span className="text-[8px] opacity-80">
          {isFa ? 'برای دیدن هر روز، روی نمودار بزن' : 'Tap chart to inspect days'}
        </span>
      </div>

      {/* 6. Fertility Verdict Banner */}
      <div
        className="p-3 rounded-[16px] flex items-start gap-2.5 mb-2.5"
        style={{
          background: `linear-gradient(135deg, ${band.color}1F 0%, ${band.color}0A 100%)`
        }}
      >
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5"
          style={{ backgroundColor: `${band.color}2E`, color: band.color }}
        >
          <Icon name={mode === 'prevent' ? 'shield' : 'flower'} size={15} />
        </div>

        <div className="flex-1 min-w-0">
          <span
            className="text-[11.5px] font-extrabold block mb-1"
            style={{ color: band.color }}
          >
            {isFa ? `امروز: ${band.label}` : `Today: ${band.label}`}
          </span>

          <p className="text-[10px] leading-relaxed text-[#0A090A] dark:text-slate-200 m-0">
            {verdictLine}
          </p>
        </div>
      </div>

      {/* 7. Clinical Disclaimer */}
      <div className="p-3 rounded-[14px] bg-[var(--surface-2,#F7F7F7)] dark:bg-slate-800/60 flex items-start gap-2 text-start">
        <div className="text-[#777677] shrink-0 mt-0.5">
          <Icon name="info" size={13} />
        </div>

        <p className="text-[9.5px] leading-relaxed text-[#777677] dark:text-slate-400 m-0">
          {mode === 'prevent'
            ? (isFa
                ? 'روش دمایی یک ابزار پزشکی تأییدشده نیست و به‌تنهایی برای پیشگیری کافی نیست. آن را در کنار روش دوم به کار ببر.'
                : 'Symptothermal method is not standalone contraception; pair with barrier protection.')
            : (isFa
                ? 'قانون: سه روز پیاپی دست‌کم ۰٫۱ درجه بالاتر از بیشترین دمای شش روز پیش از آن. این وقوع تخمک‌گذاری را تأیید می‌کند، نه پیش‌بینی.'
                : 'Rule: 3 consecutive days at least 0.1°C above previous 6 days highest temp confirms ovulation occurred.')}
        </p>
      </div>
    </div>
  )
}
