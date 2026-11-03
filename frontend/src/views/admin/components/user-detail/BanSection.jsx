import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { fmtDate } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function BanSection({
  u,
  showBanSection,
  setShowBanSection,
  banReasonInput,
  setBanReasonInput,
  savingBan,
  setDisabled,
}) {
  return (
    <div
      style={{
        marginTop: 14,
        padding: '14px',
        borderRadius: 14,
        background: u.disabled ? 'color-mix(in srgb, #ef4444 8%, var(--surface-2))' : 'var(--surface-2)',
        border: u.disabled ? '1.5px solid color-mix(in srgb, #ef4444 35%, var(--sep))' : '1px solid var(--sep)',
      }}
    >
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: 9,
            background: u.disabled ? '#ef4444' : 'var(--surface-3)',
            color: u.disabled ? '#fff' : 'var(--label)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name={u.disabled ? "lock" : "unlock"} size={16} />
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: 13, color: 'var(--label)' }}>
            مدیریت دسترسی و قفل اپلیکیشن (بن)
          </div>
          <div style={{ fontSize: 11, color: u.disabled ? 'var(--red)' : 'var(--label-2)' }}>
            {u.disabled
              ? 'این حساب کاربری مسدود است و کاربر هنگام ورود صفحه قفل و دلیل مسدودی را می‌بیند'
              : 'حساب فعال است؛ با مسدودسازی کاربر از مشاهده و استفاده از اپ محروم می‌شود'}
          </div>
        </div>
      </div>
      <span className={`adm-pill ${u.disabled ? 'bad' : 'acc'}`}>
        {u.disabled ? 'مسدودشده' : 'فعال'}
      </span>
    </div>

    {u.disabled && (
      <div
        style={{
          marginTop: 10,
          padding: '10px 12px',
          borderRadius: 10,
          background: 'var(--surface)',
          border: '1px solid var(--sep)',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
        }}
      >
        <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--red)', display: 'flex', alignItems: 'center', gap: 4 }}>
          <Icon name="info" size={13} />
          <span>دلیل و پیام نمایش داده شده به کاربر:</span>
        </div>
        <div style={{ fontSize: 12.5, color: 'var(--label)', fontWeight: 600, whiteSpace: 'pre-wrap' }}>
          {u.banReason || 'بدون متن اختصاصی (متن پیش‌فرض سیستم نمایش داده می‌شود)'}
        </div>
        {(u.banDate || u.bannedBy) && (
          <div style={{ fontSize: 10.5, color: 'var(--label-3)', display: 'flex', gap: 12, marginTop: 2 }}>
            {u.banDate && <span>تاریخ: {toPersianDigits(fmtDate(new Date(u.banDate).toISOString().slice(0, 10)))}</span>}
            {u.bannedBy && <span>مسدودکننده: {u.bannedBy}</span>}
          </div>
        )}
      </div>
    )}

    {/* Ban/Edit Form */}
    {showBanSection ? (
      <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <label style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label)' }}>
          {u.disabled ? 'ویرایش دلیل مسدودی (نمایش به کاربر در صفحه قفل):' : 'دلیل و پیام شخصی برای کاربر (در صفحه قفل به او نشان داده می‌شود):'}
        </label>
        <textarea
          rows={3}
          value={banReasonInput}
          onChange={e => setBanReasonInput(e.target.value)}
          placeholder="دلیل قفل یا بن حساب را بنویسید (مثلاً: عدم رعایت قوانین، پایان مهلت اشتراک، تماس با پشتیبانی و...)"
          style={{
            width: '100%',
            padding: '9px 12px',
            borderRadius: 10,
            border: '1px solid var(--sep)',
            background: 'var(--surface)',
            fontSize: 12,
            color: 'var(--label)',
            lineHeight: 1.5,
            resize: 'vertical',
            fontFamily: 'inherit',
          }}
        />

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {[
            'عدم رعایت قوانین و مقررات',
            'پایان مهلت اشتراک و نیاز به تمدید',
            'نیاز به احراز هویت و تکمیل مدارک',
            'مسدودی موقت به درخواست مربی',
            'بررسی فنی و امنیتی حساب',
          ].map(r => (
            <button
              key={r}
              type="button"
              onClick={() => setBanReasonInput(r)}
              style={{
                fontSize: 10.5,
                padding: '3px 9px',
                borderRadius: 7,
                border: '1px solid var(--sep)',
                background: 'var(--surface)',
                cursor: 'pointer',
                color: 'var(--label-2)',
              }}
            >
              {r}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
          <button
            type="button"
            className="btn danger"
            disabled={savingBan}
            onClick={() => setDisabled(true, banReasonInput)}
            style={{ flex: 1, fontSize: 12, padding: '8px 14px' }}
          >
            {savingBan ? 'درحال ثبت...' : (u.disabled ? 'بروزرسانی دلیل مسدودی' : 'تایید و قفل حساب کاربر')}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => setShowBanSection(false)}
            style={{ fontSize: 12, padding: '8px 12px' }}
          >
            انصراف
          </button>
        </div>
      </div>
    ) : (
      <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
        {u.disabled ? (
          <>
            <button
              type="button"
              className="btn primary"
              onClick={() => setDisabled(false)}
              disabled={savingBan}
              style={{ flex: 1, fontSize: 12, padding: '7px 12px', background: 'var(--acc)', borderColor: 'var(--acc)' }}
            >
              Enable account
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setBanReasonInput(u.banReason || '')
                setShowBanSection(true)
              }}
              style={{ fontSize: 12, padding: '7px 12px' }}
            >
              ویرایش دلیل
            </button>
          </>
        ) : (
          <button
            type="button"
            className="btn danger"
            onClick={() => {
              setBanReasonInput('')
              setShowBanSection(true)
            }}
            style={{ width: '100%', fontSize: 12, padding: '7px 14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
          >
            <Icon name="lock" size={14} />
            <span>Disable account</span>
          </button>
        )}
      </div>
    )}
  </div>
  )
}