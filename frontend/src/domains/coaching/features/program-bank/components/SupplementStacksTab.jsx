import { useEffect, useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { SUPPLEMENT_CATEGORIES, formatSupplementsForWhatsApp } from '@domains/nutrition/lib/supplements/supplement-catalog.js'
import BankSourceFilter from './BankSourceFilter.jsx'
import BankExpandableGrid from './BankExpandableGrid.jsx'
import ProgramBankGroup from './ProgramBankGroup.jsx'

const fa = toPersianDigits

const CATEGORY_ICON = {
  all: 'sparkles',
  protein_carbs: 'dumbbell',
  amino_acids: 'drop',
  performance: 'bolt',
  vitamins_minerals: 'sun',
  fat_burners: 'flame',
  health_joints: 'shield',
}

const PAGE_SIZE = 12

const cleanName = name => (name || '').replace(/^[\p{Extended_Pictographic}️‍\s]+/u, '')

/* Phones on a LAN dev origin have no async clipboard, so the legacy path is the only way the
 * protocol button works there. Both paths report honestly: a rejected write never claims success. */
const legacyCopy = text => {
  if (typeof document.execCommand !== 'function') return false
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  const copied = document.execCommand('copy')
  area.remove()
  return copied
}

export default function SupplementStacksTab({
  categoryFilter,
  filteredStacks,
  filteredSupplementCatalog,
  handleOpenAssignModal,
  setCategoryFilter,
  setPreviewDetailItem,
  toast = () => {},
  sourceFilter = 'all',
  onSourceFilter,
  publicCount = 0,
  customCount = 0,
  offline = false,
  onEditCustom,
  onDuplicateCustom,
  onDeleteCustom,
  onCreateCustom,
}) {
  const [copied, setCopied] = useState(null)
  const [catalogLimit, setCatalogLimit] = useState(PAGE_SIZE)

  useEffect(() => {
    setCatalogLimit(PAGE_SIZE)
  }, [categoryFilter])

  const customStacks = useMemo(
    () => filteredStacks.filter(item => item.isCustom),
    [filteredStacks]
  )

  const publicStacks = useMemo(
    () => filteredStacks.filter(item => !item.isCustom),
    [filteredStacks]
  )

  const handleCopy = async stack => {
    const text = formatSupplementsForWhatsApp(stack.supplements, 'شاگرد گرامی')
    let ok = false
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
        ok = true
      } else {
        ok = legacyCopy(text)
      }
    } catch {
      ok = false
    }

    if (ok) {
      setCopied({ id: stack.id, tick: (copied?.tick || 0) + 1 })
      toast(`متن استک «${stack.name}» کپی شد.`)
    } else {
      toast('کپی خودکار ممکن نشد؛ پروتکل را از پیش‌نمایش انتخاب و کپی کنید.')
    }
  }

  const catalogVisible = filteredSupplementCatalog.slice(0, catalogLimit)

  const renderStackCard = (stack, idx) => {
    const justCopied = copied?.id === stack.id
    return (
      <article
        key={stack.id}
        style={{ '--i': idx }}
        className="bank-card relative flex flex-col overflow-hidden rounded-3xl border border-[var(--sep)] bg-[var(--surface)] shadow-sm hover:border-violet-500/40"
      >
        <span aria-hidden="true" className="bank-bar block h-1 w-full bg-gradient-to-l from-violet-400 via-purple-500 to-fuchsia-500" />

        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="flex items-start gap-2.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 text-white shadow-md shadow-violet-500/25">
              <Icon name="pill" size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <h4 className="m-0 line-clamp-2 text-[13px] font-black leading-5 text-[var(--label)]">
                {cleanName(stack.name)}
              </h4>
              <div className="mt-1.5 flex flex-wrap items-center gap-1">
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-black ${
                    stack.isCustom
                      ? 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                      : 'border-fuchsia-500/25 bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-300'
                  }`}
                >
                  {stack.isCustom ? 'اختصاصی مربی' : 'عمومی · ادمین'}
                </span>
                <span className="rounded-full border border-violet-500/25 bg-violet-500/12 px-2 py-0.5 text-[10px] font-black text-violet-700 dark:text-violet-300">
                  {fa(stack.supplements.length)} مکمل
                </span>
                <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-bold text-[var(--label-3)]">
                  پروتکل آماده ارسال
                </span>
              </div>
            </div>
          </div>

          <p className="m-0 text-[11px] leading-5 text-[var(--label-2)]">{stack.target}</p>

          <div className="space-y-1.5 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/60 p-2.5">
            {stack.supplements.map((supplement, supIndex) => (
              <div key={`${supplement.name}_${supIndex}`} className="flex items-center gap-2 rounded-xl bg-[var(--surface)] px-2.5 py-2">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-lg bg-violet-500/12 text-[10px] font-black text-violet-600 dark:text-violet-400">
                  {fa(supIndex + 1)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[11px] font-black text-[var(--label)]">{supplement.name}</span>
                  <span className="mt-0.5 block truncate text-[10px] text-[var(--label-3)]">{supplement.timing}</span>
                </span>
                <span className="shrink-0 rounded-lg bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-bold text-[var(--label-2)]">
                  {supplement.dosage}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[var(--sep)] pt-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPreviewDetailItem?.({ type: 'supplement', item: stack })}
                aria-label="جزئیات استک"
                title="جزئیات استک"
                className="bank-lift grid h-8 w-8 place-items-center rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]"
              >
                <Icon name="list" size={13} />
              </button>
              <button
                type="button"
                onClick={() => handleCopy(stack)}
                className={`bank-lift inline-flex h-8 items-center gap-1 rounded-xl border px-2.5 text-[11px] font-bold ${
                  justCopied
                    ? 'border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                    : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                <span key={copied?.tick} className={justCopied ? 'bank-bump grid place-items-center' : 'grid place-items-center'}>
                  <Icon name={justCopied ? 'check' : 'copy'} size={12} />
                </span>
                <span>کپی پروتکل</span>
              </button>
              {stack.isCustom && (
                <>
                  <button
                    type="button"
                    onClick={() => onEditCustom?.(stack)}
                    title="ویرایش استک"
                    aria-label="ویرایش استک"
                    className="bank-lift grid h-8 w-8 place-items-center rounded-xl text-[var(--label-2)] hover:bg-violet-500/10 hover:text-violet-600 dark:hover:text-violet-400"
                  >
                    <Icon name="pencil" size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateCustom?.(stack)}
                    title="تکثیر استک"
                    aria-label="تکثیر استک"
                    className="bank-lift grid h-8 w-8 place-items-center rounded-xl text-[var(--label-2)] hover:bg-violet-500/10 hover:text-violet-600 dark:hover:text-violet-400"
                  >
                    <Icon name="copy" size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteCustom?.(stack.id)}
                    title="حذف از بانک"
                    aria-label="حذف از بانک"
                    className="bank-lift grid h-8 w-8 place-items-center rounded-xl text-rose-500 hover:bg-rose-500/10"
                  >
                    <Icon name="trash" size={13} />
                  </button>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleOpenAssignModal('supplement', stack.name, stack)}
              className="bank-lift inline-flex h-8 items-center gap-1 rounded-xl bg-violet-600 px-3 text-[11px] font-black text-white shadow-sm shadow-violet-600/25 hover:bg-violet-500"
            >
              <Icon name="check" size={12} />
              <span>اعمال استک به شاگرد</span>
            </button>
          </div>
        </div>
      </article>
    )
  }

  const customEmptyState = (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)]/40 px-5 py-7 text-center">
      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-violet-500/10 text-violet-600 dark:text-violet-400">
        <Icon name="pencil" size={20} />
      </span>
      <h5 className="m-0 mt-2.5 text-xs font-black text-[var(--label)]">
        هنوز استک مکمل اختصاصی ثبت نکرده‌اید
      </h5>
      <p className="m-0 mt-1 max-w-sm text-[11px] leading-5 text-[var(--label-3)]">
        ترکیب‌های مکمل دلخواه با دوزبندی و زمان‌بندی مصرف ویژه خود را بسازید و سریعاً برای شاگرد ارسال کنید.
      </p>
      {onCreateCustom && (
        <button
          type="button"
          onClick={onCreateCustom}
          className="bank-lift mt-3 inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-1.5 text-xs font-black text-white shadow-sm shadow-violet-600/25 hover:bg-violet-500"
        >
          <Icon name="plus" size={13} />
          <span>طراحی اولین استک اختصاصی</span>
        </button>
      )}
    </div>
  )

  const showCustomGroup = sourceFilter === 'all' || sourceFilter === 'custom'
  const showPublicGroup = sourceFilter === 'all' || sourceFilter === 'public'

  return (
    <div className="space-y-4">
      {/* Title & Stacks count */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="m-0 flex items-center gap-2 text-sm font-black text-[var(--label)]">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-violet-500/12 text-violet-600 dark:text-violet-400">
            <Icon name="pill" size={16} />
          </span>
          <span>استک‌های تخصصی مکمل‌های ورزشی بیوپاد</span>
        </h3>
        <span className="rounded-full border border-[var(--sep)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-black text-[var(--label-2)]">
          {fa(filteredStacks.length)} استک
        </span>
      </div>

      <BankSourceFilter
        value={sourceFilter}
        onChange={onSourceFilter}
        publicCount={publicCount}
        customCount={customCount}
        accent="violet"
        offline={offline}
      />

      {filteredStacks.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--sep)] bg-[var(--surface)] px-5 py-10 text-center">
          <span className="mx-auto mb-2 grid h-11 w-11 place-items-center rounded-2xl bg-[var(--surface-2)] text-[var(--label-3)]">
            <Icon name="magnifier" size={20} />
          </span>
          <p className="m-0 text-xs font-black text-[var(--label)]">استکی با این فیلتر پیدا نشد</p>
          <p className="m-0 mt-1 text-[11px] text-[var(--label-3)]">فیلتر منبع را تغییر دهید یا با دکمه «طراحی استک مکمل جدید» استک اختصاصی بسازید.</p>
          {sourceFilter !== 'all' && (
            <button
              type="button"
              onClick={() => onSourceFilter?.('all')}
              className="bank-lift mt-3 h-9 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[11px] font-bold text-[var(--label-2)]"
            >
              نمایش همه استک‌ها
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Group 1: Coach Custom Stacks */}
          {showCustomGroup && (
            <ProgramBankGroup
              title="بانک استک‌های اختصاصی مربی"
              subtitle="استک‌ها و ترکیب‌های مکمل طراحی‌شده توسط شما"
              icon="pencil"
              badgeTone="amber"
              badgeText="اختصاصی مربی"
              count={customStacks.length}
              action={
                onCreateCustom && (
                  <button
                    type="button"
                    onClick={onCreateCustom}
                    className="bank-lift inline-flex items-center gap-1.5 rounded-xl border border-violet-500/30 bg-violet-500/10 px-3 py-1.5 text-xs font-bold text-violet-700 dark:text-violet-300 hover:bg-violet-500/20"
                  >
                    <Icon name="plus" size={13} />
                    <span>استک جدید</span>
                  </button>
                )
              }
            >
              <BankExpandableGrid
                items={customStacks}
                renderItem={renderStackCard}
                gridClassName="grid grid-cols-1 gap-3 lg:grid-cols-2"
                desktopColumns={2}
                typeLabel="استک اختصاصی"
                emptyState={customEmptyState}
                accent="violet"
              />
            </ProgramBankGroup>
          )}

          {/* Group 2: Public Admin Supplement Stacks */}
          {showPublicGroup && (
            <ProgramBankGroup
              title="بانک استک‌های تاییدشده سایت و ادمین"
              subtitle="ترکیب‌های ارزیابی‌شده علمی و استاندارد مکمل‌های ورزشی بیوپاد"
              icon="pill"
              badgeTone="violet"
              badgeText="رسمی سایت"
              count={publicStacks.length}
            >
              <BankExpandableGrid
                items={publicStacks}
                renderItem={renderStackCard}
                gridClassName="grid grid-cols-1 gap-3 lg:grid-cols-2"
                desktopColumns={2}
                typeLabel="استک رسمی"
                accent="violet"
                emptyState={
                  <div className="rounded-2xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)]/40 px-5 py-7 text-center">
                    <p className="m-0 text-xs font-bold text-[var(--label-2)]">استکی در این دسته یافت نشد</p>
                  </div>
                }
              />
            </ProgramBankGroup>
          )}
        </div>
      )}

      {/* Full Supplement Catalog Section */}
      <section className="bank-rise space-y-3 rounded-3xl border border-[var(--sep)] bg-[var(--surface)] p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="m-0 flex items-center gap-2 text-xs font-black text-[var(--label)] sm:text-sm">
            <span className="grid h-7 w-7 place-items-center rounded-xl bg-violet-500/12 text-violet-600 dark:text-violet-400">
              <Icon name="shield" size={14} />
            </span>
            <span>کاتالوگ جامع مکمل‌های ورزشی با دوز و زمان‌بندی علمی</span>
          </h4>
          <span className="rounded-full bg-[var(--surface-2)] px-2.5 py-1 text-[10px] font-black text-[var(--label-2)]">
            {fa(filteredSupplementCatalog.length)} مکمل
          </span>
        </div>

        <div className="bank-scroll-x -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {SUPPLEMENT_CATEGORIES.map(category => {
            const isActive = categoryFilter === category.id
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => setCategoryFilter(category.id)}
                aria-pressed={isActive}
                className={`bank-lift flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-[11px] font-bold ${
                  isActive
                    ? 'bg-violet-600 text-white shadow-sm shadow-violet-600/25'
                    : 'border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                }`}
              >
                <Icon name={CATEGORY_ICON[category.id] || 'pill'} size={13} />
                <span>{category.label}</span>
              </button>
            )
          })}
        </div>

        {filteredSupplementCatalog.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)]/50 px-4 py-8 text-center text-[11px] font-bold text-[var(--label-3)]">
            مکملی با این فیلتر پیدا نشد.
          </div>
        ) : (
          <>
            <div key={categoryFilter} className="bank-stagger grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {catalogVisible.map((item, idx) => (
                <div
                  key={item.id}
                  style={{ '--i': idx }}
                  className="bank-card rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/50 p-3 hover:border-violet-500/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-black text-[var(--label)]">{item.name}</span>
                    <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-[9px] font-bold text-[var(--label-3)]">
                      {item.evidence || 'تایید علمی'}
                    </span>
                  </div>
                  <p className="m-0 mt-1 text-[11px] leading-4 text-[var(--label-2)]">{item.effect}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] text-[var(--label-3)]">
                    <span className="rounded-md bg-[var(--surface)] px-1.5 py-0.5 font-bold">دوز: {item.dosage}</span>
                    <span className="rounded-md bg-[var(--surface)] px-1.5 py-0.5">زمان: {item.timing}</span>
                  </div>
                </div>
              ))}
            </div>

            {catalogLimit < filteredSupplementCatalog.length && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setCatalogLimit(current => current + PAGE_SIZE)}
                  className="bank-lift inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-4 text-xs font-bold text-[var(--label)] hover:bg-[var(--surface)]"
                >
                  <span>نمایش مکمل‌های بیشتر ({fa(filteredSupplementCatalog.length - catalogLimit)} مکمل دیگر)</span>
                  <Icon name="chevron-down" size={13} />
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  )
}
