import React, { useState } from 'react'
import Icon from '../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import {
  profileOf,
  withProfileUpdated,
  calculateBMI,
  calculateProfileCompletion,
  FITNESS_GOALS,
  BLOOD_TYPES,
  SPECIALTY_OPTIONS,
  SPECIALTY_SPORTS,
} from '../../lib/profile/profile-model.js'
import ProfileCompletionSheet from './ProfileCompletionSheet.jsx'
import OnboardingQuestionnaireView from '../auth/OnboardingQuestionnaireView.jsx'
import ComprehensiveBodyAnalysisSheet from './ComprehensiveBodyAnalysisSheet.jsx'
import { CharacterAvatar, AvatarPickerSheet, AVATAR_CHARACTERS } from '../../lib/profile/avatar-bank.jsx'
import { useUI } from '../../store/ui/useUI.js'
import { useStore } from '../../store/core/useStore.js'

/**
 * Account Info & Biometrics Management Sheet
 * Direct replica of Delband account_info_screen.dart
 */
export default function AccountInfoSheet({ S, update, toast, close, isFa = true }) {
  const user = useStore(s => s.user)
  const currentProfile = profileOf(S, user)

  // Local state for interactive editing
  const [fullName, setFullName] = useState(currentProfile.fullName || '')
  const [phone, setPhone] = useState(currentProfile.phone || '')
  const [email, setEmail] = useState(currentProfile.email || '')
  const [birthDate, setBirthDate] = useState(currentProfile.birthDate || '')
  const [gender, setGender] = useState(currentProfile.gender || 'male')
  const [heightCm, setHeightCm] = useState(currentProfile.heightCm || '')
  const [weightKg, setWeightKg] = useState(currentProfile.weightKg || '')
  const [bloodType, setBloodType] = useState(currentProfile.bloodType || '')
  const [goal, setGoal] = useState(currentProfile.goal || '')

  // Onboarding intake attributes
  const [specialty, setSpecialty] = useState(currentProfile.specialty || '')
  const [specialtyOther, setSpecialtyOther] = useState(currentProfile.specialtyOther || '')
  const [sports, setSports] = useState(Array.isArray(currentProfile.sports) ? currentProfile.sports : [])
  const [experienceYears, setExperienceYears] = useState(
    currentProfile.experienceYears !== null && currentProfile.experienceYears !== undefined
      ? String(currentProfile.experienceYears)
      : ''
  )
  const [country, setCountry] = useState(currentProfile.country || 'ایران')
  const [city, setCity] = useState(currentProfile.city || '')
  const [avatarId, setAvatarId] = useState(currentProfile.avatarId || 'gym_titan')

  const [activeDialog, setActiveDialog] = useState(null) // 'height' | 'weight' | 'blood' | 'goal' | 'gender'

  const bmiInfo = calculateBMI(heightCm, weightKg)
  const completionPercent = calculateProfileCompletion({
    fullName,
    phone,
    email,
    birthDate,
    gender,
    heightCm,
    weightKg,
    bloodType,
    goal,
    deepProfileDone: currentProfile.deepProfileDone,
  })

  // Open the Questionnaire flow
  const handleOpenCompletion = () => {
    useUI.getState().openSheet(completionClose => (
      <ProfileCompletionSheet
        S={S}
        update={update}
        toast={toast}
        close={() => {
          completionClose()
        }}
        isFa={isFa}
      />
    ))
  }

  // Open the Onboarding Intake Questionnaire (3 steps)
  const handleOpenOnboarding = () => {
    useUI.getState().openSheet(onboardingClose => (
      <OnboardingQuestionnaireView
        isSheet={true}
        close={onboardingClose}
        onComplete={() => {
          onboardingClose()
        }}
        onSkip={() => {
          onboardingClose()
        }}
      />
    ))
  }

  // Open the Comprehensive 18-step Body & Fitness Analysis Sheet
  const handleOpenComprehensiveAnalysis = (startStep = 0) => {
    useUI.getState().openSheet(analysisClose => (
      <ComprehensiveBodyAnalysisSheet
        S={S}
        update={update}
        toast={toast}
        close={analysisClose}
        isFa={isFa}
        startAtStep={startStep}
      />
    ))
  }

  // Save all profile changes
  const handleSave = () => {
    const expNum = parseInt(experienceYears, 10)
    const updates = {
      fullName: String(fullName).trim(),
      phone: String(phone).trim(),
      email: String(email).trim(),
      birthDate: String(birthDate).trim(),
      gender,
      heightCm: Number(heightCm) || null,
      weightKg: Number(weightKg) || null,
      bloodType,
      goal,
      specialty,
      specialtyOther: specialty === 'other' ? specialtyOther.trim() : '',
      sports,
      experienceYears: Number.isFinite(expNum) && expNum >= 0 ? expNum : 0,
      country: country.trim() || 'ایران',
      city: city.trim(),
      avatarId: avatarId || 'gym_titan',
    }

    update(s => {
      const next = withProfileUpdated(s, updates)
      Object.assign(s, next)
    })

    if (toast) {
      toast(isFa ? 'اطلاعات حساب و مشخصات بدنی با موفقیت ذخیره شد.' : 'Account info & biometrics saved successfully.')
    }
    close()
  }

  return (
    <div className="w-full max-w-[500px] mx-auto p-5 text-start select-none flex flex-col max-h-[85vh]">
      {/* 1. Modal Top Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-black/5 dark:border-white/10 mb-4">
        <div>
          <h2 className="text-[16px] font-black text-[var(--label)] leading-tight">
            {isFa ? 'اطلاعات حساب و بیومتریک' : 'Account Info & Biometrics'}
          </h2>
          <div className="text-[11px] text-[var(--label-3)] mt-0.5">
            {isFa ? 'مشخصات هویتی، سلامت پایه و اهداف ورزشی' : 'Identity, base health metrics & fitness goals'}
          </div>
        </div>

        <button
          type="button"
          onClick={close}
          className="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-2)] hover:bg-[var(--surface-3)] transition-colors cursor-pointer"
        >
          ✕
        </button>
      </div>

      {/* 2. Scrollable Content Body */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-4">
        {/* Header Identity Card with Avatar & Completion Bar */}
        <div className="p-4 rounded-3xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 shadow-sm text-center relative overflow-hidden">
          <div className="flex flex-col items-center">
            {/* Character Avatar with interactive bank picker */}
            <div className="relative mb-2.5">
              <CharacterAvatar
                id={avatarId}
                size={82}
                interactive={true}
                onClick={() => {
                  useUI.getState().openSheet(pickerClose => (
                    <AvatarPickerSheet
                      selectedId={avatarId}
                      onSelect={newId => {
                        setAvatarId(newId)
                        update(s => {
                          const next = withProfileUpdated(s, { avatarId: newId })
                          Object.assign(s, next)
                        })
                      }}
                      close={pickerClose}
                      isFa={isFa}
                    />
                  ))
                }}
              />
              <button
                type="button"
                onClick={() => {
                  useUI.getState().openSheet(pickerClose => (
                    <AvatarPickerSheet
                      selectedId={avatarId}
                      onSelect={newId => {
                        setAvatarId(newId)
                        update(s => {
                          const next = withProfileUpdated(s, { avatarId: newId })
                          Object.assign(s, next)
                        })
                      }}
                      close={pickerClose}
                      isFa={isFa}
                    />
                  ))
                }}
                className="absolute -bottom-1 -end-1 w-6.5 h-6.5 rounded-full bg-[#0284C7] text-white flex items-center justify-center shadow-md cursor-pointer hover:scale-110 active:scale-95 transition-transform border-2 border-[var(--surface-card)]"
                title="تغییر کاراکتر ورزشی"
              >
                <Icon name="sparkles" style={{ fontSize: 11 }} />
              </button>
            </div>

            <div className="text-[16px] font-extrabold text-[var(--label)]">
              {fullName || (user?.name) || (isFa ? 'کاربر بیوپاد' : 'BioPad Athlete')}
            </div>
            <div className="text-[12px] text-[var(--label-3)] font-mono mt-0.5" dir="ltr">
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

          {/* «بهتر بشناسیمت» Callout Strip */}
          <div
            onClick={handleOpenCompletion}
            className={`mt-3.5 p-3 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition-all ${
              currentProfile.deepProfileDone
                ? 'bg-[#10B981]/10 border border-[#10B981]/25 hover:bg-[#10B981]/15'
                : 'bg-gradient-to-r from-[#0284C7]/15 to-[#38BDF8]/15 border border-[#0284C7]/30 hover:opacity-95'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                  currentProfile.deepProfileDone ? 'bg-[#10B981] text-white' : 'bg-[#0284C7] text-white'
                }`}
              >
                <Icon name={currentProfile.deepProfileDone ? 'check' : 'sparkles'} style={{ fontSize: 13 }} />
              </div>
              <div className="text-start min-w-0">
                <div className="text-[12px] font-extrabold text-[var(--label)] leading-snug truncate">
                  {currentProfile.deepProfileDone
                    ? (isFa ? 'شناخت اولیه‌ات کامل شد' : 'Initial Profile Completed')
                    : (isFa ? 'بهتر بشناسیمت (+۳۰٪ امتیاز)' : 'Get to Know You (+30%)')}
                </div>
                <div className="text-[10px] text-[var(--label-3)] leading-relaxed truncate">
                  {currentProfile.deepProfileDone
                    ? (isFa ? 'پاسخ‌هایت برای تنظیم ریکاوری و کافئین ثبت شده‌اند' : 'Recorded for recovery & caffeine tuning')
                    : (isFa ? '۵ سوال کوتاه برای شخصی‌سازی تمرین و خواب' : '5 quick questions to personalize training & sleep')}
                </div>
              </div>
            </div>

            <span className="text-[11px] font-extrabold text-[#0284C7] shrink-0 flex items-center gap-1">
              <span>{currentProfile.deepProfileDone ? (isFa ? 'ویرایش' : 'Edit') : (isFa ? 'شروع' : 'Start')}</span>
              <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 10 }} />
            </span>
          </div>

          {/* «آنالیز جامع ۱۸ مرحله‌ای بدن و تمرین» Banner */}
          <div
            onClick={() => handleOpenComprehensiveAnalysis(0)}
            className={`mt-2.5 p-3 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition-all ${
              currentProfile.fullAnalysisDone
                ? 'bg-amber-400/10 border border-amber-400/30 hover:bg-amber-400/15'
                : 'bg-gradient-to-r from-amber-400/15 via-orange-400/15 to-[#0284C7]/15 border border-amber-400/40 hover:opacity-95'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                  currentProfile.fullAnalysisDone ? 'bg-amber-500 text-stone-950 font-black' : 'bg-amber-400 text-stone-950 font-black'
                }`}
              >
                <Icon name={currentProfile.fullAnalysisDone ? 'check' : 'figureStrength'} style={{ fontSize: 13 }} />
              </div>
              <div className="text-start min-w-0">
                <div className="text-[12px] font-extrabold text-[var(--label)] leading-snug flex items-center gap-1.5 truncate">
                  <span>{isFa ? 'آنالیز جامع ۱۸ مرحله‌ای بدن و تمرین' : 'Comprehensive 18-Step Analysis'}</span>
                  <span className="text-[9.5px] font-black px-1.5 py-0.2 rounded-md bg-amber-400 text-stone-950">
                    {isFa ? '۱۸ مرحله' : '18 Steps'}
                  </span>
                </div>
                <div className="text-[10px] text-[var(--label-3)] leading-relaxed truncate">
                  {currentProfile.fullAnalysisDone
                    ? (isFa ? 'پرونده کامل بیومتریک، عضلات هدف و آسیب‌ها ثبت شده' : 'Full biometrics, target muscles & injuries recorded')
                    : (isFa ? 'آنالیز چالش، عضلات تمرکز، آسیب‌ها، قد، وزن هدف و تجهیزات' : 'Challenges, muscle focus, injuries, target weight & equipment')}
                </div>
              </div>
            </div>

            <span className="text-[11px] font-extrabold text-amber-500 shrink-0 flex items-center gap-1">
              <span>{currentProfile.fullAnalysisDone ? (isFa ? 'مشاهده/ویرایش' : 'View/Edit') : (isFa ? 'شروع آنالیز' : 'Start Analysis')}</span>
              <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 10 }} />
            </span>
          </div>
        </div>

        {/* Section 1: اطلاعات پایه (Base Information) */}
        <div>
          <div className="text-[11.5px] font-extrabold text-[var(--label-3)] mb-2 px-1">
            {isFa ? 'اطلاعات هویتی و ارتباطی' : 'Identity & Contact'}
          </div>
          <div className="rounded-2xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 divide-y divide-[var(--sep)] shadow-sm overflow-hidden">
            {/* Full Name */}
            <div className="p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Icon name="person" style={{ fontSize: 16, color: '#0284C7' }} />
                <span className="text-[12.5px] font-bold text-[var(--label)]">{isFa ? 'نام و نام خانوادگی' : 'Full Name'}</span>
              </div>
              <input
                type="text"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder={isFa ? 'نام شما' : 'Your Name'}
                className="text-end text-[12.5px] font-bold text-[var(--label)] bg-transparent border-0 focus:outline-none max-w-[170px]"
              />
            </div>

            {/* Phone */}
            <div className="p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Icon name="phone" style={{ fontSize: 16, color: '#0284C7' }} />
                <span className="text-[12.5px] font-bold text-[var(--label)]">{isFa ? 'شماره همراه' : 'Phone'}</span>
              </div>
              <input
                type="text"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                dir="ltr"
                className="text-end text-[12.5px] font-mono font-bold text-[var(--label)] bg-transparent border-0 focus:outline-none max-w-[150px]"
              />
            </div>

            {/* Email */}
            <div className="p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Icon name="mail" style={{ fontSize: 16, color: '#0284C7' }} />
                <span className="text-[12.5px] font-bold text-[var(--label)]">{isFa ? 'ایمیل' : 'Email'}</span>
              </div>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                dir="ltr"
                className="text-end text-[12px] font-mono font-bold text-[var(--label)] bg-transparent border-0 focus:outline-none max-w-[170px]"
              />
            </div>

            {/* Birth Date */}
            <div className="p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Icon name="calendar" style={{ fontSize: 16, color: '#0284C7' }} />
                <span className="text-[12.5px] font-bold text-[var(--label)]">{isFa ? 'تاریخ تولد' : 'Birth Date'}</span>
              </div>
              <input
                type="text"
                value={birthDate}
                onChange={e => setBirthDate(e.target.value)}
                className="text-end text-[12.5px] font-mono font-bold text-[var(--label)] bg-transparent border-0 focus:outline-none max-w-[130px]"
              />
            </div>

            {/* Gender */}
            <div className="p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Icon name="figureStrength" style={{ fontSize: 16, color: '#0284C7' }} />
                <span className="text-[12.5px] font-bold text-[var(--label)]">{isFa ? 'جنسیت' : 'Gender'}</span>
              </div>
              <div className="flex items-center gap-1 bg-[var(--surface-2)] p-0.5 rounded-xl">
                <button
                  type="button"
                  onClick={() => setGender('male')}
                  className={`px-3 py-1 rounded-lg text-[11.5px] font-extrabold transition-all cursor-pointer ${
                    gender === 'male' ? 'bg-[#0284C7] text-white shadow-sm' : 'text-[var(--label-2)]'
                  }`}
                >
                  {isFa ? 'آقا' : 'Male'}
                </button>
                <button
                  type="button"
                  onClick={() => setGender('female')}
                  className={`px-3 py-1 rounded-lg text-[11.5px] font-extrabold transition-all cursor-pointer ${
                    gender === 'female' ? 'bg-[#0284C7] text-white shadow-sm' : 'text-[var(--label-2)]'
                  }`}
                >
                  {isFa ? 'خانم' : 'Female'}
                </button>
              </div>
            </div>

            {/* Country & City */}
            <div className="p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Icon name="globe" style={{ fontSize: 16, color: '#0284C7' }} />
                <span className="text-[12.5px] font-bold text-[var(--label)]">{isFa ? 'کشور و شهر' : 'Country & City'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={city}
                  onChange={e => setCity(e.target.value)}
                  placeholder={isFa ? 'شهر' : 'City'}
                  className="text-end text-[12px] font-bold text-[var(--label)] bg-[var(--surface-2)] px-2 py-1 rounded-lg border-0 focus:outline-none max-w-[90px]"
                />
                <span className="text-[11px] text-[var(--label-3)]">/</span>
                <input
                  type="text"
                  value={country}
                  onChange={e => setCountry(e.target.value)}
                  placeholder={isFa ? 'کشور' : 'Country'}
                  className="text-end text-[12px] font-bold text-[var(--label)] bg-[var(--surface-2)] px-2 py-1 rounded-lg border-0 focus:outline-none max-w-[70px]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section: تخصص و رشته‌های ورزشی (Onboarding Intake Data) */}
        <div>
          <div className="flex items-center justify-between mb-2 px-1">
            <div className="text-[11.5px] font-extrabold text-[var(--label-3)]">
              {isFa ? 'تخصص و رشته‌های ورزشی' : 'Specialty & Sports'}
            </div>
            <button
              type="button"
              onClick={handleOpenOnboarding}
              className="text-[11px] font-extrabold text-[#0284C7] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Icon name="sparkles" style={{ fontSize: 11 }} />
              <span>{isFa ? 'ویرایش در پرسش‌نامه' : 'Edit in Questionnaire'}</span>
            </button>
          </div>

          <div className="rounded-2xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 divide-y divide-[var(--sep)] shadow-sm overflow-hidden">
            {/* Specialty Field */}
            <div className="p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Icon name="dumbbell" style={{ fontSize: 16, color: '#0284C7' }} />
                <span className="text-[12.5px] font-bold text-[var(--label)]">{isFa ? 'تخصص اصلی' : 'Main Specialty'}</span>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={specialty}
                  onChange={e => setSpecialty(e.target.value)}
                  className="text-[12px] font-bold text-[#0284C7] bg-[var(--surface-2)] px-2.5 py-1 rounded-xl border border-black/5 dark:border-white/5 focus:outline-none cursor-pointer"
                >
                  <option value="">{isFa ? 'انتخاب نشده' : 'Not set'}</option>
                  {SPECIALTY_OPTIONS.map(opt => (
                    <option key={opt.id} value={opt.id}>
                      {opt.labelFa}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Experience Years */}
            <div className="p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Icon name="trophy" style={{ fontSize: 16, color: '#0284C7' }} />
                <span className="text-[12.5px] font-bold text-[var(--label)]">{isFa ? 'سابقه فعالیت (سال)' : 'Experience (Years)'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min="0"
                  max="60"
                  value={experienceYears}
                  onChange={e => setExperienceYears(e.target.value)}
                  placeholder="۳"
                  className="w-16 text-center text-[13px] font-mono font-black text-[var(--label)] bg-[var(--surface-2)] py-1 rounded-lg border-0 focus:outline-none"
                />
                <span className="text-[11px] font-bold text-[var(--label-3)]">{isFa ? 'سال' : 'years'}</span>
              </div>
            </div>

            {/* Sports Chips */}
            <div className="p-3.5 space-y-2">
              <div className="flex items-center justify-between text-[11.5px] font-extrabold text-[var(--label-2)]">
                <span>{isFa ? 'رشته‌های ورزشی تخصصی' : 'Specialty Sports'}</span>
                <span className="text-[#0284C7]">{toPersianDigits(sports.length)} ورزش</span>
              </div>

              {sports.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {sports.map(s => (
                    <span
                      key={s}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#0284C7]/10 dark:bg-[#0284C7]/20 text-[#0284C7] border border-[#0284C7]/20"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="text-[11px] text-[var(--label-3)]">
                  {isFa ? 'هیچ ورزشی ثبت نشده است.' : 'No sports selected yet.'}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Section 2: مشخصات بدنی و بیومتریک (Physical Metrics & BMI) */}
        <div>
          <div className="text-[11.5px] font-extrabold text-[var(--label-3)] mb-2 px-1">
            {isFa ? 'مشخصات بدنی و فیزیولوژیک' : 'Physical & Physiological Metrics'}
          </div>
          <div className="rounded-2xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 divide-y divide-[var(--sep)] shadow-sm overflow-hidden">
            {/* Height */}
            <div className="p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Icon name="ruler" style={{ fontSize: 16, color: '#0284C7' }} />
                <div>
                  <div className="text-[12.5px] font-bold text-[var(--label)]">{isFa ? 'قد' : 'Height'}</div>
                  <div className="text-[10px] text-[var(--label-3)]">{isFa ? 'برای محاسبه BMI و کالری پایه' : 'For BMI & BMR'}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="50"
                  max="250"
                  placeholder="175"
                  value={heightCm}
                  onChange={e => setHeightCm(e.target.value)}
                  className="w-16 text-center text-[14px] font-black bg-[var(--surface-2)] text-[var(--label)] rounded-xl py-1 border border-black/5 dark:border-white/5"
                />
                <span className="text-[11px] font-bold text-[var(--label-3)]">{isFa ? 'cm' : 'cm'}</span>
              </div>
            </div>

            {/* Weight */}
            <div className="p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Icon name="scale" style={{ fontSize: 16, color: '#0284C7' }} />
                <div>
                  <div className="text-[12.5px] font-bold text-[var(--label)]">{isFa ? 'وزن کنونی' : 'Current Weight'}</div>
                  <div className="text-[10px] text-[var(--label-3)]">{isFa ? 'هدف پروتئین و آب مصرفی' : 'For Protein & Hydration'}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="30"
                  max="250"
                  placeholder="70"
                  value={weightKg}
                  onChange={e => setWeightKg(e.target.value)}
                  className="w-16 text-center text-[14px] font-black bg-[var(--surface-2)] text-[var(--label)] rounded-xl py-1 border border-black/5 dark:border-white/5"
                />
                <span className="text-[11px] font-bold text-[var(--label-3)]">{isFa ? 'kg' : 'kg'}</span>
              </div>
            </div>

            {/* Blood Type */}
            <div className="p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Icon name="drop" style={{ fontSize: 16, color: '#EF4444' }} />
                <div>
                  <div className="text-[12.5px] font-bold text-[var(--label)]">{isFa ? 'گروه خونی' : 'Blood Type'}</div>
                  <div className="text-[10px] text-[var(--label-3)]">{isFa ? 'در کارت اضطراری سلامت' : 'In Emergency Card'}</div>
                </div>
              </div>
              <select
                value={bloodType}
                onChange={e => setBloodType(e.target.value)}
                className="bg-[var(--surface-2)] text-[var(--label)] text-[12px] font-black rounded-xl px-2.5 py-1 border border-black/5 dark:border-white/5 cursor-pointer"
              >
                <option value="">{isFa ? 'انتخاب کنید' : 'Select'}</option>
                {BLOOD_TYPES.map(bt => (
                  <option key={bt} value={bt}>
                    {bt}
                  </option>
                ))}
              </select>
            </div>

            {/* Real-time Calculated BMI Row */}
            <div className="p-3.5 flex items-center justify-between gap-3 bg-[var(--surface-2)]/30">
              <div className="flex items-center gap-2.5">
                <Icon name="chart" style={{ fontSize: 16, color: bmiInfo.color }} />
                <div>
                  <div className="text-[12.5px] font-extrabold text-[var(--label)]">
                    {isFa ? 'شاخص توده بدنی (BMI)' : 'Body Mass Index'}
                  </div>
                  <div className="text-[10.5px] font-bold mt-0.5" style={{ color: bmiInfo.color }}>
                    {isFa ? bmiInfo.labelFa : bmiInfo.labelEn}
                  </div>
                </div>
              </div>
              <div className="text-[16px] font-black" style={{ color: bmiInfo.color }}>
                {toPersianDigits(bmiInfo.bmi)}
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: هدف اصلی تندرستی (Fitness Goal) */}
        <div>
          <div className="text-[11.5px] font-extrabold text-[var(--label-3)] mb-2 px-1">
            {isFa ? 'هدف اصلی ورزشی' : 'Primary Fitness Goal'}
          </div>
          <div className="rounded-2xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 p-3 shadow-sm space-y-1.5">
            {FITNESS_GOALS.map(fg => {
              const selected = goal === fg.id
              return (
                <div
                  key={fg.id}
                  onClick={() => setGoal(fg.id)}
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                    selected
                      ? 'bg-[#E0F2FE]/50 dark:bg-[#0284C7]/20 border-[#0284C7] ring-1 ring-[#0284C7]'
                      : 'border-transparent hover:bg-[var(--surface-2)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon name={fg.icon} style={{ fontSize: 15, color: selected ? '#0284C7' : 'var(--label-2)' }} />
                    <span className="text-[12px] font-bold text-[var(--label)]">
                      {isFa ? fg.labelFa : fg.labelEn}
                    </span>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      selected ? 'border-[#0284C7] bg-[#0284C7]' : 'border-black/20 dark:border-white/20'
                    }`}
                  >
                    {selected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <p className="text-[11px] text-[var(--label-3)] leading-relaxed text-center px-2 pt-1 pb-2">
          {isFa
            ? 'این داده‌ها به صورت امن روی دستگاه شما ذخیره شده و فقط برای شخصی‌سازی محاسبات آب، کافئین، تغذیه و پیشرفت استفاده می‌شوند.'
            : 'Your data is securely stored on this device to personalize hydration, caffeine, nutrition and training progress.'}
        </p>
      </div>

      {/* 3. Bottom Save Action Bar */}
      <div className="pt-3 mt-3 border-t border-black/5 dark:border-white/10 flex items-center justify-between gap-3 shrink-0">
        <button
          type="button"
          onClick={close}
          className="px-4 py-2.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[12.5px] font-extrabold text-[var(--label-2)] transition-colors cursor-pointer"
        >
          {isFa ? 'انصراف' : 'Cancel'}
        </button>

        <button
          type="button"
          onClick={handleSave}
          className="px-7 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-[13px] font-extrabold shadow-md transition-all cursor-pointer flex items-center gap-2"
        >
          <Icon name="check" style={{ fontSize: 13 }} />
          <span>{isFa ? 'ذخیره مشخصات' : 'Save Profile'}</span>
        </button>
      </div>
    </div>
  )
}
