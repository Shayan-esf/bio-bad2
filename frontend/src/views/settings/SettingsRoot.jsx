import AddonCube3dSvg from '@shared/ui/AddonCube3dSvg.jsx'
import ChangelogModal from '@shared/ui/ChangelogModal.jsx'
import CoachWhistle3dSvg from '@shared/ui/CoachWhistle3dSvg.jsx'
import ComprehensiveBodyAnalysisSheet from '@domains/weight/components/ComprehensiveBodyAnalysisSheet.jsx'
import HealthConnectModalSheet from '@domains/health/components/HealthConnectModalSheet.jsx'
import Icon from '@shared/ui/Icon.jsx'
import SubscriptionGem from '@domains/subscription/components/SubscriptionGem.jsx'
import { CharacterAvatar } from '@domains/companion/lib/avatar-bank.jsx'
import { DEMO } from '@app/lib/demo.js'
import { MOBILE } from '@app/lib/mobile.js'
import { PAGES, ROOT_GROUPS, pageVisible, searchSettings } from './settings-pages.js'
import { lastQueryFor, rememberLastQuery } from './settings-last-query.js'
import { PLAN_TIERS, getActivePlanTiers, DEFAULT_SUBSCRIPTION, effectiveSubscription } from '@domains/subscription/lib/subscription.js'
import { Section, Row, Segmented, SearchField } from '@shared/ui/controls.jsx'
import { activeAddonsCount } from '@domains/addons/lib/addon-store.js'
import { getGhostCoach, isCoachUser } from '@domains/coaching/lib/trainer/trainer.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { profileOf, calculateProfileCompletion, getQuestionnaireStats, calculateBMI, FITNESS_GOALS } from '@shared/lib/profile/profile-model.js'
import { t, tn } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useUI } from '@store/ui/useUI.js'

