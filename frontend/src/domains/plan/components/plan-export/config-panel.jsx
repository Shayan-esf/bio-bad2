import Icon from '@shared/ui/Icon.jsx'
import { THEME_PALETTES } from './constants.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function renderConfigPanel({ copied, handleCopyText, handleNativeShare, customLogoUrl, customStampUrl, density, docCoachName, docGymName, fileInputRef, handleLogoUpload, handleRemoveLogo, handleStampUpload, includeBiometrics, includeBranding, includeDiet, includeExerciseGifs, includeHydration, includeQrCode, includeRpeGuide, includeSignature, includeSupplements, includeVolumeStats, includeWorkouts, normalizedWeeklyDays, selectedDietDayKey, selectedThemeId, setCustomStampUrl, setDensity, setDocCoachName, setDocGymName, setIncludeBiometrics, setIncludeBranding, setIncludeDiet, setIncludeExerciseGifs, setIncludeHydration, setIncludeQrCode, setIncludeRpeGuide, setIncludeSignature, setIncludeSupplements, setIncludeVolumeStats, setIncludeWorkouts, setSelectedDietDayKey, setSelectedThemeId, stampInputRef }) {
  return (
    <div id="plan-export-settings" className="plan-export-settings p-4 bg-[var(--surface-2,#2c2c2e)] border-b border-[var(--sep)] print:hidden space-y-4 text-xs">
                <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2 font-black text-blue-400">
                  <span className="flex items-center gap-1.5">
                    <Icon name="sliders" size={14} />
                    <span>شخصی‌سازی سربرگ، لوگوی اختصاصی، تم رنگی و بخش‌های خروجی</span>
                  </span>
                  <span className="hidden sm:inline text-[10.5px] opacity-75 font-normal">
                    تغییرات فوراً در پیش‌نمایش چاپی اعمال می‌شوند
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button type="button" className="min-h-11 rounded-xl bg-[var(--surface)] px-3 font-bold" onClick={handleCopyText} aria-live="polite">
                    {copied ? 'متن کپی شد' : 'کپی متن'}
                  </button>
                  <button type="button" className="min-h-11 rounded-xl bg-[var(--surface)] px-3 font-bold" onClick={handleNativeShare}>
                    اشتراک‌گذاری
                  </button>
                </div>

                {/* Theme & Density in Drawer (for mobile / detailed access) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2 border-b border-[var(--sep)]">
                  <div>
                    <span className="text-[10.5px] font-bold block opacity-80 mb-1.5">تم رنگی سند چاپی:</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {Object.values(THEME_PALETTES).map(pal => (
                        <button
                          key={pal.id}
                          type="button"
                          onClick={() => setSelectedThemeId(pal.id)}
                          className={`flex items-center gap-2 min-h-11 p-2 rounded-xl border text-[11px] font-bold cursor-pointer transition-all ${
                            selectedThemeId === pal.id
                              ? 'bg-blue-500/15 border-blue-500 text-blue-400'
                              : 'bg-[var(--surface)] border-[var(--sep)] text-[var(--label-2)] hover:bg-white/5'
                          }`}
                        >
                          <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: pal.primaryColor }} />
                          <span className="truncate">{pal.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-[10.5px] font-bold block opacity-80 mb-1.5">تراکم تایپوگرافی و فیت‌شدن در کاغذ:</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: 'compact', label: 'تک‌صفحه (فشرده)', desc: 'فیت شدن در ۱ صفحه' },
                        { id: 'standard', label: 'استاندارد', desc: 'خوانایی متوازن' },
                        { id: 'spacious', label: 'درشت و خوانا', desc: 'مناسب فولدر' },
                      ].map(d => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => setDensity(d.id)}
                          className={`p-1.5 rounded-xl border text-center cursor-pointer transition-all ${
                            density === d.id
                              ? 'bg-blue-500/15 border-blue-500 text-blue-400 font-black'
                              : 'bg-[var(--surface)] border-[var(--sep)] text-[var(--label-2)] hover:bg-white/5'
                          }`}
                        >
                          <div className="text-[11px]">{d.label}</div>
                          <div className="text-[9px] opacity-60 mt-0.5">{d.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Section Checkboxes */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold block opacity-80">انتخاب بخش‌های مورد نظر در سند چاپی:</span>
                  <div className="flex flex-wrap gap-2">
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
                      <label
                        key={sIdx}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border cursor-pointer select-none transition-all ${
                          sec.val
                            ? 'bg-blue-500/15 border-blue-500/40 text-blue-400 font-bold'
                            : 'bg-[var(--surface,#1c1c1e)] border-[var(--sep)] text-[var(--label-3)] opacity-60'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={sec.val}
                          onChange={e => sec.set(e.target.checked)}
                          className="accent-blue-500"
                        />
                        <Icon name={sec.icon} size={12} />
                        <span>{sec.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Brand Fields & Logo / Stamp */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-1">
                  <div>
                    <label className="block text-[10px] opacity-75 mb-1 font-bold">نام باشگاه / برند:</label>
                    <input
                      type="text"
                      value={docGymName}
                      onChange={e => setDocGymName(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold focus:outline-blue-500"
                      placeholder="نام برند یا باشگاه"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] opacity-75 mb-1 font-bold">نام مربی / صادرکننده:</label>
                    <input
                      type="text"
                      value={docCoachName}
                      onChange={e => setDocCoachName(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold focus:outline-blue-500"
                      placeholder="نام مربی یا مؤلف"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] opacity-75 mb-1 font-bold">لوگوی اختصاصی باشگاه:</label>
                    <div className="flex items-center gap-1.5">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] hover:bg-white/5 text-[11px] font-bold text-center cursor-pointer truncate"
                      >
                        {customLogoUrl ? 'تغییر لوگو' : 'آپلود لوگو (PNG/JPG)'}
                      </button>
                      {customLogoUrl && (
                        <button
                          type="button"
                          onClick={handleRemoveLogo}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                          title="حذف لوگو و بازگشت به پیش‌فرض"
                        >
                          <Icon name="trash" size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] opacity-75 mb-1 font-bold">مهر / امضای دیجیتال:</label>
                    <div className="flex items-center gap-1.5">
                      <input
                        ref={stampInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleStampUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => stampInputRef.current?.click()}
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] hover:bg-white/5 text-[11px] font-bold text-center cursor-pointer truncate"
                      >
                        {customStampUrl ? 'تغییر فایل مهر' : 'آپلود عکس مهر/امضا'}
                      </button>
                      {customStampUrl && (
                        <button
                          type="button"
                          onClick={() => setCustomStampUrl(null)}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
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
                  <div className="flex items-center gap-2 pt-1 border-t border-[var(--sep)]">
                    <span className="text-[10.5px] opacity-80 font-bold shrink-0">روز رژیم در خروجی:</span>
                    <div className="flex items-center gap-1 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setSelectedDietDayKey('all')}
                        className={`px-2 py-1 rounded-md text-[10.5px] font-bold cursor-pointer transition-colors ${
                          selectedDietDayKey === 'all'
                            ? 'bg-blue-600 text-white'
                            : 'bg-[var(--surface)] text-[var(--label)] hover:bg-white/5'
                        }`}
                      >
                        کل هفته ({toPersianDigits(normalizedWeeklyDays.length)} روز)
                      </button>
                      {normalizedWeeklyDays.map(d => (
                        <button
                          key={d.dayIndex}
                          type="button"
                          onClick={() => setSelectedDietDayKey(String(d.dayIndex))}
                          className={`px-2 py-1 rounded-md text-[10.5px] font-bold cursor-pointer transition-colors ${
                            selectedDietDayKey === String(d.dayIndex)
                              ? 'bg-blue-600 text-white'
                              : 'bg-[var(--surface)] text-[var(--label)] hover:bg-white/5'
                          }`}
                        >
                          {d.dayName}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
  )
}
