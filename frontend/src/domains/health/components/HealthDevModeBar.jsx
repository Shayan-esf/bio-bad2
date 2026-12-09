import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { useStore } from '@store/core/useStore.js'

export default function HealthDevModeBar({
  mode = 'live',
  onModeChange,
  showAllCards = false,
  onToggleShowAllCards,
}) {
  const presenterMode = useStore(s => s.presenterMode)
  if (!isLocalhost() || presenterMode) return null

  const isFa = baseLang(getLang()) === 'fa'
  const [collapsed, setCollapsed] = useState(false)

  const modes = [
    {
      id: 'live',
      label: isFa ? 'داده واقعی' : 'Live Data',
      icon: 'sensors',
      desc: isFa ? 'نمایش داده‌های زنده سنسورها و سرور' : 'Real-time telemetry stream from device & server',
      tone: 'emerald',
    },
    {
      id: 'sample',
      label: isFa ? 'سمپل کامل' : 'Full Sample',
      icon: 'sparkles',
      desc: isFa ? 'تله‌متری شبیه‌سازی‌شده کامل ساعت هوشمند برای تست چارت‌ها' : 'Full mock smartwatch biometrics and charts',
      tone: 'purple',
    },
    {
      id: 'empty',
      label: isFa ? 'بدون دیتا (متصل)' : 'Empty (Connected)',
      icon: 'circleDot',
      desc: isFa ? 'سرویس متصل اما بدون داده برای بررسی استیت خالی کارت‌ها' : 'Connected service with zero records today',
      tone: 'sky',
    },
    {
      id: 'disconnected',
      label: isFa ? 'قطع سرویس' : 'Disconnected',
      icon: 'alert',
      desc: isFa ? 'وضعیت قطع ارتباط و راهنمای اتصال' : 'Wearable disconnected / unconfigured',
      tone: 'amber',
    },
    {
      id: 'checking',
      label: isFa ? 'در حال اسکن' : 'Checking',
      icon: 'history',
      desc: isFa ? 'استیت بررسی و اسکن سنسورها' : 'Scanning sensors / verifying stream',
      tone: 'blue',
    },
  ]

  const currentModeInfo = modes.find(m => m.id === mode) || modes[0]

  return (
    <div
      className="mb-4 rounded-2xl border border-indigo-500/25 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 p-3 shadow-xs transition-all"
      data-theme-ignore="true"
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 font-black text-[11px]">
            DEV
          </span>
          <div className="min-w-0">
            <span className="text-[12px] font-black text-[var(--label)] truncate block">
              {isFa ? 'کنترلر توسعه و شبیه‌سازی تله‌متری' : 'Telemetry Dev Mode Controller'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Toggle All 11 Cards Button */}
          {onToggleShowAllCards && (
            <button
              type="button"
              onClick={onToggleShowAllCards}
              className={`px-2 py-1 rounded-xl text-[10.5px] font-bold border transition-all cursor-pointer flex items-center gap-1 ${
                showAllCards
                  ? 'bg-purple-600 text-white border-purple-500 shadow-xs'
                  : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] border-[var(--border)]'
              }`}
              title={isFa ? 'نمایش تمام کارت‌ها بدون وابستگی به افزونه‌های فعال' : 'Bypass addon gate and render all 11 cards'}
            >
              <Icon name="grid" style={{ fontSize: 11 }} />
              <span>{isFa ? (showAllCards ? 'همه کارت‌ها (فعال)' : 'نمایش همه کارت‌ها') : (showAllCards ? 'All Cards (On)' : 'Show All Cards')}</span>
            </button>
          )}

          {/* Collapse/Expand Toggle */}
          <button
            type="button"
            onClick={() => setCollapsed(c => !c)}
            className="w-7 h-7 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] flex items-center justify-center transition-all border border-[var(--border)] cursor-pointer"
            aria-label={collapsed ? 'باز کردن' : 'بستن'}
          >
            <Icon name={collapsed ? 'chevronDown' : 'chevronUp'} style={{ fontSize: 12 }} />
          </button>
        </div>
      </div>

      {/* Main Body */}
      {!collapsed && (
        <div className="mt-2.5 pt-2.5 border-t border-indigo-500/15">
          {/* Segmented Mode Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
            {modes.map(m => {
              const isActive = mode === m.id
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onModeChange && onModeChange(m.id)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer text-center ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-xs scale-[1.02]'
                      : 'bg-[var(--surface-card)] hover:bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] border border-[var(--border)]'
                  }`}
                >
                  <Icon name={m.icon} style={{ fontSize: 12 }} />
                  <span className="truncate">{m.label}</span>
                </button>
              )
            })}
          </div>

          {/* Description helper text */}
          <div className="mt-2 text-[11px] text-[var(--label-2)] flex items-center gap-1.5 bg-[var(--surface-card)]/60 px-2.5 py-1.5 rounded-xl border border-black/5 dark:border-white/5">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
            <span className="truncate">{currentModeInfo.desc}</span>
          </div>
        </div>
      )}
    </div>
  )
}
