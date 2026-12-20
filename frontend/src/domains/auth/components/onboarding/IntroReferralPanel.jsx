import Icon from '@shared/ui/Icon.jsx'
import { t, useLang } from '@shared/lib/i18n/i18n.js'

// Step 4 of the tour: the referral code, worded as an optional gift rather than a form field.
// The state and the request live in useReferralCode; this only draws them.
export default function IntroReferralPanel({ referral }) {
  useLang()
  const { code, setCode, reset, applied, appliedCode, checking, busy, error, notice } = referral

  return (
    <div className="tour-referral w-full mt-3 p-3 rounded-2xl bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-transparent border border-amber-500/25 text-start">
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-[12px] font-black text-amber-800 dark:text-amber-200 flex items-center gap-1.5">
          <Icon name="gift" size={13} />
          <span>{applied ? t('Your referral code') : t('Friend’s code (optional)')}</span>
        </span>
        {applied ? (
          <span className="text-[10.5px] font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-full">
            {t('✓ Applied')}
          </span>
        ) : checking ? (
          <span className="text-[10.5px] font-bold text-[var(--label-3)]">{t('Checking…')}</span>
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
              {notice || t('Referral code applied successfully.')}
            </p>
          </div>
          <button
            type="button"
            onClick={reset}
            className="px-3 py-2 rounded-xl bg-slate-200 dark:bg-white/10 text-[11px] font-bold text-[var(--label-2)] hover:bg-slate-300 dark:hover:bg-white/20 transition-all cursor-pointer shrink-0"
          >
            {t('Change')}
          </button>
        </div>
      ) : (
        <>
          <div className="flex gap-2">
            <input
              type="text"
              value={code}
              onChange={e => setCode(e.target.value)}
              placeholder={t('e.g. REF3BD85D')}
              maxLength={16}
              dir="ltr"
              disabled={busy || checking}
              aria-label={t('Referral code')}
              className="min-w-0 flex-1 px-2 py-2.5 rounded-xl text-center font-mono font-bold tracking-wider text-[16px] bg-white dark:bg-slate-800 border border-amber-500/30 focus:border-amber-500 focus:outline-none dark:text-white uppercase transition-all disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => referral.apply()}
              disabled={busy || checking || !code.trim()}
              className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 active:scale-95 text-white font-black text-[12px] shadow-[0_10px_20px_-12px_rgba(180,83,9,0.8)] transition-all disabled:opacity-50 cursor-pointer shrink-0"
            >
              {busy ? t('Applying…') : t('Apply code')}
            </button>
          </div>
          <div className="mt-2 flex items-start justify-between gap-2">
            <p className="text-[12px] leading-relaxed text-[var(--label-2)] font-semibold">
              {t('20% off your first subscription and one token for your friend.')}
            </p>
            {code.trim() && (
              <button
                type="button"
                onClick={reset}
                className="shrink-0 text-[10.5px] font-bold text-[var(--label-3)] underline-offset-2 hover:text-[var(--label)] hover:underline cursor-pointer"
              >
                {t('Clear')}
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
