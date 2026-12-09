import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import UserExclusiveBadge from '@shared/ui/UserExclusiveBadge.jsx'
import { CharacterAvatar } from '@domains/companion/index.js'
import CoachWhistle3dSvg from '@shared/ui/CoachWhistle3dSvg.jsx'
import AddonCube3dSvg from '@shared/ui/AddonCube3dSvg.jsx'
import ReferralGift3dSvg from '@shared/ui/ReferralGift3dSvg.jsx'
import { SubscriptionGem } from '@domains/subscription/index.js'
import { activeAddonsCount } from '@domains/addons/lib/addon-store.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { effectiveSubscription, getActivePlanTiers, PLAN_TIERS } from '@domains/subscription/lib/subscription.js'
import { Section } from '@shared/ui/controls.jsx'

export function SettingsAccountCard({
  profile,
  acct,
  sync,
  user,
  displayBadge,
  open,
  openComprehensiveAnalysisSheet,
  questionnaireStats,
  isQuestionnaireComplete,
  lang,
}) {
  const isFa = lang === 'fa'
  const format = value => isFa ? toPersianDigits(value) : String(value)
  const { completedCount, total, remainingCount, percent, firstIncompleteStep } = questionnaireStats
  const started = completedCount > 0
  const progressText = isFa
    ? `${format(completedCount)} از ${format(total)} سؤال پاسخ داده شده`
    : `${completedCount} of ${total} answered`
  const needsSyncReview = Boolean(sync?.status && sync.status !== 'ok')

  return (
    <Section>
      <div className="overflow-hidden rounded-3xl border border-[var(--sep)] bg-[var(--surface)] p-3.5 sm:p-4">
        <button
          type="button"
          className="sp-acct flex w-full cursor-pointer items-center gap-2.5 rounded-xl text-start focus-visible:outline-2 focus-visible:outline-offset-2"
          onClick={() => open('account')}
        >
          <CharacterAvatar id={profile.avatarId || 'gym_titan'} src={profile.photoUrl} size={48} ring />
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5">
              <span className="lrow-t block min-w-0 text-[var(--label)] [overflow-wrap:anywhere]">{acct.title}</span>
              {displayBadge && <UserExclusiveBadge badge={displayBadge} iconOnly size="sm" interactive={false} className="flex-none" />}
            </span>
            <span className="lrow-s mt-0.5 flex items-start gap-1.5 text-xs leading-snug text-[var(--label-2)]">
              <span className={`mt-1.5 size-1.5 shrink-0 rounded-full ${needsSyncReview ? 'bg-amber-500' : user ? 'bg-emerald-500' : 'bg-neutral-400'}`} aria-hidden="true" />
              <span className={needsSyncReview ? "font-semibold text-amber-800 dark:text-amber-300" : undefined}>{acct.sub}</span>
            </span>
          </span>
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--surface-2)] text-[var(--label-2)]">
            <span className="sr-only">{isFa ? 'مشاهدهٔ حساب' : 'View profile'}</span>
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={14} />
          </span>
        </button>

        {isQuestionnaireComplete ? (
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-500/10 px-3 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <Icon name="checkCircle" size={15} />
            {isFa ? 'پرسش‌نامهٔ بیوپاد تکمیل شده' : 'BioPad questionnaire complete'}
          </div>
        ) : (
          <div className="mt-3 rounded-xl bg-sky-500/[0.08] p-3">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
              <h3 className="m-0 text-sm font-bold text-[var(--label)]">
                {isFa ? 'پرسش‌نامهٔ بیوپاد' : 'BioPad questionnaire'}
              </h3>
              <span className="text-xs font-semibold text-sky-800 dark:text-sky-300">
                {started
                  ? (isFa ? `${format(remainingCount)} سؤال باقی مانده` : `${remainingCount} questions left`)
                  : (isFa ? `${format(total)} سؤال` : `${total} questions`)}
              </span>
            </div>
            {started && (
              <div
                role="progressbar"
                aria-label={isFa ? 'پیشرفت پرسش‌نامه' : 'Questionnaire progress'}
                aria-valuenow={percent}
                aria-valuetext={progressText}
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-sky-500/15"
              >
                <div className="h-full rounded-full bg-sky-600" style={{ width: `${percent}%` }} />
              </div>
            )}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <p className="m-0 text-xs leading-relaxed text-[var(--label-2)]">
                {started
                  ? progressText
                  : (isFa ? 'برای پیشنهادهای متناسب با هدفت' : 'Get suggestions based on your goals')}
              </p>
              <button
                type="button"
                onClick={() => openComprehensiveAnalysisSheet(firstIncompleteStep)}
                className="ms-auto inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-lg bg-sky-700 px-3 text-xs font-bold text-white hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {started ? (isFa ? 'ادامهٔ پرسش‌نامه' : 'Continue questionnaire') : (isFa ? 'شروع پرسش‌نامه' : 'Start questionnaire')}
                <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={12} />
              </button>
            </div>
          </div>
        )}
      </div>
    </Section>
  )
}

