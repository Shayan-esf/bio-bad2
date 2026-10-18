import React, { useState, useEffect } from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import CardIcon from '../../../components/ui/CardIcon.jsx'
import { toPersianDigits, getPersianDate, formatPersianDateShort } from '../../../lib/i18n/persian-date.js'
import { fetchHealthSyncHistory } from '../../../lib/app/health-api.js'

function formatTime(timestamp, isFa) {
  if (!timestamp) return isFa ? 'نامشخص' : 'Unknown'
  const d = new Date(timestamp)
  const h = String(d.getHours()).padStart(2, '0')
  const m = String(d.getMinutes()).padStart(2, '0')
  const timeStr = `${h}:${m}`

  if (!isFa) {
    return `${d.toLocaleDateString()} ${timeStr}`
  }

  const p = getPersianDate(d)
  return `${toPersianDigits(p.day)} ${p.monthName} • ساعت ${toPersianDigits(timeStr)}`
}

function timeAgo(timestamp, isFa) {
  if (!timestamp) return ''
  const diffSec = Math.floor((Date.now() - timestamp) / 1000)
  if (diffSec < 60) return isFa ? 'همین الان' : 'Just now'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return isFa ? `${toPersianDigits(diffMin)} دقیقه پیش` : `${diffMin}m ago`
  const diffHours = Math.floor(diffMin / 60)
  if (diffHours < 24) return isFa ? `${toPersianDigits(diffHours)} ساعت پیش` : `${diffHours}h ago`
  const diffDays = Math.floor(diffHours / 24)
  return isFa ? `${toPersianDigits(diffDays)} روز پیش` : `${diffDays}d ago`
}

