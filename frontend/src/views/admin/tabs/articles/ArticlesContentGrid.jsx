import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { INAPP_PAGES } from '@data/admin/articles-meta.js'
import InAppArticleCard from '../InAppArticleCard.jsx'
import CmsArticleCard from '../CmsArticleCard.jsx'

export default function ArticlesContentGrid({
  loading,
  filteredArticles,
  viewMode,
  inAppPageFilter,
  openFormModal,
  toggleStatus,
  deleteArticle,
}) {
  return (
    <>
      {loading ? (
        <div className="py-16 text-center text-xs text-[var(--label-3)] font-semibold">
          درحال بارگذاری پایگاه دانش و محتوا...
        </div>
      ) : filteredArticles.length === 0 ? (
        <section className="rounded-3xl p-12 bg-[var(--surface-1)] border border-black/6 dark:border-white/6 text-center">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mx-auto mb-3">
            <Icon name="note" size={22} />
          </div>
          <h4 className="text-sm font-black text-[var(--label)] mb-1">
            هیچ مطلبی با این فیلترها یافت نشد
          </h4>
          <p className="text-xs text-[var(--label-2)] mb-4 max-w-sm mx-auto leading-relaxed">
            می‌توانید با کلیک بر روی دکمه زیر، اولین محتوا یا آموزش را برای این بخش ایجاد و منتشر کنید.
          </p>
          <button
            type="button"
            onClick={() => openFormModal(null, viewMode === 'in_app' ? (inAppPageFilter !== 'all' ? inAppPageFilter : 'readiness') : 'article')}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs shadow-2xs hover:bg-indigo-700 active:scale-95 transition-all cursor-pointer"
          >
            + ایجاد اولین محتوا
          </button>
        </section>
      ) : viewMode === 'in_app' ? (
        /* ================= IN-APP CARDS GROUPED BY TARGET PAGES ================= */
        <div className="space-y-6">
          {INAPP_PAGES.map(page => {
            if (inAppPageFilter !== 'all' && inAppPageFilter !== page.id) return null
            const pageArticles = filteredArticles.filter(a => a.category === page.id)

            return (
              <section
                key={page.id}
                className="rounded-3xl p-4 sm:p-5 bg-[var(--surface-1)] border border-black/8 dark:border-white/8 space-y-4 shadow-2xs"
              >
                {/* Page Section Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-black/5 dark:border-white/5">
                  <div className="flex items-start sm:items-center gap-3">
                    <span
                      className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-sm"
                      style={{ backgroundColor: page.color }}
                    >
                      <Icon name={page.icon} size={18} />
                    </span>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm sm:text-base font-black text-[var(--label)] m-0">
                          آموزش‌های انتهای صفحه «{page.title}»
                        </h3>
                        <span className="font-mono text-[10.5px] px-2 py-0.5 rounded-md bg-[var(--surface-3)] text-[var(--label-2)] border border-black/5 dark:border-white/5 font-bold">
                          {page.componentName}
                        </span>
                        <span className="font-mono text-[10.5px] px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-bold">
                          {page.route}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--label-3)] m-0 mt-1 font-medium">
                        {page.desc}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                    <span className="text-xs font-bold text-[var(--label-2)] bg-[var(--surface-2)] px-2.5 py-1 rounded-xl tabular-nums border border-black/5 dark:border-white/5">
                      {toPersianDigits(pageArticles.length)} محتوای آموزشی
                    </span>
                    <button
                      type="button"
                      onClick={() => openFormModal(null, page.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-xs active:scale-95 transition-all cursor-pointer"
                    >
                      <Icon name="plus" size={13} />
                      <span>افزودن آموزش</span>
                    </button>
                  </div>
                </div>

                {/* Cards for this Page */}
                {pageArticles.length === 0 ? (
                  <div className="p-8 rounded-2xl bg-[var(--surface-2)]/40 border border-dashed border-black/10 dark:border-white/10 text-center">
                    <p className="text-xs text-[var(--label-3)] m-0 mb-2 font-medium">
                      هیچ محتوای آموزشی با فیلترهای فعلی برای کاروسل این صفحه وجود ندارد.
                    </p>
                    <button
                      type="button"
                      onClick={() => openFormModal(null, page.id)}
                      className="text-xs text-emerald-600 dark:text-emerald-400 font-bold hover:underline cursor-pointer"
                    >
                      + افزودن اولین آموزش به کاروسل «{page.title}»
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {pageArticles.map(a => (
                      <InAppArticleCard
                        key={a.id}
                        a={a}
                        page={page}
                        toggleStatus={toggleStatus}
                        openFormModal={openFormModal}
                        deleteArticle={deleteArticle}
                      />
                    ))}
                  </div>
                )}
              </section>
            )
          })}
        </div>
      ) : (
        /* ================= CMS STANDARD GRID ================= */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredArticles.map(a => (
            <CmsArticleCard
              key={a.id}
              a={a}
              toggleStatus={toggleStatus}
              openFormModal={openFormModal}
              deleteArticle={deleteArticle}
            />
          ))}
        </div>
      )}
    </>
  )
}