import React, { useState } from 'react'
import CardHeader from '@shared/ui/CardHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  TEMPTATION_ITEMS,
  TEMPTATION_TRIGGERS,
} from '@domains/nutrition/lib/temptations/temptations-model.js'

const ITEM_EMOJI = {
  fast_food: '🍕',
  greasy_food: '🍟',
  sweets: '🍰',
  snacks: '🍿',
  salty_food: '🥨',
  smoking: '🚭',
  overeating: '🍽️',
  no_refusal: '➖',
}

export default function TemptationsSelectorCard({
  todayLogs = [],
  onAddLog,
  onDeleteLog,
  onOpenUTurn,
}) {
  const [selectedItemId, setSelectedItemId] = useState(null)
  const [selectedTriggerId, setSelectedTriggerId] = useState(null)

  const selectedItem = TEMPTATION_ITEMS.find(item => item.id === selectedItemId)
  const hasNoRefusalToday = todayLogs.some(log => log?.itemId === 'no_refusal')

  const handleSelect = id => {
    setSelectedItemId(prev => {
      const next = prev === id ? null : id
      if (!next || next === 'no_refusal') setSelectedTriggerId(null)
      return next
    })
  }

  const handleSubmit = () => {
    if (!selectedItemId) return
    if (selectedTriggerId && selectedItemId !== 'no_refusal') {
      onAddLog(selectedItemId, selectedTriggerId)
    } else {
      onAddLog(selectedItemId)
    }
    setSelectedItemId(null)
    setSelectedTriggerId(null)
  }

  return (
    <section
      className="card emerald rounded-3xl border border-emerald-500/15 bg-[var(--surface-1)] p-4 shadow-sm"
      data-tone="emerald"
      aria-label="ثبت مورد امروز"
    >
      <CardHeader
        title="ثبت مورد امروز"
        icon="target"
        tone="emerald"
        size="sm"
        className="!mb-3"
      />

      {/* 8 Items Attractive Tactile Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        {TEMPTATION_ITEMS.map(item => {
          const isSelected = selectedItemId === item.id
          const isNeutral = item.id === 'no_refusal'
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-pressed={isSelected}
              style={
                !isSelected && !isNeutral
                  ? { backgroundColor: `color-mix(in srgb, ${item.color} 7%, var(--surface-2))` }
                  : undefined
              }
              className={`group relative flex min-h-[92px] cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border p-3.5 text-start transition-all duration-150 active:scale-[0.97] ${
                isSelected
                  ? 'border-emerald-600 bg-gradient-to-br from-emerald-500/18 via-emerald-500/10 to-transparent shadow-sm ring-2 ring-emerald-500/25'
                  : isNeutral
                    ? 'border-dashed border-[var(--sep)] bg-[var(--surface-2)]/60 hover:border-emerald-500/35'
                    : 'border-black/[0.06] hover:border-emerald-500/40 dark:border-white/[0.08]'
              }`}
            >
              {/* Soft Corner Glow */}
              {!isNeutral && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -end-4 -top-4 size-16 rounded-full opacity-20 blur-lg transition-opacity group-hover:opacity-35"
                  style={{ backgroundColor: item.color }}
                />
              )}

              <div className="relative flex w-full items-center justify-between gap-2">
                <span
                  className={`flex size-10 shrink-0 items-center justify-center rounded-2xl text-[20px] shadow-xs transition-transform duration-150 group-hover:scale-105 ${
                    isSelected
                      ? 'bg-white ring-2 ring-emerald-500/30 dark:bg-emerald-950'
                      : 'bg-white/90 dark:bg-white/10'
                  }`}
                >
                  {ITEM_EMOJI[item.id] || '✨'}
                </span>

                <span
                  className={`inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full px-2 text-[11px] font-black tabular-nums transition-colors ${
                    isSelected
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : isNeutral
                        ? 'bg-black/[0.06] text-[var(--label-3)] dark:bg-white/10'
                        : 'bg-white/85 text-emerald-700 shadow-2xs dark:bg-white/10 dark:text-emerald-300'
                  }`}
                >
                  {isSelected ? '✓' : item.points > 0 ? `+${toPersianDigits(item.points)}` : toPersianDigits(0)}
                </span>
              </div>

              <div className="relative mt-2.5">
                <span
                  className={`block text-[13px] font-black leading-snug ${
                    isSelected
                      ? 'text-emerald-900 dark:text-emerald-100'
                      : 'text-[var(--label)]'
                  }`}
                >
                  {item.label}
                </span>
              </div>
            </button>
          )
        })}
      </div>

      {/* Optional Trigger Picker when a resistance item is selected */}
      {selectedItem && selectedItem.id !== 'no_refusal' && (
        <div className="mt-3 rounded-2xl border border-emerald-500/15 bg-emerald-500/[0.05] p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold text-[var(--label)]">
              محرک این وسوسه چه بود؟
            </span>
            <span className="text-[10px] font-semibold text-[var(--label-3)]">
              اختیاری
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {TEMPTATION_TRIGGERS.map(trigger => {
              const active = selectedTriggerId === trigger.id
              return (
                <button
                  key={trigger.id}
                  type="button"
                  onClick={() => setSelectedTriggerId(prev => (prev === trigger.id ? null : trigger.id))}
                  className={`cursor-pointer rounded-xl border px-2.5 py-1 text-[10.5px] font-bold transition-colors ${
                    active
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-[var(--sep)] bg-[var(--surface-1)] text-[var(--label-2)] hover:border-emerald-500/35'
                  }`}
                >
                  <span>{trigger.icon} </span>
                  <span>{trigger.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Submit Action */}
      <div className="mt-3.5">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!selectedItemId}
          className={`flex min-h-12 w-full items-center justify-center rounded-2xl text-sm font-black transition-all duration-150 active:scale-[0.99] ${
            selectedItemId
              ? 'cursor-pointer bg-emerald-600 text-white shadow-sm shadow-emerald-600/25 hover:bg-emerald-700'
              : 'cursor-not-allowed bg-[var(--surface-2)] text-[var(--label-3)]'
          }`}
        >
          ثبت
        </button>
      </div>

      {/* Today's Log List */}
      <div className="mt-3.5 border-t border-[var(--sep)] pt-3">
        {todayLogs.length === 0 ? (
          <p className="m-0 text-center text-[11.5px] font-medium text-[var(--label-3)]">
            هنوز چیزی ثبت نشده است.
          </p>
        ) : (
          <div className="space-y-2 text-start">
            <div className="flex items-center justify-between text-[11px] font-bold text-[var(--label-2)]">
              <span>ثبت‌های امروز</span>
              <span className="tabular-nums text-emerald-700 dark:text-emerald-300">
                {toPersianDigits(todayLogs.length)} مورد
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {todayLogs.map(log => (
                <span
                  key={log.id}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.08] px-2.5 py-1 text-xs font-bold text-[var(--label)]"
                >
                  <span>{ITEM_EMOJI[log.itemId] || '✓'}</span>
                  <span>{log.label}</span>
                  {log.triggerLabel && (
                    <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.2 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                      {log.triggerLabel}
                    </span>
                  )}
                  {log.time && (
                    <span className="text-[10px] font-medium tabular-nums text-[var(--label-3)]">
                      {toPersianDigits(log.time)}
                    </span>
                  )}
                  {onDeleteLog && (
                    <button
                      type="button"
                      onClick={() => onDeleteLog(log.id)}
                      aria-label={`حذف ثبت ${log.label}`}
                      className="ms-0.5 grid size-4 cursor-pointer place-items-center rounded-full text-[var(--label-3)] transition-colors hover:bg-rose-500/15 hover:text-rose-600"
                    >
                      <Icon name="x" size={11} />
                    </button>
                  )}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Non-judgmental U-Turn bridge if user logged "no_refusal" today */}
      {hasNoRefusalToday && (
        <div className="mt-3.5 flex items-center justify-between gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-3">
          <div className="min-w-0">
            <strong className="block text-xs font-black text-[var(--label)]">
              لغزش بخشی از مسیر است، نه پایان آن
            </strong>
            <p className="mb-0 mt-0.5 text-[11px] leading-5 text-[var(--label-2)]">
              خوراکی پرکالری امروز را در «دور برگردان» ثبت کن تا برنامهٔ جبرانی فردا ساعت ۸ صبح آماده شود.
            </p>
          </div>
          {onOpenUTurn && (
            <button
              type="button"
              onClick={onOpenUTurn}
              className="shrink-0 cursor-pointer rounded-xl bg-emerald-600 px-3 py-2 text-[11px] font-black text-white transition-colors hover:bg-emerald-700"
            >
              دور برگردان
            </button>
          )}
        </div>
      )}
    </section>
  )
}
