import Icon from '@shared/ui/Icon.jsx'
import { THEME_PALETTES } from './constants.js'

export function renderControlBar({ copied, density, handleCopyText, handleNativeShare, handlePrint, includeExerciseGifs, onClose, selectedThemeId, setDensity, setIncludeExerciseGifs, setSelectedThemeId, setShowConfigPanel, showConfigPanel }) {
  return (
    <div className="px-2.5 py-2 sm:px-4 sm:py-2.5 border-b border-[var(--sep)] print:hidden bg-[var(--surface,#1c1c1e)] text-[var(--label,#ffffff)] shrink-0 space-y-1.5 sm:space-y-2">
            {/* Row 1: Title, Close and Primary Print CTA */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1.5 rounded-xl text-[var(--label-3)] hover:text-[var(--label)] hover:bg-white/5 cursor-pointer shrink-0"
                  aria-label="بستن"
                >
                  <Icon name="x" size={18} />
                </button>
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-blue-500/15 text-blue-500 flex items-center justify-center shrink-0">
                  <Icon name="filePdf" size={16} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-xs sm:text-base font-extrabold m-0 truncate">
                      خروجی رسمی برنامه ورزشی و تغذیه
                    </h3>
                    <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500/15 text-emerald-400 font-mono font-bold shrink-0 hidden xs:inline">
                      A4
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-xl text-xs font-black bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-xs cursor-pointer transition-all active:scale-95 shrink-0"
              >
                <Icon name="printer" size={14} />
                <span className="hidden xs:inline">چاپ / دانلود PDF</span>
                <span className="xs:hidden">چاپ / PDF</span>
              </button>
            </div>

            {/* Row 2: Secondary Controls in one compact horizontal row */}
            <div className="flex items-center justify-between gap-1 overflow-x-auto no-scrollbar pt-0.5">
              {/* Quick Theme Switcher */}
              <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-black/20 border border-white/10 shrink-0">
                {Object.values(THEME_PALETTES).map(pal => (
                  <button
                    key={pal.id}
                    type="button"
                    onClick={() => setSelectedThemeId(pal.id)}
                    className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full border transition-transform cursor-pointer ${
                      selectedThemeId === pal.id ? 'scale-120 border-white shadow-xs' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: pal.primaryColor }}
                    title={pal.label}
                    aria-label={pal.label}
                  />
                ))}
              </div>

              {/* Density Selector (Tablet/Desktop) */}
              <div className="hidden sm:flex items-center gap-0.5 p-0.5 rounded-lg bg-black/20 border border-white/10 text-[10px] font-bold shrink-0">
                {[
                  { id: 'compact', label: 'تک‌صفحه (فشرده)' },
                  { id: 'standard', label: 'استاندارد' },
                  { id: 'spacious', label: 'خوانا' },
                ].map(d => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDensity(d.id)}
                    className={`px-2 py-0.5 rounded-md transition-colors cursor-pointer ${
                      density === d.id ? 'bg-blue-600 text-white font-extrabold' : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>

              {/* Quick Action Pills: GIF toggle, Customization, Copy, Share */}
              <div className="flex items-center gap-1 shrink-0 ms-auto">
                <button
                  type="button"
                  onClick={() => setIncludeExerciseGifs(prev => !prev)}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10.5px] sm:text-[11px] font-bold border transition-colors cursor-pointer ${
                    includeExerciseGifs
                      ? 'bg-blue-500/20 text-blue-400 border-blue-500/40 shadow-2xs'
                      : 'bg-[var(--surface-2,#2c2c2e)] text-[var(--label-2)] border-[var(--sep)] hover:bg-white/5'
                  }`}
                  title="نمایش یا عدم نمایش گیف متحرک حرکات در جدول برنامه"
                >
                  <Icon name="sparkles" size={11} className={includeExerciseGifs ? 'text-blue-400' : ''} />
                  <span>گیف حرکات{includeExerciseGifs ? ' (فعال)' : ''}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowConfigPanel(prev => !prev)}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10.5px] sm:text-[11px] font-bold border transition-colors cursor-pointer ${
                    showConfigPanel
                      ? 'bg-blue-500/20 text-blue-400 border-blue-500/40'
                      : 'bg-[var(--surface-2,#2c2c2e)] text-[var(--label)] border-[var(--sep)] hover:bg-white/5'
                  }`}
                  title="تنظیمات بخش‌ها، لوگو و تم رنگی"
                >
                  <Icon name="adjustments" size={11} />
                  <span>شخصی‌سازی سند</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyText}
                  className="p-1 rounded-lg text-[var(--label-2)] hover:text-white bg-[var(--surface-2,#2c2c2e)] border border-[var(--sep)] hover:bg-white/5 cursor-pointer transition-colors"
                  title={copied ? 'متن کپی شد' : 'کپی متن'}
                  aria-label="کپی متن"
                >
                  <Icon name={copied ? 'check' : 'copy'} size={12} className={copied ? 'text-emerald-500' : ''} />
                </button>

                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="p-1 rounded-lg text-blue-400 bg-blue-500/15 border border-blue-500/30 hover:bg-blue-500/25 cursor-pointer"
                  title="اشتراک گذاری"
                  aria-label="اشتراک گذاری"
                >
                  <Icon name="share" size={12} />
                </button>
              </div>
            </div>
          </div>
  )
}
