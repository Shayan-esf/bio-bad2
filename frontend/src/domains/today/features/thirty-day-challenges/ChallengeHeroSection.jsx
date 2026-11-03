import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import ChallengeGordolMascot from './ChallengeGordolMascot.jsx'

export default function ChallengeHeroSection({
  plan,
  selectedDay,
  intensity,
  handleIntensityChange,
}) {
  return (
    <section className="flex flex-col items-center text-center mb-4">
      {/* Blue Titan Gordol Mascot */}
      <ChallengeGordolMascot size={170} className="mb-2" />

      {/* Subtitle Category */}
      <span className="text-xs font-bold text-[var(--label-3)] mb-1">
        {plan.categoryLabel}
      </span>

      {/* Big Bold Day Headline */}
      <h1 className="text-3xl sm:text-4xl font-black text-[var(--label)] tracking-tight m-0 mb-1.5">
        روز {toPersianDigits(selectedDay)}
      </h1>

      {/* Daily Technical / Motivation Cue */}
      <p className="text-xs font-bold text-[var(--label-2)] m-0 mb-3.5">
        {plan.quote}
      </p>

      {/* 3-State Intensity Switcher */}
      <div className="inline-flex items-center p-1 rounded-2xl bg-white dark:bg-zinc-800 border border-black/5 dark:border-white/10 shadow-2xs">
        <button
          type="button"
          onClick={() => handleIntensityChange(intensity === 'lighter' ? 'normal' : 'lighter')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
            intensity === 'lighter'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-[var(--label-2)] hover:text-[var(--label)]'
          }`}
        >
          سبک‌تر
        </button>

        <button
          type="button"
          onClick={() => handleIntensityChange('normal')}
          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
            intensity === 'normal'
              ? 'text-blue-600 dark:text-blue-400 font-black'
              : 'text-[var(--label-3)] hover:text-[var(--label-2)]'
          }`}
          title="شدت استاندارد"
        >
          <span>✨</span>
          <span className="text-[10px]">نرمال</span>
        </button>

        <button
          type="button"
          onClick={() => handleIntensityChange(intensity === 'harder' ? 'normal' : 'harder')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
            intensity === 'harder'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-[var(--label-2)] hover:text-[var(--label)]'
          }`}
        >
          سخت‌تر
        </button>
      </div>
    </section>
  )
}