import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { CATEGORY_MAP } from '@data/admin/articles-meta.js'

export default function ArticlesFilterBar({
  viewMode,
  search,
  setSearch,
  categoryFilter,
  setCategoryFilter,
  statusFilter,
  setStatusFilter,
}) {
  return (
    <section className="rounded-2xl p-3 bg-[var(--surface-1)] border border-black/6 dark:border-white/6 shadow-2xs flex items-center justify-between gap-3 flex-wrap">
      {/* Search Input */}
      <div className="flex items-center gap-2 flex-1 min-w-[200px] px-2.5 py-1.5 rounded-xl bg-[var(--surface-2)] border border-black/4 dark:border-white/4">
        <Icon name="magnifier" size={14} className="text-[var(--label-3)] shrink-0" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="جستجوی عنوان، مربی، برچسب..."
          className="w-full bg-transparent border-0 outline-none text-xs text-[var(--label)] placeholder:text-[var(--label-3)]"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            className="text-[var(--label-3)] hover:text-[var(--label)] text-xs cursor-pointer"
          >
            ✕
          </button>
        )}
      </div>

      {/* Category Chips (in CMS or All view) */}
      {viewMode !== 'in_app' && (
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              categoryFilter === 'all'
                ? 'bg-[var(--ink-primary,#0a090a)] dark:bg-white text-white dark:text-black font-black'
                : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            همه دسته‌ها
          </button>

          {Object.entries(CATEGORY_MAP)
            .filter(([_, info]) => viewMode === 'all' || info.group === 'cms')
            .map(([key, info]) => {
              const active = categoryFilter === key
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCategoryFilter(key)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[var(--ink-primary,#0a090a)] dark:bg-white text-white dark:text-black font-black'
                      : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                  }`}
                >
                  <Icon name={info.icon} size={11} style={{ color: active ? 'inherit' : info.color }} />
                  <span>{info.label}</span>
                </button>
              )
            })}
        </div>
      )}

      {/* Status Filter Toggle */}
      <div className="flex items-center gap-1 bg-[var(--surface-2)] p-1 rounded-xl">
        {[
          { id: 'all', label: 'همه' },
          { id: 'published', label: 'منتشر شده' },
          { id: 'draft', label: 'پیش‌نویس' },
        ].map(s => (
          <button
            key={s.id}
            type="button"
            onClick={() => setStatusFilter(s.id)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
              statusFilter === s.id
                ? 'bg-[var(--surface-1)] text-[var(--label)] shadow-2xs font-black'
                : 'text-[var(--label-3)] hover:text-[var(--label)]'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
    </section>
  )
}