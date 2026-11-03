import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { Block } from '../GymDetailsPrimitives.jsx'
import { DEFAULT_PEAK_HOURS } from '@domains/membership/lib/gym-detail.js'

export default function PeakHoursBlock({ values, patch }) {
  return (
    <Block
      icon="chartLine"
      title="تنظیم ساعات شلوغی و خلوتی سالن (Peak Hours Heatmap)"
      hint="مدیر سالن می‌تواند وضعیت تراکم جمعیت سالن در بازه‌های زمانی مختلف را برای راهنمایی ورزشکاران تنظیم کند."
      tone="amber"
    >
      <div className="space-y-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
          {(values.peakHours || DEFAULT_PEAK_HOURS).map((item, idx) => {
            const currentLevel = item.level || (item.pct > 70 ? 'peak' : item.pct > 45 ? 'medium' : 'low')
            return (
              <div
                key={idx}
                className="p-3 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] flex flex-col justify-between gap-2 shadow-2xs"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-[var(--label)]">{item.slot}</span>
                    <span
                      className={`text-[9.5px] font-black px-1.5 py-0.5 rounded-md ${
                        currentLevel === 'peak'
                          ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                          : currentLevel === 'medium'
                          ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                          : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                      }`}
                    >
                      {currentLevel === 'peak' ? 'اوج شلوغی' : currentLevel === 'medium' ? 'متوسط' : 'خلوت'}
                    </span>
                  </div>
                  <div className="text-[10px] text-[var(--label-3)] font-mono mt-1 ltr-text text-start">
                    {item.hours}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1 pt-1.5 border-t border-[var(--sep)]/60">
                  {[
                    { key: 'low', label: 'خلوت', color: 'hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400', active: 'bg-emerald-500 text-white' },
                    { key: 'medium', label: 'متوسط', color: 'hover:bg-amber-500/20 text-amber-600 dark:text-amber-400', active: 'bg-amber-500 text-stone-950 font-black' },
                    { key: 'peak', label: 'شلوغ', color: 'hover:bg-rose-500/20 text-rose-600 dark:text-rose-400', active: 'bg-rose-500 text-white' },
                  ].map(lvl => (
                    <button
                      key={lvl.key}
                      type="button"
                      aria-pressed={currentLevel === lvl.key}
                      onClick={() => {
                        const updated = (values.peakHours || DEFAULT_PEAK_HOURS).map((ph, i) =>
                          i === idx
                            ? {
                                ...ph,
                                level: lvl.key,
                                pct: lvl.key === 'peak' ? 90 : lvl.key === 'medium' ? 55 : 30,
                                status: lvl.key === 'peak' ? 'اوج شلوغی' : lvl.key === 'medium' ? 'متوسط' : 'خلوت',
                                tone: lvl.key === 'peak' ? 'rose' : lvl.key === 'medium' ? 'amber' : 'emerald',
                              }
                            : ph
                        )
                        patch({ peakHours: updated })
                      }}
                      className={`py-1 text-[9.5px] rounded-lg transition-colors cursor-pointer font-bold focus-visible:ring-1 focus-visible:ring-blue-500/50 outline-none ${
                        currentLevel === lvl.key ? lvl.active : `bg-[var(--surface-2)] text-[var(--label-2)] ${lvl.color}`
                      }`}
                    >
                      {lvl.label}
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
        <div className="text-[10px] text-[var(--label-3)] flex items-center gap-1.5 pt-0.5">
          <Icon name="info" size={12} className="text-amber-500 shrink-0" />
          <span>تراکم تنظیمی در نمودار هیت‌مپ گرافیکی پروفایل باشگاه جهت انتخاب ساعات خلوت‌تر نمایش داده می‌شود.</span>
        </div>
      </div>
    </Block>
  )
}