import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function AssistantPromptSheet({
  show,
  onClose,
  isFa,
  formatDigits,
  totalSpecialistPromptsCount,
  librarySearch,
  setLibrarySearch,
  filteredSpecialists,
  handleSend,
}) {
  if (!show) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="prompt-bank-sheet-title"
      className="fixed inset-0 z-[100] flex flex-col justify-end bg-black/65 backdrop-blur-md animate-fade-in select-none"
    >
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="relative z-10 w-full max-w-xl mx-auto max-h-[88vh] bg-white dark:bg-[#151621] rounded-t-[32px] p-4 flex flex-col shadow-2xl border-t border-black/10 dark:border-white/10 animate-slide-up"
        dir={isFa ? 'rtl' : 'ltr'}
      >
        <div className="w-12 h-1 rounded-full bg-black/15 dark:bg-white/20 mx-auto mb-3" />

        <div className="flex items-center justify-between pb-3 border-b border-black/[0.06] dark:border-white/[0.08]">
          <div>
            <h3 id="prompt-bank-sheet-title" className="text-[15px] font-black text-[var(--label)] flex items-center gap-1.5">
              <Icon name="sparkles" style={{ fontSize: 14 }} className="text-blue-600" />
              <span>{isFa ? 'بانک پرامپت‌های تخصصی مربی' : 'Specialist Prompt Bank'}</span>
            </h3>
            <p className="text-[11px] text-[var(--label-3)] mt-0.5">
              {isFa ? `مجموعه ${formatDigits(totalSpecialistPromptsCount)} پرامپت آماده در حوزه‌های بدنسازی، تغذیه و بازتوانی` : 'Tailored athletic prompts for instant guidance.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-black/[0.04] dark:bg-white/[0.06] flex items-center justify-center text-[var(--label-2)] hover:text-[var(--label)] transition-colors cursor-pointer"
          >
            <Icon name="xmark" style={{ fontSize: 14 }} />
          </button>
        </div>

        {/* Search Input Filter */}
        <div className="py-2.5">
          <div className="relative flex items-center">
            <span className="absolute start-3 text-[var(--label-3)] pointer-events-none">
              <Icon name="search" style={{ fontSize: 13 }} />
            </span>
            <input
              type="text"
              value={librarySearch}
              onChange={e => setLibrarySearch(e.target.value)}
              placeholder={isFa ? 'جستجو در پرامپت‌ها و دسته‌بندی‌ها...' : 'Search prompts...'}
              className="w-full ps-9 pe-8 py-2 rounded-xl bg-black/[0.03] dark:bg-white/[0.05] border border-black/[0.06] dark:border-white/[0.08] text-[12.5px] font-bold text-[var(--label)] placeholder:text-[var(--label-3)] focus:outline-none focus:border-blue-500/50"
            />
            {librarySearch && (
              <button
                type="button"
                onClick={() => setLibrarySearch('')}
                className="absolute end-2.5 text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
              >
                <Icon name="xmark" style={{ fontSize: 12 }} />
              </button>
            )}
          </div>
        </div>

        {/* Categories & Specialist Prompts List */}
        <div className="flex-1 overflow-y-auto py-2 space-y-4 max-h-[58vh]">
          {filteredSpecialists.length === 0 ? (
            <div className="py-12 text-center text-[var(--label-3)]">
              <p className="text-[12.5px] font-bold">{isFa ? 'موردی یافت نشد' : 'No prompts match your search'}</p>
            </div>
          ) : (
            filteredSpecialists.map(cat => (
              <div key={cat.id} className="space-y-1.5">
                <div className="flex items-center gap-1.5 px-1">
                  <div className="w-5 h-5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center text-[10px]">
                    <Icon name={cat.icon} style={{ fontSize: 11 }} />
                  </div>
                  <h4 className="text-[12.5px] font-black text-[var(--label)]">
                    {cat.nameFa || cat.title}
                  </h4>
                </div>

                <div className="grid grid-cols-1 gap-1.5">
                  {cat.prompts.map((p, pIdx) => (
                    <button
                      key={pIdx}
                      type="button"
                      onClick={() => {
                        handleSend(p.promptFa || p.question)
                        onClose()
                      }}
                      className="p-2.5 rounded-xl bg-black/[0.02] hover:bg-blue-500/10 dark:bg-white/[0.03] dark:hover:bg-blue-500/15 border border-black/[0.04] dark:border-white/[0.06] hover:border-blue-500/30 text-start transition-all cursor-pointer group active:scale-[0.99]"
                    >
                      <div className="text-[12px] font-extrabold text-[var(--label)] group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {p.titleFa || p.title}
                      </div>
                      <div className="text-[11px] text-[var(--label-3)] font-normal line-clamp-1 mt-0.5">
                        {p.promptFa || p.question}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