export function SettingsAddonsCard({ S, open, lang }) {
  return (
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

        <div className="mt-3.5 pt-3 border-t border-black/5 dark:border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 text-[11px] font-bold">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#0284C7] dark:text-sky-300 border border-[#0284C7]/20 dark:border-sky-400/25 shrink-0 shadow-2xs">
              <Icon name="drop" style={{ fontSize: 11 }} />
              <span>{lang === 'fa' ? 'آب' : 'Water'}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#8B5E34] dark:text-amber-300 border border-[#8B5E34]/20 dark:border-amber-400/25 shrink-0 shadow-2xs">
              <Icon name="coffee" style={{ fontSize: 11 }} />
              <span>{lang === 'fa' ? 'کافئین' : 'Caffeine'}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#059669] dark:text-emerald-300 border border-[#059669]/20 dark:border-emerald-400/25 shrink-0 shadow-2xs">
              <Icon name="flame" style={{ fontSize: 11 }} />
              <span>{lang === 'fa' ? 'پروتئین' : 'Protein'}</span>
            </span>
          </div>

          <div className="w-full sm:w-auto flex items-center justify-end gap-2">
        

            <button
              type="button"
              onClick={e => {
                e.stopPropagation()
                open('marketplace')
              }}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 sm:py-2.5 rounded-2xl bg-gradient-to-r from-sky-500 via-sky-600 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-black text-xs sm:text-[13px] shadow-md shadow-sky-500/25 dark:shadow-sky-500/15 border border-sky-400/30 transition-all active:scale-95 cursor-pointer group/btn"
            >
              <span>{lang === 'fa' ? 'جزئیات مارکت' : 'Details & Market'}</span>
              <Icon
                name={lang === 'fa' ? 'chevronLeft' : 'chevronRight'}
                style={{ fontSize: 12 }}
                className="transition-transform group-hover/btn:-translate-x-0.5 rtl:group-hover/btn:-translate-x-0.5 ltr:group-hover/btn:translate-x-0.5"
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function SettingsDedicatedCoachCard({ profile, openDedicatedCoachSheet, lang }) {
  return (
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
        <div
          className="pointer-events-none absolute -top-12 -end-12 w-40 h-40 rounded-full blur-2xl opacity-60 dark:opacity-30"
          style={{
            background: 'radial-gradient(circle, #F59E0B40 0%, #D9770620 50%, transparent 80%)',
          }}
        />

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

        <div className="mt-3.5 pt-3 border-t border-amber-900/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 relative z-10">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 text-[11px] font-bold">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/80 dark:bg-black/30 backdrop-blur-sm text-amber-900 dark:text-amber-200 border border-amber-600/20 shrink-0 shadow-2xs">
              <Icon name="dumbbell" style={{ fontSize: 11 }} />
              <span>{lang === 'fa' ? 'برنامه تمرینی' : 'Workout'}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#059669] dark:text-emerald-300 border border-[#059669]/20 dark:border-emerald-400/25 shrink-0 shadow-2xs">
              <Icon name="flame" style={{ fontSize: 11 }} />
              <span>{lang === 'fa' ? 'رژیم غذایی' : 'Diet'}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#0284C7] dark:text-sky-300 border border-[#0284C7]/20 dark:border-sky-400/25 shrink-0 shadow-2xs">
              <Icon name="chat" style={{ fontSize: 11 }} />
              <span>{lang === 'fa' ? 'پشتیبانی' : 'Chat'}</span>
            </span>
          </div>

          <div className="w-full sm:w-auto flex items-center justify-end gap-2">
          

            <button
              type="button"
              onClick={e => {
                e.stopPropagation()
                openDedicatedCoachSheet()
              }}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 sm:py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-stone-950 font-black text-xs sm:text-[13px] shadow-md shadow-amber-500/25 dark:shadow-amber-500/15 border border-amber-300/40 transition-all active:scale-95 cursor-pointer group/btn"
            >
              <span>
                {profile.dedicatedCoachName
                  ? (lang === 'fa' ? 'مشاهده و تغییر مربی' : 'View / Change')
                  : (lang === 'fa' ? 'درخواست مربی اختصاصی' : 'Request Coach')}
              </span>
              <Icon
                name={lang === 'fa' ? 'chevronLeft' : 'chevronRight'}
                style={{ fontSize: 12 }}
                className="transition-transform group-hover/btn:-translate-x-0.5 rtl:group-hover/btn:-translate-x-0.5 ltr:group-hover/btn:translate-x-0.5"
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function SettingsTraineesCard({ canSeeCoachCard, ghostCoach, user, profile, open, lang }) {
  if (!canSeeCoachCard) return null

  return (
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

        <div className="mt-3.5 pt-3 border-t border-black/5 dark:border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 text-[11px] font-bold">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#059669] dark:text-emerald-300 border border-[#059669]/20 dark:border-emerald-400/25 shrink-0 shadow-2xs">
              <Icon name="personCircle" style={{ fontSize: 11 }} />
              <span>{lang === 'fa' ? 'شاگردان' : 'Trainees'}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#0284C7] dark:text-sky-300 border border-[#0284C7]/20 dark:border-sky-400/25 shrink-0 shadow-2xs">
              <Icon name="calendar" style={{ fontSize: 11 }} />
              <span>{lang === 'fa' ? 'سانس‌ها' : 'Classes'}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[#6366F1] dark:text-indigo-300 border border-[#6366F1]/20 dark:border-indigo-400/25 shrink-0 shadow-2xs">
              <Icon name="dumbbell" style={{ fontSize: 11 }} />
              <span>{lang === 'fa' ? 'برنامه شخصی' : 'Plans'}</span>
            </span>
          </div>

          <div className="w-full sm:w-auto flex items-center justify-end gap-2">
           
            <button
              type="button"
              onClick={e => {
                e.stopPropagation()
                open('trainees')
              }}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 sm:py-2.5 rounded-2xl text-white font-black text-xs sm:text-[13px] border transition-all active:scale-95 cursor-pointer group/btn ${
                ghostCoach
                  ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 hover:from-purple-700 hover:to-indigo-700 shadow-md shadow-purple-500/25 border-purple-400/30'
                  : 'bg-gradient-to-r from-emerald-500 via-teal-600 to-emerald-600 hover:from-emerald-600 hover:to-teal-700 shadow-md shadow-emerald-500/25 border-emerald-400/30'
              }`}
            >
              <span>
                {ghostCoach
                  ? (lang === 'fa' ? 'مشاهده پنل گوست' : 'Enter Ghost Hub')
                  : (lang === 'fa' ? 'ورود به پنل مربی' : 'Coach Hub')}
              </span>
              <Icon
                name={lang === 'fa' ? 'chevronLeft' : 'chevronRight'}
                style={{ fontSize: 12 }}
                className="transition-transform group-hover/btn:-translate-x-0.5 rtl:group-hover/btn:-translate-x-0.5 ltr:group-hover/btn:translate-x-0.5"
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function SettingsSubscriptionCard({ S, open, lang }) {
  const sub = effectiveSubscription(S?.subscription)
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

        <div className="mt-3.5 pt-3 border-t border-black/5 dark:border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 text-[11px] font-bold">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[var(--label-2)] border border-black/5 dark:border-white/10 shrink-0 shadow-2xs">
              <Icon name="sparkles" style={{ fontSize: 11, color: tier.color }} />
              <span>{sub.tier === 'premium' ? (lang === 'fa' ? 'پریمیوم نامحدود' : 'Premium VIP') : sub.tier === 'plus' ? (lang === 'fa' ? 'امکانات پلاس' : 'Plus Tier') : (lang === 'fa' ? 'ارتقا به پلاس' : 'Upgrade')}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/80 dark:bg-black/30 backdrop-blur-sm text-[var(--label-2)] border border-black/5 dark:border-white/10 shrink-0 shadow-2xs">
              <Icon name="checkCircle" style={{ fontSize: 11 }} />
              <span>{sub.autoRenew ? (lang === 'fa' ? 'تمدید خودکار فعال' : 'Auto-renew ON') : (lang === 'fa' ? 'تمدید دستی' : 'Manual')}</span>
            </span>
          </div>

          <div className="w-full sm:w-auto flex items-center justify-end gap-2">
            

            <button
              type="button"
              onClick={e => {
                e.stopPropagation()
                open('subscription')
              }}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 sm:py-2.5 rounded-2xl text-white font-black text-xs sm:text-[13px] border border-white/20 transition-all active:scale-95 cursor-pointer group/btn"
              style={{
                background: `linear-gradient(135deg, ${tier.color} 0%, color-mix(in srgb, ${tier.color} 80%, black) 100%)`,
                boxShadow: `0 4px 14px -2px ${tier.color}55`,
              }}
            >
              <span>{lang === 'fa' ? (sub.tier === 'basic' ? 'خرید اشتراک' : 'مدیریت اشتراک') : (sub.tier === 'basic' ? 'Upgrade' : 'Manage')}</span>
              <Icon
                name={lang === 'fa' ? 'chevronLeft' : 'chevronRight'}
                style={{ fontSize: 12 }}
                className="transition-transform group-hover/btn:-translate-x-0.5 rtl:group-hover/btn:-translate-x-0.5 ltr:group-hover/btn:translate-x-0.5"
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function SettingsReferralCard({ open, lang }) {
  return (
    <div className="mb-4">
      <div
        role="button"
        tabIndex={0}
        onClick={() => open('referral')}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open('referral') } }}
        className="w-full text-start p-4 rounded-3xl relative overflow-hidden transition-all hover:scale-[1.01] active:scale-[0.99] border border-amber-500/25 dark:border-amber-400/20 shadow-sm cursor-pointer bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-transparent dark:from-amber-500/15 dark:via-orange-500/10 dark:to-transparent"
      >
        <div className="pointer-events-none absolute -top-10 -end-10 w-36 h-36 rounded-full blur-2xl opacity-40 bg-amber-400/30" />

        <div className="flex items-center justify-between gap-3 relative z-10">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="shrink-0 p-1 rounded-2xl bg-white/70 dark:bg-black/20 backdrop-blur-xs border border-amber-500/20 shadow-xs">
              <ReferralGift3dSvg size={44} idPrefix="settingsReferralCard" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[16px] font-extrabold text-[var(--label)] truncate">
                  {lang === 'fa' ? 'دعوت از دوستان و دریافت پاداش' : 'Refer Friends & Earn Rewards'}
                </span>
                <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-900 dark:text-amber-200 shrink-0 border border-amber-500/30">
                  {lang === 'fa' ? '۲۰٪ تخفیف + توکن هدیه' : '20% OFF + Token'}
                </span>
              </div>
              <div className="text-[11.5px] text-[var(--label-2)] truncate mt-0.5 font-medium">
                {lang === 'fa'
                  ? '۲۰٪ تخفیف اولین اشتراک برای دوستان شما + توکن پاداش پلن برای شما'
                  : '20% discount on first plan for friends + reward tokens for you'}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3.5 pt-3 border-t border-amber-500/15 dark:border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 relative z-10">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 text-[11px] font-bold">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/80 dark:bg-black/30 backdrop-blur-sm text-amber-800 dark:text-amber-200 border border-amber-500/20 shrink-0 shadow-2xs">
              <Icon name="star" size={12} className="text-amber-500" />
              <span>{lang === 'fa' ? 'هر دعوت = ۱ توکن' : '1 Invite = 1 Token'}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/80 dark:bg-black/30 backdrop-blur-sm text-orange-800 dark:text-orange-200 border border-orange-500/20 shrink-0 shadow-2xs">
              <Icon name="sparkles" size={12} className="text-orange-500" />
              <span>{lang === 'fa' ? 'اشتراک رایگان' : 'Free Pass'}</span>
            </span>
          </div>

          <div className="w-full sm:w-auto flex items-center justify-end gap-2">
            

            <button
              type="button"
              onClick={e => {
                e.stopPropagation()
                open('referral')
              }}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 sm:py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-400 to-amber-500 hover:from-amber-400 hover:to-orange-300 text-stone-950 font-black text-xs sm:text-[13px] shadow-md shadow-amber-500/25 dark:shadow-amber-500/15 border border-amber-300/40 transition-all active:scale-95 cursor-pointer group/btn"
            >
              <span>{lang === 'fa' ? 'مشاهده و کپی لینک' : 'View & Share'}</span>
              <Icon
                name={lang === 'fa' ? 'chevronLeft' : 'chevronRight'}
                style={{ fontSize: 12 }}
                className="transition-transform group-hover/btn:-translate-x-0.5 rtl:group-hover/btn:-translate-x-0.5 ltr:group-hover/btn:translate-x-0.5"
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
