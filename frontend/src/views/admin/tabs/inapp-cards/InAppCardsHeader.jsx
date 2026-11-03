import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { INAPP_PAGES } from '@data/admin/inapp-pages.js'

export default function InAppCardsHeader({
  seeding,
  handleSeedDefaults,
  openFormModal,
  selectedPage,
  setSelectedPage,
  pagesToRender,
  totalCards,
  inAppArticles,
}) {
  return (
    <section className="rounded-3xl p-5 bg-gradient-to-br from-emerald-500/[0.08] via-[var(--surface-1)] to-[var(--surface-1)] border border-emerald-500/20 shadow-xs">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-black/5 dark:border-white/5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              <Icon name="heart" size={16} />
            </span>
            <h2 className="text-lg font-black text-[var(--label)] m-0">
              مدیریت کاروسل و آموزش‌های پایین صفحات (In-App Educational CMS)
            </h2>
          </div>
          <p className="text-xs text-[var(--label-2)] m-0 leading-relaxed max-w-2xl">
            محتواها مستقیماً به کامپوننت‌های کاروسل انتهای هر صفحه متصل هستند و بر اساس دسته‌بندی صفحات تفکیک شده‌اند.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleSeedDefaults}
            disabled={seeding}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-xs font-bold text-[var(--label)] border border-black/8 dark:border-white/8 transition-all cursor-pointer disabled:opacity-50"
            title="بارگذاری و بازیابی ۲۰ کارت استاندارد برنامه"
          >
            <Icon name="reset" size={13} className={seeding ? 'animate-spin' : ''} />
            <span>{seeding ? 'درحال همگام‌سازی...' : 'همگام‌سازی ۲۰ محتوای پایه'}</span>
          </button>

          <button
            type="button"
            onClick={() => openFormModal(null, selectedPage !== 'all' ? pagesToRender[0] : INAPP_PAGES[0])}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-md active:scale-95 transition-all cursor-pointer"
          >
            <Icon name="plus" size={14} />
            <span>+ افزودن آموزش جدید</span>
          </button>
        </div>
      </div>

      {/* 2. Destination Pages Selector Pills (گروه‌بندی صفحات) */}
      <div className="pt-4 flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => setSelectedPage('all')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
            selectedPage === 'all'
              ? 'bg-emerald-600 text-white shadow-md font-black scale-102'
              : 'bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] border border-black/5 dark:border-white/5'
          }`}
        >
          <Icon name="grid" size={13} />
          <span>همه صفحات (گروه‌بندی شده)</span>
          <span
            className={`text-[10px] px-1.5 py-0.2 rounded-md tabular-nums ${
              selectedPage === 'all' ? 'bg-white/20 text-white' : 'bg-black/5 dark:bg-white/10 text-[var(--label-3)]'
            }`}
          >
            {toPersianDigits(totalCards)}
          </span>
        </button>

        {INAPP_PAGES.map(page => {
          const active = selectedPage === page.id
          const count = inAppArticles.filter(a => a.category === page.id).length
          return (
            <button
              key={page.id}
              type="button"
              onClick={() => setSelectedPage(page.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                active
                  ? 'bg-emerald-600 text-white shadow-md font-black scale-102'
                  : 'bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] border border-black/5 dark:border-white/5'
              }`}
            >
              <Icon name={page.icon} size={13} />
              <span>{page.title}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-md tabular-nums ${
                  active ? 'bg-white/20 text-white' : 'bg-black/5 dark:bg-white/10 text-[var(--label-3)]'
                }`}
              >
                {toPersianDigits(count)}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}