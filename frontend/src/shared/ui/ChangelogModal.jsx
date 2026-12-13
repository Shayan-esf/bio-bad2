import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import Icon from './Icon.jsx'
import { toPersianDigits } from '../lib/i18n/persian-date.js'
import { api } from '../api/api.js'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { isNewAccountWithinDays } from '@domains/subscription/lib/subscription.js'

export const CHANGELOG_SEEN_KEY = 'biopod_seen_changelog_ver'
// When the popup last showed, for another popup to keep its distance: two overlays arriving
// within seconds of each other is the noise both of them promise not to be.
export const CHANGELOG_SHOWN_AT_KEY = 'biopod_changelog_shown_at'
export const AUTO_POPUP_DELAY_MS = 15000
// A profile this young is still finding its way around; the changelog waits until it has had a
// week and can read it as "what is new" rather than "more screens to get through".
export const NEW_ACCOUNT_QUIET_DAYS = 7

export const DEFAULT_CHANGELOG = {
  id: 'chg_v2_4',
  version: 'v2.4.0',
  title: 'به‌روزرسانی بیو پاد: دستیار هوشمند، مربی اختصاصی و آنالیز بدن',
  summary: 'نسخه جدید بیو پاد با هوش مصنوعی ورزشی، سیستم جامع آنالیز ۱۸ مرحله‌ای و همراه ۳بعدی منتشر شد.',
  releaseDate: '۱۴۰۵/۰۸/۰۴',
  badgeText: 'نسخه جدید',
  added: [
    {
      title: 'دستیار هوشمند ورزشی (Smart Assistant)',
      desc: 'پاسخ‌گویی به سوالات، تحلیل تعادل عضلانی، پیشنهاد حرکات جایگزین و تنظیم بار تمرینی',
      tag: 'هوش مصنوعی'
    },
    {
      title: 'سیستم جامع آنالیز ۱۸ مرحله‌ای ترکیبات بدنی',
      desc: 'محاسبه پیشرفته کالری پایه (BMR)، متابولیسم روزانه (TDEE)، تفکیک درصد چربی و عضلات هدف',
      tag: 'آنالیز'
    },
    {
      title: 'کاراکتر ۳بعدی و همراه هوشمند (فندق)',
      desc: 'پیش‌نمایش و شخصی‌سازی کاراکتر کیوت ۳بعدی، نام‌گذاری، حالات پویای انگیزشی و همراهی در تمرینات',
      tag: '۳بعدی'
    },
    {
      title: 'مربی اختصاصی و خروجی رسمی برنامه تمرینی PDF',
      desc: 'ارتباط مستقیم با مربیان رسمی فدراسیون، دریافت برنامه و خروجی چاپی A4 با نمایش گیف حرکات',
      tag: 'مربیگری'
    },
    {
      title: 'بهینه‌سازی رابط کاربری موبایل',
      desc: 'بهینه‌سازی کارت‌های تنظیمات، حذف شلوغی بج‌ها در صفحات کوچک و عملکرد سریع‌تر',
      tag: 'بهبود'
    }
  ],
  comingSoon: [
    {
      title: 'کالری‌شمار هوشمند تصویری با هوش مصنوعی',
      desc: 'محاسبه خودکار کالری و درشت‌مغذی‌های وعده غذایی از روی عکس دوربین',
      eta: 'نسخه ۲.۵'
    },
    {
      title: 'طراحی خودکار برنامه تمرینی منطبق با خستگی عضلات',
      desc: 'پیشنهاد هوشمند روتین‌های روزانه بر مبنای حس کوفتگی عضلانی (DOMS)',
      eta: 'آذر ۱۴۰۵'
    },
    {
      title: 'سینک خودکار با اپل واچ و ساعت‌های هوشمند',
      desc: 'ثبت خودکار ضربان قلب، خواب و گام‌ها از طریق حسگرهای سلامت',
      eta: 'بزودی'
    }
  ]
}

