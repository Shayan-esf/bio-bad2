import React from 'react'
import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CharacterAvatar } from '@domains/companion/index.js'
import { FITNESS_GOALS, BLOOD_TYPES } from '@shared/lib/profile/profile-model.js'
import { toNumber } from '@shared/lib/validation/fields.js'
import { HeightPickerField } from '@shared/ui/pickers/HeightStadiometerRuler.jsx'
import { WorkoutLocationPicker } from '@domains/exercises/index.js'

// What is wrong with the box above it, said while the person is still in it rather than after
// the save they were about to make.
const FieldError = ({ msg }) => (msg ? <p className="text-[10px] font-bold text-rose-500 mt-1">{msg}</p> : null)

export default function QuestionnaireStepPersonalInfo({
  selectedCharacter,
  setShowAvatarPickerModal,
  errors = {},
  firstName,
  setFirstName,
  lastName,
  setLastName,
  experienceYears,
  setExperienceYears,
  country,
  setCountry,
  city,
  setCity,
  gender,
  setGender,
  birthDate,
  setBirthDate,
  heightCm,
  setHeightCm,
  weightKg,
  setWeightKg,
  bmiInfo,
  bmrValue,
  bloodType,
  setBloodType,
  goal,
  setGoal,
  workoutDaysPerWeek,
  setWorkoutDaysPerWeek,
  workoutLocation,
  setWorkoutLocation,
  availableEquipment,
  setAvailableEquipment,
  createPlan = false,
  autoAssignRoutines,
  setAutoAssignRoutines,
}) {
  return (
    <motion.div
      key="step-3"
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 16 }}
      transition={{ duration: 0.25 }}
      className="space-y-4"
    >
      <div>
        <h1 className="text-[20px] font-black text-[var(--label)] leading-snug">
          اطلاعات شخصی و بیومتریک
        </h1>
        <p className="text-[12px] text-[var(--label-3)] mt-1 leading-relaxed">
          کاراکتر، شاخص‌های آناتومیک و اهداف خود را مشخص کنید تا برنامه اختصاصی آماده شود.
        </p>
      </div>

      {/* 1. Character Avatar Hero Selector */}
      <div className="p-3.5 rounded-3xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-black text-[var(--label)] flex items-center gap-1.5">
            <Icon name="sparkles" style={{ fontSize: 12 }} className="text-amber-500" />
            <span>بانک کاراکترهای ورزشی بیوپاد</span>
          </span>
          <button
            type="button"
            onClick={() => setShowAvatarPickerModal(true)}
            className="text-[11px] font-extrabold text-[#0284C7] hover:underline cursor-pointer"
          >
            مشاهده همه (۱۶ کاراکتر)
          </button>
        </div>

        {/* Selected Character Preview Banner */}
        <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
          <CharacterAvatar
            id={selectedCharacter.id}
            size={64}
            interactive={true}
            onClick={() => setShowAvatarPickerModal(true)}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-[14px] font-black text-[var(--label)]">
                {selectedCharacter.nameFa}
              </span>
              <span className="text-[10px] font-mono text-[var(--label-3)]" dir="ltr">
                {selectedCharacter.nameEn}
              </span>
            </div>
            <p className="text-[11px] text-[var(--label-2)] mt-0.5 line-clamp-1">
              {selectedCharacter.descFa}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAvatarPickerModal(true)}
            className="px-3 py-1.5 rounded-xl bg-[#0284C7]/10 text-[#0284C7] text-[11px] font-black hover:bg-[#0284C7]/20 transition-colors cursor-pointer shrink-0"
          >
            تغییر
          </button>
        </div>
      </div>

      {/* 2. Basic Identity Inputs (نام، سابقه، شهر، سن، جنسیت) */}
      <div className="p-3.5 rounded-3xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 shadow-sm space-y-3">
        <span className="text-[12px] font-black text-[var(--label)] flex items-center gap-1.5">
          <Icon name="person" style={{ fontSize: 13 }} className="text-[#0284C7]" />
          <span>هویت فردی و پیشینه ورزشی</span>
        </span>

        {/* Row: First Name & Last Name */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-extrabold text-[var(--label-3)] mb-1">
              نام
            </label>
            <input
              type="text"
              value={firstName}
              onChange={e => setFirstName(e.target.value)}
              placeholder="نام خود را وارد کنید"
              maxLength={30}
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] text-[12.5px] font-bold text-[var(--label)] border border-transparent focus:border-[#0284C7] focus:outline-none"
            />
            <FieldError msg={errors.firstName} />
          </div>
          <div>
            <label className="block text-[11px] font-extrabold text-[var(--label-3)] mb-1">
              نام خانوادگی
            </label>
            <input
              type="text"
              value={lastName}
              onChange={e => setLastName(e.target.value)}
              placeholder="نام خانوادگی"
              maxLength={30}
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] text-[12.5px] font-bold text-[var(--label)] border border-transparent focus:border-[#0284C7] focus:outline-none"
            />
            <FieldError msg={errors.lastName} />
          </div>
        </div>

        {/* Row: Experience in Years */}
        <div className="p-3 sm:p-3.5 flex items-center justify-between gap-3">
          <div>
            <span className="text-[12.5px] font-bold text-[var(--label)] block">
              سابقه تجربه به سال
            </span>
            <span className="text-[10.5px] text-[var(--label-3)]">
              مدت زمان فعالیت یا تمرین حرفه‌ای
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setExperienceYears(y => String(Math.max(0, toNumber(y) - 1)))}
              className="w-8 h-8 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] flex items-center justify-center font-bold text-sm cursor-pointer"
            >
              -
            </button>
            <div className="w-16 text-center">
              <input
                type="number"
                min="0"
                max="60"
                value={experienceYears}
                onChange={e => setExperienceYears(e.target.value)}
                className="w-full text-center text-[13px] font-mono font-black text-[#0284C7] bg-[var(--surface-2)] py-1.5 rounded-lg border-0 focus:outline-none"
              />
              <FieldError msg={errors.experienceYears} />
            </div>
            <button
              type="button"
              onClick={() => setExperienceYears(y => String(Math.min(60, toNumber(y) + 1)))}
              className="w-8 h-8 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] flex items-center justify-center font-bold text-sm cursor-pointer"
            >
              +
            </button>
          </div>
        </div>

        {/* Row: Country & City */}
        <div className="p-3 sm:p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-extrabold text-[var(--label-3)] mb-1">
              <span>کشور</span>
              <span className="text-[9.5px] font-normal text-[var(--label-3)] mr-1">(اختیاری)</span>
            </label>
            <input
              type="text"
              value={country}
              onChange={e => setCountry(e.target.value)}
              placeholder="ایران"
              maxLength={40}
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] text-[12.5px] font-bold text-[var(--label)] border border-transparent focus:border-[#0284C7] focus:outline-none"
            />
            <FieldError msg={errors.country} />
          </div>
          <div>
            <label className="block text-[11px] font-extrabold text-[var(--label-3)] mb-1">
              <span>شهر</span>
              <span className="text-[9.5px] font-normal text-[var(--label-3)] mr-1">(اختیاری)</span>
            </label>
            <input
              type="text"
              value={city}
              onChange={e => setCity(e.target.value)}
              placeholder="مثال: تهران، مشهد، شیراز..."
              maxLength={40}
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] text-[12.5px] font-bold text-[var(--label)] border border-transparent focus:border-[#0284C7] focus:outline-none"
            />
            <FieldError msg={errors.city} />
          </div>
        </div>

        {/* Row: Gender */}
        <div className="p-3 sm:p-3.5 flex items-center justify-between gap-3">
          <div>
            <span className="text-[12.5px] font-bold text-[var(--label)] block">
              جنسیت
            </span>
            <span className="text-[10.5px] text-[var(--label-3)]">
              تنظیم الگوهای متابولیک و فیزیولوژیک
            </span>
          </div>
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--surface-2)]">
            <button
              type="button"
              onClick={() => setGender('male')}
              className={`px-3 py-1.5 rounded-lg text-[11.5px] font-extrabold transition-all cursor-pointer ${
                gender === 'male'
                  ? 'bg-[#0284C7] text-white shadow-xs'
                  : 'text-[var(--label-3)] hover:text-[var(--label)]'
              }`}
            >
              آقا
            </button>
            <button
              type="button"
              onClick={() => setGender('female')}
              className={`px-3 py-1.5 rounded-lg text-[11.5px] font-extrabold transition-all cursor-pointer ${
                gender === 'female'
                  ? 'bg-rose-500 text-white shadow-xs'
                  : 'text-[var(--label-3)] hover:text-[var(--label)]'
              }`}
            >
              خانم
            </button>
          </div>
        </div>

        {/* Row: Birth Date */}
        <div className="p-3 sm:p-3.5 flex items-center justify-between gap-3">
          <div>
            <span className="text-[12.5px] font-bold text-[var(--label)] block">
              تاریخ تولد
            </span>
            <span className="text-[10.5px] text-[var(--label-3)]">
              فرمت استاندارد (مثال: 1375/04/12 یا 1996-07-02)
            </span>
          </div>
          <div className="w-36">
            <input
              type="text"
              value={birthDate}
              onChange={e => setBirthDate(e.target.value)}
              placeholder="1375/01/01"
              maxLength={10}
              dir="ltr"
              className="w-full text-center text-[12.5px] font-mono font-bold text-[var(--label)] bg-[var(--surface-2)] py-1.5 px-2 rounded-xl border border-transparent focus:border-[#0284C7] focus:outline-none"
            />
            <FieldError msg={errors.birthDate} />
          </div>
        </div>
      </div>

      {/* 3. Biometrics & Instant Calculations (قد، وزن، BMI، BMR) */}
      <div className="p-3.5 rounded-3xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 shadow-sm space-y-3">
        <span className="text-[12px] font-black text-[var(--label)] flex items-center gap-1.5">
          <Icon name="scale" style={{ fontSize: 13 }} className="text-emerald-500" />
          <span>شاخص‌های آناتومیک و فیزیولوژیک پایه</span>
        </span>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <HeightPickerField
              value={heightCm}
              onChange={v => setHeightCm(String(v))}
              gender={gender}
              min={100}
              max={250}
              placeholder={178}
              label="قد (سانتی‌متر)"
            />
            <FieldError msg={errors.heightCm} />
          </div>

          <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
            <label className="block text-[11px] font-extrabold text-[var(--label-3)] mb-1">
              وزن (کیلوگرم)
            </label>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min="30"
                max="250"
                step="0.1"
                value={weightKg}
                onChange={e => setWeightKg(e.target.value)}
                placeholder="76"
                className="w-full text-[15px] font-black font-mono text-[var(--label)] bg-transparent border-0 focus:outline-none"
              />
              <span className="text-[11px] text-[var(--label-3)] font-bold">kg</span>
            </div>
            <FieldError msg={errors.weightKg} />
          </div>
        </div>

        {/* Instant Physiology Calculation Badges */}
        <div className="grid grid-cols-2 gap-2 pt-0.5">
          {/* BMI Calculation Card */}
          <div className="p-2.5 rounded-2xl bg-black/5 dark:bg-white/5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[11px] font-bold text-[var(--label-3)]">
              <span>شاخص توده بدنی (BMI)</span>
              <span className="font-mono font-black text-[13px]" style={{ color: bmiInfo.color }}>
                {bmiInfo.bmi > 0 ? toPersianDigits(bmiInfo.bmi) : '–'}
              </span>
            </div>
            <div className="text-[10.5px] font-extrabold mt-1 truncate" style={{ color: bmiInfo.color }}>
              {bmiInfo.labelFa}
            </div>
          </div>

          {/* BMR Basal Metabolic Rate Card */}
          <div className="p-2.5 rounded-2xl bg-black/5 dark:bg-white/5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[11px] font-bold text-[var(--label-3)]">
              <span>کالری پایه استراحت (BMR)</span>
              <Icon name="flame" style={{ fontSize: 11 }} className="text-orange-500" />
            </div>
            <div className="text-[12px] font-black text-[var(--label)] mt-1 font-mono">
              {bmrValue > 0 ? `${toPersianDigits(bmrValue)} kcal` : '–'}
            </div>
          </div>
        </div>

        {/* Blood Type Selector */}
        <div className="pt-2 border-t border-black/5 dark:border-white/5">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-extrabold text-[var(--label-3)]">گروه خونی (اختیاری)</span>
            {bloodType && (
              <span className="text-[11px] font-black text-rose-500 font-mono">
                {bloodType}
              </span>
            )}
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
            {(BLOOD_TYPES || ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).map(bt => (
              <button
                key={bt}
                type="button"
                onClick={() => setBloodType(b => (b === bt ? '' : bt))}
                className={`py-1.5 rounded-xl text-[11px] font-black font-mono transition-all cursor-pointer ${
                  bloodType === bt
                    ? 'bg-rose-500 text-white shadow-xs'
                    : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                {bt}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Fitness Goal & Schedule (هدف و روزهای تمرین) */}
      <div className="p-3.5 rounded-3xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 shadow-sm space-y-3">
        <span className="text-[12px] font-black text-[var(--label)] flex items-center gap-1.5">
          <Icon name="bolt" style={{ fontSize: 13 }} className="text-sky-500" />
          <span>هدف اصلی و برنامه تمرینی</span>
        </span>

        {/* Goal Selector */}
        <div className="space-y-1.5">
          <label className="block text-[11px] font-extrabold text-[var(--label-3)]">
            هدف ورزشی اولویت شما چیست؟
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {FITNESS_GOALS.map(g => {
              const isSel = goal === g.id
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGoal(g.id)}
                  className={`p-2.5 rounded-xl border text-start flex items-center gap-2 cursor-pointer transition-all ${
                    isSel
                      ? 'bg-[#0284C7]/10 border-[#0284C7] ring-1 ring-[#0284C7] text-[#0284C7]'
                      : 'bg-[var(--surface-2)] border-transparent text-[var(--label-2)] hover:text-[var(--label)]'
                  }`}
                >
                  <Icon name={g.icon || 'figureStrength'} style={{ fontSize: 14 }} />
                  <span className="text-[11.5px] font-black truncate">{g.labelFa}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Workout Days Per Week */}
        <div className="pt-2 border-t border-black/5 dark:border-white/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-extrabold text-[var(--label-3)]">
              تعداد روزهای تمرین در هفته
            </span>
            <span className="text-[12px] font-black text-[#0284C7]">
              {toPersianDigits(workoutDaysPerWeek)} روز در هفته
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {[2, 3, 4, 5, 6].map(days => (
              <button
                key={days}
                type="button"
                onClick={() => setWorkoutDaysPerWeek(days)}
                className={`py-2 rounded-xl text-[12px] font-black transition-all cursor-pointer ${
                  workoutDaysPerWeek === days
                    ? 'bg-[#0284C7] text-white shadow-sm'
                    : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
                }`}
              >
                {toPersianDigits(days)} روز
              </button>
            ))}
          </div>
        </div>

        {/* Workout Location & Auto Equipment Filter */}
        <div className="pt-2 border-t border-black/5 dark:border-white/5 space-y-2">
          <span className="text-[11px] font-extrabold text-[var(--label-3)] block">
            کجا تمرین می‌کنید؟ (فیلتر خودکار تجهیزات)
          </span>
          <WorkoutLocationPicker
            location={workoutLocation || 'commercial_gym'}
            equipment={availableEquipment}
            onLocationChange={setWorkoutLocation}
            onEquipmentChange={setAvailableEquipment}
            compact
          />
        </div>

        {/* Starter Routine Auto-Assignment Checkbox & Adaptive Preview */}
        <div className="p-2.5 rounded-2xl bg-[var(--surface-2)]">
          {!createPlan && <div
            role="button"
            tabIndex={0}
            onClick={() => setAutoAssignRoutines(v => !v)}
            className="flex items-center justify-between cursor-pointer select-none"
          >
            <div className="flex items-center gap-2 min-w-0 pr-1">
              <Icon name="calendar" style={{ fontSize: 14 }} className="text-[#0284C7] shrink-0" />
              <div>
                <span className="text-[11.5px] font-black text-[var(--label)] block">
                  تنظیم خودکار روتین‌های تمرینی آزمایشی
                </span>
                <span className="text-[10px] text-[var(--label-3)] block mt-0.5">
                  پیشنهاد هوشمند برنامه تمرینی سبک و تطبیق‌یافته با هدف شما
                </span>
              </div>
            </div>
            <div
              className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                autoAssignRoutines
                  ? 'bg-[#0284C7] border-[#0284C7] text-white'
                  : 'border-black/20 dark:border-white/20'
              }`}
            >
              {autoAssignRoutines && <Icon name="check" style={{ fontSize: 11 }} />}
            </div>
          </div>}
        </div>
      </div>
    </motion.div>
  )
}
