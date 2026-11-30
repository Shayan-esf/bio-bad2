import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { BODY_PARTS_LIST, EQUIPMENT_OPTIONS } from './CreateCustomExerciseModal.jsx'

const fa = toPersianDigits

const MUSCLE_FILTER_TABS = [
  { id: 'all', label: 'همه عضلات' },
  ...BODY_PARTS_LIST.map(b => ({ id: b.id, label: b.label.split('(')[0].trim() })),
]

export default function CoachCustomExercisesTab({
  coachExercises = [],
  onCreateCustom,
  onEditExercise,
  onDeleteExercise,
  onPreviewExercise,
  onAssignToTrainee,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedMuscle, setSelectedMuscle] = useState('all')
  const [selectedEquipment, setSelectedEquipment] = useState('all')

  const filteredExercises = useMemo(() => {
    let list = coachExercises || []

    if (selectedMuscle !== 'all') {
      list = list.filter(item => {
        const p = item.payload || item
        return p.bp === selectedMuscle
      })
    }

    if (selectedEquipment !== 'all') {
      list = list.filter(item => {
        const p = item.payload || item
        return p.eq === selectedEquipment
      })
    }

    const q = searchQuery.trim().toLowerCase()
    if (q) {
      list = list.filter(item => {
        const p = item.payload || item
        const name = (p.name || p.n || item.title || '').toLowerCase()
        const nameEn = (p.nameEn || '').toLowerCase()
        const tg = (p.tg || '').toLowerCase()
        return name.includes(q) || nameEn.includes(q) || tg.includes(q)
      })
    }

    return list
  }, [coachExercises, selectedMuscle, selectedEquipment, searchQuery])

  return (
    <div className="space-y-4">
      {/* Search and Filters Rail */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3.5 sm:p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 justify-between">
          {/* Search bar */}
          <div className="relative flex-1">
            <span className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--label-3)]">
              <Icon name="magnifying-glass" size={14} />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="جستجو در حرکات اختصاصی، نام انگلیسی، عضلات..."
              className="w-full rounded-xl border border-[var(--sep)] bg-[var(--bg)] ps-9 pe-3 py-2 text-xs font-bold text-[var(--label)] outline-none focus:border-amber-500"
            />
          </div>

          {/* Quick Add CTA */}
          <button
            type="button"
            onClick={onCreateCustom}
            className="bank-lift inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-black text-white shadow-md shadow-amber-600/25 hover:bg-amber-500"
          >
            <Icon name="plus" size={14} />
            <span>ثبت حرکت و گیف جدید</span>
          </button>
        </div>

        {/* Muscle Tabs Carousel */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {MUSCLE_FILTER_TABS.map(tab => {
            const active = selectedMuscle === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedMuscle(tab.id)}
                className={`bank-lift shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                  active
                    ? 'bg-amber-600 text-white shadow-sm shadow-amber-600/25'
                    : 'border border-[var(--sep)] bg-[var(--bg)] text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Grid or Empty State */}
      {filteredExercises.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[var(--sep)] bg-[var(--surface)] p-10 text-center space-y-3">
          <div className="grid h-16 w-16 place-items-center rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Icon name="video" size={28} />
          </div>
          <h3 className="m-0 text-sm font-black text-[var(--label)]">
            {coachExercises.length === 0
              ? 'هنوز حرکت اختصاصی ثبت نکرده‌اید'
              : 'حرکتی با فیلترهای انتخابی یافت نشد'}
          </h3>
          <p className="m-0 max-w-sm text-xs font-medium text-[var(--label-3)] leading-relaxed">
            {coachExercises.length === 0
              ? 'شما می‌توانید گیف‌ها و ویدیوهای شخصی خود را به همراه بایدها، نبایدها و تمپوی تمرینی ثبت کنید تا به صورت انحصاری در دسترس شما و شاگردانتان قرار گیرد.'
              : 'عبارت جستجو یا فیلتر عضلات انتخابی را تغییر دهید.'}
          </p>
          {coachExercises.length === 0 && (
            <button
              type="button"
              onClick={onCreateCustom}
              className="bank-lift mt-2 inline-flex items-center gap-1.5 rounded-2xl bg-amber-600 px-5 py-2.5 text-xs font-black text-white shadow-md shadow-amber-600/30 hover:bg-amber-500"
            >
              <Icon name="plus" size={15} />
              <span>ثبت اولین حرکت و گیف اختصاصی</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredExercises.map(item => {
            const p = item.payload || item
            const mediaUrl = p.gifUrl || p.media?.url
            const cuesCount = Array.isArray(p.cues?.fa)
              ? p.cues.fa.length
              : Array.isArray(p.cues)
              ? p.cues.length
              : 0
            const mistakesCount = Array.isArray(p.mistakes?.fa)
              ? p.mistakes.fa.length
              : Array.isArray(p.mistakes)
              ? p.mistakes.length
              : 0
            const isVideo = mediaUrl?.toLowerCase().endsWith('.mp4') || mediaUrl?.toLowerCase().endsWith('.webm')

            return (
              <div
                key={item.id || p.id}
                className="bank-rise group relative flex flex-col overflow-hidden rounded-2xl border border-[var(--sep)] bg-[var(--surface)] shadow-sm hover:border-amber-500/40 hover:shadow-md transition-all"
              >
                {/* Media Preview Box */}
                <div className="relative aspect-video w-full overflow-hidden bg-black/5 dark:bg-black/30 border-b border-[var(--sep)]">
                  {mediaUrl ? (
                    isVideo ? (
                      <video
                        src={publicMediaUrl(mediaUrl)}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <img
                        src={publicMediaUrl(mediaUrl)}
                        alt={p.name || item.title}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    )
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-[var(--label-3)]">
                      <Icon name="image" size={24} className="opacity-40" />
                      <span className="text-[10px] font-bold">بدون گیف تصویری</span>
                    </div>
                  )}

                  {/* Coach Exclusive Tag */}
                  <span className="absolute top-2.5 start-2.5 inline-flex items-center gap-1 rounded-lg bg-amber-600/90 px-2 py-0.5 text-[10px] font-black text-white shadow-sm backdrop-blur-sm">
                    <Icon name="star" size={10} />
                    <span>اختصاصی مربی</span>
                  </span>

                  {/* Equipment Tag */}
                  {p.eq && (
                    <span className="absolute bottom-2 start-2 rounded-lg bg-black/60 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
                      {EQUIPMENT_OPTIONS.find(e => e.id === p.eq)?.label || p.eq}
                    </span>
                  )}
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-4 space-y-3">
                  <div>
                    <h4 className="m-0 text-sm font-black text-[var(--label)] truncate">
                      {p.name || p.n || item.title}
                    </h4>
                    {p.nameEn && (
                      <p className="m-0 mt-0.5 text-[11px] font-semibold text-[var(--label-3)] truncate font-mono" dir="ltr">
                        {p.nameEn}
                      </p>
                    )}
                  </div>

                  {/* Cues and Mistakes Badges */}
                  <div className="flex flex-wrap items-center gap-2">
                    {cuesCount > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-black text-emerald-600 dark:text-emerald-400">
                        <Icon name="check" size={10} />
                        <span>{fa(cuesCount)} نکته فرم</span>
                      </span>
                    )}

                    {mistakesCount > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-rose-500/20 bg-rose-500/10 px-2 py-0.5 text-[10px] font-black text-rose-600 dark:text-rose-400">
                        <Icon name="triangle-exclamation" size={10} />
                        <span>{fa(mistakesCount)} نباید</span>
                      </span>
                    )}

                    {p.tempo && (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-[var(--sep)] bg-[var(--bg)] px-2 py-0.5 text-[10px] font-bold text-[var(--label-2)]">
                        <Icon name="stopwatch" size={10} />
                        <span dir="ltr">{p.tempo}</span>
                      </span>
                    )}
                  </div>

                  {p.desc && (
                    <p className="m-0 text-[11px] font-medium text-[var(--label-2)] line-clamp-2 leading-relaxed">
                      {p.desc}
                    </p>
                  )}

                  {/* Card Actions */}
                  <div className="mt-auto pt-2 border-t border-[var(--sep)] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onPreviewExercise?.(p)}
                      className="bank-lift inline-flex items-center gap-1 rounded-xl border border-[var(--sep)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-bold text-[var(--label)] hover:border-amber-500/50"
                    >
                      <Icon name="eye" size={13} />
                      <span>مشاهده کامل</span>
                    </button>

                    <div className="flex items-center gap-1">
                      {onAssignToTrainee && (
                        <button
                          type="button"
                          onClick={() => onAssignToTrainee?.(p)}
                          title="افزودن به برنامه شاگرد"
                          className="bank-lift grid h-8 w-8 place-items-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20"
                        >
                          <Icon name="user-plus" size={13} />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onEditExercise?.(item)}
                        title="ویرایش حرکت"
                        className="bank-lift grid h-8 w-8 place-items-center rounded-xl border border-[var(--sep)] text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--bg)]"
                      >
                        <Icon name="pencil" size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`آیا از حذف حرکت اختصاصی «${p.name || item.title}» مطمئن هستید؟`)) {
                            onDeleteExercise?.(item.id)
                          }
                        }}
                        title="حذف حرکت"
                        className="bank-lift grid h-8 w-8 place-items-center rounded-xl border border-rose-500/20 text-rose-500 hover:bg-rose-500/10"
                      >
                        <Icon name="trash" size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
