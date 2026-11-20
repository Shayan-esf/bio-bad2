import { useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  FASTING_PROTOCOLS,
  normalizeFasting,
  parseHHmm,
  hhmmOf,
  startTimeForTodayAt,
  fastingWindow,
  formatClock,
} from '@domains/nutrition/lib/fasting/fasting.js'
import { MOBILE, ensureNotifyPermission } from '@app/lib/mobile.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import CaffeineTimePicker24 from '../caffeine/CaffeineTimePicker24.jsx'

const PURPLE = '#8B5CF6'

// Protocol + how the fast starts, in one sheet. Mounted by its parent (mount = open), the same
// contract as CaffeineSettingsSheet. `initialStartMs` turns it into the "correct my start time"
// surface: the picker opens on that time instead of the current minute.
export default function FastingSetupSheet({
  onClose,
  onConfirm,
  initialMode = 'now',
  initialProtocolId,
  initialStartMs = null,
  initialReminder = false,
  initialIsFasting = true,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const toast = useUI(s => s.toast)
  const current = normalizeFasting(useStore.getState().S?.fasting)

  const [protocolId, setProtocolId] = useState(initialProtocolId || current.protocol)
  const [mode, setMode] = useState(initialMode)
  const [timeStr, setTimeStr] = useState(() => hhmmOf(initialStartMs || Date.now()))
  const [reminder, setReminder] = useState(initialReminder)

  const minutes = parseHHmm(timeStr)
  const startMs = mode === 'now'
    ? Date.now()
    : (minutes == null ? Date.now() : startTimeForTodayAt(minutes))
  // Correcting an eating window previews that window, not a fresh fast.
  const preview = fastingWindow({ protocol: protocolId, isFasting: initialIsFasting, startTime: startMs })
  const overTarget = mode === 'past' && preview.elapsedMs >= preview.targetMs

  const toggleReminder = async () => {
    if (reminder) { setReminder(false); return }
    const ok = await ensureNotifyPermission()
    if (!ok) {
      if (toast) toast(isFa ? 'اجازه اعلان داده نشد' : 'Notification permission was not granted')
      return
    }
    setReminder(true)
  }

  const confirm = () => {
    if (mode === 'past' && minutes == null) {
      if (toast) toast(isFa ? 'یک ساعت معتبر انتخاب کن' : 'Pick a valid time')
      return
    }
    onConfirm({ protocol: protocolId, startMs, reminder })
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
      }}
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 480,
          maxHeight: '92vh',
          background: 'var(--surface, #ffffff)',
          border: '1px solid var(--sep)',
          borderTopLeftRadius: 26,
          borderTopRightRadius: 26,
          boxShadow: '0 -10px 40px rgba(0, 0, 0, 0.45)',
          overflowY: 'auto',
          padding: '16px 20px 24px',
          direction: isFa ? 'rtl' : 'ltr',
        }}
      >
        <div style={{ width: 36, height: 4, background: 'var(--sep)', borderRadius: 99, margin: '0 auto 12px' }} />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CardIcon name="timer" tone="purple" size="md" />
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: 'var(--label)' }}>
                {initialStartMs
                  ? (isFa ? 'اصلاح ساعت شروع فست' : 'Correct fast start time')
                  : (isFa ? 'تنظیم فستینگ' : 'Set up your fast')}
              </h3>
              <div className="muted small" style={{ fontSize: 11, marginTop: 2 }}>
                {isFa ? 'پروتکل و نقطه شروع را انتخاب کن' : 'Pick a protocol and where the fast begins'}
              </div>
            </div>
          </div>
          <button type="button" onClick={onClose} className="iconbtn" style={{ width: 32, height: 32 }} aria-label={isFa ? 'بستن' : 'Close'}>
            <Icon name="xmark" />
          </button>
        </div>

        {/* Protocol cards */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
          {FASTING_PROTOCOLS.map(p => {
            const active = protocolId === p.id
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={active}
                onClick={() => setProtocolId(p.id)}
                style={{
                  textAlign: 'start',
                  padding: '10px 12px',
                  borderRadius: 14,
                  border: active ? `1.5px solid ${PURPLE}` : '1px solid var(--sep)',
                  background: active ? `${PURPLE}18` : 'var(--surface-2)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 800, color: active ? PURPLE : 'var(--label)' }}>
                  {isFa ? p.labelFa : `${p.fastHours}:${p.eatHours}`}
                </div>
                <div className="muted small" style={{ fontSize: 10.5, marginTop: 2 }}>
                  {isFa ? p.descFa : `${p.fastHours}h fast • ${p.eatHours}h eating`}
                </div>
              </button>
            )
          })}
        </div>

        {/* When does it start */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
          {[
            { id: 'now', labelFa: 'همین حالا شروع می‌کنم', labelEn: 'Start right now' },
            { id: 'past', labelFa: 'قبلاً شروع کرده‌ام', labelEn: 'I already started' },
          ].map(m => {
            const active = mode === m.id
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={active}
                onClick={() => setMode(m.id)}
                style={{
                  padding: '9px 10px',
                  borderRadius: 12,
                  border: active ? `1.5px solid ${PURPLE}` : '1px solid var(--sep)',
                  background: active ? `${PURPLE}18` : 'var(--surface-2)',
                  color: active ? PURPLE : 'var(--label-2)',
                  fontSize: 11.5,
                  fontWeight: active ? 800 : 600,
                  cursor: 'pointer',
                }}
              >
                {isFa ? m.labelFa : m.labelEn}
              </button>
            )
          })}
        </div>

        {mode === 'past' && (
          <div style={{ marginBottom: 12 }}>
            <CaffeineTimePicker24
              value={timeStr}
              onChange={setTimeStr}
              label={isFa ? 'ساعت شروع فست' : 'Fast start time'}
              themeColor={PURPLE}
            />
          </div>
        )}

        {/* Live preview of both windows */}
        <div
          style={{
            padding: '12px 14px',
            borderRadius: 14,
            background: `${PURPLE}12`,
            border: `1px solid ${PURPLE}30`,
            marginBottom: 14,
          }}
        >
          <PreviewRow
            icon={initialIsFasting ? 'timer' : 'utensils'}
            label={initialIsFasting ? (isFa ? 'پایان فست' : 'Fast ends') : (isFa ? 'پایان پنجره غذا' : 'Eating window ends')}
            value={formatClock(preview.endMs, { isFa }).text}
            strong
          />
          {initialIsFasting && (
            <PreviewRow
              icon="utensils"
              label={isFa ? 'پایان پنجره غذا' : 'Eating window ends'}
              value={formatClock(preview.eatEndMs, { isFa }).text}
            />
          )}
          {overTarget && (
            <div style={{ marginTop: 8, fontSize: 10.5, fontWeight: 700, color: '#B45309' }}>
              {isFa
                ? 'این ساعت از هدف هم گذشته؛ فست به‌صورت تکمیل‌شده ثبت می‌شود.'
                : 'That start is already past the goal; the fast will be recorded as complete.'}
            </div>
          )}
        </div>

        {MOBILE && (
          <button
            type="button"
            onClick={toggleReminder}
            aria-pressed={reminder}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              padding: '10px 12px',
              minHeight: 44,
              borderRadius: 12,
              border: '1px solid var(--sep)',
              background: 'var(--surface-2)',
              cursor: 'pointer',
              marginBottom: 16,
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 700, color: 'var(--label)' }}>
              <Icon name="bell" style={{ fontSize: 14 }} className={reminder ? 'text-purple-500' : 'text-[var(--label-3)]'} />
              {isFa ? 'یادآور پایان فست' : 'End-of-fast reminder'}
            </span>
            <span
              style={{
                width: 40,
                height: 22,
                borderRadius: 99,
                background: reminder ? PURPLE : 'var(--sep)',
                position: 'relative',
                flexShrink: 0,
                transition: 'background .2s',
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: 2,
                  [reminder ? 'right' : 'left']: 2,
                  width: 18,
                  height: 18,
                  borderRadius: 99,
                  background: '#fff',
                  transition: 'all .2s',
                }}
              />
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={confirm}
          style={{
            width: '100%',
            padding: '12px 16px',
            background: PURPLE,
            color: '#ffffff',
            borderRadius: 14,
            border: 'none',
            fontSize: 14,
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            boxShadow: `0 4px 14px ${PURPLE}55`,
          }}
        >
          <Icon name={initialStartMs ? 'check' : 'play'} style={{ fontSize: 16 }} />
          <span>
            {initialStartMs
              ? (isFa ? 'ذخیره ساعت شروع' : 'Save start time')
              : (isFa ? 'ثبت و شروع فست' : 'Save and start fast')}
          </span>
        </button>
      </div>
    </div>
  )
}

function PreviewRow({ icon, label, value, strong = false }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 6 }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)' }}>
        <Icon name={icon} style={{ fontSize: 12 }} className={strong ? 'text-purple-500' : 'text-emerald-500'} />
        {label}
      </span>
      <span style={{ fontSize: strong ? 14 : 12.5, fontWeight: 800, color: strong ? PURPLE : 'var(--label)', whiteSpace: 'nowrap' }}>
        {value}
      </span>
    </div>
  )
}
