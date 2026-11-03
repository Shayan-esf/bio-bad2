import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import InAppCardPreview from './InAppCardPreview.jsx'

export default function InAppCardsSections({
  loading,
  pagesToRender,
  getFilteredPageArticles,
  openFormModal,
  toggleStatus,
  deleteCard,
}) {
  return (
    <>
      {loading ? (
        <div className="py-16 text-center text-xs text-[var(--label-3)] font-semibold">
          درحال بارگذاری آموزش‌های متصل به صفحات اپلیکیشن...
        </div>
      ) : (
        <div className="space-y-8">
          {pagesToRender.map(page => {
            const pageArticles = getFilteredPageArticles(page.id)
            const activeCount = pageArticles.filter(a => a.published).length

            return (
              <section
                key={page.id}
                className="rounded-3xl p-4 sm:p-5 bg-[var(--surface-1)] border border-black/7 dark:border-white/7 shadow-2xs space-y-4"
              >
                {/* Section Header with Destination Details */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-black/5 dark:border-white/5">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm shadow-xs"
                      style={{ backgroundColor: page.color }}
                    >
                      <Icon name={page.icon} size={16} />
                    </span>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm sm:text-base font-black text-[var(--label)] m-0">
                          {page.title}
                        </h3>
                        {/* Target Component Pill */}
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-500/20">
                          {page.componentName}
                        </span>
                        {/* Route Pill */}
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-black/5 dark:bg-white/10 text-[var(--label-2)]">
                          {page.route}
                        </span>
                        {/* Active Count Pill */}
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold tabular-nums">
                          {toPersianDigits(activeCount)} فعال در اپ
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
                        {page.desc}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openFormModal(null, page)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold text-xs border border-emerald-500/25 transition-all cursor-pointer"
                  >
                    <Icon name="plus" size={12} />
                    <span>+ افزودن به این صفحه</span>
                  </button>
                </div>

                {/* Section Content: Cards Grid or Clean Empty State */}
                {pageArticles.length === 0 ? (
                  <div className="py-10 px-4 text-center rounded-2xl bg-[var(--surface-2)]/40 border border-dashed border-black/10 dark:border-white/10">
                    <p className="text-xs text-[var(--label-3)] mb-2 font-medium">
                      هیچ آموزش فعالی برای کاروسل «{page.title}» پیدا نشد.
                    </p>
                    <button
                      type="button"
                      onClick={() => openFormModal(null, page)}
                      className="text-xs text-emerald-600 dark:text-emerald-400 font-bold hover:underline cursor-pointer"
                    >
                      + افزودن اولین آموزش به کاروسل «{page.title}»
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {pageArticles.map(c => (
                      <InAppCardPreview
                        key={c.id}
                        c={c}
                        page={page}
                        toggleStatus={toggleStatus}
                        deleteCard={deleteCard}
                        openFormModal={openFormModal}
                      />
                    ))}
                  </div>
                )}
              </section>
            )
          })}
        </div>
      )}
    </>
  )
}