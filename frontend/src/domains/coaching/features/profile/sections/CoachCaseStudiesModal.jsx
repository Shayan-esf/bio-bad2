import { useState, useEffect } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { BeforeAfterImageCompare } from './BeforeAfterImageCompare.jsx'

export function CoachCaseStudiesModal({
  isOpen,
  onClose,
  coach,
  caseStudies = [],
  isFa = true,
  initialCaseId = null,
}) {
  const items = Array.isArray(caseStudies) && caseStudies.length > 0 ? caseStudies : []
  const [selectedCase, setSelectedCase] = useState(null)

  useEffect(() => {
    if (isOpen) {
      if (initialCaseId) {
        const found = items.find((it) => (it.id || it.traineeName) === initialCaseId)
        if (found) {
          setSelectedCase(found)
          return
        }
      }
      setSelectedCase(items[0] || null)
    }
  }, [isOpen, initialCaseId, items])

  if (!isOpen) return null

  const activeItem = selectedCase || items[0] || null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-stone-950/80 backdrop-blur-md animate-fadeIn">
      <div
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto no-scrollbar rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-2xl flex flex-col"
        dir={isFa ? 'rtl' : 'ltr'}
      >
        {/* Modal Header */}
        <div className="sticky top-0 z-30 flex items-center justify-between p-4 sm:p-5 bg-[var(--surface)]/95 backdrop-blur-md border-b border-[var(--sep)]">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
              <Icon name="sparkles" size={20} />
            </span>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black text-[var(--label)] m-0 truncate">
                {isFa ? `پرونده تحول و کیس‌استادی‌های ${coach?.name || 'مربی'}` : `Case Studies & Transformations`}
              </h2>
              <p className="text-[11px] text-[var(--label-3)] font-medium m-0 mt-0.5 truncate">
                {isFa
                  ? 'نتایج واقعی، تغییرات مستند قبل و بعد و داستان همکاری شاگردان موفق'
                  : 'Documented before/after outcomes and coaching stories'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center transition-colors cursor-pointer border border-[var(--sep)]"
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>

        {/* Modal Content */}
        {items.length === 0 ? (
          <div className="p-12 text-center text-[var(--label-3)] space-y-2">
            <Icon name="folder" size={32} className="mx-auto text-[var(--label-3)]/60" />
            <div className="text-sm font-bold">هنوز کیس‌استادی برای این مربی ثبت یا تایید نشده است.</div>
          </div>
        ) : (
          <div className="p-4 sm:p-6 space-y-6">
            {/* Trainee Case Selector Tabs */}
            {items.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {items.map((cs) => {
                  const isCur = (activeItem?.id || activeItem?.traineeName) === (cs.id || cs.traineeName)
                  return (
                    <button
                      key={cs.id || cs.traineeName}
                      type="button"
                      onClick={() => setSelectedCase(cs)}
                      className={`px-3.5 py-2 rounded-2xl text-xs font-black shrink-0 transition-all cursor-pointer border ${
                        isCur
                          ? 'bg-amber-500 text-stone-950 border-amber-500 shadow-sm'
                          : 'bg-[var(--surface-2)] text-[var(--label-2)] border-[var(--sep)] hover:text-[var(--label)]'
                      }`}
                    >
                      {cs.traineeName} • {cs.durationText || `${toPersianDigits(cs.durationWeeks)} هفته`}
                    </button>
                  )
                })}
              </div>
            )}

            {/* Active Case Study Detail Card */}
            {activeItem && (
              <div className="space-y-6">
                {/* Hero Top Grid: Interactive Slider + Key Metrics */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  {/* Before / After Slider (7 Cols) */}
                  <div className="lg:col-span-7 space-y-2">
                    <BeforeAfterImageCompare
                      beforeUrl={activeItem.beforePhoto}
                      afterUrl={activeItem.afterPhoto}
                      alt={activeItem.traineeName}
                      aspectRatio="aspect-[4/3] sm:aspect-[16/11]"
                    />
                    <div className="flex items-center justify-between text-[10.5px] text-[var(--label-3)] px-1">
                      <span>💡 اسلایدر وسط تصویر را به چپ و راست بکشید</span>
                      <span>مدت دوره: {activeItem.durationText || `${toPersianDigits(activeItem.durationWeeks)} هفته`}</span>
                    </div>
                  </div>

                  {/* Summary & Metrics Badges (5 Cols) */}
                  <div className="lg:col-span-5 space-y-3.5">
                    <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
                          {activeItem.category || 'تحول بدنی و هایپرتروفی'}
                        </span>
                        {activeItem.completedDate && (
                          <span className="text-[10px] text-[var(--label-3)] font-mono">
                            {toPersianDigits(activeItem.completedDate)}
                          </span>
                        )}
                      </div>
                      <h3 className="text-base sm:text-lg font-black text-[var(--label)] m-0">
                        {activeItem.traineeName}
                      </h3>
                      {activeItem.traineeRole && (
                        <div className="text-[11px] text-[var(--label-2)] font-medium">
                          {activeItem.traineeRole}
                        </div>
                      )}
                    </div>

                    {/* Numeric Changes Grid */}
                    <div className="grid grid-cols-2 gap-2.5">
                      {activeItem.startWeight && activeItem.endWeight && (
                        <div className="p-3 rounded-2xl bg-amber-500/[0.07] border border-amber-500/20 text-center">
                          <div className="text-[10px] text-[var(--label-3)] font-bold">تغییرات وزن</div>
                          <div className="text-sm sm:text-base font-black text-amber-600 dark:text-amber-400 mt-1" dir="ltr">
                            {toPersianDigits(activeItem.startWeight)} → {toPersianDigits(activeItem.endWeight)} kg
                          </div>
                          <div className="text-[9.5px] font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                            {activeItem.startWeight > activeItem.endWeight ? 'کاهش' : 'افزایش'}{' '}
                            {toPersianDigits(Math.abs(Math.round((activeItem.startWeight - activeItem.endWeight) * 10) / 10))} کیلو
                          </div>
                        </div>
                      )}

                      {activeItem.startFatPct && activeItem.endFatPct && (
                        <div className="p-3 rounded-2xl bg-emerald-500/[0.07] border border-emerald-500/20 text-center">
                          <div className="text-[10px] text-[var(--label-3)] font-bold">درصد چربی بدن</div>
                          <div className="text-sm sm:text-base font-black text-emerald-600 dark:text-emerald-400 mt-1" dir="ltr">
                            {toPersianDigits(activeItem.startFatPct)}% → {toPersianDigits(activeItem.endFatPct)}%
                          </div>
                          <div className="text-[9.5px] font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                            {toPersianDigits(Math.abs(activeItem.startFatPct - activeItem.endFatPct))}% بهبود ترکیب بدنی
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Verified by Coach Pill */}
                    <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
                        <Icon name="shieldCheck" size={16} />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[11px] font-black text-[var(--label)]">مستندات تایید شده توسط بیوپاد</div>
                        <div className="text-[9.5px] text-[var(--label-3)]">تمامی تصاویر و شاخص‌ها با رضایت شاگرد منتشر شده است.</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Collaboration Story (داستان همکاری با مربی) */}
                <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2.5">
                  <div className="flex items-center gap-2 text-amber-500 font-black text-xs sm:text-sm">
                    <Icon name="chat" size={16} />
                    <span>داستان همکاری و نحوه حل چالش توسط مربی</span>
                  </div>
                  <p className="text-[12px] sm:text-[12.5px] text-[var(--label-2)] leading-relaxed m-0">
                    {activeItem.story}
                  </p>
                </div>

                {/* Key Results Checklist */}
                {Array.isArray(activeItem.keyResults) && activeItem.keyResults.length > 0 && (
                  <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-3">
                    <div className="text-xs sm:text-sm font-black text-[var(--label)] flex items-center gap-2">
                      <Icon name="checkCircle" size={15} className="text-emerald-500" />
                      <span>دستاوردهای کلیدی شاگرد در این دوره</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeItem.keyResults.map((kr, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2 p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--sep)]"
                        >
                          <span className="w-5 h-5 rounded-md bg-emerald-500/12 text-emerald-500 flex items-center justify-center shrink-0 text-xs font-bold">
                            ✓
                          </span>
                          <span className="text-[11.5px] font-bold text-[var(--label)] truncate">{kr}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
