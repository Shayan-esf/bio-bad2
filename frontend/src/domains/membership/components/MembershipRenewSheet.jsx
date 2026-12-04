import PersianDateField from '@shared/ui/pickers/PersianDateField.jsx'
import { useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO, uid, fmtNum } from '@shared/lib/i18n/format.js'
import { toPersianDigits, formatPersianDateShort } from '@shared/lib/i18n/persian-date.js'
import {
  DEFAULT_MEMBERSHIP,
  membershipOf,
  formatCurrencyToman,
} from '../lib/membership-model.js'
import { saveMembership } from '../lib/membership-api.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button, TextField, Switch } from '@shared/ui/controls.jsx'

const TIER_OPTIONS = [
  { id: 'gold', labelFa: 'طلایی', labelEn: 'Gold', icon: 'trophy', color: 'var(--amber)' },
  { id: 'vip', labelFa: 'VIP', labelEn: 'VIP', icon: 'flame', color: 'var(--purple)' },
  { id: 'silver', labelFa: 'نقره‌ای', labelEn: 'Silver', icon: 'shield', color: 'var(--blue)' },
  { id: 'standard', labelFa: 'عادی', labelEn: 'Standard', icon: 'tag', color: 'var(--slate)' },
]

const SESSION_PRESETS = [8, 12, 16, 24, 0] // 0 means unlimited
const FEE_PRESETS = [2000000, 3000000, 4000000, 5000000, 6000000, 7000000]

/**
 * Computes a target end date 30 days ahead from a given ISO start date.
 */
function defaultEndDateFrom(startDateIso) {
  const d = new Date((startDateIso || todayISO()) + 'T12:00:00')
  d.setDate(d.getDate() + 30)
  return d.toISOString().slice(0, 10)
}

