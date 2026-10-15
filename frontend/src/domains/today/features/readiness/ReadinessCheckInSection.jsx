import { useState } from 'react'
import { useStore } from '../../../../store/core/useStore.js'
import { useUI } from '../../../../store/ui/useUI.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import {
  readinessOf,
  withReadinessLogged,
  STRESS_LEVELS,
  MOOD_LEVELS,
  ENERGY_RATINGS,
  SORENESS_LEVELS,
} from '../../../../lib/readiness/readiness-model.js'
import Icon from '../../../../components/ui/Icon.jsx'

export default function ReadinessCheckInSection({ targetIso, onLogged }) {
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const current = readinessOf(S, targetIso)

  const [stress, setStress] = useState(current.stress || 2)
  const [energy, setEnergy] = useState(current.energy || 4)
  const [mood, setMood] = useState(current.mood || 4)
  const [soreness, setSoreness] = useState(current.soreness || 'none')
  const [saving, setSaving] = useState(false)

  const handleSave = () => {
    setSaving(true)
    update(draft => {
      const next = withReadinessLogged(draft, targetIso, {
        stress,
        energy,
        mood,
        soreness,
      })
      draft.readiness = next.readiness
      draft.dayNotes = next.dayNotes
    }, false)

    toast(isFa ? 'ارزیابی آمادگی و وضعیت روز با موفقیت ذخیره شد ✦' : 'Recovery feedback saved ✦')
    setSaving(false)
    if (onLogged) onLogged()
  }

  return (
    <section className="card p-5 rounded-3xl bg-gradient-to-br from-sky-500/[0.07] via-[var(--surface)] to-[var(--surface)] border border-sky-500/20 dark:border-sky-400/20 mb-4 text-start shadow-xs">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-sky-500/15 text-[#0284C7] flex items-center justify-center">
            <Icon name="bolt" style={{ fontSize: 15 }} />
          </div>
          <div>
            <h3 className="m-0 text-[14px] font-black text-[var(--label)]">
              {isFa ? 'خوداظهاری استرس، مود و وضعیت روانی' : 'Self-Report Stress, Mood & Energy'}
            </h3>
            <span className="text-[11px] text-[var(--label-2)]">
              {isFa ? 'کالیبراسیون هوشمند شارژ باتری و توان خروجی CNS' : 'Calibrate daily nervous system readiness'}
            </span>
          </div>
        </div>

        {current.recorded && (
          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            {isFa ? 'ثبت‌شده' : 'Logged'}
          </span>
        )}
      </div>

      {/* 1. Stress Level Selector */}
      <div className="mb-4">
        <label className="text-[12px] font-extrabold text-[var(--label)] block mb-1.5">
          {isFa ? '۱. سطح استرس و فشار ذهنی امروز' : '1. Mental Stress Level'}
        </label>
        <div className="grid grid-cols-2 min-[440px]:grid-cols-5 gap-1.5">
          {STRESS_LEVELS.map(s => {
            const active = stress === s.val
            return (
              <button
                key={s.val}
                type="button"
                onClick={() => setStress(s.val)}
                className={`p-2 rounded-xl text-center border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#0284C7]/15 border-[#0284C7] text-[#0284C7] shadow-xs scale-[1.02]'
                    : 'bg-[var(--surface-card)] border-black/[0.04] dark:border-white/[0.05] text-[var(--label-2)] hover:border-[#0284C7]/40'
                }`}
              >
                <div className="flex items-center justify-center mb-1">
                  <Icon name={s.icon} style={{ fontSize: 15, color: active ? '#0284C7' : undefined }} />
                </div>
                <div className="text-[11.5px] font-black truncate">{isFa ? s.labelFa.split(' ')[0] : s.enLabel}</div>
                <div className="text-[10px] opacity-75">{toPersianDigits(s.val)} از ۵</div>
              </button>
            )
          })}
        </div>
      </div>

      {/* 2. Energy Level Selector */}
      <div className="mb-4">
        <label className="text-[12px] font-extrabold text-[var(--label)] block mb-1.5">
          {isFa ? '۲. سطح انرژی بدنی (Vitality)' : '2. Physical Energy'}
        </label>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {ENERGY_RATINGS.map(e => {
            const active = energy === e.val
            return (
              <button
                key={e.val}
                type="button"
                onClick={() => setEnergy(e.val)}
                className={`flex-1 min-w-[70px] py-2 px-1.5 rounded-xl text-center border transition-all cursor-pointer ${
                  active
                    ? 'bg-emerald-500/15 border-emerald-500 text-emerald-600 dark:text-emerald-400 font-black shadow-xs'
                    : 'bg-[var(--surface-card)] border-black/[0.04] dark:border-white/[0.05] text-[var(--label-2)] hover:border-emerald-500/40'
                }`}
              >
                <div className="text-[14px] font-black">{toPersianDigits(e.val)}</div>
                <div className="text-[10.5px] font-bold mt-0.5 truncate">{e.labelFa.split(' ')[0]}</div>
              </button>
            )
          })}
        </div>
      </div>

      {/* 3. Mood Rating Selector */}
      <div className="mb-4">
        <label className="text-[12px] font-extrabold text-[var(--label)] block mb-1.5">
          {isFa ? '۳. مود و انگیزه تمرینی' : '3. Motivation & Mood'}
        </label>
        <div className="grid grid-cols-2 min-[440px]:grid-cols-5 gap-1.5">
          {MOOD_LEVELS.map(m => {
            const active = mood === m.val
            return (
              <button
                key={m.val}
                type="button"
                onClick={() => setMood(m.val)}
                className={`p-2 rounded-xl text-center border transition-all cursor-pointer ${
                  active
                    ? 'bg-sky-500/15 border-sky-500 text-sky-600 dark:text-sky-400 font-black shadow-xs'
                    : 'bg-[var(--surface-card)] border-black/[0.04] dark:border-white/[0.05] text-[var(--label-2)] hover:border-sky-500/40'
                }`}
              >
                <div className="text-[11.5px] font-black truncate">{isFa ? m.labelFa : m.enLabel}</div>
              </button>
            )
          })}
        </div>
      </div>

      {/* 4. Soreness / DOMS Selector */}
      <div className="mb-4">
        <label className="text-[12px] font-extrabold text-[var(--label)] block mb-1.5">
          {isFa ? '۴. کوفتگی و درد عضلانی (DOMS)' : '4. Muscle Soreness'}
        </label>
        <div className="grid grid-cols-2 gap-2">
          {SORENESS_LEVELS.map(s => {
            const active = soreness === s.id
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSoreness(s.id)}
                className={`p-2.5 rounded-xl text-start border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#0284C7]/15 border-[#0284C7] text-[#0284C7] font-black shadow-xs'
                    : 'bg-[var(--surface-card)] border-black/[0.04] dark:border-white/[0.05] text-[var(--label)] hover:border-[#0284C7]/40'
                }`}
              >
                <div className="text-[12px] font-extrabold">{isFa ? s.labelFa : s.enLabel}</div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Save Button */}
      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="w-full py-2.5 rounded-xl bg-[#0284C7] text-white text-[13px] font-black flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] cursor-pointer hover:bg-[#0369A1] transition-all"
      >
        <Icon name="check" style={{ fontSize: 16 }} />
        <span>{isFa ? 'ثبت و اعمال در باتری ریکاوری' : 'Save Recovery Biofeedback'}</span>
      </button>
    </section>
  )
}