export default function HealthSyncHistoryModalSheet({
  close,
  onManualSync,
  syncing = false,
  isFa = true,
  lastSyncAt = 0,
}) {
  const [loading, setLoading] = useState(true)
  const [history, setHistory] = useState([])
  const [totalSyncs, setTotalSyncs] = useState(0)

  const loadHistory = async () => {
    setLoading(true)
    const res = await fetchHealthSyncHistory({ limit: 30 })
    if (res?.ok && Array.isArray(res.history)) {
      setHistory(res.history)
      setTotalSyncs(res.totalSyncs || res.history.length)
    } else {
      setHistory([])
      setTotalSyncs(0)
    }
    setLoading(false)
  }

  useEffect(() => {
    loadHistory()
  }, [])

  const handleSyncClick = async () => {
    if (typeof onManualSync === 'function') {
      await onManualSync()
      await loadHistory()
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
      }}
      onClick={close}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '560px',
          maxHeight: '90vh',
          backgroundColor: 'var(--surface)',
          borderTopLeftRadius: '28px',
          borderTopRightRadius: '28px',
          border: '1px solid var(--border)',
          borderBottom: 'none',
          boxShadow: '0 -10px 40px rgba(0, 0, 0, 0.2)',
          overflowY: 'auto',
          padding: '16px 20px 28px',
          color: 'var(--label)',
          direction: isFa ? 'rtl' : 'ltr',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Grab Handle */}
        <div
          style={{
            width: 40,
            height: 4,
            borderRadius: 999,
            backgroundColor: 'var(--border)',
            margin: '0 auto 16px',
          }}
        />

        {/* Header */}
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-[var(--border)]">
          <div className="flex items-center gap-3">
            <CardIcon name="history" tone="emerald" size="md" />
            <div>
              <h2 className="m-0 text-[17px] font-black text-[var(--label)] tracking-tight">
                {isFa ? 'تاریخچه همگام‌سازی سلامت' : 'Health Sync History'}
              </h2>
              <p className="m-0 text-[12px] text-[var(--label-2)] mt-0.5">
                {isFa
                  ? 'گزارش تبادل داده و رکوردهای ثبت‌شده در بک‌اند'
                  : 'Backend telemetry synchronization logs'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={close}
            className="w-8 h-8 rounded-full bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] flex items-center justify-center transition-all border border-[var(--border)] active:scale-95"
            aria-label={isFa ? 'بستن' : 'Close'}
          >
            <Icon name="x" style={{ fontSize: 14 }} />
          </button>
        </div>

        {/* Quick Action & Status Banner */}
        <div className="p-3.5 rounded-2xl bg-[var(--surface-subcard)] border border-[var(--border)] mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse" />
            <div>
              <div className="text-[12px] font-bold text-[var(--label)]">
                {lastSyncAt > 0
                  ? (isFa ? `آخرین سینک: ${timeAgo(lastSyncAt, isFa)}` : `Last sync: ${timeAgo(lastSyncAt, isFa)}`)
                  : (isFa ? 'آماده همگام‌سازی' : 'Ready to sync')}
              </div>
              <div className="text-[11px] text-[var(--label-3)]">
                {isFa
                  ? `${toPersianDigits(totalSyncs)} نوبت انتقال داده ثبت شده`
                  : `${totalSyncs} sync cycles recorded`}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSyncClick}
            disabled={syncing}
            className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 text-[11.5px] font-extrabold flex items-center gap-1.5 transition-all active:scale-95 disabled:opacity-50"
          >
            <Icon name="history" className={syncing ? 'animate-spin' : ''} style={{ fontSize: 13 }} />
            <span>{syncing ? (isFa ? 'در حال سینک...' : 'Syncing...') : (isFa ? 'سینک دستی' : 'Sync Now')}</span>
          </button>
        </div>

        {/* Content Section */}
        {loading ? (
          <div className="space-y-2.5 py-4">
            {[1, 2, 3].map(i => (
              <div
                key={i}
                className="h-20 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] animate-pulse"
              />
            ))}
          </div>
        ) : history.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <div className="w-14 h-14 rounded-3xl bg-[var(--surface-2)] border border-[var(--border)] mx-auto mb-3 flex items-center justify-center text-[var(--label-3)]">
              <Icon name="sensors" style={{ fontSize: 24 }} />
            </div>
            <h3 className="text-[14.5px] font-bold text-[var(--label)] m-0 mb-1">
              {isFa ? 'هنوز همگام‌سازی ثبت نشده است' : 'No sync records yet'}
            </h3>
            <p className="text-[12px] text-[var(--label-2)] m-0 max-w-xs mx-auto leading-relaxed">
              {isFa
                ? 'با اتصال به Health Connect و زدن دکمه همگام‌سازی، گزارش انتقال داده‌های سلامت شما در این بخش نمایش داده می‌شود.'
                : 'Connect to Health Connect and perform your first sync to see telemetry logs here.'}
            </p>
            <button
              type="button"
              onClick={handleSyncClick}
              disabled={syncing}
              className="mt-4 px-4 py-2 rounded-xl bg-emerald-500 text-white text-[12px] font-black inline-flex items-center gap-1.5 shadow-md shadow-emerald-500/20 active:scale-95 disabled:opacity-50"
            >
              <Icon name="history" className={syncing ? 'animate-spin' : ''} style={{ fontSize: 13 }} />
              <span>{isFa ? 'شروع همگام‌سازی فوری' : 'Start Sync Now'}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="text-[11.5px] font-extrabold text-[var(--label-3)] px-1 mb-1">
              {isFa ? 'گزارش رویدادهای اخیر (سمت سرور)' : 'Recent Sync Events (Server-side)'}
            </div>

            {history.map((item, idx) => (
              <div
                key={item.id || idx}
                className="p-3.5 rounded-2xl bg-[var(--surface-subcard)] border border-[var(--border)] transition-all hover:border-[var(--border-strong)]"
              >
                {/* Top Row: Timestamp & Status */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-[12px] font-extrabold text-[var(--label)]">
                      {formatTime(item.timestamp, isFa)}
                    </span>
                  </div>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    {isFa ? 'موفق' : 'Success'}
                  </span>
                </div>

                {/* Metrics Breakdown Pills */}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {item.daysCount > 0 && (
                    <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-lg bg-[var(--surface-2)] text-[var(--label-2)] border border-[var(--border)]">
                      {isFa ? `📅 ${toPersianDigits(item.daysCount)} روز خلاصه` : `📅 ${item.daysCount} days`}
                    </span>
                  )}
                  {item.sleepSessionsCount > 0 && (
                    <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-lg bg-[var(--surface-2)] text-[var(--label-2)] border border-[var(--border)]">
                      {isFa ? `🌙 ${toPersianDigits(item.sleepSessionsCount)} سشن خواب` : `🌙 ${item.sleepSessionsCount} sleep`}
                    </span>
                  )}
                  {item.heartRateSamplesCount > 0 && (
                    <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-lg bg-[var(--surface-2)] text-[var(--label-2)] border border-[var(--border)]">
                      {isFa ? `❤️ ${toPersianDigits(item.heartRateSamplesCount)} باکت ضربان` : `❤️ ${item.heartRateSamplesCount} HR`}
                    </span>
                  )}
                  {item.recordsCount > 0 && (
                    <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-lg bg-[var(--surface-2)] text-[var(--label-2)] border border-[var(--border)]">
                      {isFa ? `📊 ${toPersianDigits(item.recordsCount)} رکورد بیومتریک` : `📊 ${item.recordsCount} biometrics`}
                    </span>
                  )}
                  {item.insertedCount > 0 && (
                    <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-lg bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 border border-emerald-500/15">
                      {isFa ? `⚡ ${toPersianDigits(item.insertedCount)} شاخص به‌روزرسانی‌شده` : `⚡ ${item.insertedCount} updated`}
                    </span>
                  )}
                </div>

                {/* Source footer */}
                <div className="mt-2 text-[10px] text-[var(--label-3)] flex items-center justify-between">
                  <span>{item.source || 'Google Health Connect'}</span>
                  <span>{timeAgo(item.timestamp, isFa)}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer Close Button */}
        <div className="mt-5 pt-3 border-t border-[var(--border)]">
          <button
            type="button"
            onClick={close}
            className="w-full py-2.5 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] text-[13px] font-black border border-[var(--border)] transition-all active:scale-[0.99]"
          >
            {isFa ? 'بستن تاریخچه' : 'Close History'}
          </button>
        </div>
      </div>
    </div>
  )
}
