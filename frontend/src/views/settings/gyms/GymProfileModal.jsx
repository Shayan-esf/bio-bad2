import React from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { formatToman } from '../../../lib/i18n/format.js'

export default function GymProfileModal({
  gym,
  isCurrent = false,
  onSelectAsActive,
  onClose,
}) {
  if (!gym) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-2xl flex flex-col font-sans text-start relative"
        onClick={e => e.stopPropagation()}
      >
        {/* Cover Image & Close */}
        <div className="relative h-48 sm:h-56 w-full bg-[var(--surface-2)] shrink-0">
          <img
            src={gym.coverImage || 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80'}
            alt={gym.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--surface)] via-black/30 to-transparent" />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-3 end-3 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center backdrop-blur-md hover:bg-black/70 transition-all cursor-pointer"
          >
            <Icon name="xmark" size={16} />
          </button>

          {/* Header text on cover */}
          <div className="absolute bottom-3 start-4 end-4 flex items-end justify-between text-white">
            <div>
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-teal-500 text-white shadow-xs">
                  باشگاه متصل بیوپاد
                </span>
                {gym.licensed && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/80 backdrop-blur-sm text-white">
                    مجوز فدراسیون
                  </span>
                )}
              </div>
              <h2 className="text-lg sm:text-2xl font-black drop-shadow-sm text-[var(--label)] m-0">
                {gym.name}
              </h2>
            </div>
            {gym.rating && (
              <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-black/40 backdrop-blur-md text-amber-300 text-sm font-black">
                <Icon name="starFill" size={13} />
                <span className="tabular-nums">{toPersianDigits(gym.rating)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 space-y-5">
          {/* Manager & City Badges */}
          <div className="flex items-center justify-between flex-wrap gap-2 text-xs text-[var(--label-2)] pb-3 border-b border-[var(--sep)]">
            <div className="flex items-center gap-2">
              <Icon name="person" size={15} className="text-teal-600 dark:text-teal-400" />
              <span>مدیریت: <strong>{gym.managerName || 'نامشخص'}</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <Icon name="mapPin" size={15} className="text-teal-600 dark:text-teal-400" />
              <span>{gym.city} {gym.district ? `· منطقه ${gym.district}` : ''}</span>
            </div>
          </div>

          {/* Description */}
          {gym.description && (
            <div>
              <h4 className="text-xs font-bold text-[var(--label-3)] uppercase tracking-wider mb-1.5">
                درباره مجموعه ورزشی
              </h4>
              <p className="text-xs sm:text-sm text-[var(--label)] leading-relaxed font-medium m-0">
                {gym.description}
              </p>
            </div>
          )}

          {/* Stats Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-center">
            <div>
              <div className="text-[10.5px] text-[var(--label-3)] font-medium">ظرفیت همزمان</div>
              <div className="text-sm sm:text-base font-black text-[var(--label)] mt-0.5">
                {toPersianDigits(gym.hallCapacity || 50)} نفر
              </div>
            </div>
            <div>
              <div className="text-[10.5px] text-[var(--label-3)] font-medium">ورزشکاران حاضر</div>
              <div className="text-sm sm:text-base font-black text-teal-600 dark:text-teal-400 mt-0.5">
                {toPersianDigits(gym.currentAttendance || 0)} نفر
              </div>
            </div>
            <div>
              <div className="text-[10.5px] text-[var(--label-3)] font-medium">مربیان مستقر</div>
              <div className="text-sm sm:text-base font-black text-[var(--label)] mt-0.5">
                {toPersianDigits(gym.coachCount || 1)} مربی
              </div>
            </div>
            <div>
              <div className="text-[10.5px] text-[var(--label-3)] font-medium">کلاس‌های فعال</div>
              <div className="text-sm sm:text-base font-black text-[var(--label)] mt-0.5">
                {toPersianDigits(gym.activeClassesCount || 0)} کلاس
              </div>
            </div>
          </div>

          {/* License & Contract Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
              <Icon
                name={gym.licensed ? 'shieldCheck' : 'shieldExclamation'}
                size={17}
                className={gym.licensed ? 'text-emerald-500 shrink-0' : 'text-amber-500 shrink-0'}
              />
              <div className="min-w-0">
                <div className="text-[10.5px] text-[var(--label-3)] font-medium">مجوز رسمی</div>
                <div className={`font-black mt-0.5 ${gym.licensed ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                  {gym.licensed ? 'دارای مجوز فدراسیون' : 'در انتظار مجوز'}
                </div>
              </div>
            </div>
            {gym.contractUntil && (
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
                <Icon name="calendar" size={17} className="text-teal-500 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[10.5px] text-[var(--label-3)] font-medium">قرارداد فعال با بیوپاد تا</div>
                  <div className="font-black text-[var(--label)] mt-0.5">{gym.contractUntil}</div>
                </div>
              </div>
            )}
          </div>

          {/* Features & Amenities */}
          {Array.isArray(gym.features) && gym.features.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-[var(--label-3)] uppercase tracking-wider mb-2">
                امکانات و تجهیزات سالن
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {gym.features.map((feat, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-500/10 text-teal-700 dark:text-teal-300 border border-teal-500/20 text-xs font-semibold"
                  >
                    <Icon name="check" size={13} />
                    <span>{feat}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Sessions & Working Hours */}
          {Array.isArray(gym.sessions) && gym.sessions.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-[var(--label-3)] uppercase tracking-wider mb-2">
                ساعات کاری و سانس‌ها
              </h4>
              <div className="space-y-2">
                {gym.sessions.map((s, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between text-xs"
                  >
                    <span className="font-bold text-[var(--label)] flex items-center gap-2">
                      <Icon name="clock" size={14} className="text-teal-500 shrink-0" />
                      {s.title}
                    </span>
                    <span className="text-[var(--label-2)] font-medium font-mono">{s.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Coaches */}
          {Array.isArray(gym.coaches) && gym.coaches.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-[var(--label-3)] uppercase tracking-wider mb-2">
                مربیان رسمی مستقر در سالن
              </h4>
              <div className="flex flex-wrap gap-2">
                {gym.coaches.map((c, i) => (
                  <div
                    key={i}
                    className="px-3 py-1.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs font-bold text-[var(--label)] flex items-center gap-2"
                  >
                    <Icon name="person" size={14} className="text-teal-600 dark:text-teal-400" />
                    <span>{c}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Address & Contact Info */}
          <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2.5 text-xs">
            {gym.address && (
              <div className="flex items-start gap-2">
                <Icon name="mapPin" size={15} className="text-[var(--label-3)] shrink-0 mt-0.5" />
                <span className="text-[var(--label)] leading-relaxed font-medium">{gym.address}</span>
              </div>
            )}
            {(gym.phone || gym.mobile) && (
              <div className="flex items-center gap-4 flex-wrap">
                {gym.phone && (
                  <a
                    href={`tel:${gym.phone}`}
                    className="flex items-center gap-1.5 text-teal-600 dark:text-teal-400 font-bold hover:underline"
                  >
                    <Icon name="phone" size={14} />
                    <span className="ltr-text">{gym.phone}</span>
                  </a>
                )}
                {gym.mobile && (
                  <a
                    href={`tel:${gym.mobile}`}
                    className="flex items-center gap-1.5 text-teal-600 dark:text-teal-400 font-bold hover:underline"
                  >
                    <Icon name="phoneScreen" size={14} />
                    <span className="ltr-text">{gym.mobile}</span>
                  </a>
                )}
              </div>
            )}
            {gym.membershipFeeMonthly > 0 && (
              <div className="pt-2 border-t border-[var(--sep)] text-[var(--label-2)]">
                شهریه ماهانه آزاد: <strong className="text-[var(--label)]">{formatToman(gym.membershipFeeMonthly)}</strong> تومان
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-[var(--sep)] flex items-center gap-3">
            <button
              onClick={onSelectAsActive}
              className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
                isCurrent
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                  : 'bg-teal-500 hover:bg-teal-600 text-white shadow-md active:scale-95'
              }`}
            >
              <Icon name="checkCircle" size={16} />
              <span>{isCurrent ? 'باشگاه فعال شماست (متصل)' : 'انتخاب به عنوان باشگاه من'}</span>
            </button>

            <button
              onClick={onClose}
              className="py-3 px-5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs sm:text-sm font-bold text-[var(--label)] hover:bg-[var(--surface-3)] cursor-pointer"
            >
              بستن
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
