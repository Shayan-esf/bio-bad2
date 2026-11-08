import { useState, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export default function CoachRoutineBankModal({
  isOpen,
  onClose,
  starterTemplates = [],
  routineBankCatalog = [],
  coachBankRoutines = [],
  onSelectStarterTemplate,
  onSelectRoutineBankPlan,
  onSelectCoachBankRoutine,
}) {
  const [activeTab, setActiveTab] = useState('routine_bank') // 'routine_bank' | 'starter_splits' | 'coach_bank'
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  const categories = [
    { id: 'all', label: 'همه برنامه‌ها' },
    { id: 'splits', label: 'اسپلیت‌ها و روزها' },
    { id: 'equipment', label: 'تجهیزات و محیط' },
    { id: 'goals', label: 'اهداف و مفاصل' },
  ]

  const filteredCatalog = useMemo(() => {
    let list = routineBankCatalog || []
    if (categoryFilter !== 'all') {
      list = list.filter(item => item.category === categoryFilter)
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      list = list.filter(
        item =>
          item.planTitleFa?.toLowerCase().includes(q) ||
          item.planSubtitleFa?.toLowerCase().includes(q) ||
          item.badgeFa?.toLowerCase().includes(q)
      )
    }
    return list
  }, [routineBankCatalog, categoryFilter, searchQuery])

  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs select-none"
      dir="rtl"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full max-w-2xl rounded-3xl bg-[var(--surface,#1c1c1e)] border border-[var(--sep)] text-[var(--label)] shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-[scaleUp_0.15s_ease-out]"
      >
        {/* Modal Header */}
        <div className="p-4 border-b border-[var(--sep)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Icon name="dumbbell" size={17} />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-[var(--label)] m-0">
                بانک روتین‌ها و کاتالوگ جامع تمرینی مربی
              </h3>
              <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
                انتخاب سیستم اسپلیت یا برنامه کاتالوگ جهت درون‌ریزی در روزهای تمرینی شاگرد
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center border-0 cursor-pointer"
          >
            <Icon name="xmark" size={13} />
          </button>
        </div>

        {/* Tab Switcher: Routine Bank vs Starter Templates */}
        <div className="p-3 border-b border-[var(--sep)] bg-[var(--surface-2)]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-xs font-bold overflow-x-auto scrollbar-none">
            <button
              type="button"
              onClick={() => setActiveTab('routine_bank')}
              className={`py-1.5 px-3 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'routine_bank'
                  ? 'bg-amber-600 text-white font-black shadow-xs'
                  : 'text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              <Icon name="bookmark" size={13} />
              <span>بانک روتین‌های بیوپاد ({toPersianDigits(routineBankCatalog.length)})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('starter_splits')}
              className={`py-1.5 px-3 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'starter_splits'
                  ? 'bg-amber-600 text-white font-black shadow-xs'
                  : 'text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              <Icon name="layers" size={13} />
              <span>الگوهای پایه مربی ({toPersianDigits(starterTemplates.length)})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('coach_bank')}
              className={`py-1.5 px-3 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'coach_bank'
                  ? 'bg-amber-600 text-white font-black shadow-xs'
                  : 'text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              <Icon name="star" size={13} />
              <span>الگوهای خودتان ({toPersianDigits(coachBankRoutines.length)})</span>
            </button>
          </div>

          {activeTab === 'routine_bank' && (
            <div className="relative flex-1 sm:max-w-xs">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="جستجو در کاتالوگ..."
                className="w-full ps-8 pe-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-xs font-medium text-[var(--label)] focus:outline-none focus:border-amber-500"
              />
              <div className="absolute inset-y-0 start-2.5 flex items-center pointer-events-none text-[var(--label-3)]">
                <Icon name="search" size={13} />
              </div>
            </div>
          )}
        </div>

        {/* Category Pills (for Routine Bank) */}
        {activeTab === 'routine_bank' && (
          <div className="px-3 pt-2.5 pb-1 flex items-center gap-1.5 overflow-x-auto scrollbar-none text-xs">
            {categories.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`shrink-0 py-1 px-2.5 rounded-lg font-bold transition-all cursor-pointer text-[11px] ${
                  categoryFilter === cat.id
                    ? 'bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/40'
                    : 'bg-[var(--surface-2)] text-[var(--label-3)] hover:text-[var(--label)] border border-[var(--sep)]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        )}

        {/* Body Content List */}
        <div className="p-3 sm:p-4 overflow-y-auto space-y-2.5 flex-1 overscroll-contain">
          {activeTab === 'routine_bank' ? (
            filteredCatalog.length === 0 ? (
              <div className="p-8 text-center text-xs text-[var(--label-3)]">
                برنامه‌ای منطبق با جستجو یافت نشد.
              </div>
            ) : (
              filteredCatalog.map(item => {
                const routinesCount = item.plan?.routines?.length || 0
                return (
                  <div
                    key={item.key}
                    onClick={() => {
                      onSelectRoutineBankPlan(item)
                      onClose()
                    }}
                    className="p-3.5 rounded-2xl bg-[var(--surface-2)] hover:bg-black/5 dark:hover:bg-white/5 border border-[var(--sep)] hover:border-amber-500/50 cursor-pointer transition-all flex items-start justify-between gap-3 group"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-black text-[var(--label)] group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                          {item.planTitleFa}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 font-extrabold border border-amber-500/20">
                          {item.badgeFa || `${toPersianDigits(routinesCount)} جلسه`}
                        </span>
                        {item.isRecommended && (
                          <span className="text-[9.5px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-black">
                            پیشنهادی شاگرد
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[var(--label-3)] m-0 leading-relaxed line-clamp-2">
                        {item.planSubtitleFa}
                      </p>
                      <div className="text-[10px] text-[var(--label-2)] pt-1 flex items-center gap-1.5 flex-wrap">
                        {(item.plan?.routines || []).map((r, rIdx) => (
                          <span key={rIdx} className="px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--sep)] text-[9.5px]">
                            {r.name || `جلسه ${toPersianDigits(rIdx + 1)}`} ({toPersianDigits(r.ex?.length || 0)} حرکت)
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400 mt-1">
                      <span>درون‌ریزی</span>
                      <Icon name="chevronLeft" size={14} />
                    </div>
                  </div>
                )
              })
            )
          ) : activeTab === 'starter_splits' ? (
            starterTemplates.map(tpl => (
              <div
                key={tpl.id}
                onClick={() => {
                  onSelectStarterTemplate(tpl)
                  onClose()
                }}
                className="p-3.5 rounded-2xl bg-[var(--surface-2)] hover:bg-black/5 dark:hover:bg-white/5 border border-[var(--sep)] hover:border-amber-500/50 cursor-pointer transition-all flex items-start justify-between gap-3 group"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-[var(--label)] group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                      {tpl.title}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 font-extrabold">
                      {toPersianDigits(tpl.days.length)} روز
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--label-3)] m-0 leading-relaxed">
                    {tpl.desc}
                  </p>
                  <div className="text-[10.5px] text-[var(--label-2)] pt-1 flex items-center gap-1.5 flex-wrap">
                    {tpl.days.map(d => (
                      <span key={d.dayId} className="px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--sep)] text-[10px]">
                        {d.title.split(':')[0]}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400 mt-1">
                  <span>اعمال الگو</span>
                  <Icon name="chevronLeft" size={14} />
                </div>
              </div>
            ))
          ) : coachBankRoutines.length === 0 ? (
            <div className="p-8 text-center text-xs text-[var(--label-3)]">
              هنوز الگویی در بانک برنامه تمرینی خودتان ذخیره نکرده‌اید.
            </div>
          ) : (
            coachBankRoutines.map(record => {
              const days = record.payload?.days || []
              return (
                <div
                  key={record.id}
                  onClick={() => {
                    onSelectCoachBankRoutine?.(record)
                    onClose()
                  }}
                  className="p-3.5 rounded-2xl bg-[var(--surface-2)] hover:bg-black/5 dark:hover:bg-white/5 border border-[var(--sep)] hover:border-amber-500/50 cursor-pointer transition-all flex items-start justify-between gap-3 group"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-black text-[var(--label)] group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                        {record.title}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 font-extrabold">
                        {toPersianDigits(days.length)} روز
                      </span>
                    </div>
                    {record.subtitle ? (
                      <p className="text-[11px] text-[var(--label-3)] m-0 leading-relaxed">
                        {record.subtitle}
                      </p>
                    ) : null}
                    <div className="text-[10.5px] text-[var(--label-2)] pt-1 flex items-center gap-1.5 flex-wrap">
                      {days.map((d, dIdx) => (
                        <span
                          key={d.dayId || dIdx}
                          className="px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--sep)] text-[10px]"
                        >
                          {(d.title || d.name || 'جلسه').split(':')[0]} ({toPersianDigits((d.exercises || d.ex || []).length)} حرکت)
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400 mt-1">
                    <span>اعمال الگو</span>
                    <Icon name="chevronLeft" size={14} />
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
