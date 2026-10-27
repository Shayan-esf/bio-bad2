import React, { useState } from 'react'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import { vibrate } from '../../lib/app/sound.js'
import { calculateCircadianMetrics } from '../../lib/profile/profile-model.js'
import Icon from '../ui/Icon.jsx'

/**
 * Creative 24-Hour Circadian Sky Dial & Sleep Recovery Analyzer
 */
export default function CircadianSkyDial({
  wakeTime = '07:00',
  sleepTime = '23:00',
  onWakeChange,
  onSleepChange,
}) {
  const [activeHandle, setActiveHandle] = useState('wake') // 'wake' | 'sleep'

  const metrics = calculateCircadianMetrics(wakeTime, sleepTime)

  const [wH, wM] = String(wakeTime || '07:00').split(':').map(n => parseInt(n, 10) || 0)
  const [sH, sM] = String(sleepTime || '23:00').split(':').map(n => parseInt(n, 10) || 0)

  // Adjust time helper
  const adjustTime = (type, deltaMinutes) => {
    vibrate(8)
    const isW = type === 'wake'
    const curH = isW ? wH : sH
    const curM = isW ? wM : sM

    let totalMin = (curH * 60 + curM + deltaMinutes + 24 * 60) % (24 * 60)
    const newH = Math.floor(totalMin / 60)
    const newM = totalMin % 60
    const str = `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`

    if (isW) {
      onWakeChange?.(str)
    } else {
      onSleepChange?.(str)
    }
  }

  // Quick preset pairings
  const presets = [
    { label: 'سحرخیز', wake: '05:30', sleep: '22:00', icon: 'sun' },
    { label: 'استاندارد', wake: '07:00', sleep: '23:00', icon: 'sparkles' },
    { label: 'دانشجویی / شب‌کار', wake: '09:00', sleep: '01:00', icon: 'moon' },
    { label: 'ورزشکار حرفه‌ای', wake: '06:30', sleep: '22:30', icon: 'bolt' },
  ]

  // Angle calculations on a 24-hour clock (00:00 at top/midnight)
  const wakeAngle = ((wH + wM / 60) / 24) * 360
  const sleepAngle = ((sH + sM / 60) / 24) * 360

  return (
    <div className="space-y-4 max-w-sm mx-auto select-none">
      {/* Dual Selector Header */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setActiveHandle('wake')}
          className={`p-3 rounded-2xl border text-start flex items-center justify-between cursor-pointer transition-all ${
            activeHandle === 'wake'
              ? 'bg-amber-500/15 border-amber-500 ring-1 ring-amber-500 text-amber-600 dark:text-amber-400'
              : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)]'
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
              <Icon name="sun" style={{ fontSize: 16 }} />
            </span>
            <div>
              <div className="text-[10px] font-bold text-[var(--label-3)]">ساعت بیداری</div>
              <div className="text-[17px] font-black font-mono tabular-nums">{toPersianDigits(wakeTime)}</div>
            </div>
          </div>
          <Icon name="chevronDown" style={{ fontSize: 12 }} />
        </button>

        <button
          type="button"
          onClick={() => setActiveHandle('sleep')}
          className={`p-3 rounded-2xl border text-start flex items-center justify-between cursor-pointer transition-all ${
            activeHandle === 'sleep'
              ? 'bg-indigo-500/15 border-indigo-500 ring-1 ring-indigo-500 text-indigo-600 dark:text-indigo-400'
              : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)]'
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-500 flex items-center justify-center shrink-0">
              <Icon name="moon" style={{ fontSize: 16 }} />
            </span>
            <div>
              <div className="text-[10px] font-bold text-[var(--label-3)]">ساعت خواب</div>
              <div className="text-[17px] font-black font-mono tabular-nums">{toPersianDigits(sleepTime)}</div>
            </div>
          </div>
          <Icon name="chevronDown" style={{ fontSize: 12 }} />
        </button>
      </div>

      {/* Main 24-Hour Sky Ring Visualizer Card */}
      <div className="p-4 rounded-3xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 space-y-4 shadow-sm text-center relative overflow-hidden">
        {/* 24-Hour Circadian Sky Ring */}
        <div className="relative flex items-center justify-center py-2">
          {/* Dial SVG */}
          <div className="w-52 h-52 relative flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
              {/* Sky Gradient Circle Definitions */}
              <defs>
                <linearGradient id="skyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#312E81" />
                  <stop offset="25%" stopColor="#F59E0B" />
                  <stop offset="60%" stopColor="#0284C7" />
                  <stop offset="85%" stopColor="#EA580C" />
                  <stop offset="100%" stopColor="#1E1B4B" />
                </linearGradient>
              </defs>

              {/* Background 24h track */}
              <circle cx="100" cy="100" r="82" fill="none" stroke="currentColor" strokeWidth="8" className="text-black/5 dark:text-white/5" />

              {/* Circadian Colored Ring */}
              <circle cx="100" cy="100" r="82" fill="none" stroke="url(#skyGrad)" strokeWidth="10" strokeLinecap="round" className="opacity-90" />
            </svg>

            {/* Inner Dashboard Hub */}
            <div className="w-36 h-36 rounded-full bg-[var(--surface-card)] border border-black/5 dark:border-white/10 shadow-md flex flex-col items-center justify-center p-2 z-10">
              <span className="text-[10px] font-bold text-[var(--label-3)]">مدت خواب شبانه</span>
              <div className="text-[20px] font-black font-mono text-[#0284C7] dark:text-sky-400 my-0.5">
                {toPersianDigits(metrics.sleepHours)}h {toPersianDigits(metrics.sleepMinutes)}m
              </div>
              <span
                className="text-[9px] font-black px-2 py-0.5 rounded-full border truncate max-w-[120px]"
                style={{ backgroundColor: `${metrics.color}15`, color: metrics.color, borderColor: `${metrics.color}30` }}
              >
                {metrics.status === 'optimal' ? 'خواب طلایی' : metrics.status === 'insufficient' ? 'خواب کم' : 'خواب زیاد'}
              </span>
            </div>

            {/* Sun Handle (Wake Time Pointer) */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{ transform: `rotate(${wakeAngle}deg)`, transformOrigin: 'center center' }}
            >
              <div className="absolute top-1 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-amber-500 text-white shadow-lg flex items-center justify-center border-2 border-white pointer-events-auto cursor-pointer">
                <Icon name="sun" style={{ fontSize: 14 }} />
              </div>
            </div>

            {/* Moon Handle (Sleep Time Pointer) */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{ transform: `rotate(${sleepAngle}deg)`, transformOrigin: 'center center' }}
            >
              <div className="absolute top-1 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-indigo-600 text-white shadow-lg flex items-center justify-center border-2 border-white pointer-events-auto cursor-pointer">
                <Icon name="moon" style={{ fontSize: 13 }} />
              </div>
            </div>
          </div>
        </div>

        {/* Stepper Controllers for Active Time */}
        <div className="space-y-1.5 pt-1">
          <div className="text-[11px] font-bold text-[var(--label)]">
            تنظیم دقیقه به دقیقه {activeHandle === 'wake' ? 'ساعت بیداری (خورشید)' : 'ساعت خواب (ماه)'}
          </div>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => adjustTime(activeHandle, -30)}
              className="px-3 py-2 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface-card)] text-xs font-black cursor-pointer"
            >
              -۳۰ د
            </button>
            <button
              type="button"
              onClick={() => adjustTime(activeHandle, -15)}
              className="px-3 py-2 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface-card)] text-xs font-black cursor-pointer"
            >
              -۱۵ د
            </button>
            <button
              type="button"
              onClick={() => adjustTime(activeHandle, +15)}
              className="px-3 py-2 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface-card)] text-xs font-black cursor-pointer"
            >
              +۱۵ د
            </button>
            <button
              type="button"
              onClick={() => adjustTime(activeHandle, +30)}
              className="px-3 py-2 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface-card)] text-xs font-black cursor-pointer"
            >
              +۳۰ د
            </button>
          </div>
        </div>

        {/* Quick Biological Rhythm Presets */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1">
          {presets.map(p => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                vibrate(8)
                onWakeChange?.(p.wake)
                onSleepChange?.(p.sleep)
              }}
              className="p-2 rounded-xl bg-[var(--surface-3)]/60 hover:bg-[var(--surface-card)] text-center cursor-pointer transition-colors"
            >
              <div className="text-[11px] font-black text-[var(--label)]">{p.label}</div>
              <div className="text-[9.5px] font-mono text-[var(--label-3)] mt-0.5">
                {toPersianDigits(p.wake)} - {toPersianDigits(p.sleep)}
              </div>
            </button>
          ))}
        </div>

        {/* Circadian Insights Bar (Caffeine Cutoff & Peak Workout) */}
        <div className="p-3 rounded-2xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 space-y-2 text-start">
          <div className="flex items-center gap-2 text-[11px] font-black text-[var(--label)]">
            <span className="text-amber-500">⚡</span>
            <span>بینش بیولوژیک و ترشح هورمون‌ها:</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[10.5px]">
            <div className="p-2 rounded-xl bg-[var(--surface-2)]">
              <span className="text-[var(--label-3)] block">سقف مصرف کافئین:</span>
              <span className="font-mono font-black text-amber-500 mt-0.5 block">
                تا {toPersianDigits(metrics.caffeineCutoff)} عصر
              </span>
            </div>
            <div className="p-2 rounded-xl bg-[var(--surface-2)]">
              <span className="text-[var(--label-3)] block">اوج قدرت عضلانی:</span>
              <span className="font-mono font-black text-[#0284C7] mt-0.5 block">
                حدود {toPersianDigits(metrics.peakWorkout)} عصر
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