export default function ChangelogModal({
  changelog = null,
  isOpen = false,
  onClose,
  autoCheck = false,
}) {
  const [data, setData] = useState(() => changelog || (autoCheck ? null : DEFAULT_CHANGELOG))
  const [visible, setVisible] = useState(isOpen)
  const [activeTab, setActiveTab] = useState('all') // 'all' | 'added' | 'coming'

  // When props change
  useEffect(() => {
    if (changelog) setData(changelog)
  }, [changelog])

  useEffect(() => {
    if (isOpen !== undefined) setVisible(isOpen)
  }, [isOpen])

  // Auto-check: Wait for first user click, delay 15 seconds, and show only once
  useEffect(() => {
    if (!autoCheck) return

    let unmounted = false
    let timerId = null
    let removeInteractionListener = null

    const attachFirstInteraction = (targetData) => {
      const onFirstInteraction = () => {
        window.removeEventListener('click', onFirstInteraction, true)
        window.removeEventListener('pointerdown', onFirstInteraction, true)

        timerId = setTimeout(() => {
          if (unmounted) return
          // Asked at the moment it would appear: the account may only have been signed in (and
          // its age known) after this effect ran, and a fresh profile gets no announcement yet.
          const state = useStore.getState()
          if (!state?.user || state?.S?.active || useUI.getState().sheets?.length ||
              document.visibilityState === 'hidden' ||
              document.activeElement?.matches?.('input, textarea, select, [contenteditable="true"]') ||
              isNewAccountWithinDays(state.user, state.S?.profile, NEW_ACCOUNT_QUIET_DAYS)) return
          try {
            const currentSeen = localStorage.getItem(CHANGELOG_SEEN_KEY)
            if (currentSeen === targetData.version) return
            // Persist as seen so it only shows once
            localStorage.setItem(CHANGELOG_SEEN_KEY, targetData.version || 'v2.4.0')
            localStorage.setItem(CHANGELOG_SHOWN_AT_KEY, String(Date.now()))
          } catch {}
          setData(targetData)
          setVisible(true)
        }, AUTO_POPUP_DELAY_MS)
      }

      window.addEventListener('click', onFirstInteraction, { capture: true, once: true })
      window.addEventListener('pointerdown', onFirstInteraction, { capture: true, once: true })

      return () => {
        window.removeEventListener('click', onFirstInteraction, true)
        window.removeEventListener('pointerdown', onFirstInteraction, true)
      }
    }

    api('/api/changelog')
      .then(res => {
        if (unmounted) return
        const latest = res?.latest || (Array.isArray(res?.changelogs) && res.changelogs[0]) || DEFAULT_CHANGELOG
        if (!latest || latest.active === false || latest.forcePopup === false) return

        try {
          const seen = localStorage.getItem(CHANGELOG_SEEN_KEY)
          if (seen === latest.version) return
        } catch {}

        removeInteractionListener = attachFirstInteraction(latest)
      })
      .catch(() => {
        if (unmounted) return
        try {
          const seen = localStorage.getItem(CHANGELOG_SEEN_KEY)
          if (seen === DEFAULT_CHANGELOG.version) return
        } catch {}
        removeInteractionListener = attachFirstInteraction(DEFAULT_CHANGELOG)
      })

    return () => {
      unmounted = true
      if (timerId) clearTimeout(timerId)
      removeInteractionListener?.()
    }
  }, [autoCheck])

  // Manual open (from Settings / About) without static changelog prop
  useEffect(() => {
    if (!visible || changelog || autoCheck) return
    let unmounted = false
    api('/api/changelog')
      .then(res => {
        if (unmounted) return
        const latest = res?.latest || (Array.isArray(res?.changelogs) && res.changelogs[0])
        if (latest) {
          setData(latest)
        }
      })
      .catch(() => {
        // Keep DEFAULT_CHANGELOG if API is unreachable
      })
    return () => { unmounted = true }
  }, [visible, changelog, autoCheck])

  const handleClose = () => {
    if (data?.version) {
      try {
        localStorage.setItem(CHANGELOG_SEEN_KEY, data.version)
      } catch {}
    }
    setVisible(false)
    onClose?.()
  }

  if (!visible || !data) return null

  const addedList = Array.isArray(data.added) ? data.added : []
  const comingSoonList = Array.isArray(data.comingSoon) ? data.comingSoon : []

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="chg-title"
      onClick={handleClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/65 backdrop-blur-[6px] animate-[fadeIn_0.18s_ease-out] select-none"
      dir="rtl"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full max-w-[390px] max-h-[82vh] flex flex-col rounded-3xl bg-[var(--surface,#1c1c1e)] border border-[var(--sep,rgba(255,255,255,0.1))] text-[var(--label,#fff)] shadow-2xl overflow-hidden animate-[scaleUp_0.2s_cubic-bezier(0.16,1,0.3,1)]"
        style={{
          boxShadow: '0 20px 50px rgba(0,0,0,0.45), 0 0 0 1px var(--sep,rgba(255,255,255,0.08))'
        }}
      >
        {/* Subtle top ambient tint */}
        <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-sky-500 to-indigo-500" />

        {/* Header */}
        <div className="p-4 pb-3 flex items-start justify-between gap-3 border-b border-[var(--sep,rgba(255,255,255,0.08))]">
          <div className="flex flex-col gap-1.5 flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded-full text-[11px] font-black bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/25">
                نسخه {toPersianDigits(data.version || 'v2.4.0')}
              </span>
              {data.badgeText && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  {data.badgeText}
                </span>
              )}
              {data.releaseDate && (
                <span className="text-[11px] text-[var(--label-3,#8e8e93)] mr-auto">
                  {toPersianDigits(data.releaseDate)}
                </span>
              )}
            </div>

            <h3 id="chg-title" className="text-base font-extrabold leading-snug tracking-tight text-[var(--label,#fff)] mt-0.5 m-0">
              {data.title}
            </h3>

            {data.summary && (
              <p className="text-xs text-[var(--label-2,#a1a1aa)] leading-relaxed m-0 line-clamp-2">
                {data.summary}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="w-7 h-7 -mt-1 -ml-1 rounded-full bg-[var(--surface-2,rgba(255,255,255,0.06))] hover:bg-[var(--surface-3,rgba(255,255,255,0.12))] text-[var(--label-2)] flex items-center justify-center transition-all cursor-pointer border-0 flex-shrink-0"
            aria-label="بستن"
          >
            <Icon name="x" size={14} />
          </button>
        </div>

        {/* Quick Filter Segment (Minimal) */}
        {(addedList.length > 0 && comingSoonList.length > 0) && (
          <div className="px-4 py-2 bg-[var(--surface-2,rgba(255,255,255,0.02))] border-b border-[var(--sep,rgba(255,255,255,0.06))] flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`flex-1 py-1 rounded-xl text-[11px] font-bold transition-all border-0 cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-[var(--surface,#242426)] text-[var(--label,#fff)] shadow-xs'
                  : 'bg-transparent text-[var(--label-3)] hover:text-[var(--label)]'
              }`}
            >
              همه ({toPersianDigits(addedList.length + comingSoonList.length)})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('added')}
              className={`flex-1 py-1 rounded-xl text-[11px] font-bold transition-all border-0 cursor-pointer ${
                activeTab === 'added'
                  ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 shadow-xs'
                  : 'bg-transparent text-[var(--label-3)] hover:text-[var(--label)]'
              }`}
            >
              اضافه شده ({toPersianDigits(addedList.length)})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('coming')}
              className={`flex-1 py-1 rounded-xl text-[11px] font-bold transition-all border-0 cursor-pointer ${
                activeTab === 'coming'
                  ? 'bg-purple-500/20 text-purple-600 dark:text-purple-400 shadow-xs'
                  : 'bg-transparent text-[var(--label-3)] hover:text-[var(--label)]'
              }`}
            >
              به‌زودی ({toPersianDigits(comingSoonList.length)})
            </button>
          </div>
        )}

        {/* Scrollable Body List */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 overscroll-contain">
          {/* SECTION 1: Added Features */}
          {(activeTab === 'all' || activeTab === 'added') && addedList.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-black text-emerald-600 dark:text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>قابلیت‌های جدید این آپدیت</span>
              </div>

              <div className="space-y-2">
                {addedList.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-2xl bg-[var(--surface-2,rgba(255,255,255,0.03))] border border-[var(--sep,rgba(255,255,255,0.06))] flex items-start gap-2.5 transition-colors hover:border-emerald-500/30"
                  >
                    <div className="w-6 h-6 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-black">
                      ✓
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-[var(--label,#fff)]">
                          {item.title}
                        </span>
                        {item.tag && (
                          <span className="text-[9px] font-black px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                            {item.tag}
                          </span>
                        )}
                      </div>
                      {item.desc && (
                        <p className="text-[11px] text-[var(--label-2,#a1a1aa)] leading-relaxed mt-1 m-0">
                          {item.desc}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 2: Coming Soon / Roadmap */}
          {(activeTab === 'all' || activeTab === 'coming') && comingSoonList.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-black text-purple-600 dark:text-purple-400 pt-1">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                <span>به‌زودی چه چیزهایی اضافه می‌شود؟</span>
              </div>

              <div className="space-y-2">
                {comingSoonList.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-2xl bg-purple-500/[0.04] dark:bg-purple-950/20 border border-purple-500/15 flex items-start gap-2.5"
                  >
                    <div className="w-6 h-6 rounded-lg bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-black">
                      ✦
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-[var(--label,#fff)]">
                          {item.title}
                        </span>
                        {item.eta && (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-purple-500/15 text-purple-600 dark:text-purple-400">
                            {item.eta}
                          </span>
                        )}
                      </div>
                      {item.desc && (
                        <p className="text-[11px] text-[var(--label-2,#a1a1aa)] leading-relaxed mt-1 m-0">
                          {item.desc}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {addedList.length === 0 && comingSoonList.length === 0 && (
            <div className="py-6 text-center text-xs text-[var(--label-3)]">
              اطلاعات جزئیاتی برای این نسخه ثبت نشده است.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-[var(--surface-2,rgba(255,255,255,0.03))] border-t border-[var(--sep,rgba(255,255,255,0.08))] flex items-center justify-between gap-3">
          <div className="text-[10px] text-[var(--label-3)]">
            بیو پاد · نسخه رسمی
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="px-5 py-2 rounded-xl bg-[var(--acc,#0284c7)] hover:opacity-90 active:scale-95 text-white font-bold text-xs shadow-md transition-all cursor-pointer border-0"
          >
            متوجه شدم
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleUp {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  )

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(modalContent, document.body)
  }
  return modalContent
}