export default function MembershipRenewSheet({ close, onSaved, mode: initialMode = 'renew' }) {
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const current = membershipOf(S)
  const today = todayISO()

  const [mode, setMode] = useState(initialMode) // 'renew' | 'edit'
  const [gymName, setGymName] = useState(current.gymName || DEFAULT_MEMBERSHIP.gymName)
  const [planName, setPlanName] = useState(
    mode === 'renew' ? 'اشتراک ۱۲ جلسه‌ای ماهانه' : current.planName
  )
  const [tier, setTier] = useState(current.tier || 'gold')
  const [totalSessions, setTotalSessions] = useState(
    Number(current.totalSessions) > 0 ? Number(current.totalSessions) : 12
  )
  const [customSessions, setCustomSessions] = useState(
    SESSION_PRESETS.includes(Number(current.totalSessions)) ? '' : String(current.totalSessions)
  )
  const [startDate, setStartDate] = useState(mode === 'renew' ? today : current.startDate || today)
  const [endDate, setEndDate] = useState(
    mode === 'renew' ? defaultEndDateFrom(today) : current.endDate || defaultEndDateFrom(today)
  )
  const [feeAmount, setFeeAmount] = useState(
    Number.isFinite(Number(current.feeAmount)) && current.feeAmount !== '' && current.feeAmount != null
      ? Number(current.feeAmount)
      : 2000000
  )
  const [feePaid, setFeePaid] = useState(true)
  const [lockerNumber, setLockerNumber] = useState(current.lockerNumber || '')
  const [cardCode, setCardCode] = useState(current.cardCode || current.memberId || 'BP-8842')
  const [notes, setNotes] = useState(current.notes || '')

  const handleStartDateChange = val => {
    setStartDate(val)
    if (val && (!endDate || endDate <= val)) {
      setEndDate(defaultEndDateFrom(val))
    }
  }

  const handleSelectPresetSessions = count => {
    setTotalSessions(count)
    setCustomSessions('')
    if (count === 0) {
      setPlanName(isFa ? 'اشتراک ماهانه نامحدود' : 'Unlimited Monthly')
    } else {
      setPlanName(
        isFa
          ? `اشتراک ${toPersianDigits(count)} جلسه‌ای ماهانه`
          : `${count}-Session Monthly Plan`
      )
    }
  }

  const handleCustomSessionsChange = val => {
    setCustomSessions(val)
    const num = parseInt(val, 10)
    if (!isNaN(num) && num >= 0) {
      setTotalSessions(num)
      setPlanName(
        isFa
          ? `اشتراک ${toPersianDigits(num)} جلسه‌ای`
          : `${num}-Session Plan`
      )
    }
  }

  const handleSave = () => {
    const finalSessions = customSessions.trim() !== ''
      ? Math.max(0, parseInt(customSessions, 10) || 0)
      : totalSessions

    const finalFee = Math.max(0, Number(feeAmount) || 0)

    const prevMembership = S?.gymMembership || current
    const prevHistory = Array.isArray(prevMembership.history) ? [...prevMembership.history] : []

    if (mode === 'renew') {
      // Add new transaction log
      const transaction = {
        id: uid(),
        date: today,
        title: isFa
          ? `تمدید دوره ${planName} (${finalSessions === 0 ? 'نامحدود' : toPersianDigits(finalSessions) + ' جلسه'})`
          : `Renewed ${planName}`,
        amount: finalFee,
        sessions: finalSessions,
        plan: planName,
        status: feePaid ? 'paid' : 'pending',
        startDate,
        endDate,
      }
      prevHistory.unshift(transaction)
    }

    const updatedMembership = {
      ...prevMembership,
      gymName: gymName.trim() || DEFAULT_MEMBERSHIP.gymName,
      planName: planName.trim() || DEFAULT_MEMBERSHIP.planName,
      tier,
      startDate,
      endDate,
      totalSessions: finalSessions,
      feeAmount: finalFee,
      feePaid,
      feePaidDate: feePaid ? today : (prevMembership.feePaidDate || null),
      lockerNumber: lockerNumber.trim(),
      cardCode: cardCode.trim() || prevMembership.cardCode,
      notes: notes.trim(),
      history: prevHistory,
      isActive: true,
      issuedBy: prevMembership?.issuedBy || 'self',
    }

    update(s => {
      s.gymMembership = updatedMembership

      // Backward compatibility with S.gymCards
      if (!Array.isArray(s.gymCards)) s.gymCards = []
      if (s.gymCards.length === 0 && cardCode.trim()) {
        s.gymCards.push({
          id: uid(),
          label: gymName.trim() || 'باشگاه',
          value: cardCode.trim(),
          fmt: 'qrcode',
        })
      } else if (s.gymCards[0] && cardCode.trim()) {
        s.gymCards[0] = {
          ...s.gymCards[0],
          label: gymName.trim() || s.gymCards[0].label,
          value: cardCode.trim(),
        }
      }
    })

    // Sync to backend API
    saveMembership(updatedMembership).catch(err => {
      console.warn('[MembershipRenewSheet] Failed to sync membership to server:', err)
    })

    toast(
      mode === 'renew'
        ? (isFa ? 'دوره جدید باشگاه با موفقیت ثبت شد ✦' : 'New membership period registered ✦')
        : (isFa ? 'اطلاعات عضویت بروزرسانی شد' : 'Membership updated')
    )
    if (onSaved) onSaved()
    close()
  }

  return (
    <div className="renew-sheet" style={{ padding: '4px 0 24px', direction: isFa ? 'rtl' : 'ltr' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 'var(--r-sm)',
              background: 'linear-gradient(135deg, rgba(168,85,247,0.18), rgba(59,130,246,0.12))',
              color: 'var(--purple)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 18,
            }}
          >
            <Icon name={mode === 'renew' ? 'arrowPath' : 'pencil'} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, letterSpacing: '-0.02em' }}>
              {mode === 'renew'
                ? (isFa ? 'تمدید اشتراک باشگاه' : 'Renew Gym Membership')
                : (isFa ? 'ویرایش مشخصات عضویت' : 'Edit Membership Details')}
            </h3>
            <div className="muted small" style={{ marginTop: 2 }}>
              {isFa
                ? 'تنظیم جلسات، بازه زمانی و شهریه پرداختی'
                : 'Configure sessions, date range and tuition'}
            </div>
          </div>
        </div>

        {/* Mode switcher pills */}
        <div style={{ display: 'flex', background: 'var(--surface-2)', padding: 3, borderRadius: 10, gap: 2 }}>
          <button
            type="button"
            onClick={() => setMode('renew')}
            style={{
              border: 'none',
              background: mode === 'renew' ? 'var(--surface)' : 'transparent',
              color: mode === 'renew' ? 'var(--label)' : 'var(--label-muted)',
              padding: '4px 10px',
              borderRadius: 8,
              fontSize: 12,
              fontWeight: mode === 'renew' ? 600 : 400,
              cursor: 'pointer',
              boxShadow: mode === 'renew' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
              transition: 'all 0.15s ease',
            }}
          >
            {isFa ? 'تمدید دوره' : 'Renew'}
          </button>
          <button
            type="button"
            onClick={() => setMode('edit')}
            style={{
              border: 'none',
              background: mode === 'edit' ? 'var(--surface)' : 'transparent',
              color: mode === 'edit' ? 'var(--label)' : 'var(--label-muted)',
              padding: '4px 10px',
              borderRadius: 8,
              fontSize: 12,
              fontWeight: mode === 'edit' ? 600 : 400,
              cursor: 'pointer',
              boxShadow: mode === 'edit' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
              transition: 'all 0.15s ease',
            }}
          >
            {isFa ? 'ویرایش' : 'Edit'}
          </button>
        </div>
      </div>

      {/* Main form body */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Gym & Tier */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div>
            <label className="sub" style={{ display: 'block', marginBottom: 6, fontSize: 12 }}>
              {isFa ? 'نام باشگاه' : 'Gym Name'}
            </label>
            <input
              className="field"
              value={gymName}
              onChange={e => setGymName(e.target.value)}
              placeholder={isFa ? 'مثال: باشگاه اکسیژن' : 'e.g. Oxygen Gym'}
            />
          </div>
          <div>
            <label className="sub" style={{ display: 'block', marginBottom: 6, fontSize: 12 }}>
              {isFa ? 'عنوان پلن' : 'Plan Name'}
            </label>
            <input
              className="field"
              value={planName}
              onChange={e => setPlanName(e.target.value)}
              placeholder={isFa ? 'مثال: ۱۲ جلسه ماهانه' : 'e.g. 12 Sessions'}
            />
          </div>
        </div>

        {/* Tier Selector */}
        <div>
          <label className="sub" style={{ display: 'block', marginBottom: 6, fontSize: 12 }}>
            {isFa ? 'سطح اشتراک' : 'Membership Tier'}
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
            {TIER_OPTIONS.map(opt => {
              const active = tier === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTier(opt.id)}
                  style={{
                    border: active ? `1.5px solid ${opt.color}` : '1px solid var(--sep)',
                    background: active
                      ? `color-mix(in srgb, ${opt.color} 12%, var(--surface))`
                      : 'var(--surface)',
                    color: active ? 'var(--label)' : 'var(--label-muted)',
                    padding: '8px 4px',
                    borderRadius: 'var(--r-sm)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <Icon name={opt.icon} style={{ color: opt.color, fontSize: 16 }} />
                  <span style={{ fontSize: 11, fontWeight: active ? 600 : 500 }}>
                    {isFa ? opt.labelFa : opt.labelEn}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Sessions Count Presets & Custom */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <label className="sub" style={{ fontSize: 12 }}>
              {isFa ? 'تعداد جلسات مجاز دوره' : 'Allowed Sessions'}
            </label>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--purple)' }}>
              {totalSessions === 0
                ? (isFa ? 'نامحدود' : 'Unlimited')
                : (isFa ? `${toPersianDigits(totalSessions)} جلسه` : `${totalSessions} Sessions`)}
            </span>
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
            {SESSION_PRESETS.map(count => {
              const active = totalSessions === count && customSessions === ''
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() => handleSelectPresetSessions(count)}
                  style={{
                    flex: '1 1 0',
                    minWidth: 54,
                    padding: '8px 4px',
                    borderRadius: 'var(--r-sm)',
                    border: active ? '1.5px solid var(--purple)' : '1px solid var(--sep)',
                    background: active ? 'color-mix(in srgb, var(--purple) 12%, var(--surface))' : 'var(--surface)',
                    color: active ? 'var(--label)' : 'var(--label-muted)',
                    fontSize: 12,
                    fontWeight: active ? 700 : 500,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    textAlign: 'center',
                  }}
                >
                  {count === 0
                    ? (isFa ? 'نامحدود' : 'Unlimited')
                    : (isFa ? `${toPersianDigits(count)}` : `${count}`)}
                </button>
              )
            })}
          </div>

          {/* Custom session input */}
          <input
            className="field"
            type="number"
            min="0"
            max="100"
            value={customSessions}
            onChange={e => handleCustomSessionsChange(e.target.value)}
            placeholder={isFa ? 'یا تعداد جلسات دلخواه...' : 'Or custom session count...'}
            style={{ fontSize: 13 }}
          />
        </div>

        {/* Date Range: Start Date & End Date */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div>
            <label className="sub" style={{ display: 'block', marginBottom: 6, fontSize: 12 }}>
              {isFa ? 'تاریخ شروع دوره' : 'Start Date'}
            </label>
            <PersianDateField
              className="field"
              value={startDate}
              onChange={e => handleStartDateChange(e.target.value)}
              style={{ fontSize: 13 }}
            />
          </div>
          <div>
            <label className="sub" style={{ display: 'block', marginBottom: 6, fontSize: 12 }}>
              {isFa ? 'تاریخ پایان دوره' : 'End Date'}
            </label>
            <PersianDateField
              className="field"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              style={{ fontSize: 13 }}
            />
          </div>
        </div>

        {/* Tuition Fee & Paid Switch */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 'var(--r-card)', padding: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{isFa ? 'مبلغ شهریه دوره' : 'Tuition Fee'}</div>
              <div className="muted small" style={{ fontSize: 11, marginTop: 2 }}>
                {formatCurrencyToman(feeAmount, isFa)}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 11, color: feePaid ? 'var(--green)' : 'var(--amber)', fontWeight: 600 }}>
                {feePaid ? (isFa ? 'تسویه‌شده' : 'Paid') : (isFa ? 'در انتظار پرداخت' : 'Pending')}
              </span>
              <Switch checked={feePaid} onChange={setFeePaid} aria-label={t('Fee paid')} />
            </div>
          </div>

          {/* Quick fee presets */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
            {FEE_PRESETS.map(amt => {
              const active = Number(feeAmount) === amt
              return (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setFeeAmount(amt)}
                  style={{
                    padding: '4px 8px',
                    borderRadius: 8,
                    fontSize: 11,
                    border: active ? '1px solid var(--purple)' : '1px solid var(--sep)',
                    background: active ? 'color-mix(in srgb, var(--purple) 10%, transparent)' : 'var(--surface-2)',
                    color: active ? 'var(--label)' : 'var(--label-muted)',
                    cursor: 'pointer',
                  }}
                >
                  {isFa ? `${toPersianDigits(fmtNum(amt / 1000000))} میلیون تومان` : `${amt / 1000000}M Tomans`}
                </button>
              )
            })}
          </div>

          <input
            className="field"
            type="number"
            step="100000"
            value={feeAmount}
            onChange={e => setFeeAmount(e.target.value)}
            placeholder={isFa ? 'مبلغ شهریه به تومان...' : 'Amount in Tomans...'}
            style={{ fontSize: 13 }}
          />
        </div>

        {/* Locker & Card Barcode/QR */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div>
            <label className="sub" style={{ display: 'block', marginBottom: 6, fontSize: 12 }}>
              {isFa ? 'شماره کمد اختصاصی' : 'Locker No.'}
            </label>
            <input
              className="field"
              value={lockerNumber}
              onChange={e => setLockerNumber(e.target.value)}
              placeholder={isFa ? 'مثال: ۴۲' : 'e.g. 42'}
            />
          </div>
          <div>
            <label className="sub" style={{ display: 'block', marginBottom: 6, fontSize: 12 }}>
              {isFa ? 'کد بارکد/QR گیت' : 'Card / QR Code'}
            </label>
            <input
              className="field"
              value={cardCode}
              onChange={e => setCardCode(e.target.value)}
              placeholder="BP-8842"
            />
          </div>
        </div>

        {/* Optional Notes */}
        <div>
          <label className="sub" style={{ display: 'block', marginBottom: 6, fontSize: 12 }}>
            {isFa ? 'توضیحات و خدمات همراه (اختیاری)' : 'Notes & Perks (Optional)'}
          </label>
          <input
            className="field"
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder={isFa ? 'مثال: استفاده از استخر و سونا' : 'e.g. Pool & Sauna included'}
          />
        </div>

        {/* Hero CTA Button (#0A090A in light mode, white in dark mode) */}
        <button
          type="button"
          onClick={handleSave}
          style={{
            marginTop: 8,
            width: '100%',
            height: 48,
            borderRadius: 'var(--r-card)',
            background: 'var(--action-bg, #0A090A)',
            color: 'var(--action-fg, #FFFFFF)',
            border: 'none',
            fontSize: 15,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(0,0,0,0.18)',
            transition: 'transform 0.15s ease, opacity 0.15s ease',
          }}
          onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.98)' }}
          onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)' }}
        >
          <Icon name="check" style={{ fontSize: 18 }} />
          <span>
            {mode === 'renew'
              ? (isFa ? 'ثبت و تمدید دوره عضویت' : 'Save & Renew Period')
              : (isFa ? 'ذخیره تغییرات عضویت' : 'Save Changes')}
          </span>
        </button>
      </div>
    </div>
  )
}
