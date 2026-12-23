import { t } from '@shared/lib/i18n/i18n.js'
import React, { useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function AssistantPromptSheet({
  show,
  onClose,
  isFa,
  formatDigits,
  totalSpecialistPromptsCount,
  librarySearch,
  setLibrarySearch,
  filteredSpecialists = [],
  handleSend,
}) {
  const [activeCategory, setActiveCategory] = useState('all')

  useEffect(() => {
    if (!show) return
    const handleKey = e => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [show, onClose])

  if (!show) return null

  const categories = Array.isArray(filteredSpecialists) ? filteredSpecialists : []
  const effectiveCategory = activeCategory === 'all' || categories.some(c => c.id === activeCategory)
    ? activeCategory
    : 'all'
  const visibleCategories = effectiveCategory === 'all'
    ? categories
    : categories.filter(c => c.id === effectiveCategory)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="prompt-bank-sheet-title"
      className="fixed inset-0 z-[100] flex flex-col justify-end bg-black/65 backdrop-blur-md animate-fade-in select-none sm:items-center sm:justify-center sm:p-4"
    >
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="relative z-10 mx-auto flex h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[32px] border border-black/10 bg-[#f8f9fc] shadow-2xl animate-slide-up dark:border-white/10 dark:bg-[#13141f] sm:h-[88vh] sm:rounded-[28px]"
        dir={isFa ? 'rtl' : 'ltr'}
      >
        {/* Top Grab Handle (mobile) */}
        <div className="shrink-0 pt-3 sm:hidden">
          <div className="mx-auto h-1.5 w-12 rounded-full bg-black/15 dark:bg-white/20" />
        </div>

        {/* Spacious Header */}
        <header className="shrink-0 border-b border-black/[0.06] bg-white/85 px-5 pt-3.5 pb-4 backdrop-blur-sm dark:border-white/[0.08] dark:bg-[#171826]/90 sm:px-6 sm:pt-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/20">
                <Icon name="sparkles" style={{ fontSize: 19 }} />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 id="prompt-bank-sheet-title" className="text-[16px] font-black tracking-tight text-[var(--label)] sm:text-[17px]">
                    {t("Specialist Prompt Bank")}
                  </h3>
                  <span className="rounded-full bg-blue-500/12 px-2.5 py-0.5 text-[10.5px] font-extrabold text-blue-700 dark:text-blue-300">
                    {formatDigits(totalSpecialistPromptsCount)} {isFa ? 'پرامپت' : 'prompts'}
                  </span>
                </div>
                <p className="mt-1 text-[12px] leading-relaxed text-[var(--label-2)]">
                  {isFa
                    ? 'سؤال آماده را انتخاب کنید تا بلافاصله با توجه به داده‌های شما پاسخ داده شود.'
                    : 'Pick a specialist prompt to get an instant personalized answer.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={isFa ? 'بستن' : 'Close'}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-black/[0.06] bg-black/[0.03] text-[var(--label-2)] transition-colors hover:bg-black/[0.07] hover:text-[var(--label)] dark:border-white/[0.08] dark:bg-white/[0.05] dark:hover:bg-white/[0.1] cursor-pointer"
            >
              <Icon name="xmark" style={{ fontSize: 15 }} />
            </button>
          </div>

          {/* Roomy Search Bar */}
          <div className="relative mt-4 flex items-center">
            <span className="pointer-events-none absolute start-3.5 text-[var(--label-3)]">
              <Icon name="search" style={{ fontSize: 15 }} />
            </span>
            <input
              type="text"
              value={librarySearch}
              onChange={e => setLibrarySearch(e.target.value)}
              placeholder={t("Search prompts...")}
              className="w-full rounded-2xl border border-black/[0.08] bg-[#f4f6fb] py-3 ps-10 pe-10 text-[13.5px] font-semibold text-[var(--label)] placeholder:text-[var(--label-3)] focus:border-blue-500/60 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 dark:border-white/[0.1] dark:bg-white/[0.05] dark:focus:bg-[#1c1e2e]"
            />
            {librarySearch && (
              <button
                type="button"
                onClick={() => setLibrarySearch('')}
                aria-label={isFa ? 'پاک کردن جستجو' : 'Clear search'}
                className="absolute end-3 grid h-6 w-6 place-items-center rounded-full bg-black/[0.08] text-[var(--label-2)] hover:bg-black/[0.15] dark:bg-white/[0.1] cursor-pointer"
              >
                <Icon name="xmark" style={{ fontSize: 11 }} />
              </button>
            )}
          </div>

          {/* Category Filter Pills */}
          {categories.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-0.5 no-scrollbar">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className={`shrink-0 rounded-xl px-3.5 py-2 text-[12px] font-bold transition-all cursor-pointer ${
                  effectiveCategory === 'all'
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                    : 'bg-black/[0.04] text-[var(--label-2)] hover:bg-black/[0.08] dark:bg-white/[0.06] dark:hover:bg-white/[0.1]'
                }`}
              >
                {isFa ? 'همه دسته‌ها' : 'All'}
              </button>
              {categories.map(cat => {
                const isActive = effectiveCategory === cat.id
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-[12px] font-bold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                        : 'bg-black/[0.04] text-[var(--label-2)] hover:bg-black/[0.08] dark:bg-white/[0.06] dark:hover:bg-white/[0.1]'
                    }`}
                  >
                    <Icon name={cat.icon} style={{ fontSize: 12 }} />
                    <span>{cat.nameFa || cat.title}</span>
                  </button>
                )
              })}
            </div>
          )}
        </header>

        {/* Scrollable, Spacious Prompt Cards */}
        <div className="flex-1 min-h-0 overflow-y-auto px-5 pt-5 pb-[max(1.75rem,env(safe-area-inset-bottom))] space-y-6 sm:px-6">
          {visibleCategories.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <span className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-black/[0.04] text-[var(--label-3)] dark:bg-white/[0.06]">
                <Icon name="search" style={{ fontSize: 20 }} />
              </span>
              <p className="text-[14px] font-bold text-[var(--label-2)]">
                {t("No prompts match your search")}
              </p>
              {librarySearch && (
                <button
                  type="button"
                  onClick={() => setLibrarySearch('')}
                  className="mt-3 rounded-xl bg-blue-600/10 px-4 py-2 text-[12px] font-bold text-blue-700 hover:bg-blue-600/20 dark:text-blue-300 cursor-pointer"
                >
                  {isFa ? 'نمایش همه پرامپت‌ها' : 'Show all prompts'}
                </button>
              )}
            </div>
          ) : (
            visibleCategories.map(cat => (
              <section key={cat.id} className="space-y-3">
                <div className="flex items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-blue-500/12 text-blue-600 dark:text-blue-400">
                      <Icon name={cat.icon} style={{ fontSize: 15 }} />
                    </span>
                    <h4 className="text-[14px] font-black text-[var(--label)]">
                      {cat.nameFa || cat.title}
                    </h4>
                  </div>
                  <span className="rounded-lg bg-black/[0.04] px-2 py-0.5 text-[10.5px] font-bold text-[var(--label-3)] dark:bg-white/[0.06]">
                    {formatDigits((cat.prompts || []).length)}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(cat.prompts || []).map((p, pIdx) => (
                    <button
                      key={pIdx}
                      type="button"
                      onClick={() => {
                        handleSend(p.promptFa || p.question)
                        onClose()
                      }}
                      className="group flex flex-col justify-between gap-2.5 rounded-2xl border border-black/[0.07] bg-white p-4 text-start shadow-2xs transition-all hover:border-blue-500/40 hover:bg-blue-50/50 hover:shadow-md active:scale-[0.985] dark:border-white/[0.08] dark:bg-[#1a1c2b] dark:hover:border-blue-400/40 dark:hover:bg-blue-500/10 cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[13.5px] font-extrabold leading-snug text-[var(--label)] transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400">
                          {p.titleFa || p.title}
                        </span>
                        <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-black/[0.03] text-[var(--label-3)] transition-all group-hover:bg-blue-600 group-hover:text-white dark:bg-white/[0.06]">
                          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 11 }} />
                        </span>
                      </div>
                      <p className="line-clamp-2 text-[12px] leading-6 text-[var(--label-2)]">
                        {p.promptFa || p.question}
                      </p>
                    </button>
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