export function SettingsRoot({
  S,
  update,
  ctx,
  preview,
  open,
  user,
  sync,
  home,
  nav: propNav,
  go,
  lang,
  signOutHere,
  toast,
  openComprehensiveAnalysisSheet: propOpenSheet,
  openDedicatedCoachSheet: propOpenCoachSheet,
  openHealthConnectSheet: propOpenHealthConnectSheet,
}) {
  const routerNav = useNavigate()
  const nav = propNav || routerNav
  const [showChangelogModal, setShowChangelogModal] = useState(false)

  const openHealthConnectSheet = propOpenHealthConnectSheet || (() => {
    useUI.getState().openSheet(close => (
      <HealthConnectModalSheet
        S={S}
        update={update}
        toast={toast}
        close={close}
      />
    ))
  })

  const openComprehensiveAnalysisSheet = propOpenSheet || ((stepIndex = null) => {
    useUI.getState().openSheet(close => (
      <ComprehensiveBodyAnalysisSheet
        S={S}
        update={update}
        toast={toast}
        close={close}
        isFa={lang === 'fa'}
        startAtStep={stepIndex}
      />
    ))
  })

  const openDedicatedCoachSheet = propOpenCoachSheet || (() => nav('/coaches'))
  const profile = profileOf(S, user)
  const questionnaireStats = getQuestionnaireStats(profile)
  const isQuestionnaireComplete = Boolean(profile.deepProfileDone || profile.fullAnalysisDone || questionnaireStats.isComplete)
  const ghostCoach = getGhostCoach()
  const isCoach = isCoachUser(user, S)
  const canSeeCoachCard = Boolean(user?.admin || isCoach || ghostCoach)
  const completionPercent = calculateProfileCompletion(profile)
  const bmi = calculateBMI(profile.heightCm, profile.weightKg)
  const goalObj = FITNESS_GOALS.find(g => g.id === profile.goal) || null
  const sub = effectiveSubscription(S?.subscription)
  const allTiers = getActivePlanTiers(S)
  const tier = allTiers[sub.tier] || allTiers.basic || PLAN_TIERS.basic
  // The router's key for this history entry (what useLocation().key reads), taken once.
  const [key] = useState(() => window.history.state?.key || null)
  const [q, setQ] = useState(() => lastQueryFor(key))
  const set = v => { rememberLastQuery(v, key); setQ(v) }
  const hits = q.trim() ? searchSettings(q, ctx) : null
  // The account card: who this is, and the one line that matters about it.
  const acct = DEMO ? { title: t('Demo'), sub: t('Example data, only in this browser.') }
    : user ? {
      title: user.name || profile.fullName || t('Account'),
      sub: sync && sync.status && sync.status !== 'ok' ? t('Sync needs a look') : MOBILE ? t('Synced with your server') : t('Account, devices and sync'),
    }
    : MOBILE ? { title: profile.fullName || t('This phone'), sub: t('All data stays on this phone') }
    : { title: profile.fullName || t('Guest'), sub: t('Your data lives on this device. Sign in to sync.') }
  const initial = (user?.name || profile.fullName) && !DEMO ? String(user?.name || profile.fullName || '?').trim().charAt(0).toUpperCase() : null
  return <div className="narrow">
    <div className="sp-root-header sp-root-hdr">
      <h1 className="sp-root-title">{t('Settings')}</h1>
      <button className="iconbtn sp-back active:scale-95" onClick={home} aria-label={t('Home')}>
        <Icon name="chevronRight" /><span className="sr-only">{t('Home')}</span>
      </button>
    </div>
    <div className="sp-search">
      <SearchField value={q} onChange={e => set(e.target.value)} onClear={() => set('')}
        placeholder={t('Search…')} aria-label={t('Search settings')} inputMode="search" enterKeyHint="search" autoComplete="off" />
    </div>
    {hits ? (hits.length ? <Section title={tn('{0} result', '{0} results', hits.length)}>
      {hits.slice(0, 40).map(h => (
        <Row key={h.page + ':' + h.title} icon={h.icon} iconTint={h.tint} title={h.label} subtitle={h.trail} accessory="chevron" onClick={() => go(h)} />
      ))}
    </Section> : <div className="sp-empty">{t('No setting matches “{0}”.', q.trim())}</div>) : <>
      <div className="card card-sleep" style={{ padding: '16px 18px', marginBottom: 16 }}>
        <div className="row between" style={{ gap: 12, alignItems: 'center' }}>
          <div className="row" style={{ gap: 14, alignItems: 'center' }}>
            <span className="card-icon-squircle blue">
              <Icon name="palette" />
            </span>
            <span style={{ fontSize: 16, fontWeight: 700 }}>{t('Theme')}</span>
          </div>
          <Segmented
            className="seg-inline seg-theme"
            options={[
              { value: 'light', icon: 'sun', 'aria-label': t('Light'), title: t('Light') },
              { value: 'dark', icon: 'moon', 'aria-label': t('Dark'), title: t('Dark') },
              { value: 'system', icon: 'mobile', 'aria-label': t('System'), title: t('System') },
            ]}
            value={S.theme || 'light'}
            onChange={v => update(s => { s.theme = v })}
          />
        </div>
      </div>
      <Section>
        <div
          role="button"
          tabIndex={0}
          onClick={() => open('account')}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open('account') } }}
          className="lrow tap sp-acct relative overflow-hidden rounded-3xl p-4.5 bg-gradient-to-br from-white via-white/95 to-sky-50/50 dark:from-[var(--surface-card)] dark:via-[var(--surface-card)] dark:to-sky-950/25 border border-sky-500/15 dark:border-sky-400/15 shadow-sm hover:shadow-md transition-all duration-300 text-start flex flex-col !items-stretch !h-auto cursor-pointer group"
          style={{ minHeight: 'unset' }}
        >
          {/* Subtle Ambient Radial Mesh Aura */}
          <div
            className="pointer-events-none absolute -top-14 -end-14 w-48 h-48 rounded-full blur-2xl opacity-60 dark:opacity-30"
            style={{
              background: `radial-gradient(circle, ${tier.color}35 0%, #38BDF820 50%, transparent 80%)`,
            }}
          />

          {/* Top Identity Row: Avatar, Verified Pip, Title, Subtitle & Plan Tier */}
          <div className="flex items-center justify-between gap-3 w-full relative z-10">
            <div className="flex items-center min-w-0 flex-1">
              {/* Luxury Squircle Avatar with Ring Gradient */}
              <div className="relative shrink-0">
                <div
                  className="rounded-full cursor-pointer hover:scale-105 transition-transform"
                >
                  <CharacterAvatar
                    id={profile.avatarId || 'gym_titan'}
                    src={profile.photoUrl}
                    size={52}
                    ring={true}
                  />
                </div>
              </div>

              {/* Title & Sync Metadata */}
              <div className="lrow-m min-w-0 flex-1 ps-3.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="lrow-t text-[17px] font-black text-[var(--label)] tracking-tight truncate">
                    {acct.title}
                  </span>
              
                </div>
                <div className="lrow-s text-[11.5px] text-[var(--label-2)] mt-0.5 flex items-center gap-1.5 font-medium truncate">
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      sync && sync.status && sync.status !== 'ok'
                        ? 'bg-amber-500 animate-pulse'
                        : user
                          ? 'bg-emerald-500'
                          : 'bg-neutral-400'
                    }`}
                  />
                  <span className="truncate">{acct.sub}</span>
                </div>
              </div>
            </div>

            {/* Interactive Subscription / Tier Pill */}
            {/* <div
              role="button"
              tabIndex={0}
              onClick={e => {
                e.stopPropagation()
                open('subscription')
              }}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.stopPropagation()
                  e.preventDefault()
                  open('subscription')
                }
              }}
              className="px-2.5 py-1.5 rounded-xl text-[11px] font-black flex items-center gap-1.5 shrink-0 transition-all active:scale-95 shadow-2xs hover:shadow-xs cursor-pointer border"
              style={{
                background: sub.tier === 'basic'
                  ? 'var(--surface-2)'
                  : `linear-gradient(135deg, ${tier.color}22 0%, ${tier.color}10 100%)`,
                color: sub.tier === 'basic' ? 'var(--label-2)' : tier.color,
                borderColor: sub.tier === 'basic' ? 'var(--sep)' : `${tier.color}40`,
              }}
            >
              <Icon name={sub.tier === 'basic' ? 'sparkles' : 'gem'} style={{ fontSize: 11 }} />
              <span>{lang === 'fa' ? tier.titleFa : tier.titleEn}</span>
              {sub.tier === 'basic' && (
                <span className="text-[9.5px] font-bold text-sky-600 dark:text-sky-400 ms-0.5">
                  ({lang === 'fa' ? 'رایگان' : 'Free'})
                </span>
              )}
              <Icon name={lang === 'fa' ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 9.5 }} className="opacity-70 group-hover:translate-x-[-1px] transition-transform" />
            </div> */}
          </div>

          

       

          {/* Delband-style Questionnaire Callout («بهتر بشناسیمت» - آنالیز جامع ۱۸ مرحله‌ای) */}
          {!isQuestionnaireComplete ? (
            <div
              role="button"
              tabIndex={0}
              onClick={e => {
                e.stopPropagation()
                openComprehensiveAnalysisSheet(questionnaireStats.firstIncompleteStep)
              }}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.stopPropagation()
                  e.preventDefault()
                  openComprehensiveAnalysisSheet(questionnaireStats.firstIncompleteStep)
                }
              }}
              className="mt-3 p-3.5 rounded-2xl bg-gradient-to-br from-sky-500/15 via-blue-500/10 to-indigo-500/15 border border-sky-500/25 cursor-pointer hover:bg-sky-500/20 active:scale-[0.99] transition-all text-start shadow-xs group/cta relative z-10"
            >
              {/* Header row: Icon + Title and Score Badge */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-7 h-7 rounded-xl bg-sky-500/20 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
                    <Icon name="sparkles" style={{ fontSize: 13 }} />
                  </span>
                  <span className="text-[12.5px] font-black text-sky-950 dark:text-sky-100 truncate">
                    {lang === 'fa' ? 'پرسشنامه بیوپاد: بهتر بشناسیمت' : 'BioPad Deep Profile Quiz'}
                  </span>
                </div>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-sky-500/20 text-sky-600 dark:text-sky-400 shrink-0 border border-sky-500/25 tabular-nums">
                  {lang === 'fa' ? '+۳۰٪ امتیاز' : '+30%'}
                </span>
              </div>

              {/* Description without truncation */}
              <p className="text-[11.5px] text-[var(--label-2)] mt-2 leading-relaxed font-medium">
                {lang === 'fa'
                  ? 'آنالیز ۱۷ مرحله‌ای فیزیولوژی، ریتم خواب، پنجره کافئین و سابقه تمرین'
                  : '17-step physiology, circadian sleep rhythm, caffeine window & training history'}
              </p>

              {/* Progress bar if partially completed */}
              {questionnaireStats.completedCount > 0 && (
                <div className="mt-2.5 space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-bold text-sky-700 dark:text-sky-300">
                    <span>
                      {lang === 'fa'
                        ? `${toPersianDigits(questionnaireStats.completedCount)} از ${toPersianDigits(questionnaireStats.total)} سوال پاسخ داده شده`
                        : `${questionnaireStats.completedCount} of ${questionnaireStats.total} answered`}
                    </span>
                    <span className="tabular-nums">
                      {lang === 'fa'
                        ? `${toPersianDigits(questionnaireStats.percent)}٪`
                        : `${questionnaireStats.percent}%`}
                    </span>
                  </div>
                  <div className="w-full bg-black/5 dark:bg-white/10 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-sky-500 to-indigo-500 rounded-full transition-all duration-300"
                      style={{ width: `${questionnaireStats.percent}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Footer action row */}
              <div className="mt-2.5 pt-2 border-t border-sky-500/15 flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-medium text-sky-600/85 dark:text-sky-400/85">
                  {questionnaireStats.completedCount > 0
                    ? (lang === 'fa'
                        ? `${toPersianDigits(questionnaireStats.remainingCount)} سوال باقی‌مانده (مرحله ${toPersianDigits(questionnaireStats.firstIncompleteStep + 1)} از ${toPersianDigits(questionnaireStats.total)})`
                        : `${questionnaireStats.remainingCount} questions remaining (Step ${questionnaireStats.firstIncompleteStep + 1}/${questionnaireStats.total})`)
                    : (lang === 'fa'
                        ? `${toPersianDigits(questionnaireStats.total)} سوال جامع • حدود ۴ دقیقه`
                        : `${questionnaireStats.total} quick questions • ~4 min`)}
                </span>
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold px-3 py-1.5 rounded-xl bg-sky-600 text-white shadow-xs shrink-0 group-hover/cta:bg-sky-500 transition-colors">
                  <span>
                    {questionnaireStats.completedCount > 0
                      ? (lang === 'fa' ? 'ادامه پرسشنامه' : 'Continue')
                      : (lang === 'fa' ? 'شروع پرسشنامه' : 'Start')}
                  </span>
                  <Icon name={lang === 'fa' ? 'chevronRight' : 'chevronRight'} style={{ fontSize: 10 }} />
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-3 pt-1 flex items-center justify-between text-[11px] relative z-10">
              <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold">
                <Icon name="checkCircle" style={{ fontSize: 12.5 }} />
                <span>
                  {lang === 'fa'
                    ? `پرسشنامه جامع تکمیل شده است (${toPersianDigits(questionnaireStats.total)} از ${toPersianDigits(questionnaireStats.total)})`
                    : `Deep questionnaire complete (${questionnaireStats.total}/${questionnaireStats.total})`}
                </span>
              </span>
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation()
                  openComprehensiveAnalysisSheet(0)
                }}
                className="text-[#0284C7] dark:text-sky-400 font-extrabold hover:underline cursor-pointer flex items-center gap-1"
              >
                <span>{lang === 'fa' ? 'ویرایش پاسخ‌ها' : 'Edit'}</span>
                <Icon name={lang === 'fa' ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 9 }} />
              </button>
            </div>
          )}
        </div>
      </Section>

      {/* BioPad Special Add-ons & Marketplace Entry Card (Two-Tier, Double Height) */}
      <div className="mb-4">
        <div
          role="button"
          tabIndex={0}
          onClick={e => {
            e.preventDefault()
            open('marketplace')
          }}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              open('marketplace')
            }
          }}
          className="w-full text-start p-4 sm:p-4.5 rounded-3xl relative overflow-hidden transition-all hover:scale-[1.01] active:scale-[0.99] border border-black/5 dark:border-white/10 shadow-sm cursor-pointer select-none min-h-[104px] sm:min-h-[114px] flex flex-col justify-between bg-gradient-to-br from-sky-500/20 via-sky-100/60 to-indigo-500/20 dark:from-sky-500/10 dark:via-blue-500/5 dark:to-indigo-500/15"
        >
          {/* Tier 1: Header Row */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <AddonCube3dSvg size={48} />
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[16px] font-extrabold text-[var(--label)] truncate">
                    {lang === 'fa' ? 'افزودنی‌های ویژه‌ی بیوپاد' : 'BioPad Special Add-ons'}
                  </span>
                  <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-[#0284C7]/15 text-[#0284C7] dark:text-sky-300 shrink-0 border border-[#0284C7]/20 dark:border-sky-400/25">
                    {lang === 'fa' ? `${toPersianDigits(activeAddonsCount(S))} فعال` : `${activeAddonsCount(S)} active`}
                  </span>
                </div>
                <div className="text-[11.5px] text-[var(--label-2)] truncate mt-0.5 font-medium">
                  {lang === 'fa'
                    ? 'شخصی‌سازی ماژول‌های هوشمند، پایشگرها و رژیم'
                    : 'Smart modules, health sensors & nutrition'}
                </div>
              </div>
            </div>
          </div>

          {/* Tier 2: Active Chips & Swapped/Reversed Market Action Button */}
          <div className="mt-3 pt-2.5 border-t border-black/5 dark:border-white/10 flex items-center justify-end sm:justify-between gap-2">
            {/* Active module tags preview - hidden on mobile to avoid badge clutter */}
            <div className="hidden sm:flex items-center gap-1.5 overflow-hidden text-[11px] font-bold">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#0284C7] dark:text-sky-300 border border-[#0284C7]/20 dark:border-sky-400/25">
                <Icon name="drop" style={{ fontSize: 11 }} />
                <span>{lang === 'fa' ? 'آب' : 'Water'}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#8B5E34] dark:text-amber-300 border border-[#8B5E34]/20 dark:border-amber-400/25">
                <Icon name="coffee" style={{ fontSize: 11 }} />
                <span>{lang === 'fa' ? 'کافئین' : 'Caffeine'}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#059669] dark:text-emerald-300 border border-[#059669]/20 dark:border-emerald-400/25">
                <Icon name="flame" style={{ fontSize: 11 }} />
                <span>{lang === 'fa' ? 'پروتئین' : 'Protein'}</span>
              </span>
            </div>

            {/* Action Button: Swapped side, Reversed Chevron Arrow */}
            <div className="w-full sm:w-auto flex items-center justify-center sm:justify-start gap-1.5 px-3 py-1.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-extrabold text-[11.5px] shadow-sm shrink-0 transition-transform active:scale-95">
              <span>{lang === 'fa' ? 'جزئیات مارکت' : 'Details & Market'}</span>
                            <Icon name={lang === 'fa' ? 'chevronRight' : 'chevronLeft'} style={{ fontSize: 12 }} />

            </div>
          </div>
        </div>
      </div>

      {/* BioPad Dedicated Coach Card (For All Users) */}
      <div className="mb-4">
        <div
          role="button"
          tabIndex={0}
          onClick={e => {
            e.preventDefault()
            openDedicatedCoachSheet()
          }}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              openDedicatedCoachSheet()
            }
          }}
          className="w-full text-start p-4 sm:p-4.5 rounded-3xl relative overflow-hidden transition-all hover:scale-[1.01] active:scale-[0.99] border border-black/5 dark:border-white/10 shadow-sm cursor-pointer select-none min-h-[104px] sm:min-h-[114px] flex flex-col justify-between group bg-gradient-to-br from-amber-500/25 via-amber-200/50 to-orange-500/20 dark:from-amber-500/10 dark:via-amber-400/5 dark:to-orange-500/10"
        >
          {/* Subtle Ambient Radial Mesh Aura */}
          <div
            className="pointer-events-none absolute -top-12 -end-12 w-40 h-40 rounded-full blur-2xl opacity-60 dark:opacity-30"
            style={{
              background: 'radial-gradient(circle, #F59E0B40 0%, #D9770620 50%, transparent 80%)',
            }}
          />

          {/* Tier 1: Header Row */}
          <div className="flex items-center justify-between gap-3 relative z-10">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="shrink-0 p-1 rounded-2xl bg-white/70 dark:bg-black/20 backdrop-blur-xs border border-amber-500/20 shadow-xs">
                <CoachWhistle3dSvg size={44} idPrefix="dedicatedCoachCard" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[16px] font-extrabold text-[var(--label)] truncate">
                    {lang === 'fa' ? 'استفاده از مربی اختصاصی' : 'Dedicated Coach Service'}
                  </span>
                  <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-900 dark:text-amber-200 shrink-0 border border-amber-500/30">
                    {profile.dedicatedCoachName
                      ? (lang === 'fa' ? `مربی: ${profile.dedicatedCoachName}` : `Coach: ${profile.dedicatedCoachName}`)
                      : (lang === 'fa' ? 'رسمی فدراسیون' : 'Certified')}
                  </span>
                </div>
                <div className="text-[11.5px] text-[var(--label-2)] truncate mt-0.5 font-medium">
                  {profile.dedicatedCoachName
                    ? (lang === 'fa' ? 'پایش فعال روند تمرین، تغذیه و آنالیز هفتگی' : 'Active training, nutrition and progress oversight')
                    : (lang === 'fa' ? 'انتخاب مربی رسمی، دریافت برنامه اختصاصی و نظارت مستمر' : 'Pick certified coach for custom plan & continuous feedback')}
                </div>
              </div>
            </div>
          </div>

          {/* Tier 2: Feature Chips & Action Button */}
          <div className="mt-3 pt-2.5 border-t border-amber-900/10 dark:border-white/10 flex items-center justify-end sm:justify-between gap-2 relative z-10">
            {/* Active service tags preview - hidden on mobile to avoid badge clutter */}
            <div className="hidden sm:flex items-center gap-1.5 overflow-hidden text-[11px] font-bold">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-amber-900 dark:text-amber-200 border border-amber-600/20">
                <Icon name="dumbbell" style={{ fontSize: 11 }} />
                <span>{lang === 'fa' ? 'برنامه تمرینی' : 'Workout'}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#059669] dark:text-emerald-300 border border-[#059669]/20 dark:border-emerald-400/25">
                <Icon name="flame" style={{ fontSize: 11 }} />
                <span>{lang === 'fa' ? 'رژیم غذایی' : 'Diet'}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#0284C7] dark:text-sky-300 border border-[#0284C7]/20 dark:border-sky-400/25">
                <Icon name="chat" style={{ fontSize: 11 }} />
                <span>{lang === 'fa' ? 'پشتیبانی' : 'Chat'}</span>
              </span>
            </div>

            {/* Action Button: Swapped side, Reversed Chevron Arrow */}
            <button
              type="button"
              onClick={e => {
                e.stopPropagation()
                openDedicatedCoachSheet()
              }}
              className="w-full sm:w-auto flex items-center justify-center sm:justify-start gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-[11.5px] shadow-sm shrink-0 transition-transform active:scale-95 cursor-pointer border-0"
            >
              <span>
                {profile.dedicatedCoachName
                  ? (lang === 'fa' ? 'مشاهده و تغییر مربی' : 'View / Change')
                  : (lang === 'fa' ? 'مشاهده لیست مربیان' : 'Browse Coaches')}
              </span>
              <Icon name={lang === 'fa' ? 'chevronRight' : 'chevronLeft'} style={{ fontSize: 12 }} />
            </button>
          </div>
        </div>
      </div>

      {/* BioPad Smartwatch & Health Connect Card */}
      {/* <div className="mb-4">
        <div
          role="button"
          tabIndex={0}
          onClick={e => {
            e.preventDefault()
            openHealthConnectSheet()
          }}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              openHealthConnectSheet()
            }
          }}
          className="w-full text-start p-4.5 rounded-3xl relative overflow-hidden transition-all hover:scale-[1.01] active:scale-[0.99] border border-black/5 dark:border-white/10 shadow-sm cursor-pointer select-none min-h-[114px] flex flex-col justify-between group"
          style={{
            background: 'linear-gradient(135deg, rgba(254, 226, 226, 0.9) 0%, rgba(255, 241, 242, 0.75) 50%, rgba(254, 205, 211, 0.85) 100%)',
          }}
        >
          <div
            className="pointer-events-none absolute -top-12 -end-12 w-40 h-40 rounded-full blur-2xl opacity-60 dark:opacity-30"
            style={{
              background: 'radial-gradient(circle, #EF444440 0%, #E11D4820 50%, transparent 80%)',
            }}
          />

          <div className="flex items-center justify-between gap-3 relative z-10">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="shrink-0 p-2 rounded-2xl bg-white/75 dark:bg-black/20 backdrop-blur-xs border border-rose-500/20 shadow-xs flex items-center justify-center text-rose-500">
                <Icon name="heart" style={{ fontSize: 26 }} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[16px] font-extrabold text-[var(--label)] truncate">
                    {lang === 'fa' ? 'ساعت هوشمند و حسگرهای سلامت' : 'Smartwatch & Health Sensors'}
                  </span>
                  <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-800 dark:text-rose-200 shrink-0 border border-rose-500/25">
                    {lang === 'fa' ? 'Health Connect · Apple Health' : 'Live Sync'}
                  </span>
                </div>
                <div className="text-[11.5px] text-[var(--label-2)] truncate mt-0.5 font-medium">
                  {lang === 'fa'
                    ? 'پایش خودکار ضربان قلب، مراحل خواب عمیق/REM، گام‌شمار و کالری'
                    : 'Heart rate, sleep stages, daily steps & active calories'}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-rose-900/10 dark:border-white/10 flex items-center justify-between gap-2 relative z-10">
            <div className="flex items-center gap-1.5 overflow-hidden text-[11px] font-bold">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-rose-600 border border-rose-500/20">
                <Icon name="heart" style={{ fontSize: 11 }} />
                <span>{lang === 'fa' ? 'ضربان قلب' : 'Heart Rate'}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#0284C7] dark:text-sky-300 border border-[#0284C7]/20 dark:border-sky-400/25">
                <Icon name="moon" style={{ fontSize: 11 }} />
                <span>{lang === 'fa' ? 'پایش خواب' : 'Sleep'}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#D97706] border border-[#D97706]/20">
                <Icon name="steps" style={{ fontSize: 11 }} />
                <span>{lang === 'fa' ? 'گام‌شمار' : 'Steps'}</span>
              </span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-black text-[11.5px] shadow-sm shrink-0 transition-transform active:scale-95">
              <Icon name={lang === 'fa' ? 'chevronRight' : 'chevronLeft'} style={{ fontSize: 12 }} />
              <span>{lang === 'fa' ? 'اتصال و پایش' : 'Connect & Sync'}</span>
            </div>
          </div>
        </div>
      </div> */}

      {/* BioPad Coach & Trainee Hub Card (Strictly for Coach Role or Admin / Ghost Mode) */}
      {canSeeCoachCard && (
        <div className="mb-4">
          <div
            role="button"
            tabIndex={0}
            onClick={e => {
              e.preventDefault()
              open('trainees')
            }}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                open('trainees')
              }
            }}
            className={`w-full text-start p-4 sm:p-4.5 rounded-3xl relative overflow-hidden transition-all hover:scale-[1.01] active:scale-[0.99] border border-black/5 dark:border-white/10 shadow-sm cursor-pointer select-none min-h-[104px] sm:min-h-[114px] flex flex-col justify-between ${
              ghostCoach
                ? 'bg-gradient-to-br from-indigo-500/25 via-violet-200/50 to-purple-500/25 dark:from-indigo-500/15 dark:via-violet-500/10 dark:to-purple-500/15'
                : 'bg-gradient-to-br from-emerald-500/20 via-teal-100/60 to-indigo-500/20 dark:from-emerald-500/10 dark:via-teal-500/5 dark:to-indigo-500/15'
            }`}
          >
            {/* Tier 1: Header Row */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <CoachWhistle3dSvg size={48} />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[16px] font-extrabold text-[var(--label)] truncate">
                      {ghostCoach
                        ? (lang === 'fa' ? `پنل مربیگری (${ghostCoach.name})` : `Coach Portal (${ghostCoach.name})`)
                        : (lang === 'fa' ? 'پنل مربی و مدیریت شاگردان' : 'Coach & Trainee Portal')}
                    </span>
                    {ghostCoach ? (
                      <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-900 dark:text-purple-200 shrink-0 border border-purple-500/30">
                        {lang === 'fa' ? 'حالت گوست فعال' : 'Ghost Mode'}
                      </span>
                    ) : (
                      <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-[#059669]/15 text-[#059669] dark:text-emerald-300 shrink-0 border border-[#059669]/20 dark:border-emerald-400/25">
                        {lang === 'fa'
                          ? (user?.admin ? 'دسترسی ادمین' : `${toPersianDigits(profile.coachActiveTrainees || 12)} شاگرد فعال`)
                          : (user?.admin ? 'Admin Access' : '12 active trainees')}
                      </span>
                    )}
                  </div>
                  <div className="text-[11.5px] text-[var(--label-2)] truncate mt-0.5 font-medium">
                    {ghostCoach
                      ? (lang === 'fa'
                          ? `مشاهده پنل مربی به عنوان «${ghostCoach.name}» (تخصص: ${ghostCoach.specialty || 'بدنسازی'})`
                          : `Viewing coach panel as ${ghostCoach.name}`)
                      : (lang === 'fa'
                          ? 'مدیریت سانس‌ها، پایش پیشرفت و طراحی برنامه تمرینی و تغذیه'
                          : 'Classes, biometric progress & personalized workout plans')}
                  </div>
                </div>
              </div>
            </div>

            {/* Tier 2: Active Chips & Action Button */}
            <div className="mt-3 pt-2.5 border-t border-black/5 dark:border-white/10 flex items-center justify-end sm:justify-between gap-2">
              {/* Feature Chips - hidden on mobile to avoid badge clutter */}
              <div className="hidden sm:flex items-center gap-1.5 overflow-hidden text-[11px] font-bold">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#059669] dark:text-emerald-300 border border-[#059669]/20 dark:border-emerald-400/25">
                  <Icon name="personCircle" style={{ fontSize: 11 }} />
                  <span>{lang === 'fa' ? 'شاگردان' : 'Trainees'}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#0284C7] dark:text-sky-300 border border-[#0284C7]/20 dark:border-sky-400/25">
                  <Icon name="calendar" style={{ fontSize: 11 }} />
                  <span>{lang === 'fa' ? 'سانس‌ها' : 'Classes'}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#6366F1] dark:text-indigo-300 border border-[#6366F1]/20 dark:border-indigo-400/25">
                  <Icon name="dumbbell" style={{ fontSize: 11 }} />
                  <span>{lang === 'fa' ? 'برنامه شخصی' : 'Plans'}</span>
                </span>
              </div>

              {/* Action Button */}
              <div
                className={`w-full sm:w-auto flex items-center justify-center sm:justify-start gap-1.5 px-3 py-1.5 rounded-xl text-white font-extrabold text-[11.5px] shadow-sm shrink-0 transition-transform active:scale-95 ${
                  ghostCoach ? 'bg-purple-600 hover:bg-purple-700' : 'bg-[#059669] hover:bg-[#047857]'
                }`}
              >
                <span>
                  {ghostCoach
                    ? (lang === 'fa' ? 'مشاهده پنل گوست' : 'Enter Ghost Hub')
                    : (lang === 'fa' ? 'ورود به پنل مربی' : 'Coach Hub')}
                </span>
                                <Icon name={lang === 'fa' ? 'chevronRight' : 'chevronLeft'} style={{ fontSize: 12 }} />

              </div>
            </div>
          </div>
        </div>
      )}

      {/* BioPad Subscription Entry Card */}
      {(() => {
        const sub = S?.subscription || DEFAULT_SUBSCRIPTION
        const currentTiers = getActivePlanTiers(S)
        const tier = currentTiers[sub.tier] || currentTiers.plus || PLAN_TIERS.plus
        const daysLeft = sub.daysLeft ?? (sub.tier === 'basic' ? 0 : (sub.isTrial ? 10 : 0))
        return (
          <div className="mb-4">
            <div
              role="button"
              tabIndex={0}
              onClick={() => open('subscription')}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open('subscription') } }}
              className="w-full text-start p-4 rounded-3xl relative overflow-hidden transition-all hover:scale-[1.01] active:scale-[0.99] border border-black/5 dark:border-white/10 shadow-sm cursor-pointer"
              style={{
                background: `linear-gradient(135deg, ${tier.color}15 0%, var(--surface) 60%, ${tier.color}08 100%)`,
                border: `1.5px solid ${tier.color}35`,
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 shadow-sm relative overflow-hidden"
                    style={{
                      background: `linear-gradient(135deg, ${tier.color}25 0%, ${tier.color}10 100%)`,
                      border: `1px solid ${tier.color}40`,
                    }}
                  >
                    <SubscriptionGem
                      tier={sub.tier}
                      color={tier.color}
                      size={42}
                      interactive={false}
                      autoRotate={true}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[16px] font-extrabold text-[var(--label)] truncate">
                        {lang === 'fa' ? `اشتراک بیوپاد · ${tier.titleFa}` : `BioPad ${tier.titleEn}`}
                      </span>
                      <span
                        className="text-[10px] font-black px-2.5 py-0.5 rounded-full shrink-0 border"
                        style={{
                          background: `${tier.color}22`,
                          color: tier.color,
                          borderColor: `${tier.color}44`,
                        }}
                      >
                        {sub.tier === 'basic'
                          ? (lang === 'fa' ? 'پلن پایه' : 'Basic Free')
                          : (lang === 'fa' ? `${toPersianDigits(daysLeft)} روز باقی‌مانده` : `${daysLeft}d left`)}
                      </span>
                      {sub.isTrial && (
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 shrink-0">
                          {lang === 'fa' ? 'هدیه' : 'Gift'}
                        </span>
                      )}
                    </div>
                    <div className="text-[11.5px] text-[var(--label-2)] truncate mt-0.5 font-medium">
                      {lang === 'fa' ? tier.taglineFa : tier.taglineEn}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-black/5 dark:border-white/10 flex items-center justify-end sm:justify-between gap-2">
                {/* Feature Chips - hidden on mobile to avoid badge clutter */}
                <div className="hidden sm:flex items-center gap-1.5 overflow-hidden text-[11px] font-bold">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[var(--label-2)] border border-black/5 dark:border-white/10">
                    <Icon name="sparkles" style={{ fontSize: 11, color: tier.color }} />
                    <span>{sub.tier === 'premium' ? (lang === 'fa' ? 'پریمیوم نامحدود' : 'Premium VIP') : sub.tier === 'plus' ? (lang === 'fa' ? 'امکانات پلاس' : 'Plus Tier') : (lang === 'fa' ? 'ارتقا به پلاس' : 'Upgrade')}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[var(--label-2)] border border-black/5 dark:border-white/10">
                    <span>{sub.autoRenew ? (lang === 'fa' ? 'تمدید خودکار فعال' : 'Auto-renew ON') : (lang === 'fa' ? 'تمدید دستی' : 'Manual')}</span>
                  </span>
                </div>

                <div
                  className="w-full sm:w-auto flex items-center justify-center sm:justify-start gap-1.5 px-3 py-1.5 rounded-xl text-white font-extrabold text-[11.5px] shadow-sm shrink-0 transition-transform active:scale-95"
                  style={{ background: tier.color }}
                >
                  <span>{lang === 'fa' ? (sub.tier === 'basic' ? 'خرید اشتراک' : 'مدیریت اشتراک') : (sub.tier === 'basic' ? 'Upgrade' : 'Manage')}</span>
                                    <Icon name={lang === 'fa' ? 'chevronRight' : 'chevronLeft'} style={{ fontSize: 12 }} />

                </div>
              </div>
            </div>
          </div>
        )
      })()}
      {ROOT_GROUPS.map(g => g.filter(id => pageVisible(id, ctx))).filter(g => g.length).map(g => (
        <Section key={g[0]}>
          {g.map(id => <Row key={id} icon={PAGES[id].icon} iconTint={PAGES[id].tint} title={t(PAGES[id].title)}
            value={preview[id]?.() || null} accessory="chevron" onClick={() => open(id)} className="sp-root-row" />)}
        </Section>
      ))}

      {/* Admin Panel Direct Entry */}
      {(user?.admin || isLocalhost()) && (
        <Section title={lang === 'fa' ? 'مدیریت و کنترل سرور' : 'Administration'}>
          <Row
            icon="crown"
            iconTint="#0284C7"
            title={lang === 'fa' ? 'پنل مدیریت ادمین' : 'Admin dashboard'}
            subtitle={lang === 'fa' ? 'مدیریت کاربران، وضعیت هوش مصنوعی، کدهای دعوت و لاگ‌ها' : 'Users, AI Coach, invites and audit'}
            accessory="chevron"
            onClick={() => nav('/admin')}
            className="sp-root-row"
          />
          <Row
            icon="clipboard"
            iconTint="#F59E0B"
            title={lang === 'fa' ? 'مشاهده پرسشنامه ۱۷ مرحله‌ای (تست ادمین)' : 'View 17-step questionnaire (Admin test)'}
            subtitle={lang === 'fa' ? 'آنالیز فیزیولوژی، ترکیب بدنی و استانداردهای سلامت' : 'Full 17-step body & fitness analysis flow'}
            accessory="chevron"
            onClick={() => openComprehensiveAnalysisSheet(0)}
            className="sp-root-row"
          />
          <Row
            icon="sparkles"
            iconTint="#2563EB"
            title={lang === 'fa' ? 'آنبوردینگ ساخت کاراکتر ۳بعدی (فندق)' : '3D Companion Character Onboarding'}
            subtitle={lang === 'fa' ? 'پیش‌نمایش و شخصی‌سازی کاراکتر کیوت ۳بعدی، نام‌گذاری و انتخاب شخصیت' : 'Create & customize cute 3D companion mascot'}
            accessory="chevron"
            onClick={() => nav('/companion/onboarding')}
            className="sp-root-row"
          />
        </Section>
      )}

      <Section title={lang === 'fa' ? 'اطلاع‌رسانی و نسخه جدید' : 'Updates & Changelog'}>
        <Row
          icon="sparkles"
          iconTint="var(--acc)"
          title={lang === 'fa' ? 'تغییرات و امکانات نسخه جدید (Changelog)' : t("What's New in this Version")}
          subtitle={lang === 'fa' ? 'مشاهده قابلیت‌های اضافه شده و برنامه‌های آینده' : t('See latest updates and upcoming roadmap')}
          accessory="chevron"
          onClick={() => setShowChangelogModal(true)}
          className="sp-root-row"
        />
      </Section>

      {/* Delband-style Logout Button */}
      {user && !DEMO && (
        <div className="mt-6 mb-2">
          <button
            type="button"
            onClick={signOutHere}
            className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-red-500/10 hover:bg-red-500/15 text-red-600 dark:text-red-400 font-extrabold text-[13px] transition-all border border-red-500/20 active:scale-[0.98] cursor-pointer"
          >
            <Icon name="signOut" style={{ fontSize: 16 }} />
            <span>{lang === 'fa' ? 'خروج از حساب' : t('Sign out')}</span>
          </button>
        </div>
      )}

      {/* Delband-style Medical Disclaimer & Version Note */}
      <div className="text-center text-[11px] text-[var(--label-3)] py-3 px-4 leading-relaxed font-medium">
        {lang === 'fa'
          ? 'نسخه‌ی ۱٫۸٫۰ — بیوپاد ابزار پایش سلامت و عملکرد ورزشی است و جایگزین توصیه‌ی مستقیم پزشک نیست.'
          : 'BioPad is a health & athletic performance monitoring tool and does not replace medical advice.'}
      </div>
      <div className="dim small sp-version">{lang === 'fa' ? 'بیو پاد · BioPad v' + __APP_VERSION__ : 'openGym v' + __APP_VERSION__}</div>

      {showChangelogModal && (
        <ChangelogModal
          isOpen={showChangelogModal}
          onClose={() => setShowChangelogModal(false)}
        />
      )}
    </>}
  </div>
}
