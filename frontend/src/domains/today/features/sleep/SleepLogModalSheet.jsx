import { useState, useMemo } from 'react'
import { useStore } from '../../../../store/core/useStore.js'
import { useUI } from '../../../../store/ui/useUI.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { todayISO } from '../../../../lib/i18n/format.js'
import {
  sleepOf,
  calculateSleepNeed,
  calcSleepDurationMinutes,
  calculateSleepScore,
  formatDurationFa,
  withSleepLogged,
  NAP_PRESETS,
  SLEEP_QUALITY_OPTIONS,
  SLEEP_FACTORS,
} from '../../../../lib/sleep/sleep-model.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CaffeineTimePicker24 from '../caffeine/CaffeineTimePicker24.jsx'

export default function SleepLogModalSheet({
  close,
  targetIso = todayISO(),
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const existing = useMemo(() => sleepOf(S, targetIso), [S, targetIso])
  const needInfo = useMemo(() => calculateSleepNeed(S, targetIso), [S, targetIso])

  const [bedTime, setBedTime] = useState(existing.bedTime || '23:30')
  const [wakeTime, setWakeTime] = useState(existing.wakeTime || '07:30')
  const [napMinutes, setNapMinutes] = useState(existing.napMinutes || 0)
  const [quality, setQuality] = useState(existing.quality || 'good')
  const [selectedFactors, setSelectedFactors] = useState(existing.factors || [])
  const [notes, setNotes] = useState(existing.notes || '')
  const [activePicker, setActivePicker] = useState(null) // null | 'bed' | 'wake'

  // Live Calculations
  const mainDuration = useMemo(
    () => calcSleepDurationMinutes(bedTime, wakeTime),
    [bedTime, wakeTime]
  )
  const totalDuration = mainDuration + Number(napMinutes || 0)

  const liveEvaluation = useMemo(() => {
    return calculateSleepScore(
      {
        mainMinutes: mainDuration,
        napMinutes: Number(napMinutes || 0),
        totalMinutes: totalDuration,
        quality,
      },
      needInfo.needMinutes
    )
  }, [mainDuration, napMinutes, totalDuration, quality, needInfo.needMinutes])

  const toggleFactor = factorId => {
    setSelectedFactors(prev =>
      prev.includes(factorId)
        ? prev.filter(f => f !== factorId)
        : [...prev, factorId]
    )
  }

  const handleSave = () => {
    update(draft => {
      const next = withSleepLogged(draft, targetIso, {
        bedTime,
        wakeTime,
        mainMinutes: mainDuration,
        napMinutes: Number(napMinutes || 0),
        totalMinutes: totalDuration,
        quality,
        factors: selectedFactors,
        notes,
      })
      draft.sleep = next.sleep
    }, false)

    toast(
      isFa
        ? `خواب امروز با موفقیت ثبت شد (امتیاز ${toPersianDigits(liveEvaluation.score)}٪)`
        : `Sleep logged successfully (Score ${liveEvaluation.score}%)`
    )
    if (close) close()
  }

  return (
    <div className="space-y-5 pb-6 text-start select-none">
      {/* 1. Sheet Header */}
      <div className="flex items-center justify-between border-b border-black/[0.06] dark:border-white/[0.08] pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#0284C7]/15 flex items-center justify-center text-[#0284C7] shrink-0">
            <Icon name="moon" style={{ fontSize: 18 }} />
          </div>
          <div>
            <h3 className="m-0 text-[16px] font-black text-[var(--label)] tracking-tight">
              {isFa ? 'خوداظهاری خواب و ریکاوری' : 'Self-Report Sleep & Recovery'}
            </h3>
            <p className="m-0 text-[11.5px] text-[var(--label-2)] mt-0.5 font-medium">
              {isFa
                ? `خواب مورد نیاز تمرین: ${formatDurationFa(needInfo.needMinutes)}`
                : `Strain-Adaptive Need: ${Math.round(needInfo.needMinutes / 60)}h`}
            </p>
          </div>
        </div>

        {/* Live Score Badge */}
        <div
          className="px-2.5 py-1 rounded-xl text-center shrink-0 border"
          style={{
            backgroundColor: `${liveEvaluation.tone}15`,
            borderColor: `${liveEvaluation.tone}35`,
            color: liveEvaluation.tone,
          }}
        >
          <div className="text-[14px] font-black leading-none">
            {toPersianDigits(liveEvaluation.score)}٪
          </div>
          <div className="text-[9.5px] font-bold mt-0.5">
            {liveEvaluation.pillFa}
          </div>
        </div>
      </div>

      {/* 2. Sleep Timing (Bedtime & Wake Time Pickers) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-3 rounded-2xl bg-[var(--surface-subcard)] border border-black/[0.04] dark:border-white/[0.05] transition-all">
          <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-[var(--label-2)] mb-2">
            <Icon name="moon" style={{ fontSize: 13, color: '#0284C7' }} />
            <span>{isFa ? 'ساعت به تخت رفتن' : 'Bedtime'}</span>
          </div>
          <CaffeineTimePicker24
            value={bedTime}
            onChange={setBedTime}
            isOpen={activePicker === 'bed'}
            onToggle={open => setActivePicker(open ? 'bed' : null)}
            themeColor="#0284C7"
            compact
          />
        </div>

        <div className="p-3 rounded-2xl bg-[var(--surface-subcard)] border border-black/[0.04] dark:border-white/[0.05] transition-all">
          <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-[var(--label-2)] mb-2">
            <Icon name="sun" style={{ fontSize: 13, color: '#F59E0B' }} />
            <span>{isFa ? 'ساعت بیدار شدن' : 'Wake Time'}</span>
          </div>
          <CaffeineTimePicker24
            value={wakeTime}
            onChange={setWakeTime}
            isOpen={activePicker === 'wake'}
            onToggle={open => setActivePicker(open ? 'wake' : null)}
            themeColor="#F59E0B"
            compact
          />
        </div>
      </div>

      {/* Live Main Sleep Duration Banner */}
      <div className="p-3 rounded-2xl bg-gradient-to-r from-sky-500/[0.08] via-blue-500/[0.05] to-indigo-500/[0.08] border border-sky-500/20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon name="clock" style={{ fontSize: 16, color: '#0284C7' }} />
          <span className="text-[12.5px] font-bold text-[var(--label)]">
            {isFa ? 'مدت خواب اصلی:' : 'Main Sleep:'}
          </span>
        </div>
        <div className="text-[14px] font-black text-[#0284C7]">
          {formatDurationFa(mainDuration)}
        </div>
      </div>

      {/* 3. Nap & Day Rest (چرت نیمروزی) */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-[12.5px] font-extrabold text-[var(--label)] flex items-center gap-1.5">
            <Icon name="bolt" style={{ fontSize: 14, color: '#0EA5E9' }} />
            <span>{isFa ? 'خواب کوتاه و چرت نیمروزی (Nap)' : 'Nap & Day Rest'}</span>
          </label>
          <span className="text-[11.5px] font-bold text-[#0EA5E9]">
            {napMinutes > 0 ? `+${toPersianDigits(napMinutes)} دقیقه` : isFa ? 'بدون چرت' : 'None'}
          </span>
        </div>

        <div className="grid grid-cols-2 min-[440px]:grid-cols-4 gap-2">
          {NAP_PRESETS.map(preset => {
            const active = napMinutes === preset.minutes
            return (
              <button
                key={preset.minutes}
                type="button"
                onClick={() => setNapMinutes(active ? 0 : preset.minutes)}
                className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1 ${
                  active
                    ? 'bg-[#0284C7] text-white border-[#0284C7] shadow-sm'
                    : 'bg-[var(--surface-subcard)] text-[var(--label)] border-black/[0.05] dark:border-white/[0.06] hover:border-[#0284C7]/40'
                }`}
              >
                <span className="text-[13px] font-black leading-tight">
                  {toPersianDigits(preset.minutes)} د
                </span>
                <span className={`text-[10px] truncate max-w-full font-medium ${active ? 'text-white/90' : 'text-[var(--label-2)]'}`}>
                  {preset.labelFa.split(' ')[0]}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 4. Subjective Quality */}
      <div>
        <label className="text-[12.5px] font-extrabold text-[var(--label)] block mb-2">
          {isFa ? 'کیفیت و عمق خواب' : 'Perceived Sleep Quality'}
        </label>
        <div className="grid grid-cols-5 gap-1.5">
          {SLEEP_QUALITY_OPTIONS.map(opt => {
            const active = quality === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setQuality(opt.id)}
                className={`py-2 px-1 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1 ${
                  active
                    ? 'bg-[#0284C7]/15 border-[#0284C7] text-[#0284C7] font-black ring-1 ring-[#0284C7]'
                    : 'bg-[var(--surface-subcard)] border-black/[0.05] text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                <span className="text-[13px]">
                  {'★'.repeat(opt.stars)}
                </span>
                <span className="text-[10.5px] font-bold truncate max-w-full">
                  {opt.labelFa.split(' ')[0]}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 5. Lifestyle & Environmental Factors */}
      <div>
        <label className="text-[12.5px] font-extrabold text-[var(--label)] block mb-2">
          {isFa ? 'عوامل محیطی و رفتاری موثر' : 'Sleep Context & Factors'}
        </label>
        <div className="flex flex-wrap gap-1.5">
          {SLEEP_FACTORS.map(fac => {
            const active = selectedFactors.includes(fac.id)
            return (
              <button
                key={fac.id}
                type="button"
                onClick={() => toggleFactor(fac.id)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? fac.positive
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-400'
                      : 'bg-rose-500/15 border-rose-500/40 text-rose-600 dark:text-rose-400'
                    : 'bg-[var(--surface-subcard)] border-black/[0.05] dark:border-white/[0.06] text-[var(--label-2)]'
                }`}
              >
                <Icon name={fac.icon} style={{ fontSize: 12 }} />
                <span>{isFa ? fac.labelFa : fac.labelEn}</span>
                {active && <span>✓</span>}
              </button>
            )
          })}
        </div>
      </div>

      {/* 6. Total Summary & Strain Alignment */}
      <div className="p-3.5 rounded-2xl bg-[var(--surface-subcard)] border border-black/[0.05] space-y-1.5">
        <div className="flex items-center justify-between text-[12px]">
          <span className="text-[var(--label-2)]">{isFa ? 'مجموع خواب ۲۴ ساعته:' : 'Total 24h Sleep:'}</span>
          <span className="font-extrabold text-[var(--label)]">{formatDurationFa(totalDuration)}</span>
        </div>
        <div className="flex items-center justify-between text-[12px]">
          <span className="text-[var(--label-2)]">{isFa ? 'خواب مورد نیاز تمرین:' : 'Adaptive Need:'}</span>
          <span className="font-extrabold text-[var(--label)]">{formatDurationFa(needInfo.needMinutes)}</span>
        </div>
        <div className="flex items-center justify-between text-[12px]">
          <span className="text-[var(--label-2)]">{isFa ? 'تراز کسری / مازاد خواب:' : 'Sleep Delta:'}</span>
          <span
            className="font-black"
            style={{ color: totalDuration >= needInfo.needMinutes ? '#10B981' : '#EF4444' }}
          >
            {totalDuration >= needInfo.needMinutes
              ? `+${formatDurationFa(totalDuration - needInfo.needMinutes)} (مازاد مطلوب)`
              : `-${formatDurationFa(needInfo.needMinutes - totalDuration)} (کسری بدهی)`}
          </span>
        </div>
      </div>

      {/* 7. Action Button */}
      <button
        type="button"
        onClick={handleSave}
        className="w-full py-3.5 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-extrabold text-[14px] shadow-md shadow-[#0284C7]/20 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-[0.98]"
      >
        <Icon name="check" style={{ fontSize: 16 }} />
        <span>{isFa ? 'ثبت و هماهنگی با کارت ریکاوری' : 'Save & Sync with Readiness'}</span>
      </button>
    </div>
  )
}
