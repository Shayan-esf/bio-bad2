import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { Block, ToggleRow } from '../GymDetailsPrimitives.jsx'
import { GENDER_OPTIONS, WEEK } from './gym-detail-constants.js'

export default function SessionsBlock({
  values,
  patch,
  sessions,
  patchSession,
  toggleDay,
  addSession,
  removeSession,
}) {
  return (
    <Block
      icon="clock"
      title="سانس‌ها، روزها و تعطیلی‌ها"
      hint="جنسیت، روزهای هفته و سانس اختصاصی هر برنامه را اینجا مشخص کنید."
      tone="sky"
    >
      {sessions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--sep)] bg-[var(--surface)] p-3 text-center text-[10.5px] font-medium text-[var(--label-3)]">
          سانسی ثبت نشده است؛ در پروفایل پیام «برنامه ثبت نشده» نمایش داده می‌شود.
        </div>
      ) : (
        <div className="space-y-2">
          {sessions.map((session, index) => (
            <div
              key={session.id || index}
              className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-2.5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1 flex-wrap">
                  {GENDER_OPTIONS.map(option => {
                    const active = (session.gender || 'general') === option.key
                    return (
                      <button
                        key={option.key}
                        type="button"
                        onClick={() => patchSession(index, { gender: option.key })}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[9.5px] font-black transition-colors cursor-pointer ${
                          active ? option.active : 'bg-[var(--surface-2)] text-[var(--label-3)] border-[var(--sep)] hover:text-[var(--label-2)]'
                        }`}
                      >
                        <Icon name={option.icon} size={9} />
                        {option.label}
                      </button>
                    )
                  })}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => patchSession(index, { private: !session.private })}
                    aria-pressed={Boolean(session.private)}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[9.5px] font-black transition-colors cursor-pointer ${
                      session.private
                        ? 'bg-amber-500 text-stone-950 border-amber-500'
                        : 'bg-[var(--surface-2)] text-[var(--label-3)] border-[var(--sep)] hover:text-[var(--label-2)]'
                    }`}
                  >
                    <Icon name="award" size={9} />
                    اختصاصی
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSession(index)}
                    aria-label="حذف سانس"
                    className="p-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-3)] hover:text-[var(--label)] hover:border-rose-500/40 cursor-pointer"
                  >
                    <Icon name="trash" size={12} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2">
                <input
                  type="text"
                  value={session.title || ''}
                  onChange={e => patchSession(index, { title: e.target.value })}
                  placeholder="عنوان سانس (مثال: صبح)"
                  className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none focus:border-blue-500/50 transition-colors"
                />
                <input
                  type="text"
                  value={session.time || ''}
                  onChange={e => patchSession(index, { time: e.target.value })}
                  placeholder="۰۸:۰۰ الی ۱۳:۳۰"
                  className="w-full sm:w-40 px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none focus:border-blue-500/50 transition-colors"
                />
              </div>

              <div className="flex items-center gap-1 flex-wrap">
                <span className="text-[9.5px] font-bold text-[var(--label-3)]">روزها:</span>
                {WEEK.map(day => {
                  const active = session.days.includes(day.id)
                  return (
                    <button
                      key={day.id}
                      type="button"
                      onClick={() => toggleDay(index, day.id)}
                      aria-pressed={active}
                      aria-label={day.name}
                      title={day.name}
                      className={`w-6 h-6 rounded-lg border text-[9.5px] font-black transition-colors cursor-pointer ${
                        active
                          ? 'bg-blue-500 text-white border-blue-500'
                          : 'bg-[var(--surface-2)] text-[var(--label-3)] border-[var(--sep)] hover:text-[var(--label-2)]'
                      }`}
                    >
                      {day.short}
                    </button>
                  )
                })}
                <button
                  type="button"
                  onClick={() => patchSession(index, { days: WEEK.map(d => d.id) })}
                  className="ms-0.5 px-2 py-1 rounded-lg text-[9px] font-black text-blue-600 dark:text-blue-300 bg-blue-500/10 hover:bg-blue-500/15 cursor-pointer"
                >
                  هر روز
                </button>
              </div>

              <input
                type="text"
                value={session.note || ''}
                onChange={e => patchSession(index, { note: e.target.value })}
                placeholder="یادداشت سانس (مثال: کلاس ایروبیک ساعت ۱۰:۳۰)"
                className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[11px] text-[var(--label)] outline-none focus:border-blue-500/50 transition-colors"
              />
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={addSession}
        disabled={sessions.length >= 12}
        className="w-full py-2 rounded-xl text-[11px] font-black border border-dashed border-blue-500/35 bg-blue-500/[0.06] text-blue-600 dark:text-blue-300 hover:bg-blue-500/10 disabled:opacity-40 cursor-pointer flex items-center justify-center gap-1"
      >
        <Icon name="plus" size={12} />
        افزودن سانس
      </button>

      <div className="pt-1 space-y-1.5">
        <ToggleRow
          checked={Boolean(values.closedOnWeekends)}
          onChange={v => patch({ closedOnWeekends: v })}
          icon="calendar"
          title="جمعه‌ها تعطیل است"
          hint="در نمای هفته، جمعه با برچسب تعطیل نمایش داده می‌شود."
        />
        <ToggleRow
          checked={Boolean(values.closedOnHolidays)}
          onChange={v => patch({ closedOnHolidays: v })}
          icon="info"
          title="در تعطیلات رسمی تعطیل است"
          hint="در پروفایل به‌عنوان هشدار تعطیلات نشان داده می‌شود."
        />
        <ToggleRow
          checked={Boolean(values.privateBooking)}
          onChange={v => patch({ privateBooking: v })}
          icon="award"
          title="باشگاه اختصاصی / رزرو خصوصی"
          hint="برچسب «باشگاه اختصاصی» روی پروفایل فعال می‌شود."
          tone="amber"
        />
      </div>

      <div>
        <label className="block text-[10.5px] font-bold text-[var(--label-2)] mb-1">یادداشت ساعات کاری</label>
        <textarea
          value={values.hoursNote || ''}
          onChange={e => patch({ hoursNote: e.target.value })}
          rows={2}
          placeholder="مثال: در تعطیلات رسمی سالن بسته است؛ برای سانس فوق‌برنامه تماس بگیرید."
          className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[11px] text-[var(--label)] outline-none resize-none focus:border-blue-500/50 transition-colors"
        />
      </div>
    </Block>
  )
}