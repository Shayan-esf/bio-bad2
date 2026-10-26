import { useState, useMemo } from 'react'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'
import {
  SUPPLEMENT_CATALOG,
  SUPPLEMENT_CATEGORIES,
  SUPPLEMENT_STACKS,
  filterSupplements,
  formatSupplementsForWhatsApp,
  detectSupplementInteractions,
} from '../../../../lib/supplements/supplement-catalog.js'
import SupplementEditModal from './SupplementEditModal.jsx'

export default function CoachSupplementStudio({
  supplements = [],
  onChangeSupplements,
  traineeName = '',
  toast = () => {},
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingSupplement, setEditingSupplement] = useState(null)
  const [editingIndex, setEditingIndex] = useState(-1)
  const [isCopiedWhatsApp, setIsCopiedWhatsApp] = useState(false)
  const [showCatalogDrawer, setShowCatalogDrawer] = useState(false)

  // Filter catalog
  const filteredCatalog = useMemo(() => {
    return filterSupplements(SUPPLEMENT_CATALOG, searchQuery, selectedCategory)
  }, [searchQuery, selectedCategory])

  // Scientific interactions & conflict warnings for coach
  const interactions = useMemo(() => {
    return detectSupplementInteractions(supplements)
  }, [supplements])

  // Handlers
  const handleAddFromCatalog = item => {
    const newEntry = {
      id: `${item.id}_${Date.now()}`,
      name: item.name,
      dosage: item.defaultDosage,
      timing: item.defaultTiming,
      method: item.defaultMethod,
      scheduleDays: 'everyday',
      category: item.category,
      notes: '',
    }
    const updated = [...supplements, newEntry]
    onChangeSupplements(updated)
    toast(`مکمل «${item.name}» با مقادیر استاندارد به برنامه اضافه شد.`)
  }

  const handleApplyStack = stack => {
    const stackItems = stack.supplements.map((s, idx) => ({
      id: `stack_${stack.id}_${idx}_${Date.now()}`,
      name: s.name,
      dosage: s.dosage,
      timing: s.timing,
      method: s.method,
      scheduleDays: 'everyday',
      notes: `از ${stack.name}`,
    }))

    // Avoid duplicates or append
    const updated = [...supplements, ...stackItems]
    onChangeSupplements(updated)
    toast(`«${stack.name}» با موفقیت به برنامه افزوده شد!`)
  }

  const handleOpenEdit = (sup, idx) => {
    setEditingSupplement(sup)
    setEditingIndex(idx)
    setIsEditModalOpen(true)
  }

  const handleOpenAddNew = () => {
    setEditingSupplement(null)
    setEditingIndex(-1)
    setIsEditModalOpen(true)
  }

  const handleSaveModal = savedSup => {
    if (editingIndex >= 0) {
      // Edit existing
      const updated = [...supplements]
      updated[editingIndex] = savedSup
      onChangeSupplements(updated)
      toast(`مکمل «${savedSup.name}» ویرایش شد.`)
    } else {
      // Add new custom
      const newEntry = {
        ...savedSup,
        id: `custom_${Date.now()}`,
      }
      onChangeSupplements([...supplements, newEntry])
      toast(`مکمل «${savedSup.name}» به نسخه اضافه شد.`)
    }
  }

  const handleDuplicate = (sup, idx) => {
    const cloned = {
      ...sup,
      id: `${sup.id || 'sup'}_copy_${Date.now()}`,
      name: `${sup.name} (تکرار)`,
    }
    const updated = [...supplements]
    updated.splice(idx + 1, 0, cloned)
    onChangeSupplements(updated)
    toast(`مکمل «${sup.name}» تکثیر شد.`)
  }

  const handleRemove = idx => {
    const target = supplements[idx]
    const updated = supplements.filter((_, i) => i !== idx)
    onChangeSupplements(updated)
    toast(`مکمل «${target?.name || ''}» حذف شد.`)
  }

  const handleClearAll = () => {
    if (window.confirm('آیا از پاکسازی تمام مکمل‌های نسخه اطمینان دارید؟')) {
      onChangeSupplements([])
      toast('لیست مکمل‌ها پاکسازی شد.')
    }
  }

  const handleExportWhatsApp = () => {
    const text = formatSupplementsForWhatsApp(supplements, traineeName)
    if (!text) {
      toast('مکملی در لیست وجود ندارد.')
      return
    }
    navigator.clipboard.writeText(text).then(() => {
      setIsCopiedWhatsApp(true)
      toast('متن نسخه مکمل با فرمت واتساپ در کلیپ‌بورد کپی شد!')
      setTimeout(() => setIsCopiedWhatsApp(false), 2500)
    })
  }

  return (
    <div className="space-y-4">
      {/* 1. Header Toolbar */}
      <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3.5">
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3 flex-wrap gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center font-black text-sm shadow-2xs">
              <Icon name="bolt" size={17} />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-black text-[var(--label)] m-0 flex items-center gap-2">
                <span>استودیو تخصصی تجویز مکمل‌های ورزشی</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400 text-[10.5px] font-mono">
                  {toPersianDigits(supplements.length)} مکمل فعال
                </span>
              </h3>
              <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
                طراحی سریع نسخه دارویی و ارگوژنیک با دوز، زمان و روش جذب بهینه
              </p>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleExportWhatsApp}
              disabled={supplements.length === 0}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                isCopiedWhatsApp
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/25 disabled:opacity-40 disabled:cursor-not-allowed'
              }`}
              title="کپی متن نسخه برای ارسال مستقیم در واتساپ"
            >
              <Icon name="clipboard" size={13} />
              <span>{isCopiedWhatsApp ? '✓ کپی شد' : 'خروجی واتساپ'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCatalogDrawer(v => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-black transition-all cursor-pointer ${
                showCatalogDrawer
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30 hover:bg-amber-500/25'
              }`}
            >
              <Icon name="sparkles" size={13} />
              <span>{showCatalogDrawer ? 'بستن بانک مکمل' : 'بانک ۶۹ مکمل علمی'}</span>
            </button>

            <button
              type="button"
              onClick={handleOpenAddNew}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)] hover:bg-black/5 dark:hover:bg-white/5 text-xs font-bold cursor-pointer transition-colors"
            >
              <Icon name="plus" size={13} />
              <span>افزودن مکمل سفارشی</span>
            </button>

            {supplements.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="p-2 rounded-xl text-rose-500 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 cursor-pointer transition-colors"
                title="پاکسازی کامل نسخه"
              >
                <Icon name="trash" size={13} />
              </button>
            )}
          </div>
        </div>

        {/* 1-Click Stacks Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-[var(--label-2)]">
            <span className="flex items-center gap-1">
              <Icon name="activity" size={12} className="text-amber-500" />
              <span>الگوهای آماده ورزشی (یک‌کلیک برای پرکردن کل استک):</span>
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none snap-x">
            {SUPPLEMENT_STACKS.map(stack => (
              <button
                key={stack.id}
                type="button"
                onClick={() => handleApplyStack(stack)}
                className="shrink-0 snap-start px-3 py-1.5 rounded-xl bg-[var(--surface-2)] hover:bg-amber-500/15 text-[var(--label)] hover:text-amber-700 dark:hover:text-amber-300 border border-[var(--sep)] hover:border-amber-500/30 transition-all text-xs font-bold cursor-pointer flex items-center gap-1.5 shadow-2xs"
                title={stack.target}
              >
                <span>{stack.name}</span>
                <span className="text-[10px] text-[var(--label-3)] font-mono">
                  ({toPersianDigits(stack.supplements.length)})
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Interactive Supplement Bank (Collapsible or visible) */}
      {showCatalogDrawer && (
        <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-amber-500/30 shadow-md space-y-3.5 animate-[fadeIn_0.15s_ease-out]">
          <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-[var(--sep)]">
            <div className="flex items-center gap-2">
              <span className="text-base">💊</span>
              <div>
                <h4 className="text-xs sm:text-sm font-black text-[var(--label)] m-0">
                  بانک جامع مکمل‌های استاندارد (کلیک کنید تا به نسخه اضافه شود)
                </h4>
                <p className="text-[10.5px] text-[var(--label-3)] m-0">
                  فیلتر بر اساس هدف یا جستجوی مستقیم در میان ۶۹ مکمل استاندارد
                </p>
              </div>
            </div>

            <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400">
              {toPersianDigits(filteredCatalog.length)} مورد یافته شد
            </span>
          </div>

          {/* Search Bar matching user prompt */}
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="مکمل مد نظر خود را جست و جو نمایید!"
              className="w-full ps-9 pe-3 py-2.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] font-bold focus:outline-none focus:border-amber-500 transition-colors placeholder:text-[var(--label-3)]"
            />
            <Icon
              name="search"
              size={14}
              className="absolute start-3 top-1/2 -translate-y-1/2 text-[var(--label-3)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute end-3 top-1/2 -translate-y-1/2 text-xs text-[var(--label-3)] hover:text-[var(--label)]"
              >
                ✕
              </button>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none snap-x">
            {SUPPLEMENT_CATEGORIES.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`shrink-0 snap-start px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-amber-600 text-white border-amber-600 shadow-2xs'
                    : 'bg-[var(--surface-2)] text-[var(--label-2)] border-[var(--sep)] hover:text-[var(--label)]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Catalog Items Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-72 overflow-y-auto pe-1 scrollbar-thin">
            {filteredCatalog.map(item => (
              <div
                key={item.id}
                className="p-2.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] hover:border-amber-500/40 hover:bg-amber-500/5 transition-all flex flex-col justify-between gap-2 group text-start"
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-extrabold text-xs text-[var(--label)] truncate">
                      {item.name}
                    </span>
                    <span className="text-[9.5px] px-1.5 py-0.5 rounded-md bg-[var(--surface)] text-amber-600 dark:text-amber-400 border border-[var(--sep)] font-bold shrink-0">
                      {item.tag || 'ورزشی'}
                    </span>
                  </div>
                  <div className="text-[10px] text-[var(--label-3)] mt-1 font-mono line-clamp-1">
                    دوز: {item.defaultDosage}
                  </div>
                  <div className="text-[10px] text-[var(--label-3)] font-mono line-clamp-1">
                    زمان: {item.defaultTiming}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-[var(--sep)]">
                  <span className="text-[9.5px] text-[var(--label-3)] truncate max-w-[140px]">
                    {item.defaultMethod}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAddFromCatalog(item)}
                    className="px-2 py-0.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-700 dark:text-amber-300 font-bold text-[10.5px] cursor-pointer transition-colors flex items-center gap-1 shrink-0"
                  >
                    <span>+</span>
                    <span>افزودن</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Trainee's Prescribed Supplements List */}
      <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3">
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2.5">
          <span className="text-xs font-bold text-[var(--label)]">
            لیست مکمل‌های تجویزی در نسخه «{traineeName || 'شاگرد'}»:
          </span>
          <span className="text-[11px] text-[var(--label-3)] font-mono">
            {toPersianDigits(supplements.length)} قلم
          </span>
        </div>

        {/* Clinical Advisory Warnings for Coach */}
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

        {supplements.length === 0 ? (
          <div className="p-8 text-center rounded-2xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)]/50 space-y-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto text-xl">
              💊
            </div>
            <div className="font-bold text-xs text-[var(--label)]">
              هنوز مکملی برای این شاگرد تجویز نشده است.
            </div>
            <p className="text-[11px] text-[var(--label-3)] max-w-sm mx-auto">
              می‌توانید با دکمه «بانک ۶۹ مکمل علمی» یا استک‌های آماده ورزشی، پروتکل اختصاصی مکمل را در چند ثانیه تنظیم کنید.
            </p>
            <button
              type="button"
              onClick={() => setShowCatalogDrawer(true)}
              className="px-4 py-1.5 rounded-xl bg-amber-600 text-white font-black text-xs cursor-pointer shadow-xs hover:bg-amber-500 transition-colors inline-flex items-center gap-1.5"
            >
              <Icon name="sparkles" size={13} />
              <span>انتخاب از بانک مکمل‌ها</span>
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {supplements.map((sup, idx) => (
              <div
                key={sup.id || idx}
                className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] hover:border-amber-500/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-start"
              >
                {/* Info Block */}
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center font-black text-xs shrink-0 border border-amber-500/20 mt-0.5 sm:mt-0">
                    {toPersianDigits(idx + 1)}
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-black text-xs sm:text-sm text-[var(--label)]">
                        {sup.name}
                      </span>
                      {sup.scheduleDays === 'workout_days' && (
                        <span className="text-[9.5px] px-1.5 py-0.5 rounded-md bg-purple-500/15 text-purple-600 dark:text-purple-400 font-bold border border-purple-500/20">
                          روزهای تمرین
                        </span>
                      )}
                      {sup.scheduleDays === 'rest_days' && (
                        <span className="text-[9.5px] px-1.5 py-0.5 rounded-md bg-blue-500/15 text-blue-600 dark:text-blue-400 font-bold border border-blue-500/20">
                          روزهای استراحت
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[11px] text-[var(--label-2)] font-mono">
                      <div className="flex items-center gap-1 truncate">
                        <span className="font-bold text-[var(--label-3)]">مقدار مصرف:</span>
                        <span className="font-black text-amber-600 dark:text-amber-400">
                          {sup.dosage || 'استاندارد'}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 truncate">
                        <span className="font-bold text-[var(--label-3)]">زمان مصرف:</span>
                        <span className="font-semibold text-[var(--label)]">
                          {sup.timing || 'نامشخص'}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 truncate">
                        <span className="font-bold text-[var(--label-3)]">نحوه مصرف:</span>
                        <span className="text-[var(--label-2)] truncate">
                          {sup.method || 'همراه با آب'}
                        </span>
                      </div>
                    </div>

                    {sup.notes && (
                      <div className="text-[10px] text-amber-700 dark:text-amber-400/90 bg-amber-500/10 px-2 py-0.5 rounded-md inline-block">
                        نکته مربی: {sup.notes}
                      </div>
                    )}
                  </div>
                </div>

                {/* Operations Toolbar */}
                <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[var(--sep)]">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(sup, idx)}
                    className="px-2.5 py-1.5 rounded-xl bg-[var(--surface)] hover:bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-[var(--sep)] hover:border-amber-500/30 text-xs font-bold cursor-pointer transition-colors flex items-center gap-1"
                    title="ویرایش تخصصی مکمل"
                  >
                    <Icon name="pencil" size={12} />
                    <span>ویرایش</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDuplicate(sup, idx)}
                    className="p-1.5 rounded-xl bg-[var(--surface)] hover:bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-[var(--sep)] text-xs font-bold cursor-pointer transition-colors"
                    title="تکثیر مکمل"
                  >
                    <Icon name="copy" size={12} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRemove(idx)}
                    className="p-1.5 rounded-xl bg-[var(--surface)] hover:bg-rose-500/15 text-rose-500 border border-[var(--sep)] text-xs font-bold cursor-pointer transition-colors"
                    title="حذف مکمل"
                  >
                    <Icon name="trash" size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Edit / Add Modal */}
      <SupplementEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        supplement={editingSupplement}
        onSave={handleSaveModal}
        isNew={editingIndex === -1}
      />
    </div>
  )
}
