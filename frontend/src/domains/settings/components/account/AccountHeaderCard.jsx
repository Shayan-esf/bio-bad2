import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CharacterAvatar } from '@domains/companion/index.js'

export default function AccountHeaderCard({
  avatarId,
  photoUrl,
  fullName,
  phone,
  completionPercent,
  isQuestionnaireComplete,
  questionnaireStats,
  onOpenAvatarPicker,
  onOpenCompletion,
  isFa = true,
}) {
  return (
    <div className="p-4 rounded-3xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 shadow-sm text-center relative overflow-hidden">
      <div className="flex flex-col items-center">
        {/* Character Avatar with interactive picker */}
        <div className="relative mb-2.5">
          <CharacterAvatar
            id={avatarId}
            src={photoUrl}
            size={80}
            interactive={true}
            onClick={onOpenAvatarPicker}
          />
          <button
            type="button"
            onClick={onOpenAvatarPicker}
            className="absolute -bottom-1 -end-1 w-6.5 h-6.5 rounded-full bg-[#0284C7] text-white flex items-center justify-center shadow-md cursor-pointer hover:scale-110 active:scale-95 transition-transform border-2 border-[var(--surface-card)]"
            title={isFa ? 'تغییر آواتار یا تصویر پروفایل' : 'Change avatar or photo'}
          >
            <Icon name="camera" style={{ fontSize: 11 }} />
          </button>
        </div>

        <div className="text-[16px] font-black text-[var(--label)]">
          {fullName || (isFa ? 'ورزشکار بیوپاد' : 'BioPad Athlete')}
        </div>
        <div className={`text-[12px] mt-0.5 ${phone ? 'text-[var(--label-3)] font-mono' : 'text-[var(--label-3)]'}`} dir={phone ? 'ltr' : undefined}>
          {phone || (isFa ? 'شماره تماس ثبت نشده' : 'No phone set')}
        </div>
      </div>

      {/* Completion Progress Bar */}
      <div className="mt-4 pt-3 border-t border-black/5 dark:border-white/5 text-start">
        <div className="flex items-center justify-between text-[11px] font-extrabold mb-1.5">
          <span className="text-[var(--label-2)]">{isFa ? 'درصد تکمیل پروفایل' : 'Profile Completion'}</span>
          <span className="text-[#0284C7]">{toPersianDigits(completionPercent)}٪</span>
        </div>
        <div className="w-full h-2 bg-black/5 dark:bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#0284C7] to-[#38BDF8] transition-all duration-300 rounded-full"
            style={{ width: `${completionPercent}%` }}
          />
        </div>
      </div>

      {/* 17-Step Body & Fitness Analysis Banner */}
      <div
        onClick={() => onOpenCompletion(isQuestionnaireComplete ? 0 : questionnaireStats.firstIncompleteStep)}
        className={`mt-3.5 p-3 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition-all ${
          isQuestionnaireComplete
            ? 'bg-[#10B981]/10 border border-[#10B981]/25 hover:bg-[#10B981]/15'
            : 'bg-gradient-to-r from-amber-400/20 via-orange-400/15 to-[#0284C7]/20 border border-amber-400/40 hover:opacity-95'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
              isQuestionnaireComplete ? 'bg-[#10B981] text-white' : 'bg-amber-400 text-stone-950 font-black'
            }`}
          >
            <Icon name={isQuestionnaireComplete ? 'check' : 'sparkles'} style={{ fontSize: 13 }} />
          </div>
          <div className="text-start min-w-0 flex-1">
            <div className="text-[12px] font-extrabold text-[var(--label)] leading-snug truncate">
              {isFa ? 'آنالیز جامع ۱۷ مرحله‌ای' : '17-Step Body Analysis'}
            </div>
            <div className="mt-1 flex items-center gap-1.5 min-w-0">
              <span
                className={`shrink-0 text-[9.5px] font-black px-1.5 py-0.5 rounded-md whitespace-nowrap ${
                  isQuestionnaireComplete
                    ? 'bg-[#10B981]/20 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-400 text-stone-950'
                }`}
              >
                {isQuestionnaireComplete
                  ? (isFa ? '۱۰۰٪' : '100%')
                  : (isFa ? `+۳۰٪ · ${toPersianDigits(questionnaireStats.completedCount)}/۱۷` : `+30% · ${questionnaireStats.completedCount}/17`)}
              </span>
              <span className="text-[10px] text-[var(--label-3)] leading-relaxed truncate">
                {isQuestionnaireComplete
                  ? (isFa ? 'پرونده بیومتریک، عضلات، چالش‌ها، خواب و ریکاوری ثبت شده' : 'Biometrics, muscles, sleep & recovery recorded')
                  : questionnaireStats.completedCount > 0
                  ? (isFa ? `${toPersianDigits(questionnaireStats.remainingCount)} سوال باقی‌مانده (ادامه از مرحله ${toPersianDigits(questionnaireStats.firstIncompleteStep + 1)})` : `${questionnaireStats.remainingCount} questions remaining (step ${questionnaireStats.firstIncompleteStep + 1})`)
                  : (isFa ? 'چالش‌ها، عضلات تمرکز، خواب، قد، وزن هدف و تجهیزات' : 'Challenges, muscle focus, sleep, target weight & equipment')}
              </span>
            </div>
          </div>
        </div>

        <span
          className={`text-[11px] font-extrabold shrink-0 flex items-center gap-1 ${
            isQuestionnaireComplete ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'
          }`}
        >
          <span>
            {isQuestionnaireComplete
              ? (isFa ? 'ویرایش آنالیز' : 'Edit')
              : questionnaireStats.completedCount > 0
              ? (isFa ? 'ادامه آنالیز' : 'Continue')
              : (isFa ? 'شروع آنالیز' : 'Start')}
          </span>
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 10 }} />
        </span>
      </div>
    </div>
  )
}
