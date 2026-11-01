import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { CLASS_PRESETS } from '../constants/class-presets.js'

export default function AddClassModal({
  onClose,
  handleCreateClass,
  handleSelectPreset,
  newTitle,
  setNewTitle,
  newCoachName,
  setNewCoachName,
  newSchedule,
  setNewSchedule,
  newLocation,
  setNewLocation,
  newCapacity,
  setNewCapacity,
  newPlannedSessions,
  setNewPlannedSessions,
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs select-text">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-[var(--surface)] border border-[var(--sep)] shadow-2xl rounded-2xl p-4 sm:p-5 w-full max-w-lg max-h-[90vh] overflow-y-auto space-y-4 text-start"
      >
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Icon name="dumbbell" size={16} />
            </div>
            <div>
              <h3 className="text-sm font-black text-[var(--label)] m-0">
                تعریف سانس و کلاس گروهی جدید
              </h3>
              <p className="text-[11px] text-[var(--label-3)] m-0">
                ثبت در برنامه هفتگی باشگاه و بازگشایی ظرفیت ثبت‌نام
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onClose()}
            className="p-1 rounded-xl text-[var(--label-3)] hover:text-[var(--label)] hover:bg-[var(--surface-2)] cursor-pointer"
          >
            <Icon name="xmark" size={17} />
          </button>
        </div>

        {/* Quick Presets Bar */}
        <div className="space-y-1.5">
          <span className="text-[10.5px] font-bold text-[var(--label-3)]">
            الگوهای پیش‌فرض و سریع:
          </span>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {CLASS_PRESETS.map((preset, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className="shrink-0 px-2.5 py-1 rounded-lg bg-[var(--surface-2)] hover:bg-black/5 dark:hover:bg-white/5 border border-[var(--sep)] text-[11px] text-[var(--label-2)] hover:text-[var(--label)] transition-colors cursor-pointer"
              >
                + {preset.title.split('(')[0].trim()}
              </button>
            ))}
          </div>
        </div>

        {/* Input Form */}
        <form onSubmit={handleCreateClass} className="space-y-3 text-xs">
          <div>
            <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
              عنوان کلاس یا سانس:
            </label>
            <input
              type="text"
              required
              placeholder="مثلاً: سانس کراس‌فیت و آمادگی جسمانی عصر"
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] focus:outline-none focus:border-blue-500 font-bold"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
                مربی مسئول دوره:
              </label>
              <input
                type="text"
                placeholder="استاد شایان"
                value={newCoachName}
                onChange={e => setNewCoachName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
                مکان و سالن برگزاری:
              </label>
              <input
                type="text"
                placeholder="سالن شماره ۱ کراس‌فیت"
                value={newLocation}
                onChange={e => setNewLocation(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
              زمان و روزهای برگزاری:
            </label>
            <input
              type="text"
              placeholder="روزهای زوج • ۱۸:۳۰ الی ۲۰:۰۰"
              value={newSchedule}
              onChange={e => setNewSchedule(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
                ظرفیت کل سالن (نفر):
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={newCapacity}
                onChange={e => setNewCapacity(Number(e.target.value) || 1)}
                className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] font-mono font-bold text-center focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
                جلسات کل ترم:
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={newPlannedSessions}
                onChange={e => setNewPlannedSessions(Number(e.target.value) || 12)}
                className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] font-mono font-bold text-center focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--sep)]">
            <button
              type="button"
              onClick={() => onClose()}
              className="px-3.5 py-1.5 rounded-xl border border-[var(--sep)] text-[var(--label-2)] hover:bg-[var(--surface-2)] text-xs font-bold cursor-pointer"
            >
              انصراف
            </button>

            <button
              type="submit"
              className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black shadow-xs cursor-pointer"
            >
              ثبت و ذخیره سانس جدید
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}
