import React, { useRef, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { PROFILE_BADGE_STYLES } from '@domains/profile/index.js'
import {
  DEFAULT_BANNER_URL,
  ProfilePortal,
  SocialAvatar,
  compressImageFile,
} from './ProfileShared.jsx'

/**
 * Edit Social Profile Sheet (mirrors GymMane's _ProfileSheet):
 * - Banner & Avatar pickers + remove actions
 * - Display name, @handle, verification badge picker
 * - Quick body stats (gender, age, height, weight, weekly goal)
 * - Link to open full BioPad AccountInfoSheet
 */
export default function EditSocialProfileSheet({
  profile,
  displayName,
  handle,
  onSave,
  onOpenFullAccount,
  onClose,
  isFa = true,
}) {
  const bannerInputRef = useRef(null)
  const avatarInputRef = useRef(null)

  const [name, setName] = useState(profile?.fullName || displayName || '')
  const [userHandle, setUserHandle] = useState(profile?.handle || handle || '')
  const [bio, setBio] = useState(profile?.bio || '')
  const [badge, setBadge] = useState(profile?.badge ?? 'blue')
  const [bannerUrl, setBannerUrl] = useState(profile?.bannerUrl || '')
  const [photoUrl, setPhotoUrl] = useState(profile?.photoUrl || '')
  const [gender, setGender] = useState(profile?.gender || 'male')
  const [age, setAge] = useState(Number(profile?.age) || 28)
  const [heightCm, setHeightCm] = useState(Number(profile?.heightCm) || 175)
  const [weightKg, setWeightKg] = useState(Number(profile?.weightKg) || 75)
  const [weeklyGoal, setWeeklyGoal] = useState(Number(profile?.workoutDaysPerWeek) || 4)
  const [busy, setBusy] = useState(false)

  const fmt = n => (isFa ? toPersianDigits(n) : String(n))

  const handleFilePick = async (e, kind) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    try {
      const dataUrl = kind === 'banner'
        ? await compressImageFile(file, 1400, 800, 0.8)
        : await compressImageFile(file, 640, 640, 0.84)
      if (kind === 'banner') setBannerUrl(dataUrl)
      else setPhotoUrl(dataUrl)
    } catch {
      // Ignore invalid image files
    } finally {
      setBusy(false)
    }
  }

  const submit = () => {
    const cleanHandle = userHandle.trim().replace(/^@+/, '').replace(/\s+/g, '_')
    onSave?.({
      fullName: name.trim() || displayName,
      handle: cleanHandle,
      bio: bio.trim(),
      badge,
      bannerUrl,
      photoUrl,
      gender,
      age,
      heightCm,
      weightKg,
      workoutDaysPerWeek: weeklyGoal,
    })
    onClose?.()
  }

  const StepRow = ({ label, valueText, onDec, onInc }) => (
    <div className="flex items-center justify-between py-2.5 px-3.5 border-t border-black/[0.04] dark:border-white/[0.06]">
      <span className="text-[13px] font-bold text-[var(--label)]">{label}</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onDec}
          className="w-7 h-7 rounded-full bg-[var(--surface-3)] hover:bg-black/10 dark:hover:bg-white/15 flex items-center justify-center text-[var(--label)] cursor-pointer active:scale-90"
        >
          <Icon name="minus" style={{ fontSize: 12 }} />
        </button>
        <span className="min-w-[66px] text-center text-[13px] font-extrabold text-[var(--label)] tabular-nums">
          {valueText}
        </span>
        <button
          type="button"
          onClick={onInc}
          className="w-7 h-7 rounded-full bg-[var(--surface-3)] hover:bg-black/10 dark:hover:bg-white/15 flex items-center justify-center text-[var(--label)] cursor-pointer active:scale-90"
        >
          <Icon name="plus" style={{ fontSize: 12 }} />
        </button>
      </div>
    </div>
  )

  return (
    <ProfilePortal>
      <div
        dir={isFa ? 'rtl' : 'ltr'}
        className="fixed inset-0 z-[95] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
        onClick={onClose}
      >
      <div
        className="w-full max-w-[460px] max-h-[90vh] flex flex-col rounded-t-[28px] sm:rounded-[28px] bg-[var(--bg)] border border-black/[0.06] dark:border-white/[0.1] shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <input
          ref={bannerInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={e => handleFilePick(e, 'banner')}
        />
        <input
          ref={avatarInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={e => handleFilePick(e, 'avatar')}
        />

        {/* Header */}
        <div className="px-5 pt-4 pb-3 flex items-center justify-between bg-[var(--surface-card)] border-b border-black/[0.05] dark:border-white/[0.08]">
          <div>
            <h2 className="text-[18px] font-black text-[var(--label)]">
              {isFa ? 'پروفایل شما' : 'Your profile'}
            </h2>
            <p className="text-[11.5px] font-medium text-[var(--label-3)] mt-0.5">
              {isFa ? 'اطلاعات ظاهری و شاخص‌های پایه در سراسر برنامه همگام می‌شوند' : 'Synced across your profile and training goals'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[var(--surface-3)] flex items-center justify-center text-[var(--label-2)] cursor-pointer"
          >
            <Icon name="xmark" style={{ fontSize: 14 }} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Banner + Avatar Visual Editor */}
          <div className="relative pb-9">
            <button
              type="button"
              onClick={() => bannerInputRef.current?.click()}
              className="relative w-full h-[116px] rounded-[22px] overflow-hidden bg-[var(--surface-2)] block cursor-pointer group"
            >
              <img
                src={bannerUrl || DEFAULT_BANNER_URL}
                alt=""
                className="w-full h-full object-cover"
              />
              <span className="absolute top-2.5 end-2.5 w-8 h-8 rounded-full bg-black/50 backdrop-blur-xs border border-white/20 text-white flex items-center justify-center group-hover:scale-105 transition-transform">
                <Icon name="image" style={{ fontSize: 14 }} />
              </span>
            </button>

            <div className="absolute start-3.5 top-[72px] flex items-end gap-3">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="relative cursor-pointer group"
              >
                <SocialAvatar
                  photoUrl={photoUrl}
                  avatarId={profile?.avatarId}
                  size={80}
                />
                <span className="absolute bottom-0 end-0 w-7 h-7 rounded-full bg-black/60 backdrop-blur-xs border border-white/25 text-white flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Icon name="camera" style={{ fontSize: 13 }} />
                </span>
              </button>

              {(photoUrl || bannerUrl) && (
                <div className="flex items-center gap-2 pb-1 text-[11.5px] font-bold text-[var(--label-2)]">
                  {photoUrl && (
                    <button
                      type="button"
                      onClick={() => setPhotoUrl('')}
                      className="hover:text-red-500 cursor-pointer"
                    >
                      {isFa ? 'حذف عکس' : 'Remove photo'}
                    </button>
                  )}
                  {photoUrl && bannerUrl && <span className="opacity-40">·</span>}
                  {bannerUrl && (
                    <button
                      type="button"
                      onClick={() => setBannerUrl('')}
                      className="hover:text-red-500 cursor-pointer"
                    >
                      {isFa ? 'حذف کاور' : 'Remove cover'}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Identity Group */}
          <div className="rounded-[22px] bg-[var(--surface-card)] border border-black/[0.05] dark:border-white/[0.08] overflow-hidden">
            <div className="px-3.5 py-2.5 flex items-center justify-between gap-3">
              <label className="text-[12.5px] font-bold text-[var(--label-2)] shrink-0">
                {isFa ? 'نام نمایشی' : 'Name'}
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                maxLength={40}
                placeholder={isFa ? 'ورزشکار بیوپاد' : 'BioPad Athlete'}
                className="flex-1 bg-transparent text-end text-[14px] font-extrabold text-[var(--label)] focus:outline-none"
              />
            </div>

            <div className="px-3.5 py-2.5 flex items-center justify-between gap-3 border-t border-black/[0.04] dark:border-white/[0.06]">
              <label className="text-[12.5px] font-bold text-[var(--label-2)] shrink-0">
                {isFa ? 'نام کاربری' : 'Handle'}
              </label>
              <div className="flex items-center gap-0.5 flex-1 justify-end" dir="ltr">
                <span className="text-[13.5px] font-bold text-[var(--label-3)]">@</span>
                <input
                  type="text"
                  value={userHandle}
                  onChange={e => setUserHandle(e.target.value)}
                  maxLength={28}
                  placeholder={handle}
                  className="w-full max-w-[180px] bg-transparent text-[13.5px] font-bold text-[var(--label)] focus:outline-none"
                />
              </div>
            </div>

            {/* Bio */}
            <div className="px-3.5 py-2.5 flex flex-col gap-1.5 border-t border-black/[0.04] dark:border-white/[0.06]">
              <label className="text-[12.5px] font-bold text-[var(--label-2)]">
                {isFa ? 'بیوگرافی کوتاه' : 'Bio'}
              </label>
              <textarea
                value={bio}
                onChange={e => setBio(e.target.value)}
                rows={2}
                maxLength={140}
                placeholder={isFa ? 'درباره هدف ورزشی یا شعار تمرینی خودت بنویس...' : 'Write a short training bio or motto...'}
                className="w-full resize-none bg-transparent text-[13px] font-medium text-[var(--label)] placeholder:text-[var(--label-3)] focus:outline-none leading-relaxed"
              />
            </div>

            {/* Verification Badge Selector */}
            <div className="px-3.5 py-2.5 flex items-center justify-between gap-3 border-t border-black/[0.04] dark:border-white/[0.06]">
              <span className="text-[12.5px] font-bold text-[var(--label-2)]">
                {isFa ? 'نشان تأیید پروفایل' : 'Verified badge'}
              </span>
              <div className="flex items-center gap-2">
                {PROFILE_BADGE_STYLES.map(b => {
                  const active = badge === b.id
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBadge(b.id)}
                      aria-label={isFa ? b.labelFa : b.labelEn}
                      className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                        active ? 'scale-110 ring-2 ring-offset-2 ring-offset-[var(--surface-card)]' : 'opacity-65 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: b.color, '--tw-ring-color': b.color }}
                    >
                      {active && <Icon name="check" style={{ fontSize: 12, color: '#fff' }} />}
                    </button>
                  )
                })}
                <button
                  type="button"
                  onClick={() => setBadge('')}
                  className={`h-7 px-2.5 rounded-full text-[11px] font-bold cursor-pointer border ${
                    !badge
                      ? 'bg-[#0A090A] dark:bg-white text-white dark:text-[#0A090A] border-transparent'
                      : 'bg-[var(--surface-3)] text-[var(--label-2)] border-transparent'
                  }`}
                >
                  {isFa ? 'بدون' : 'None'}
                </button>
              </div>
            </div>
          </div>

          {/* Quick Biometrics Group */}
          <div className="rounded-[22px] bg-[var(--surface-card)] border border-black/[0.05] dark:border-white/[0.08] overflow-hidden">
            <div className="px-3.5 py-2.5 flex items-center justify-between">
              <span className="text-[13px] font-bold text-[var(--label)]">
                {isFa ? 'جنسیت' : 'Sex'}
              </span>
              <div className="inline-flex rounded-full bg-[var(--surface-3)] p-0.5">
                {[
                  { id: 'male', fa: 'آقا', en: 'Male' },
                  { id: 'female', fa: 'خانم', en: 'Female' },
                ].map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setGender(opt.id)}
                    className={`px-3 py-1 rounded-full text-[11.5px] font-extrabold transition-all cursor-pointer ${
                      gender === opt.id
                        ? 'bg-[var(--surface-card)] text-[var(--label)] shadow-xs'
                        : 'text-[var(--label-2)]'
                    }`}
                  >
                    {isFa ? opt.fa : opt.en}
                  </button>
                ))}
              </div>
            </div>

            <StepRow
              label={isFa ? 'سن' : 'Age'}
              valueText={`${fmt(age)} ${isFa ? 'سال' : 'y'}`}
              onDec={() => setAge(v => Math.max(12, v - 1))}
              onInc={() => setAge(v => Math.min(95, v + 1))}
            />
            <StepRow
              label={isFa ? 'قد' : 'Height'}
              valueText={`${fmt(heightCm)} ${isFa ? 'سم' : 'cm'}`}
              onDec={() => setHeightCm(v => Math.max(120, v - 1))}
              onInc={() => setHeightCm(v => Math.min(230, v + 1))}
            />
            <StepRow
              label={isFa ? 'وزن' : 'Weight'}
              valueText={`${fmt(weightKg)} ${isFa ? 'کیلو' : 'kg'}`}
              onDec={() => setWeightKg(v => Math.max(30, Math.round((v - 0.5) * 10) / 10))}
              onInc={() => setWeightKg(v => Math.min(220, Math.round((v + 0.5) * 10) / 10))}
            />
            <StepRow
              label={isFa ? 'هدف هفتگی تمرین' : 'Weekly goal'}
              valueText={`${fmt(weeklyGoal)}×`}
              onDec={() => setWeeklyGoal(v => Math.max(1, v - 1))}
              onInc={() => setWeeklyGoal(v => Math.min(7, v + 1))}
            />
          </div>

          {typeof onOpenFullAccount === 'function' && (
            <button
              type="button"
              onClick={() => {
                onClose?.()
                onOpenFullAccount()
              }}
              className="w-full py-2.5 px-4 rounded-2xl bg-[var(--surface-card)] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between text-[12.5px] font-bold text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer transition-colors"
            >
              <span>{isFa ? 'ویرایش کامل پرونده بیومتریک و اطلاعات حساب' : 'Edit full biometric dossier & account info'}</span>
              <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 14 }} />
            </button>
          )}
        </div>

        {/* Footer Save CTA */}
        <div className="p-4 bg-[var(--surface-card)] border-t border-black/[0.05] dark:border-white/[0.08]">
          <button
            type="button"
            disabled={busy}
            onClick={submit}
            className="w-full h-[48px] rounded-2xl bg-[#0A090A] dark:bg-white text-white dark:text-[#0A090A] text-[14px] font-black active:scale-[0.985] transition-all cursor-pointer disabled:opacity-50"
          >
            {busy ? (isFa ? 'در حال پردازش...' : 'Processing...') : (isFa ? 'ذخیره تغییرات' : 'Save changes')}
          </button>
        </div>
      </div>
    </div>
    </ProfilePortal>
  )
}
