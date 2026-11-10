import { useState, useMemo } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import DossierCard from '@domains/coaching/components/ui/DossierCard.jsx'
import DossierChipRail from '@domains/coaching/components/ui/DossierChipRail.jsx'
import DossierEmptyState from '@domains/coaching/components/ui/DossierEmptyState.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'
import {
  SUPPLEMENT_CATALOG,
  SUPPLEMENT_CATEGORIES,
  SUPPLEMENT_STACKS,
  filterSupplements,
  formatSupplementsForWhatsApp,
  detectSupplementInteractions,
} from '../../../nutrition/lib/supplements/supplement-catalog.js'
import SupplementEditModal from './SupplementEditModal.jsx'

const EASE = [0.22, 1, 0.36, 1]
const iconBtn =
  'grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-3)] transition-colors active:scale-[0.96]'

export default function CoachSupplementStudio({
  supplements = [],
  onChangeSupplements,
  traineeName = '',
  bankStacks = [],
  onSaveStackToBank,
  toast = () => {},
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingSupplement, setEditingSupplement] = useState(null)
  const [editingIndex, setEditingIndex] = useState(-1)
  const [isCopiedWhatsApp, setIsCopiedWhatsApp] = useState(false)
  const [showCatalogDrawer, setShowCatalogDrawer] = useState(false)
  const reduce = useReducedMotion()

  // Filter catalog
  const filteredCatalog = useMemo(() => {
    return filterSupplements(SUPPLEMENT_CATALOG, searchQuery, selectedCategory)
  }, [searchQuery, selectedCategory])

  // Scientific interactions & conflict warnings for coach
  const interactions = useMemo(() => {
    return detectSupplementInteractions(supplements)
  }, [supplements])

  // The coach's saved protocols ride the same 1-click rail as the standard biopad stacks
  const stackChips = useMemo(
    () => [
      ...SUPPLEMENT_STACKS.map(stack => ({
        key: `std_${stack.id}`,
        label: stack.name,
        hint: stack.target,
        count: stack.supplements.length,
        isCoach: false,
        ref: stack,
      })),
      ...(bankStacks || []).map(record => {
        const items = record.payload?.supplements || []
        return {
          key: record.id,
          label: record.title,
          hint: record.subtitle || 'استک شخصی شما',
          count: items.length,
          isCoach: true,
          ref: { id: record.id, name: record.title, target: 'استک ذخیره‌شدهٔ خودتان', supplements: items },
        }
      }),
    ],
    [bankStacks]
  )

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
    <div className="flex min-w-0 flex-col gap-3">
      <DossierCard
        icon="pill"
        tone="amber"
        title="استودیو تخصصی تجویز مکمل‌های ورزشی"
        subtitle="نسخه دارویی و ارگوژنیک با دوز، زمان و روش جذب بهینه"
        status={<StatusPill tone="amber">{toPersianDigits(supplements.length)} مکمل فعال</StatusPill>}
        delay={0.04}
        actions={
          <>
            <button
              type="button"
              onClick={handleExportWhatsApp}
              disabled={supplements.length === 0}
              title="کپی متن نسخه برای ارسال مستقیم در واتساپ"
              className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 text-[12px] font-extrabold transition-colors active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 ${
                isCopiedWhatsApp
                  ? 'border-[var(--green)] bg-[var(--green)] text-[#08130c]'
                  : 'border-[var(--green)]/30 bg-[var(--green)]/10 text-[var(--green)]'
              }`}
            >
              <Icon name={isCopiedWhatsApp ? 'check' : 'whatsapp'} size={14} />
              <span className="whitespace-nowrap">{isCopiedWhatsApp ? 'کپی شد' : 'خروجی واتساپ'}</span>
            </button>

            {supplements.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                title="پاکسازی کامل نسخه"
                aria-label="پاکسازی کامل نسخه مکمل"
                className={`${iconBtn} hover:border-[var(--red)]/40 hover:text-[var(--red)]`}
              >
                <Icon name="trash" size={15} />
              </button>
            )}
          </>
        }
      >
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowCatalogDrawer(v => !v)}
            aria-expanded={showCatalogDrawer}
            className={`inline-flex min-h-12 min-w-[128px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 text-[12.5px] font-black transition-colors active:scale-[0.98] ${
              showCatalogDrawer
                ? 'border-[var(--amber)] bg-[var(--amber)] text-[#20160a]'
                : 'border-[var(--amber)]/35 bg-[var(--amber)]/12 text-[var(--amber)]'
            }`}
          >
            <Icon name={showCatalogDrawer ? 'chevronUp' : 'sparkles'} size={15} />
            <span className="whitespace-nowrap">{showCatalogDrawer ? 'بستن بانک مکمل' : 'بانک ۶۹ مکمل علمی'}</span>
          </button>

          <button
            type="button"
            onClick={handleOpenAddNew}
            className="inline-flex min-h-12 min-w-[128px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[12.5px] font-extrabold text-[var(--label)] transition-colors active:scale-[0.98]"
          >
            <Icon name="plus" size={15} />
            <span className="whitespace-nowrap">افزودن مکمل سفارشی</span>
          </button>

          {onSaveStackToBank && supplements.length > 0 && (
            <button
              type="button"
              onClick={onSaveStackToBank}
              title="پروتکل فعلی را در بانک مکمل خودت ذخیره کن"
              className="inline-flex min-h-12 min-w-[128px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[12.5px] font-extrabold text-[var(--label)] transition-colors active:scale-[0.98]"
            >
              <Icon name="bookmark" size={15} className="text-[var(--amber)]" />
              <span className="whitespace-nowrap">ذخیره در بانک مکمل</span>
            </button>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <span className="flex items-center gap-1.5 text-[11px] font-extrabold text-[var(--label-2)]">
            <Icon name="bolt" size={13} className="shrink-0 text-[var(--amber)]" />
            الگوهای آماده ورزشی (یک‌کلیک برای پرکردن کل استک)
          </span>

          <DossierChipRail ariaLabel="الگوهای آماده مکمل">
            {stackChips.map(chip => (
              <button
                key={chip.key}
                type="button"
                onClick={() => handleApplyStack(chip.ref)}
                title={chip.hint}
                className={`inline-flex min-h-11 shrink-0 snap-start cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-[12px] font-extrabold transition-colors active:scale-[0.97] ${
                  chip.isCoach
                    ? 'border-[var(--amber)]/45 bg-[var(--amber)]/12 text-[var(--label)]'
                    : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                {chip.isCoach && <Icon name="star" size={12} className="shrink-0 text-[var(--amber)]" />}
                <span>{chip.label}</span>
                <span className="text-[10px] font-bold tabular-nums text-[var(--label-3)]">
                  ({toPersianDigits(chip.count)})
                </span>
              </button>
            ))}
          </DossierChipRail>
        </div>
      </DossierCard>

      {showCatalogDrawer && (
        <DossierCard
          icon="sparkles"
          tone="amber"
          title="بانک جامع مکمل‌های استاندارد"
          subtitle="فیلتر بر اساس هدف یا جستجو در میان ۶۹ مکمل استاندارد؛ با یک ضربه به نسخه اضافه می‌شود"
          status={<StatusPill tone="amber">{toPersianDigits(filteredCatalog.length)} مورد یافته شد</StatusPill>}
        >
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="مکمل مد نظر خود را جست و جو نمایید!"
              aria-label="جستجو در بانک مکمل‌ها"
              className="min-h-12 w-full min-w-0 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] ps-10 pe-12 text-[16px] font-bold text-[var(--label)] transition-colors placeholder:font-medium placeholder:text-[var(--label-4)] focus:border-[var(--amber)] focus:outline-none sm:text-[12.5px]"
            />
            <Icon
              name="magnifier"
              size={16}
              className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--label-3)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="پاک کردن جستجو"
                className="absolute end-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-[var(--label-3)] transition-colors hover:bg-[var(--surface-3)] hover:text-[var(--label)]"
              >
                <Icon name="xmark" size={14} />
              </button>
            )}
          </div>

          <DossierChipRail ariaLabel="دسته‌بندی مکمل‌ها">
            {SUPPLEMENT_CATEGORIES.map(cat => {
              const active = selectedCategory === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  aria-pressed={active}
                  className={`inline-flex min-h-11 shrink-0 snap-start cursor-pointer items-center whitespace-nowrap rounded-xl border px-3 text-[11.5px] font-extrabold transition-colors active:scale-[0.97] ${
                    active
                      ? 'border-[var(--amber)] bg-[var(--amber)] text-[#20160a]'
                      : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                  }`}
                >
                  {cat.label}
                </button>
              )
            })}
          </DossierChipRail>

          {filteredCatalog.length === 0 ? (
            <DossierEmptyState
              icon="magnifier"
              title="مکملی با این جستجو پیدا نشد"
              hint="عبارت دیگری را امتحان کنید یا دسته‌بندی را روی «همه» بگذارید."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('')
                    setSelectedCategory('all')
                  }}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[12px] font-extrabold text-[var(--label)] transition-colors active:scale-[0.98]"
                >
                  <Icon name="reset" size={14} />
                  پاک کردن جستجو و فیلتر
                </button>
              }
            />
          ) : (
            <div className="dossier-scroll-y grid max-h-[340px] grid-cols-1 gap-2 overflow-y-auto pe-1 min-[420px]:grid-cols-2 lg:grid-cols-3">
              {filteredCatalog.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={reduce ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: reduce ? 0 : 0.22, delay: reduce ? 0 : Math.min(idx, 8) * 0.02, ease: EASE }}
                  className="flex min-w-0 flex-col gap-2 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="line-clamp-2 min-w-0 text-[12px] font-black leading-5 text-[var(--label)]">
                      {item.name}
                    </span>
                    <StatusPill tone="amber">{item.tag || 'ورزشی'}</StatusPill>
                  </div>

                  <dl className="m-0 flex min-w-0 flex-col gap-1 text-[10.5px]">
                    <div className="flex items-baseline gap-1">
                      <dt className="shrink-0 font-bold text-[var(--label-3)]">دوز:</dt>
                      <dd className="m-0 min-w-0 truncate font-extrabold text-[var(--amber)]">{item.defaultDosage}</dd>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <dt className="shrink-0 font-bold text-[var(--label-3)]">زمان:</dt>
                      <dd className="m-0 min-w-0 truncate font-semibold text-[var(--label-2)]">{item.defaultTiming}</dd>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <dt className="shrink-0 font-bold text-[var(--label-3)]">روش:</dt>
                      <dd className="m-0 min-w-0 truncate font-semibold text-[var(--label-3)]">{item.defaultMethod}</dd>
                    </div>
                  </dl>

                  <button
                    type="button"
                    onClick={() => handleAddFromCatalog(item)}
                    className="mt-auto inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--amber)]/35 bg-[var(--amber)]/12 text-[12px] font-black text-[var(--amber)] transition-colors active:scale-[0.98]"
                  >
                    <Icon name="plus" size={14} />
                    افزودن به نسخه
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </DossierCard>
      )}

      <DossierCard
        icon="clipboard"
        title={`لیست مکمل‌های تجویزی در نسخه «${traineeName || 'شاگرد'}»`}
        subtitle="دوز، زمان‌بندی و روش جذب هر قلم؛ تداخل‌های علمی پیش از ارسال بررسی می‌شوند"
        status={<StatusPill>{toPersianDigits(supplements.length)} قلم</StatusPill>}
        delay={0.08}
      >
        {interactions.length > 0 && (
          <div className="flex flex-col gap-2">
            {interactions.map(w => {
              const warn = w.type === 'warning'
              return (
                <div
                  key={w.id}
                  className={`flex items-start gap-2.5 rounded-xl border p-2.5 ${
                    warn ? 'border-[var(--amber)]/30 bg-[var(--amber)]/10' : 'border-[var(--blue)]/30 bg-[var(--blue)]/10'
                  }`}
                >
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${
                      warn ? 'bg-[var(--amber)]/18 text-[var(--amber)]' : 'bg-[var(--blue)]/18 text-[var(--blue)]'
                    }`}
                    aria-hidden="true"
                  >
                    <Icon name={warn ? 'warning' : 'info'} size={15} />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[11.5px] font-black leading-5 text-[var(--label)]">{w.title}</div>
                    <p className="m-0 mt-0.5 text-[10.5px] font-semibold leading-5 text-[var(--label-2)]">{w.message}</p>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {supplements.length === 0 ? (
          <DossierEmptyState
            icon="pill"
            title="هنوز مکملی برای این شاگرد تجویز نشده است."
            hint="می‌توانید با دکمه «بانک ۶۹ مکمل علمی» یا استک‌های آماده ورزشی، پروتکل اختصاصی مکمل را در چند ثانیه تنظیم کنید."
            action={
              <button
                type="button"
                onClick={() => setShowCatalogDrawer(true)}
                className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--amber)] px-4 text-[12px] font-black text-[#20160a] transition-transform active:scale-[0.98]"
              >
                <Icon name="sparkles" size={14} />
                انتخاب از بانک مکمل‌ها
              </button>
            }
          />
        ) : (
          <div className="flex flex-col gap-2">
            {supplements.map((sup, idx) => (
              <motion.article
                key={sup.id || idx}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0 : 0.26, delay: reduce ? 0 : Math.min(idx, 6) * 0.035, ease: EASE }}
                className="flex min-w-0 flex-col gap-2.5 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-2.5 sm:p-3"
              >
                <div className="flex items-start gap-2.5">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-[var(--amber)]/25 bg-[var(--amber)]/12 text-[12px] font-black tabular-nums text-[var(--amber)]">
                    {toPersianDigits(idx + 1)}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="min-w-0 text-[13px] font-black leading-5 text-[var(--label)]">{sup.name}</span>
                      {sup.scheduleDays === 'workout_days' && <StatusPill tone="accent">روزهای تمرین</StatusPill>}
                      {sup.scheduleDays === 'rest_days' && <StatusPill>روزهای استراحت</StatusPill>}
                    </div>

                    <dl className="m-0 mt-1.5 grid grid-cols-1 gap-1 min-[420px]:grid-cols-3 min-[420px]:gap-2">
                      <div className="flex min-w-0 items-baseline gap-1">
                        <dt className="shrink-0 text-[10px] font-bold text-[var(--label-3)]">مقدار مصرف:</dt>
                        <dd className="m-0 min-w-0 truncate text-[11px] font-black text-[var(--amber)]">
                          {sup.dosage || 'استاندارد'}
                        </dd>
                      </div>
                      <div className="flex min-w-0 items-baseline gap-1">
                        <dt className="shrink-0 text-[10px] font-bold text-[var(--label-3)]">زمان مصرف:</dt>
                        <dd className="m-0 min-w-0 truncate text-[11px] font-bold text-[var(--label)]">
                          {sup.timing || 'نامشخص'}
                        </dd>
                      </div>
                      <div className="flex min-w-0 items-baseline gap-1">
                        <dt className="shrink-0 text-[10px] font-bold text-[var(--label-3)]">نحوه مصرف:</dt>
                        <dd className="m-0 min-w-0 truncate text-[11px] font-semibold text-[var(--label-2)]">
                          {sup.method || 'همراه با آب'}
                        </dd>
                      </div>
                    </dl>

                    {sup.notes && (
                      <p className="m-0 mt-1.5 rounded-lg border border-[var(--amber)]/25 bg-[var(--amber)]/10 px-2 py-1 text-[10.5px] font-bold leading-4 text-[var(--label-2)]">
                        نکته مربی: {sup.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 border-t border-[var(--sep)] pt-2.5">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(sup, idx)}
                    title="ویرایش تخصصی مکمل"
                    className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-[12px] font-extrabold text-[var(--label)] transition-colors active:scale-[0.98]"
                  >
                    <Icon name="pencil" size={14} className="text-[var(--amber)]" />
                    ویرایش
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDuplicate(sup, idx)}
                    title="تکثیر مکمل"
                    aria-label={`تکثیر ${sup.name}`}
                    className={`${iconBtn} hover:border-[var(--blue)]/40 hover:text-[var(--blue)]`}
                  >
                    <Icon name="copy" size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRemove(idx)}
                    title="حذف مکمل"
                    aria-label={`حذف ${sup.name}`}
                    className={`${iconBtn} hover:border-[var(--red)]/40 hover:text-[var(--red)]`}
                  >
                    <Icon name="trash" size={15} />
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </DossierCard>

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
