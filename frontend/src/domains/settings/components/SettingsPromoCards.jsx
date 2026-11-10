import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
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
  tier,
  sync,
  user,
  open,
  openComprehensiveAnalysisSheet,
  questionnaireStats,
  isQuestionnaireComplete,
  lang,
}) {
  return (
    <Section>
      <div
        role="button"
        tabIndex={0}
        onClick={() => open('account')}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open('account') } }}
        className="lrow tap sp-acct relative overflow-hidden rounded-3xl p-4.5 bg-gradient-to-br from-white via-white/95 to-sky-50/50 dark:from-[var(--surface-card)] dark:via-[var(--surface-card)] dark:to-sky-950/25 border border-sky-500/15 dark:border-sky-400/15 shadow-sm hover:shadow-md transition-all duration-300 text-start flex flex-col !items-stretch !h-auto cursor-pointer group"
        style={{ minHeight: 'unset' }}
      >
        <div
          className="pointer-events-none absolute -top-14 -end-14 w-48 h-48 rounded-full blur-2xl opacity-60 dark:opacity-30"
          style={{
            background: `radial-gradient(circle, ${tier.color}35 0%, #38BDF820 50%, transparent 80%)`,
          }}
        />

        <div className="flex items-center justify-between gap-3 w-full relative z-10">
          <div className="flex items-center min-w-0 flex-1">
            <div className="relative shrink-0">
              <div className="rounded-full cursor-pointer hover:scale-105 transition-transform">
                <CharacterAvatar
                  id={profile.avatarId || 'gym_titan'}
                  src={profile.photoUrl}
                  size={52}
                  ring={true}
                />
              </div>
            </div>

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
        </div>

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

            <p className="text-[11.5px] text-[var(--label-2)] mt-2 leading-relaxed font-medium">
              {lang === 'fa'
                ? 'آنالیز ۱۷ مرحله‌ای فیزیولوژی، ریتم خواب، پنجره کافئین و سابقه تمرین'
                : '17-step physiology, circadian sleep rhythm, caffeine window & training history'}
            </p>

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
              <div className="flex items-center gap-1.5 text-xs font-black px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 text-white shadow-xs shrink-0 group-hover/cta:from-sky-500 group-hover/cta:to-blue-500 transition-all">
                <span>
                  {questionnaireStats.completedCount > 0
                    ? (lang === 'fa' ? 'ادامه پرسشنامه' : 'Continue')
                    : (lang === 'fa' ? 'شروع پرسشنامه' : 'Start')}
                </span>
                <Icon name={lang === 'fa' ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 11 }} />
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
