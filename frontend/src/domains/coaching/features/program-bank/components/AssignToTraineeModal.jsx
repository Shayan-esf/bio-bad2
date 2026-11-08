import { useEffect, useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import BankOverlay from './BankOverlay.jsx'

const fa = toPersianDigits

const SECTIONS = [
  { id: 'workout', label: 'برنامه تمرین', icon: 'dumbbell' },
  { id: 'diet', label: 'رژیم تغذیه', icon: 'apple' },
  { id: 'supplement', label: 'استک مکمل', icon: 'bolt' },
]

const tierLabel = trainee => (trainee?.membershipTier === 'private' ? 'VIP خصوصی' : 'نیمه‌خصوصی')

export default function AssignToTraineeModal({
  isOpen,
  onClose,
  planItem, // { type: 'bundle' | 'workout' | 'diet' | 'supplement', title, data }
  traineesList = [],
  onConfirmAssign,
  availableSections = { workout: true, diet: true, supplement: true },
}) {
  const [selectedIds, setSelectedIds] = useState([])
  const [query, setQuery] = useState('')
  const [included, setIncluded] = useState({ workout: true, diet: true, supplement: true })

  const isBundle = planItem?.type === 'bundle'
  const singleSection = isBundle ? null : planItem?.type || null

  // The sheet starts clean on every open. Selections survive only while the trainee is still
  // on the roster; an empty roster or a wiped selection falls back to the first trainee so the
  // single-assign path stays one tap.
  useEffect(() => {
    if (!isOpen) return
    setIncluded({ workout: true, diet: true, supplement: true })
    setQuery('')
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    setSelectedIds(previous => {
      const valid = previous.filter(id => traineesList.some(trainee => trainee.id === id))
      return valid.length > 0 ? valid : traineesList[0] ? [traineesList[0].id] : []
    })
  }, [isOpen, traineesList])

  const visibleTrainees = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return traineesList
    return traineesList.filter(
      trainee =>
        trainee.name?.toLowerCase().includes(term) ||
        trainee.goal?.toLowerCase().includes(term) ||
        trainee.split?.toLowerCase().includes(term)
    )
  }, [traineesList, query])

  const toggleTrainee = id =>
    setSelectedIds(current =>
      current.includes(id) ? current.filter(existing => existing !== id) : [...current, id]
    )

  const selectAllVisible = () =>
    setSelectedIds(current => [...new Set([...current, ...visibleTrainees.map(trainee => trainee.id)])])

  const activeSections = isBundle
    ? SECTIONS.filter(section => availableSections[section.id] !== false)
    : SECTIONS.filter(section => section.id === singleSection)

  const chosenSections = isBundle
    ? activeSections.filter(section => included[section.id])
    : activeSections

  const canConfirm = selectedIds.length > 0 && chosenSections.length > 0

  const handleConfirm = () => {
    if (!canConfirm) return
    const includedIds = chosenSections.map(section => section.id)
    onConfirmAssign({
      traineeIds: selectedIds,
      planItem,
      options: {
        includeWorkout: includedIds.includes('workout'),
        includeDiet: includedIds.includes('diet'),
        includeSupplements: includedIds.includes('supplement'),
      },
    })
    onClose?.()
  }

  const planLabel =
    planItem?.type === 'bundle'
      ? 'پکیج ۳۶۰ درجه'
      : planItem?.type === 'workout'
        ? 'برنامه تمرینی'
        : planItem?.type === 'diet'
          ? 'الگوی رژیم'
          : 'استک مکمل'

  return (
    <BankOverlay open={isOpen && !!planItem} onClose={onClose} label="اعمال برنامه روی پرونده شاگرد">
      <header className="flex items-start gap-3 border-b border-[var(--sep)] bg-gradient-to-l from-indigo-500/12 via-transparent to-transparent px-4 pb-3 pt-[calc(var(--sat)+12px)] sm:px-5 sm:pt-4">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25">
          <Icon name="bookmark" size={17} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="m-0 text-sm font-black text-[var(--label)] sm:text-base">اعمال برنامه روی پرونده شاگرد</h2>
          <p className="m-0 mt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-[var(--label-3)]">
            <span className="rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2 py-0.5 text-indigo-600 dark:text-indigo-300">
              {planLabel}
            </span>
            <span className="truncate">«{planItem?.title}»</span>
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن"
          className="bank-lift grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)]"
        >
          <Icon name="xmark" size={15} />
        </button>
      </header>

      <div className="bank-scroll-y min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
        {traineesList.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)]/50 px-4 py-10 text-center">
            <Icon name="personCircle" size={26} className="mx-auto mb-2 text-[var(--label-3)]" />
            <p className="m-0 text-xs font-black text-[var(--label)]">هنوز شاگردی ثبت نشده است</p>
            <p className="m-0 mt-1 text-[11px] text-[var(--label-3)]">
              برای اعمال برنامه، ابتدا از فهرست شاگردان یک ورزشکار اضافه کنید.
            </p>
          </div>
        ) : (
          <>
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[var(--label-2)]">انتخاب شاگردان دریافت‌کننده</span>
                <span
                  key={selectedIds.length}
                  className={`bank-bump rounded-full px-2 py-0.5 text-[10px] font-black ${
                    selectedIds.length > 0
                      ? 'border border-indigo-500/25 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300'
                      : 'bg-[var(--surface-2)] text-[var(--label-3)]'
                  }`}
                >
                  {fa(selectedIds.length)} انتخاب شده
                </span>
              </div>

              {traineesList.length > 1 && (
                <div className="mb-2 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={selectAllVisible}
                    className="bank-lift inline-flex h-8 items-center gap-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 text-[10px] font-bold text-[var(--label-2)] hover:text-[var(--label)]"
                  >
                    <Icon name="check" size={11} />
                    <span>انتخاب همه</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedIds([])}
                    disabled={selectedIds.length === 0}
                    className="bank-lift inline-flex h-8 items-center gap-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 text-[10px] font-bold text-[var(--label-2)] hover:text-[var(--label)] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Icon name="xmark" size={11} />
                    <span>پاک کردن انتخاب</span>
                  </button>
                </div>
              )}

              {traineesList.length > 6 && (
                <div className="relative mb-2">
                  <Icon
                    name="magnifier"
                    size={15}
                    className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--label-3)]"
                  />
                  <input
                    type="text"
                    value={query}
                    onChange={event => setQuery(event.target.value)}
                    placeholder="جستجوی نام یا هدف شاگرد..."
                    className="h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] pe-3 ps-9 text-xs font-bold text-[var(--label)] outline-none focus:border-indigo-500"
                  />
                </div>
              )}

              <div className="max-h-[38dvh] space-y-1.5 overflow-y-auto pe-0.5">
                {visibleTrainees.map(trainee => {
                  const isSelected = selectedIds.includes(trainee.id)
                  return (
                    <button
                      key={trainee.id}
                      type="button"
                      onClick={() => toggleTrainee(trainee.id)}
                      aria-pressed={isSelected}
                      className={`bank-lift flex w-full items-center gap-2.5 rounded-2xl border p-2.5 text-start ${
                        isSelected
                          ? 'border-indigo-500/50 bg-indigo-500/10 ring-2 ring-indigo-500/25'
                          : 'border-[var(--sep)] bg-[var(--surface-2)]/60'
                      }`}
                    >
                      <span
                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-black ${
                          isSelected ? 'bg-indigo-600 text-white' : 'bg-[var(--surface)] text-[var(--label-2)]'
                        }`}
                      >
                        {(trainee.name || '?').trim().charAt(0)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-black text-[var(--label)]">{trainee.name}</span>
                        <span className="mt-0.5 block truncate text-[10px] font-medium text-[var(--label-3)]">
                          {tierLabel(trainee)} · {trainee.goal || 'هدف عمومی'}
                          {trainee.split ? ` · ${trainee.split}` : ''}
                        </span>
                      </span>
                      <span
                        className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-600 text-white'
                            : 'border-[var(--sep)] bg-[var(--surface)] text-transparent'
                        }`}
                      >
                        <Icon name="check" size={11} />
                      </span>
                    </button>
                  )
                })}

                {visibleTrainees.length === 0 && (
                  <p className="rounded-2xl bg-[var(--surface-2)] px-3 py-4 text-center text-[11px] font-bold text-[var(--label-3)]">
                    شاگردی با این جستجو پیدا نشد.
                  </p>
                )}
              </div>
            </div>

            {isBundle && (
              <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/60 p-3">
                <div className="mb-2 text-[11px] font-bold text-[var(--label-2)]">
                  بخش‌های مورد نظر برای درون‌ریزی در پرونده
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {SECTIONS.map(section => {
                    const available = availableSections[section.id] !== false
                    const isOn = available && included[section.id]
                    return (
                      <button
                        key={section.id}
                        type="button"
                        disabled={!available}
                        onClick={() =>
                          setIncluded(current => ({ ...current, [section.id]: !current[section.id] }))
                        }
                        aria-pressed={isOn}
                        className={`bank-lift flex items-center gap-2 rounded-xl border p-2.5 text-start text-[11px] font-bold ${
                          isOn
                            ? 'border-indigo-500/40 bg-indigo-500/10 text-[var(--label)]'
                            : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)]'
                        } ${available ? '' : 'cursor-not-allowed opacity-40'}`}
                      >
                        <span
                          className={`grid h-6 w-6 shrink-0 place-items-center rounded-lg ${
                            isOn ? 'bg-indigo-600 text-white' : 'bg-[var(--surface-2)] text-[var(--label-3)]'
                          }`}
                        >
                          <Icon name={isOn ? 'check' : section.icon} size={12} />
                        </span>
                        <span className="truncate">{section.label}</span>
                      </button>
                    )
                  })}
                </div>
                {chosenSections.length === 0 && (
                  <p className="m-0 mt-2 text-[10px] font-bold text-rose-500">حداقل یک بخش را انتخاب کنید.</p>
                )}
              </div>
            )}

            {selectedIds.length === 0 && (
              <p className="m-0 rounded-xl bg-rose-500/10 px-3 py-2 text-[10px] font-bold text-rose-500">
                حداقل یک شاگرد را برای دریافت برنامه انتخاب کنید.
              </p>
            )}

            <div className="flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-[11px] font-medium leading-5 text-amber-800 dark:text-amber-300">
              <Icon name="sparkles" size={15} className="mt-0.5 shrink-0" />
              <span>
                با تایید، این الگو روی پرونده {fa(selectedIds.length || 1)} شاگرد جایگزین می‌شود و سوابق قبلی
                در تاریخچه برنامه هر شاگرد ثبت می‌ماند.
              </span>
            </div>
          </>
        )}
      </div>

      <footer className="border-t border-[var(--sep)] bg-[var(--surface)]/95 px-4 pb-[calc(12px+var(--sab))] pt-3 backdrop-blur-md sm:px-5 sm:pb-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="bank-lift h-11 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-4 text-xs font-bold text-[var(--label-2)]"
          >
            انصراف
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!canConfirm}
            className="bank-lift inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-indigo-600 px-4 text-xs font-black text-white shadow-md shadow-indigo-600/25 transition-opacity hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-indigo-600"
          >
            <Icon name="check" size={15} />
            <span>
              {selectedIds.length > 1
                ? `اعمال روی ${fa(selectedIds.length)} شاگرد`
                : 'تایید و اعمال روی پرونده'}
            </span>
          </button>
        </div>
      </footer>
    </BankOverlay>
  )
}
