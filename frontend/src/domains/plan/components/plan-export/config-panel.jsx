import Icon from '@shared/ui/Icon.jsx'
import { THEME_PALETTES } from './constants.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function renderConfigPanel({
  copied,
  handleCopyText,
  handleNativeShare,
  customLogoUrl,
  customStampUrl,
  cycleDuration,
  density,
  docCoachName,
  docGymName,
  fileInputRef,
  handleLogoUpload,
  handleRemoveLogo,
  handleStampUpload,
  includeBiometrics,
  includeBranding,
  includeDiet,
  includeExerciseGifs,
  includeHydration,
  includeQrCode,
  includeRpeGuide,
  includeSignature,
  includeSupplements,
  includeVolumeStats,
  includeWorkouts,
  normalizedWeeklyDays,
  pageBreakPerRoutine,
  selectedDietDayKey,
  selectedThemeId,
  setCustomStampUrl,
  setCycleDuration,
  setDensity,
  setDocCoachName,
  setDocGymName,
  setIncludeBiometrics,
  setIncludeBranding,
  setIncludeDiet,
  setIncludeExerciseGifs,
  setIncludeHydration,
  setIncludeQrCode,
  setIncludeRpeGuide,
  setIncludeSignature,
  setIncludeSupplements,
  setIncludeVolumeStats,
  setIncludeWorkouts,
  setPageBreakPerRoutine,
  setSelectedDietDayKey,
  setSelectedThemeId,
  setShowConfigPanel,
  stampInputRef,
}) {
  return (
    <div id="plan-export-settings" className="plan-export-settings print:hidden">
      <div className="plan-export-settings-inner">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--sep)] pb-2.5">
          <span className="flex items-center gap-1.5 text-xs font-black text-[var(--label)]">
            <Icon name="sliders" size={14} />
            <span>شخصی‌سازی سند و تنظیمات چاپ</span>
          </span>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline text-[11px] font-medium text-[var(--label-2)]">
              تغییرات فوراً روی پیش‌نمایش اعمال می‌شوند
            </span>
            <button
              type="button"
              onClick={() => setShowConfigPanel(false)}
              className="plan-export-chip-btn"
            >
              بستن
            </button>
          </div>
        </div>

        {/* Theme & Density & Print Paging */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <span className="plan-export-field-label">تم رنگی سند چاپی</span>
            <div className="grid grid-cols-2 gap-1.5">
              {Object.values(THEME_PALETTES).map(pal => {
                const active = selectedThemeId === pal.id
                return (
                  <button
                    key={pal.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedThemeId(pal.id)}
                    className={`plan-export-option-btn ${active ? 'is-active' : ''}`}
                  >
                    <span className="size-3.5 rounded-full shrink-0 border border-black/10" style={{ backgroundColor: pal.primaryColor }} />
                    <span className="truncate">{pal.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <span className="plan-export-field-label">تراکم تایپوگرافی و فیت‌شدن در کاغذ</span>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'compact', label: 'تک‌صفحه (فشرده)', desc: 'فیت در صفحات کمتر' },
                  { id: 'standard', label: 'استاندارد', desc: 'خوانایی متوازن' },
                  { id: 'spacious', label: 'درشت و خوانا', desc: 'مناسب چاپ فولدر' },
                ].map(d => {
                  const active = density === d.id
                  return (
                    <button
                      key={d.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setDensity(d.id)}
                      className={`plan-export-density-btn ${active ? 'is-active' : ''}`}
                    >
                      <span className="block text-[11px] font-bold">{d.label}</span>
                      <span className="block text-[9.5px] opacity-75 mt-0.5">{d.desc}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <label className={`plan-export-toggle-pill w-full justify-between ${pageBreakPerRoutine ? 'is-active' : ''}`}>
              <span className="flex items-center gap-1.5">
                <Icon name="printer" size={13} />
                <span>هر جلسه تمرینی در یک صفحه جدید چاپ شود</span>
              </span>
              <input
                type="checkbox"
                checked={pageBreakPerRoutine}
                onChange={e => setPageBreakPerRoutine(e.target.checked)}
                className="accent-blue-600"
              />
            </label>
          </div>
        </div>

        {/* Section Checkboxes */}
        <div className="space-y-1.5 border-t border-[var(--sep)] pt-3">
          <span className="plan-export-field-label">بخش‌های نمایش‌داده‌شده در سند</span>
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: 'برنامه تمرین', val: includeWorkouts, set: setIncludeWorkouts, icon: 'dumbbell' },
              { label: 'گیف و تصویر حرکات', val: includeExerciseGifs, set: setIncludeExerciseGifs, icon: 'sparkles' },
              { label: 'آنالیز حجم عضلات', val: includeVolumeStats, set: setIncludeVolumeStats, icon: 'chart-bar' },
              { label: 'راهنمای شدت RPE', val: includeRpeGuide, set: setIncludeRpeGuide, icon: 'bolt' },
              { label: 'رژیم غذایی و وعده‌ها', val: includeDiet, set: setIncludeDiet, icon: 'apple' },
              { label: 'هیدراتاسیون و آب', val: includeHydration, set: setIncludeHydration, icon: 'sparkles' },
              { label: 'مکمل‌های ورزشی', val: includeSupplements, set: setIncludeSupplements, icon: 'sparkles' },
              { label: 'مشخصات بیومتریک', val: includeBiometrics, set: setIncludeBiometrics, icon: 'user' },
              { label: 'سربرگ و لوگو', val: includeBranding, set: setIncludeBranding, icon: 'badge-check' },
              { label: 'QR استعلام اصالت', val: includeQrCode, set: setIncludeQrCode, icon: 'qr' },
              { label: 'مهر و امضای مربی', val: includeSignature, set: setIncludeSignature, icon: 'pencil' },
            ].map((sec, sIdx) => (
              <label key={sIdx} className={`plan-export-toggle-pill ${sec.val ? 'is-active' : ''}`}>
                <input
                  type="checkbox"
                  checked={sec.val}
                  onChange={e => sec.set(e.target.checked)}
                  className="accent-blue-600"
                />
                <Icon name={sec.icon} size={12} />
                <span>{sec.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Brand Fields & Logo / Stamp */}
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 border-t border-[var(--sep)] pt-3">
          <div>
            <label htmlFor="export-gym-name" className="plan-export-field-label">نام باشگاه / برند</label>
            <input
              id="export-gym-name"
              type="text"
              value={docGymName}
              onChange={e => setDocGymName(e.target.value)}
              className="plan-export-input"
              placeholder="نام برند یا باشگاه"
            />
          </div>

          <div>
            <label htmlFor="export-coach-name" className="plan-export-field-label">نام مربی / صادرکننده</label>
            <input
              id="export-coach-name"
              type="text"
              value={docCoachName}
              onChange={e => setDocCoachName(e.target.value)}
              className="plan-export-input"
              placeholder="نام مربی یا مؤلف"
            />
          </div>

          <div>
            <label htmlFor="export-cycle-duration" className="plan-export-field-label">مدت اعتبار دوره</label>
            <input
              id="export-cycle-duration"
              type="text"
              value={cycleDuration}
              onChange={e => setCycleDuration(e.target.value)}
              className="plan-export-input"
              placeholder="مثلاً ۴ هفته"
            />
          </div>

          <div>
            <span className="plan-export-field-label">لوگوی اختصاصی</span>
            <div className="flex items-center gap-1.5">
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="plan-export-upload-btn"
              >
                {customLogoUrl ? 'تغییر لوگو' : 'آپلود لوگو'}
              </button>
              {customLogoUrl && (
                <button
                  type="button"
                  onClick={handleRemoveLogo}
                  className="plan-export-danger-icon-btn"
                  aria-label="حذف لوگو"
                  title="حذف لوگو و بازگشت به پیش‌فرض"
                >
                  <Icon name="trash" size={14} />
                </button>
              )}
            </div>
          </div>

          <div>
            <span className="plan-export-field-label">مهر / امضای دیجیتال</span>
            <div className="flex items-center gap-1.5">
              <input ref={stampInputRef} type="file" accept="image/*" onChange={handleStampUpload} className="hidden" />
              <button
                type="button"
                onClick={() => stampInputRef.current?.click()}
                className="plan-export-upload-btn"
              >
                {customStampUrl ? 'تغییر مهر' : 'آپلود مهر'}
              </button>
              {customStampUrl && (
                <button
                  type="button"
                  onClick={() => setCustomStampUrl(null)}
                  className="plan-export-danger-icon-btn"
                  aria-label="حذف مهر"
                  title="حذف مهر اختصاصی"
                >
                  <Icon name="trash" size={14} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Optional Diet Day Filter */}
        {includeDiet && normalizedWeeklyDays.length > 1 && (
          <div className="flex items-center gap-2 border-t border-[var(--sep)] pt-3">
            <span className="text-[11px] font-bold text-[var(--label-2)] shrink-0">روز رژیم در خروجی:</span>
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setSelectedDietDayKey('all')}
                className={`plan-export-chip-btn ${selectedDietDayKey === 'all' ? 'is-active' : ''}`}
              >
                کل هفته ({toPersianDigits(normalizedWeeklyDays.length)} روز)
              </button>
              {normalizedWeeklyDays.map(d => (
                <button
                  key={d.dayIndex}
                  type="button"
                  onClick={() => setSelectedDietDayKey(String(d.dayIndex))}
                  className={`plan-export-chip-btn ${selectedDietDayKey === String(d.dayIndex) ? 'is-active' : ''}`}
                >
                  {d.dayName}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Quick Share Actions (especially handy on mobile) */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--sep)] pt-3">
          <button type="button" className="plan-export-secondary-btn" onClick={handleCopyText} aria-live="polite">
            <Icon name={copied ? 'check' : 'copy'} size={14} />
            <span>{copied ? 'متن کپی شد' : 'کپی متن برنامه'}</span>
          </button>
          <button type="button" className="plan-export-secondary-btn" onClick={handleNativeShare}>
            <Icon name="share" size={14} />
            <span>اشتراک‌گذاری</span>
          </button>
        </div>
      </div>
    </div>
  )
}
