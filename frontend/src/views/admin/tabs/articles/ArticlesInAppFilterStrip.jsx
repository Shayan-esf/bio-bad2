import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { CATEGORY_MAP } from '@data/admin/articles-meta.js'

export default function ArticlesInAppFilterStrip({
  inAppPageFilter,
  setInAppPageFilter,
  handleSeedDefaults,
  seeding,
  openFormModal,
}) {
  return (
    <section className="p-3.5 rounded-2xl bg-emerald-500/[0.06] border border-emerald-500/20 text-start">
      <div className="flex items-center justify-between gap-3 mb-2 flex-wrap">
        <div className="flex items-center gap-1.5 text-xs font-black text-emerald-800 dark:text-emerald-300">
          <Icon name="shield" size={14} />
          <span>فیلتر و مشاهده آموزش‌های کاروسل بر اساس صفحات هدف:</span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleSeedDefaults}
            disabled={seeding}
            className="flex items-center gap-1 text-[11px] font-bold text-[var(--label)] bg-[var(--surface-1)] hover:bg-[var(--surface-2)] px-2.5 py-1 rounded-lg border border-black/8 dark:border-white/8 cursor-pointer disabled:opacity-50"
            title="بارگذاری و بازیابی ۲۰ محتوای آموزشی استاندارد"
          >
            <Icon name="reset" size={11} className={seeding ? 'animate-spin' : ''} />
            <span>{seeding ? 'در حال همگام‌سازی...' : 'همگام‌سازی ۲۰ آموزش پیش‌فرض'}</span>
          </button>
          <button
            type="button"
            onClick={() => openFormModal(null, inAppPageFilter !== 'all' ? inAppPageFilter : 'readiness')}
            className="text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-3 py-1 rounded-lg flex items-center gap-1 cursor-pointer shadow-xs active:scale-95 transition-all"
          >
            <Icon name="plus" size={11} />
            <span>افزودن آموزش برای {inAppPageFilter !== 'all' ? CATEGORY_MAP[inAppPageFilter]?.label : 'صفحه ریکاوری'}</span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        {[
          { id: 'all', label: 'همه صفحات' },
          { id: 'readiness', label: 'آمادگی و ریکاوری (ReadinessBlogCard)', icon: 'heart', color: '#059669' },
          { id: 'sleep', label: 'خواب و بیوریتم (SleepBlogCard)', icon: 'moon', color: '#6366f1' },
          { id: 'nutrition', label: 'تغذیه ورزشی (NutritionBlogCard)', icon: 'tag', color: '#f59e0b' },
          { id: 'caffeine', label: 'کافئین و هشیاری (CaffeineBlogCard)', icon: 'cup', color: '#b45309' },
          { id: 'hydration', label: 'آب‌رسانی و الکترولیت (HydrationBlogCard)', icon: 'water', color: '#0ea5e9' },
        ].map(p => {
          const active = inAppPageFilter === p.id
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setInAppPageFilter(p.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                active
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'bg-[var(--surface-1)] hover:bg-[var(--surface-2)] text-[var(--label-2)] border border-black/5 dark:border-white/5'
              }`}
            >
              {p.icon && <Icon name={p.icon} size={11} />}
              <span>{p.label}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}