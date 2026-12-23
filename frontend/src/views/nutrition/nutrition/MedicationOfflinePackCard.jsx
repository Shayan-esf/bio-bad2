import { useEffect, useState } from 'react'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  deleteOfflinePack,
  dismissOfflinePrompt,
  downloadOfflinePack,
  fetchOfflinePackMeta,
  isNativeMobileApp,
  isOfflinePromptDismissed,
  loadOfflinePack,
} from '@domains/nutrition/lib/medication/offline-pack.js'

function formatSizeMb(bytes) {
  if (!bytes || !Number.isFinite(bytes)) return '۱'
  return toPersianDigits((bytes / (1024 * 1024)).toFixed(1))
}

export default function MedicationOfflinePackCard({ isFa = true }) {
  const nativeApp = isNativeMobileApp()
  const [localMeta, setLocalMeta] = useState(null)
  const [remoteMeta, setRemoteMeta] = useState(null)
  const [dismissed, setDismissed] = useState(() => isOfflinePromptDismissed())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    loadOfflinePack().then(rt => {
      if (active && rt?.meta) setLocalMeta(rt.meta)
    }).catch(() => {})
    if (nativeApp) {
      fetchOfflinePackMeta().then(meta => {
        if (active && meta?.available) setRemoteMeta(meta)
      }).catch(() => {})
    }
    return () => { active = false }
  }, [nativeApp])

  const handleDownload = async () => {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const meta = await downloadOfflinePack()
      setLocalMeta(meta)
    } catch {
      setError(isFa ? 'خطا در دانلود دیتاست دارویی. اتصال اینترنت را بررسی کنید.' : 'Failed to download offline pack.')
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async () => {
    if (busy) return
    setBusy(true)
    try {
      await deleteOfflinePack()
      setLocalMeta(null)
    } finally {
      setBusy(false)
    }
  }

  const handleDismiss = () => {
    dismissOfflinePrompt()
    setDismissed(true)
  }

  const hasUpdate = Boolean(localMeta && remoteMeta?.version && remoteMeta.version !== localMeta.version)

  // On Web App: keep completely minimal unless already downloaded
  if (!nativeApp && !localMeta) {
    return null
  }

  // On APK/iOS if dismissed and not downloaded: show tiny opt-in button
  if (!localMeta && dismissed) {
    return (
      <div className="mb-2 flex items-center justify-between rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2 text-[11px]">
        <span className="text-[var(--label-2)] font-bold">
          {isFa ? 'بررسی آفلاین تداخلات و حساسیت دارویی روی گوشی غیرفعال است.' : 'Offline medication safety pack is off.'}
        </span>
        <button
          type="button"
          onClick={handleDownload}
          disabled={busy}
          className="font-black text-blue-600 dark:text-blue-400 cursor-pointer shrink-0 ms-2"
        >
          {busy ? 'در حال دانلود…' : 'دانلود آفلاین'}
        </button>
      </div>
    )
  }

  // Active downloaded pack card
  if (localMeta) {
    return (
      <div className="mb-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs" dir="rtl">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2 min-w-0">
            <span className="w-7 h-7 rounded-lg bg-emerald-500/15 flex items-center justify-center shrink-0 mt-0.5">
              <IllustratedIcon name="shieldCheck" size={20} />
            </span>
            <div className="min-w-0">
              <div className="font-black text-emerald-900 dark:text-emerald-200">
                دیتاست آفلاین دارویی فعال است
              </div>
              <p className="m-0 mt-0.5 text-[11px] text-emerald-800/85 dark:text-emerald-200/80 leading-relaxed">
                {toPersianDigits(localMeta.drugCount)} دارو · {toPersianDigits(localMeta.interactionCount)} تداخل (DDInter) + بررسی حساسیت دارویی روی گوشی بدون فشار به سرور.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {hasUpdate && (
              <button
                type="button"
                onClick={handleDownload}
                disabled={busy}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10.5px] font-black cursor-pointer"
              >
                {busy ? '…' : 'به‌روزرسانی'}
              </button>
            )}
            <button
              type="button"
              onClick={handleDelete}
              disabled={busy}
              className="px-2 py-1 rounded-lg bg-black/5 dark:bg-white/10 text-[var(--label-2)] text-[10.5px] font-bold cursor-pointer"
            >
              حذف
            </button>
          </div>
        </div>
        {error && <p className="m-0 mt-1.5 text-[11px] font-bold text-rose-600">{error}</p>}
      </div>
    )
  }

  // Native APK / iOS Opt-in Consent Prompt
  return (
    <div className="mb-3 rounded-2xl border border-blue-500/30 bg-blue-500/10 p-3.5 text-xs" dir="rtl">
      <div className="flex items-start gap-2.5">
        <span className="w-8 h-8 rounded-xl bg-blue-500/15 flex items-center justify-center shrink-0 mt-0.5">
          <IllustratedIcon name="shieldCheck" size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="font-black text-[13px] text-[var(--label)]">
            فعال‌سازی بررسی آفلاین تداخل و حساسیت دارویی
          </div>
          <p className="m-0 mt-1 text-[11.5px] text-[var(--label-2)] leading-relaxed">
            آیا اجازه می‌دهید دیتاست کامل تداخلات دارویی (۸ دسته DDInter) و حساسیت‌های دارویی با حجم حدود{' '}
            <strong className="text-[var(--label)]">{formatSizeMb(remoteMeta?.sizeBytes)} مگابایت</strong>{' '}
            یک‌بار روی گوشی شما دانلود شود تا بررسی ایمنی داروها بدون اینترنت و آنی انجام شود؟
          </p>
          {error && <p className="m-0 mt-1.5 text-[11px] font-bold text-rose-600">{error}</p>}
          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              disabled={busy}
              className="flex-1 py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-[11.5px] cursor-pointer transition-colors"
            >
              {busy ? 'در حال دانلود دیتاست…' : 'بله، دانلود و فعال‌سازی'}
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              disabled={busy}
              className="py-2 px-3 rounded-xl bg-black/5 dark:bg-white/10 text-[var(--label-2)] font-bold text-[11.5px] cursor-pointer"
            >
              فعلاً نه
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
