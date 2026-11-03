import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export default function MedicalSupplementGroups({
  interactions,
  groupedActiveItems,
  takenList,
  handleBatchToggleWindow,
  onToggleDayMedicalSupplement,
  onToggleActiveMedicalSupplement,
  handleRemoveCustom,
}) {
  return (
    <div className="space-y-4 mb-2">
      {/* Scientific Advisory & Interaction Warnings */}
      {interactions.length > 0 && (
        <div className="space-y-2">
          {interactions.map(w => (
            <div
              key={w.id}
              className={`p-3 rounded-2xl border flex items-start gap-2.5 text-start ${
                w.type === 'warning'
                  ? 'bg-amber-500/10 border-amber-500/25 text-amber-800 dark:text-amber-300'
                  : 'bg-blue-500/10 border-blue-500/25 text-blue-800 dark:text-blue-300'
              }`}
            >
              <span className="text-sm shrink-0 mt-0.5">
                {w.type === 'warning' ? '⚠️' : '💡'}
              </span>
              <div className="min-w-0 space-y-0.5">
                <div className="text-[11.5px] font-black">
                  {w.title}
                </div>
                <p className="text-[10.5px] text-[var(--label-2)] m-0 leading-relaxed">
                  {w.message}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Grouped by Biological Timing Windows with 1-Click Batch Completion */}
      {groupedActiveItems.map(group => {
        const groupTakenCount = group.items.filter(item => takenList.includes(item.id)).length
        const isGroupAllTaken = groupTakenCount === group.items.length && group.items.length > 0

        return (
          <div
            key={group.id}
            className="p-3.5 rounded-2xl bg-[var(--surface-2)]/70 border border-[var(--sep)] space-y-2.5"
          >
            {/* Window Header */}
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className={`w-7 h-7 rounded-lg ${group.bg} ${group.color} flex items-center justify-center`}>
                  <Icon name={group.icon} size={14} />
                </span>
                <div>
                  <div className="text-xs font-black text-[var(--label)] flex items-center gap-1.5">
                    <span>{group.label}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-md bg-[var(--surface)] text-[var(--label-2)] border border-[var(--sep)]">
                      {toPersianDigits(groupTakenCount)} / {toPersianDigits(group.items.length)}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleBatchToggleWindow(group.items)}
                className={`text-[10.5px] font-bold px-2.5 py-1 rounded-xl border transition-all cursor-pointer flex items-center gap-1 ${
                  isGroupAllTaken
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                    : 'bg-[var(--surface)] border-[var(--sep)] text-[var(--label-2)] hover:border-purple-500/40 hover:text-purple-600'
                }`}
              >
                <span>{isGroupAllTaken ? '✓' : '⚡'}</span>
                <span>{isGroupAllTaken ? 'همه مصرف شد' : 'ثبت مصرف همه'}</span>
              </button>
            </div>

            {/* Window Items Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {group.items.map(item => {
                const isTaken = takenList.includes(item.id)
                return (
                  <div
                    key={item.id}
                    className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 transition-all cursor-pointer ${
                      isTaken
                        ? 'bg-purple-500/10 border-purple-500/30'
                        : 'bg-[var(--surface)] border-[var(--sep)] hover:border-purple-500/30'
                    }`}
                    onClick={() => onToggleDayMedicalSupplement(item.id)}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <button
                        type="button"
                        aria-label={isTaken ? 'Mark not taken' : 'Mark taken'}
                        className={`w-5 h-5 rounded-lg flex items-center justify-center text-[11px] font-bold transition-all shrink-0 ${
                          isTaken
                            ? 'bg-purple-600 text-white shadow-xs'
                            : 'bg-black/10 dark:bg-white/10 text-transparent'
                        }`}
                      >
                        ✓
                      </button>

                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`text-xs font-black truncate ${
                              isTaken
                                ? 'text-purple-600 dark:text-purple-400 line-through opacity-80'
                                : 'text-[var(--label)]'
                            }`}
                          >
                            {item.title}
                          </span>

                          {item.isCoachPrescribed && (
                            <span className="text-[8.5px] px-1.5 py-0.2 rounded-md bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30 font-black">
                              تجویز مربی
                            </span>
                          )}

                          {item.isCustom && (
                            <span className="text-[8.5px] px-1.5 py-0.2 rounded-md bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/25 font-bold">
                              سفارشی
                            </span>
                          )}
                        </div>

                        <div className="text-[10px] text-[var(--label-3)] font-mono flex items-center gap-1.5 flex-wrap">
                          <span>دوز: {item.dose}</span>
                          <span>•</span>
                          <span>{item.timing}</span>
                        </div>

                        {item.method && (
                          <div className="text-[9.5px] text-[var(--label-3)] truncate">
                            نحوه: {item.method}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Remove action */}
                    {!item.isCoachPrescribed && (
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation()
                          if (item.isCustom) {
                            handleRemoveCustom(item.id)
                          } else {
                            onToggleActiveMedicalSupplement(item.id)
                          }
                        }}
                        className="p-1.5 rounded-lg text-[var(--label-3)] hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer transition-colors shrink-0"
                        title="حذف از برنامه"
                      >
                        <Icon name="trash" size={12} />
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}