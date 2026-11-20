import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '@shared/api/api.js'
import { getSavedReferralCode, saveReferralCode } from '@domains/referral/lib/referral-model.js'

/**
 * The referral code the tour asks for (step 4).
 *
 * Where the code can come from, in the order that matters:
 *  - the invitation link (`?ref=REF…`), read and kept by domains/referral/lib/referral-model.js;
 *  - the field in the sign-up form, which the register call already sends to the server;
 *  - what the person types here, sent with POST /api/referrals/apply — that is what credits the
 *    friend who shared the code (their token and count) and flags the 20% discount here.
 *
 * A code that is already on the account shows as applied instead of being sent again: the server
 * refuses a second code for one account, so a second POST would only produce an error line.
 */
export function useReferralCode({ autoApply = true } = {}) {
  const [code, setCodeState] = useState(() => getSavedReferralCode())
  const [applied, setApplied] = useState(false)
  const [appliedCode, setAppliedCode] = useState('')
  const [checking, setChecking] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const codeRef = useRef(code)
  const live = useRef(true)
  const autoSent = useRef(false)

  const setCode = useCallback(value => {
    const clean = String(value || '').toUpperCase()
    codeRef.current = clean
    setCodeState(clean)
    setError('')
    if (clean) saveReferralCode(clean)
  }, [])

  const reset = useCallback(() => {
    codeRef.current = ''
    setCodeState('')
    setApplied(false)
    setAppliedCode('')
    setNotice('')
    setError('')
    saveReferralCode('')
  }, [])

  const apply = useCallback(async (raw, { quiet = false } = {}) => {
    const clean = String(raw ?? codeRef.current ?? '').trim().toUpperCase()
    if (!clean) {
      if (!quiet) setError('لطفاً کد معرف را وارد کنید')
      return false
    }
    setBusy(true)
    setError('')
    try {
      saveReferralCode(clean)
      const res = await api('/api/referrals/apply', {
        method: 'POST',
        body: JSON.stringify({ referralCode: clean }),
      })
      if (!live.current) return true
      setApplied(true)
      setAppliedCode(clean)
      setNotice(res?.message || 'کد معرف ثبت شد — ۲۰٪ تخفیف اولین اشتراک فعال شد.')
      return true
    } catch (e) {
      if (!live.current) return false
      // Not signed in (a guest, or a phone with no server): keep the code for the real account.
      if (e?.status === 401) {
        setApplied(true)
        setAppliedCode(clean)
        setNotice('کد ذخیره شد و پس از ورود به حساب اعمال می‌شود.')
        return true
      }
      // It was already sent with the register call, or recorded earlier: nothing to do.
      if (e?.status === 400 && /قبلاً/.test(e?.message || '')) {
        setApplied(true)
        setAppliedCode(clean)
        setNotice('کد معرف این حساب قبلاً ثبت شده است ✓')
        return true
      }
      if (!quiet) setError(e?.message || 'کد معرف معتبر نیست')
      // A link-borne code the server refused (their own code, an expired one) would otherwise be
      // retried by the finish button and block the way to the profile: drop it, silently.
      else if (e?.status >= 400 && e?.status < 500) {
        codeRef.current = ''
        setCodeState('')
        saveReferralCode('')
      }
      return false
    } finally {
      if (live.current) setBusy(false)
    }
  }, [])

  useEffect(() => {
    live.current = true
    let cancelled = false
    ;(async () => {
      let alreadyApplied = false
      try {
        const me = await api('/api/referrals/me')
        alreadyApplied = !!me?.referralDiscountAvailable
      } catch {
        // Guest, offline or local mode: the code still goes into the next register call.
      }
      if (cancelled) return
      setChecking(false)
      const saved = getSavedReferralCode()
      if (alreadyApplied) {
        setApplied(true)
        if (saved) setAppliedCode(saved)
        setNotice('کد معرف این حساب قبلاً ثبت شده است ✓')
        return
      }
      // A link brought them here: send it now, so the friend who shared it is the one credited.
      if (autoApply && saved && !autoSent.current) {
        autoSent.current = true
        await apply(saved, { quiet: true })
      }
    })()
    return () => {
      cancelled = true
      live.current = false
    }
  }, [apply, autoApply])

  // What the finish button calls: send a typed-but-unsent code before leaving the tour. Without a
  // code this is not a failure — the field is optional.
  const applyIfNeeded = useCallback(async () => {
    if (applied) return true
    const clean = codeRef.current.trim()
    if (!clean) return true
    return apply(clean)
  }, [applied, apply])

  return {
    code,
    setCode,
    reset,
    applied,
    appliedCode,
    checking,
    busy,
    error,
    notice,
    apply,
    applyIfNeeded,
  }
}

export default useReferralCode
