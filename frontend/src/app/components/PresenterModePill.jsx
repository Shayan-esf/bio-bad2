import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { listActiveThemePacks, resolveThemePackId } from '@app/lib/theme-registry.js'

/**
 * Subtle, unobtrusive floating control shown only while Presenter Mode is active.
 * Keeps the screen completely clean at first glance while giving the presenter
 * 1-tap access to exit back to Admin/Personal mode or switch themes live.
 */
export default function PresenterModePill() {
  const presenterMode = useStore(s => s.presenterMode)
  const exitPresenterMode = useStore(s => s.exitPresenterMode)
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const [open, setOpen] = useState(false)

  if (!presenterMode) return null

  const isFa = baseLang(getLang()) === 'fa'
  const packs = listActiveThemePacks()
  const activePackId = resolveThemePackId(S)
  const isDark = S?.theme === 'dark'

  const handleExit = () => {
    setOpen(false)
    exitPresenterMode()
    toast(isFa ? 'بازگشت به حالت شخصی و ادمین' : 'Returned to Personal & Admin mode')
  }

  return (
    <div
      className="fixed bottom-[86px] end-3 z-[90] flex flex-col items-end gap-2"
      dir={isFa ? 'rtl' : 'ltr'}
    >
      {open && (
        <div className="w-60 rounded-2xl border border-[var(--border)] bg-[var(--surface-card)]/95 p-3 shadow-lg backdrop-blur-md">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[11.5px] font-black text-[var(--label)]">
              {isFa ? 'کنترل سریع پرزنت' : 'Presenter Controls'}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="w-6 h-6 rounded-lg bg-[var(--surface-2)] text-[var(--label-2)] flex items-center justify-center cursor-pointer"
              aria-label={isFa ? 'بستن' : 'Close'}
            >
              <Icon name="xmark" style={{ fontSize: 11 }} />
            </button>
          </div>

          {/* Quick Light/Dark Toggle */}
          <div className="flex items-center justify-between gap-2 mb-2.5 px-2 py-1.5 rounded-xl bg-[var(--surface-2)]">
            <span className="text-[11px] font-bold text-[var(--label-2)]">
              {isFa ? 'حالت رنگ' : 'Mode'}
            </span>
            <button
              type="button"
              onClick={() => update(d => { d.theme = isDark ? 'light' : 'dark' })}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--surface-card)] border border-[var(--border)] text-[11px] font-extrabold text-[var(--label)] cursor-pointer active:scale-95 transition-transform"
            >
              <Icon name={isDark ? 'sun' : 'moon'} style={{ fontSize: 12 }} />
              <span>{isDark ? (isFa ? 'روشن' : 'Light') : (isFa ? 'تیره' : 'Dark')}</span>
            </button>
          </div>

          {/* Quick Theme Pack Switcher (shown once multiple active themes are registered) */}
          {packs.length > 1 && (
            <div className="mb-3">
              <div className="text-[10px] font-bold text-[var(--label-3)] mb-1.5 px-0.5">
                {isFa ? 'تم اپلیکیشن' : 'Theme pack'}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {packs.map(p => {
                  const active = p.id === activePackId
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => update(d => { d.themePack = p.id })}
                      className={`px-2 py-1.5 rounded-xl text-[10.5px] font-bold truncate border transition-all cursor-pointer ${
                        active
                          ? 'border-[var(--acc)] bg-[var(--acc)]/10 text-[var(--label)]'
                          : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)]'
                      }`}
                    >
                      {isFa ? p.nameFa : p.nameEn}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleExit}
            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--primary-action)] text-[var(--on-primary)] text-[11.5px] font-extrabold active:scale-[0.98] transition-transform cursor-pointer"
          >
            <Icon name="signOut" style={{ fontSize: 13 }} />
            <span>{isFa ? 'خروج از حالت پرزنت' : 'Exit Presenter Mode'}</span>
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        aria-label={isFa ? 'تنظیمات حالت پرزنت' : 'Presenter Mode controls'}
        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-card)]/85 px-2.5 py-1.5 text-[10.5px] font-extrabold text-[var(--label-2)] shadow-md backdrop-blur-md hover:text-[var(--label)] active:scale-95 transition-all cursor-pointer"
      >
        <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
        <span>{isFa ? 'پرزنت' : 'Demo'}</span>
      </button>
    </div>
  )
}
