import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  FITZPATRICK_TYPES,
  PHOTOSENSITIVE_MEDS,
  saveSolarSkinProfile,
  solarMaxSafeMinutes,
} from '../lib/solar-model.js'

const AMBER = '#F59E0B'
const n = value => toPersianDigits(value)

export default function SolarSkinQuizModal({
  isOpen,
  onClose,
  currentProfile = null,
  update,
  toast,
  isFa = true,
}) {
  const [qSunReaction, setQSunReaction] = useState(1) // 0..3
  const [qSkinColor, setQSkinColor] = useState(1) // 0..3
  const [hasMed, setHasMed] = useState(currentProfile?.hasPhotosensitiveMed || false)
  const [selectedMed, setSelectedMed] = useState('')

  if (!isOpen) return null

  // Calculate estimated Fitzpatrick type (1 to 6) based on answers
  const calculatedType = Math.min(6, Math.max(1, qSunReaction + qSkinColor + 1))
  const safety = solarMaxSafeMinutes({
    fitzpatrickType: calculatedType,
    hasPhotosensitiveMed: hasMed,
  })

  const handleSave = () => {
    saveSolarSkinProfile(
      update,
      {
        fitzpatrickType: calculatedType,
        hasPhotosensitiveMed: hasMed,
        medNote: selectedMed,
      },
      { toast, isFa }
    )
    onClose?.()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      style={{ direction: isFa ? 'rtl' : 'ltr' }}
    >
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col rounded-t-3xl sm:rounded-3xl border border-[var(--sep)] bg-[var(--surface)] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--sep)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span
              className="grid h-9 w-9 place-items-center rounded-xl"
              style={{ background: 'rgba(245,158,11,0.18)', color: '#B45309' }}
            >
              <Icon name="shield" size={18} />
            </span>
            <div>
              <div className="text-[14px] font-black text-[var(--label)]">
                {isFa ? 'تست ایمنی و نوع پوست فیتزپاتریک' : 'Fitzpatrick Skin Safety Guard'}
              </div>
              <div className="text-[10.5px] font-medium text-[var(--label-3)]">
                {isFa ? 'تعیین سقف دقیق زمان و بررسی منع دارویی' : 'Skin type & medicine guard check'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-full text-[var(--label-3)] hover:bg-[var(--surface-2)]"
            aria-label={isFa ? 'بستن' : 'Close'}
          >
            <Icon name="xmark" size={14} />
          </button>
        </div>

        {/* Content body */}
        <div className="overflow-y-auto p-5 flex flex-col gap-4 text-[12px]">
          {/* Question 1 */}
          <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3.5">
            <div className="font-black text-[var(--label)] mb-2">
              {isFa ? '۱. واکنش پوست شما به تابش آفتاب بدون کرم ضدآفتاب:' : '1. Your skin reaction to sunlight without sunscreen:'}
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              {[
                { val: 0, fa: 'همیشه می‌سوزد، دچار تاول و قرمزی شدید می‌شود و رنگ نمی‌گیرد' },
                { val: 1, fa: 'معمولاً قرمز و ملتهب می‌شود، به ندرت و خیلی سخت برنزه می‌شود' },
                { val: 2, fa: 'گاهی می‌سوزد، اما بعد از چند روز رنگ برنزه متوسط می‌گیرد' },
                { val: 3, fa: 'به ندرت می‌سوزد، خیلی سریع و یکدست برنزه و تیره می‌شود' },
              ].map(opt => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setQSunReaction(opt.val)}
                  className={`flex items-center justify-between rounded-xl px-3 py-2 text-start text-[11px] font-bold transition-colors ${
                    qSunReaction === opt.val
                      ? 'border border-amber-500 bg-amber-500/10 text-[var(--label)]'
                      : 'border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)]'
                  }`}
                >
                  <span>{opt.fa}</span>
                  {qSunReaction === opt.val && <Icon name="check" size={14} className="text-amber-500 shrink-0 ms-2" />}
                </button>
              ))}
            </div>
          </div>

          {/* Question 2 */}
          <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3.5">
            <div className="font-black text-[var(--label)] mb-2">
              {isFa ? '۲. رنگ طبیعی پوست در قسمت‌های محافظت‌شده از آفتاب:' : '2. Natural skin color on unexposed body parts:'}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { val: 0, fa: 'خیلی سفید / شیری (با یا بدون کک‌ومک)' },
                { val: 1, fa: 'سفید روشن یا بور' },
                { val: 2, fa: 'گندمی روشن یا بژ متوسط' },
                { val: 3, fa: 'سبزه، گندمی تیره یا برنزه طبیعی' },
              ].map(opt => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setQSkinColor(opt.val)}
                  className={`flex items-center justify-between rounded-xl px-3 py-2 text-start text-[11px] font-bold transition-colors ${
                    qSkinColor === opt.val
                      ? 'border border-amber-500 bg-amber-500/10 text-[var(--label)]'
                      : 'border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)]'
                  }`}
                >
                  <span>{opt.fa}</span>
                  {qSkinColor === opt.val && <Icon name="check" size={14} className="text-amber-500 shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          {/* Question 3: Photosensitive Medicine Guard */}
          <div className={`rounded-2xl border p-3.5 transition-colors ${hasMed ? 'border-red-500 bg-red-500/10' : 'border-[var(--sep)] bg-[var(--surface-2)]'}`}>
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="font-black text-[var(--label)] flex items-center gap-1.5">
                <Icon name="warning" size={15} className={hasMed ? 'text-red-500' : 'text-amber-500'} />
                <span>{isFa ? '۳. مصرف داروهای حساس به نور (منع پزشکی):' : '3. Photosensitive medicine guard:'}</span>
              </div>
              <button
                type="button"
                onClick={() => setHasMed(prev => !prev)}
                className={`rounded-full px-3 py-0.5 text-[10px] font-black border transition-colors ${
                  hasMed ? 'bg-red-500 text-white border-red-500' : 'bg-[var(--surface)] text-[var(--label-2)] border-[var(--sep)]'
                }`}
              >
                {hasMed ? (isFa ? 'مصرف دارم' : 'Active meds') : (isFa ? 'هیچ‌کدام' : 'None')}
              </button>
            </div>

            <p className="text-[10px] text-[var(--label-3)] leading-relaxed m-0 mb-2">
              {isFa
                ? 'داروهای حاوی ایزوترتینوئین، آنتی‌بیوتیک‌های خاص و لایه‌بردارها باعث سوختگی شدید و آسیب دائمی در سولار می‌شوند.'
                : 'Isotretinoin, tetracyclines and peeling agents significantly heighten burn risk.'}
            </p>

            {hasMed && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {PHOTOSENSITIVE_MEDS.map(med => (
                  <button
                    key={med}
                    type="button"
                    onClick={() => setSelectedMed(med)}
                    className={`rounded-lg px-2.5 py-1 text-[10px] font-bold border ${
                      selectedMed === med
                        ? 'border-red-500 bg-red-500/20 text-red-700 dark:text-red-300'
                        : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)]'
                    }`}
                  >
                    {med}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Results summary box */}
          <div
            className={`rounded-2xl border p-4 transition-all ${
              !safety.safe
                ? 'border-red-500 bg-red-500/10'
                : 'border-amber-500/40 bg-linear-to-br from-amber-500/10 to-transparent'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-[10px] font-black border border-[var(--sep)]">
                  {isFa ? `تشخیص: ${safety.typeInfo?.labelFa || `تایپ ${n(calculatedType)}`}` : `Type ${calculatedType}`}
                </span>
                <div className="mt-1 text-[11px] text-[var(--label-2)] font-medium">
                  {safety.typeInfo?.descFa}
                </div>
              </div>
              <div className="text-end shrink-0">
                <div className="text-[10px] font-bold text-[var(--label-3)]">
                  {isFa ? 'سقف مجاز جلسه' : 'Max safe length'}
                </div>
                <div className={`text-[24px] font-black leading-none ${safety.safe ? 'text-amber-500' : 'text-red-500'}`}>
                  {safety.safe ? `${n(safety.maxMinutes)} ${isFa ? 'دقیقه' : 'min'}` : isFa ? 'ممنوع' : 'Blocked'}
                </div>
              </div>
            </div>

            {!safety.safe && (
              <div className="mt-3 text-[10.5px] font-bold text-red-600 dark:text-red-400 leading-relaxed border-t border-red-500/20 pt-2">
                {safety.warningFa}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-[var(--sep)] bg-[var(--surface-2)] p-4 flex gap-2">
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-amber-500 text-white font-black text-[12.5px] active:scale-98 shadow-sm transition-transform"
          >
            <Icon name="check" size={15} />
            <span>{isFa ? 'ذخیره نوع پوست و اعمال سقف ایمن' : 'Save profile & apply limit'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-4 font-black text-[11.5px] text-[var(--label-2)]"
          >
            {isFa ? 'انصراف' : 'Cancel'}
          </button>
        </div>
      </div>
    </div>
  )
}
