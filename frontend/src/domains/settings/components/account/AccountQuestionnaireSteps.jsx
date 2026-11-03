import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { QUESTIONNAIRE_STEPS } from '@shared/lib/profile/profile-model.js'
import { getStepSummary } from './account-helpers.js'
import AccountStepInlineEditor from './AccountStepInlineEditor.jsx'

export default function AccountQuestionnaireSteps({
  profile,
  onFieldChange,
  onOpenStepInAnalysis,
  isFa = true,
}) {
  const [expandedIndex, setExpandedIndex] = useState(null)
  const [filter, setFilter] = useState('all') // 'all' | 'completed' | 'incomplete'

  const toggleExpand = idx => {
    setExpandedIndex(prev => (prev === idx ? null : idx))
  }

  const stepsWithStatus = QUESTIONNAIRE_STEPS.map(step => {
    const isCompleted = step.check(profile)
    return {
      ...step,
      isCompleted,
      summary: getStepSummary(step.index, profile, isFa),
    }
  })

  const filteredSteps = stepsWithStatus.filter(s => {
    if (filter === 'completed') return s.isCompleted
    if (filter === 'incomplete') return !s.isCompleted
    return true
  })

  const completedCount = stepsWithStatus.filter(s => s.isCompleted).length
  const totalCount = stepsWithStatus.length

  return (
    <div className="space-y-2.5">
      {/* Section Header with Stats and Filters */}
      <div className="flex items-center justify-between px-1">
        <div>
          <div className="text-[12px] font-extrabold text-[var(--label)]">
            {isFa ? 'پرسش‌نامه و آنالیز جامع ۱۷ مرحله‌ای' : '17-Step Questionnaire Questions'}
          </div>
          <div className="text-[10px] text-[var(--label-3)] mt-0.5">
            {isFa
              ? `${toPersianDigits(completedCount)} از ${toPersianDigits(totalCount)} سوال پاسخ داده شده است (کلیک برای ویرایش درجا)`
              : `${completedCount} of ${totalCount} questions answered (click to edit in-place)`}
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1 bg-[var(--surface-2)] p-0.5 rounded-xl text-[10.5px] font-bold">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-2 py-0.5 rounded-lg transition-all cursor-pointer ${
              filter === 'all' ? 'bg-[#0284C7] text-white shadow-xs' : 'text-[var(--label-2)]'
            }`}
          >
            {isFa ? 'همه' : 'All'}
          </button>
          <button
            type="button"
            onClick={() => setFilter('incomplete')}
            className={`px-2 py-0.5 rounded-lg transition-all cursor-pointer ${
              filter === 'incomplete' ? 'bg-[#0284C7] text-white shadow-xs' : 'text-[var(--label-2)]'
            }`}
          >
            {isFa ? 'ناقص' : 'Pending'}
          </button>
          <button
            type="button"
            onClick={() => setFilter('completed')}
            className={`px-2 py-0.5 rounded-lg transition-all cursor-pointer ${
              filter === 'completed' ? 'bg-[#0284C7] text-white shadow-xs' : 'text-[var(--label-2)]'
            }`}
          >
            {isFa ? 'تکمیل' : 'Done'}
          </button>
        </div>
      </div>

      {/* Questions List */}
      <div className="rounded-2xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 divide-y divide-[var(--sep)] shadow-sm overflow-hidden">
        {filteredSteps.map(st => {
          const isExpanded = expandedIndex === st.index
          return (
            <div key={st.index} className="transition-colors">
              {/* Question Row Header */}
              <div
                onClick={() => toggleExpand(st.index)}
                className={`p-3.5 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                  isExpanded ? 'bg-[var(--surface-2)]/50' : 'hover:bg-[var(--surface-2)]/30'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {/* Step Number Circle */}
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[10.5px] font-black shrink-0 ${
                      st.isCompleted
                        ? 'bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30'
                        : 'bg-amber-400/15 text-amber-600 dark:text-amber-400 border border-amber-400/30'
                    }`}
                  >
                    {st.isCompleted ? '✓' : toPersianDigits(st.index + 1)}
                  </div>

                  <div className="min-w-0 text-start">
                    <div className="text-[12px] font-bold text-[var(--label)] flex items-center gap-1.5 truncate">
                      <span>{st.titleFa}</span>
                      <span className="text-[9px] font-mono text-[var(--label-3)] bg-[var(--surface-2)] px-1 rounded">
                        #{toPersianDigits(st.index + 1)}
                      </span>
                    </div>
                    <div className="text-[10px] text-[var(--label-2)] truncate mt-0.5">
                      {st.summary}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-[9.5px] font-black px-1.5 py-0.5 rounded-md ${
                      st.isCompleted
                        ? 'bg-[#10B981]/10 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-400/20 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {st.isCompleted ? (isFa ? 'تکمیل' : 'Done') : (isFa ? 'نیاز به ثبت' : 'Pending')}
                  </span>
                  <div className="text-[var(--label-3)]">
                    <Icon name={isExpanded ? 'chevronUp' : 'chevronDown'} style={{ fontSize: 11 }} />
                  </div>
                </div>
              </div>

              {/* Inline Editor (Expands in place) */}
              {isExpanded && (
                <AccountStepInlineEditor
                  index={st.index}
                  profile={profile}
                  onFieldChange={onFieldChange}
                  onOpenStepInAnalysis={onOpenStepInAnalysis}
                  isFa={isFa}
                />
              )}
            </div>
          )
        })}

        {filteredSteps.length === 0 && (
          <div className="p-6 text-center text-[12px] text-[var(--label-3)]">
            {isFa ? 'هیچ سوالی با این فیلتر یافت نشد.' : 'No questions match this filter.'}
          </div>
        )}
      </div>
    </div>
  )
}
