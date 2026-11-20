import Icon from '@shared/ui/Icon.jsx'

// Step 4 of the tour: the referral code, worded as an optional gift rather than a form field.
// The state and the request live in useReferralCode; this only draws them.
export default function IntroReferralPanel({ referral }) {
  const { code, setCode, reset, applied, appliedCode, checking, busy, error, notice } = referral

  return (
    <div className="w-full mt-4 p-4 rounded-2xl bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-transparent border border-amber-500/25 text-right">
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-[12px] font-black text-amber-800 dark:text-amber-200 flex items-center gap-1.5">
          <Icon name="gift" size={13} />
          <span>{applied ? 'کد معرف شما' : 'کد معرف دوستتان (اختیاری)'}</span>
        </span>
        {applied ? (
          <span className="text-[10.5px] font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-full">
            ✓ ثبت شد
          </span>
        ) : checking ? (
          <span className="text-[10.5px] font-bold text-[var(--label-3)]">در حال بررسی…</span>
        ) : null}
      </div>

      {applied ? (
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            {appliedCode && (
              <div className="font-mono font-black tracking-wider text-[14px] text-[var(--label)]" dir="ltr">
                {appliedCode}
              </div>
            )}
            <p className="mt-1 text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400 leading-relaxed">
              {notice || 'کد معرف با موفقیت ثبت شد.'}
            </p>
          </div>
          <button
            type="button"
            onClick={reset}
            className="px-3 py-2 rounded-xl bg-slate-200 dark:bg-white/10 text-[11px] font-bold text-[var(--label-2)] hover:bg-slate-300 dark:hover:bg-white/20 transition-all cursor-pointer shrink-0"
          >
            تغییر
          </button>
        </div>
      ) : (
        <>
          <div className="flex gap-2">
            <input
              type="text"
              value={code}
              onChange={e => setCode(e.target.value)}
              placeholder="مثال: REF3BD85D"
              maxLength={16}
              dir="ltr"
              disabled={busy || checking}
              aria-label="کد معرف"
              className="flex-1 px-3.5 py-2.5 rounded-xl text-center font-mono font-bold tracking-wider text-[14px] bg-white dark:bg-slate-800 border border-amber-500/30 focus:border-amber-500 focus:outline-none dark:text-white uppercase transition-all disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => referral.apply()}
              disabled={busy || checking || !code.trim()}
              className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 active:scale-95 text-white font-black text-[12px] shadow-[0_10px_20px_-12px_rgba(180,83,9,0.8)] transition-all disabled:opacity-50 cursor-pointer shrink-0"
            >
              {busy ? 'در حال ثبت…' : 'ثبت کد'}
            </button>
          </div>
          <div className="mt-2 flex items-start justify-between gap-2">
            <p className="text-[10.5px] leading-relaxed text-[var(--label-3)] font-semibold">
              با ثبت کد دوستتان، ۲۰٪ تخفیف اولین اشتراک برای شما فعال و ۱ توکن به او هدیه می‌شود.
            </p>
            {code.trim() && (
              <button
                type="button"
                onClick={reset}
                className="shrink-0 text-[10.5px] font-bold text-[var(--label-3)] underline-offset-2 hover:text-[var(--label)] hover:underline cursor-pointer"
              >
                پاک کردن
              </button>
            )}
          </div>
          {error && (
            <p className="mt-1.5 text-[11px] font-bold text-red-500 dark:text-red-400" role="alert">
              {error}
            </p>
          )}
        </>
      )}
    </div>
  )
}
