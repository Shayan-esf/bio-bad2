import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'

export default function CustomizeCodeSheet({
  currentCode,
  onUpdated,
  close,
  isFa = true,
  toast = () => {},
}) {
  const [code, setCode] = useState(currentCode || '')
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const handleSave = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    const clean = code.trim().toUpperCase()

    if (clean.length < 3 || clean.length > 16) {
      setErrorMsg(isFa ? 'کد باید بین ۳ تا ۱۶ کاراکتر باشد' : 'Code must be between 3 and 16 characters')
      return
    }

    if (!/^[A-Z0-9_-]+$/.test(clean)) {
      setErrorMsg(isFa ? 'کد فقط می‌تواند شامل حروف انگلیسی، اعداد و خط تیره باشد' : 'Alphanumeric and hyphen/underscore only')
      return
    }

    try {
      setSubmitting(true)
      const res = await api('/api/referrals/customize-code', {
        method: 'POST',
        body: JSON.stringify({ customCode: clean }),
      })
      if (res?.ok) {
        toast(isFa ? 'کد معرف اختصاصی شما با موفقیت شخصی‌سازی شد!' : 'Custom code updated successfully!')
        onUpdated?.(res.referralCode || clean)
        close()
      } else {
        setErrorMsg(res?.error || (isFa ? 'خطا در ثبت کد' : 'Error updating code'))
      }
    } catch (err) {
      setErrorMsg(err.message || (isFa ? 'این کد ممکن است توسط کاربر دیگری ثبت شده باشد' : 'Failed to update code'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="w-full max-w-sm p-6 rounded-3xl bg-[var(--surface)] text-right" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between pb-3.5 border-b border-[var(--separator)]/50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-orange-500/20 text-orange-600 dark:text-orange-400 flex items-center justify-center font-bold">
            <Icon name="tag" size={16} />
          </div>
          <div>
            <h3 className="font-black text-sm text-[var(--label)]">
              {isFa ? 'شخصی‌سازی کد معرف' : 'Customize Referral Code'}
            </h3>
            <p className="text-[10.5px] text-[var(--label-2)] font-medium">
              {isFa ? 'یک شناسه جذاب و خاطره‌انگیز انتخاب کنید' : 'Create a memorable vanity code'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={close}
          className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--label-3)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
        >
          <Icon name="xmark" size={14} />
        </button>
      </div>

      <form onSubmit={handleSave} className="mt-4 space-y-4">
        <div>
          <label className="block text-xs font-bold text-[var(--label)] mb-1.5 text-start">
            {isFa ? 'کد معرف دلخواه (حروف لاتین یا عدد)' : 'Desired Code (Letters or digits)'}
          </label>
          <input
            type="text"
            dir="ltr"
            value={code}
            onChange={e => setCode(e.target.value.toUpperCase())}
            maxLength={16}
            placeholder="مثال: TITAN, SARA, FIT2026"
            className="w-full px-3.5 py-2.5 rounded-2xl bg-[var(--surface-sunken)] border border-[var(--separator)] text-center font-black tracking-widest text-base uppercase text-[var(--label)] focus:outline-none focus:border-amber-500 transition-colors"
          />
          <p className="mt-1.5 text-[10.5px] text-[var(--label-3)] text-start">
            {isFa ? 'بین ۳ تا ۱۶ کاراکتر، خوانا برای ارسال به دوستان.' : '3 to 16 characters.'}
          </p>
        </div>

        {errorMsg && (
          <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold text-center">
            {errorMsg}
          </div>
        )}

        <div className="pt-2 flex items-center gap-2">
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 py-2.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black text-xs hover:opacity-95 active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {submitting ? (isFa ? 'در حال ثبت...' : 'Saving...') : (isFa ? 'ثبت و تایید کد' : 'Save Code')}
          </button>
          <button
            type="button"
            onClick={close}
            disabled={submitting}
            className="py-2.5 px-4 rounded-2xl bg-[var(--surface-sunken)] text-[var(--label)] font-bold text-xs hover:bg-[var(--surface-highlight)] transition-colors"
          >
            {isFa ? 'انصراف' : 'Cancel'}
          </button>
        </div>
      </form>
    </div>
  )
}
