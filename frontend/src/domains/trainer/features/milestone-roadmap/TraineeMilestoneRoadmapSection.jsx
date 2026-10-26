import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'

export default function TraineeMilestoneRoadmapSection({
  selectedTrainee,
  onSaveRoadmap,
}) {
  const biometrics = selectedTrainee?.biometrics || {}
  const currentWeight = Number(biometrics.weightKg) || 78.5

  const [targetWeight, setTargetWeight] = useState(
    Number(selectedTrainee?.goalTargetWeight) || (currentWeight > 75 ? currentWeight - 5 : currentWeight + 4)
  )
  const [weeklyRate, setWeeklyRate] = useState(
    Number(selectedTrainee?.weeklyRate) || 0.5
  )
  const [targetBfp, setTargetBfp] = useState(
    Number(selectedTrainee?.targetBfp) || 12
  )

  const diffKg = Math.abs(currentWeight - targetWeight)
  const isLoss = currentWeight > targetWeight
  const estimatedWeeks = Math.max(1, Math.ceil(diffKg / (weeklyRate || 0.5)))

  // Milestone Stages definition
  const stages = useMemo(() => {
    return [
      {
        id: 1,
        title: 'فاز ۱: تطبیق اولیه و تنظیم آب میان‌بافتی',
        weeks: `هفته ۱ الی ${toPersianDigits(Math.max(2, Math.floor(estimatedWeeks * 0.25)))}`,
        desc: isLoss
          ? 'تخلیه آب اضافی و گلیکوژن با اصلاح الگوی نمک و کربوهیدرات و آغاز تطبیق میتوکندریال'
          : 'بهبود اشتها و افزایش ذخایر داخل سلولی عضلانی با بارگیری هوشمند کربوهیدرات',
        badge: 'تطبیق ساختاری',
        color: 'border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400',
        completed: true,
      },
      {
        id: 2,
        title: isLoss ? 'فاز ۲: اکسیداسیون چربی و حفظ حجم عضلانی' : 'فاز ۲: هایپرتروفی فعال و پیشرفت بار مکانیکی',
        weeks: `هفته ${toPersianDigits(Math.max(3, Math.floor(estimatedWeeks * 0.25) + 1))} الی ${toPersianDigits(Math.floor(estimatedWeeks * 0.75))}`,
        desc: isLoss
          ? 'چربی‌سوزی پیشرونده با حفظ توان عضلانی از طریق ست‌های سنگین RIR 1-2 و پروتئین بالا'
          : 'اضافه بار تدریجی با افزایش وزنه‌ها در حرکات چندمفصلی پایه و دریافت مازاد کالری کنترل‌شده',
        badge: 'فاز پیشرونده اصلی',
        color: 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400',
        completed: false,
        current: true,
      },
      {
        id: 3,
        title: 'فاز ۳: تثبیت متابولیک و نگهداری دستاوردها',
        weeks: `هفته ${toPersianDigits(Math.floor(estimatedWeeks * 0.75) + 1)} الی ${toPersianDigits(estimatedWeeks)}`,
        desc: 'تنظیم مجدد متابولیسم پایه (Reverse Dieting) جهت پیشگیری از بازگشت وزن و ماندگاری فرم بدنی',
        badge: 'تثبیت و اوج‌گیری',
        color: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
        completed: false,
      },
    ]
  }, [estimatedWeeks, isLoss])

  const [milestonesChecklist, setMilestonesChecklist] = useState([
    { id: 'm1', label: 'تثبیت خواب شبانه حداقل ۷.۵ ساعت و پایبندی به آب‌رسانی', done: true },
    { id: 'm2', label: 'اجرای ۳ هفته متوالی برنامه تمرینی بدون غیبت', done: true },
    { id: 'm3', label: `رسیدن به میانه مسیر (${toPersianDigits(Math.round(diffKg / 2))} کیلوگرم تغییر)`, done: false },
    { id: 'm4', label: 'ثبت رکورد جدید در حرکت اسکوات یا پرس سینه', done: false },
    { id: 'm5', label: `دستیابی به وزن نهایی ${toPersianDigits(targetWeight)}kg و درصد چربی ${toPersianDigits(targetBfp)}٪`, done: false },
  ])

  const toggleMilestone = id => {
    setMilestonesChecklist(prev =>
      prev.map(m => (m.id === id ? { ...m, done: !m.done } : m))
    )
  }

  const completedMilestones = milestonesChecklist.filter(m => m.done).length
  const progressPct = Math.round((completedMilestones / milestonesChecklist.length) * 100)

  return (
    <div className="space-y-4">
      {/* Header & Goal Settings Panel */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--sep)] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center justify-center font-black shrink-0">
              <Icon name="flag" size={20} />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black text-[var(--label)] m-0">
                نقشه راه و هدف‌گذاری هوشمند: {selectedTrainee?.name}
              </h2>
              <p className="text-xs text-[var(--label-3)] m-0 mt-0.5">
                تعیین مایل‌استون‌های وزنی، آهنگ تغییر هفتگی و پایش فازهای زمانی
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSaveRoadmap?.({ targetWeight, weeklyRate, targetBfp })}
            className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-black shadow-xs cursor-pointer transition-colors flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Icon name="check" size={14} />
            <span>ذخیره نقشه راه شاگرد</span>
          </button>
        </div>

        {/* Inputs row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1.5">
            <label className="block text-xs font-bold text-[var(--label-3)]">
              وزن هدف نهایی (kg)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                step="0.5"
                value={targetWeight}
                onChange={e => setTargetWeight(Number(e.target.value))}
                className="w-full p-2 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-sm font-black text-[var(--label)] focus:outline-none focus:border-amber-500"
              />
              <span className="text-xs text-[var(--label-3)] font-bold">kg</span>
            </div>
            <span className="text-[10.5px] text-[var(--label-3)] block">
              وزن کنونی: {toPersianDigits(currentWeight)}kg ({isLoss ? 'کاهش' : 'افزایش'} {toPersianDigits(diffKg)}kg)
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1.5">
            <label className="block text-xs font-bold text-[var(--label-3)]">
              آهنگ تغییر در هر هفته (kg/week)
            </label>
            <select
              value={weeklyRate}
              onChange={e => setWeeklyRate(Number(e.target.value))}
              className="w-full p-2 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-xs font-black text-[var(--label)] focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="0.25">۰.۲۵ کیلوگرم (آرام و ایمن)</option>
              <option value="0.5">۰.۵ کیلوگرم (استاندارد فیزیولوژیک)</option>
              <option value="0.75">۰.۷۵ کیلوگرم (پیشرفته و متمرکز)</option>
              <option value="1.0">۱.۰ کیلوگرم (سریع و تهاجمی)</option>
            </select>
            <span className="text-[10.5px] text-[var(--label-3)] block">
              مدت تخمینی دوره: {toPersianDigits(estimatedWeeks)} هفته ({toPersianDigits(Math.round(estimatedWeeks / 4.3))} ماه)
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1.5">
            <label className="block text-xs font-bold text-[var(--label-3)]">
              درصد چربی هدف (BFP)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                step="0.5"
                value={targetBfp}
                onChange={e => setTargetBfp(Number(e.target.value))}
                className="w-full p-2 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-sm font-black text-[var(--label)] focus:outline-none focus:border-amber-500"
              />
              <span className="text-xs text-[var(--label-3)] font-bold">٪</span>
            </div>
            <span className="text-[10.5px] text-[var(--label-3)] block">
              سطح آمادگی: فیتنس ورزشی و کات عضلانی
            </span>
          </div>
        </div>

        {/* Total Progress Bar */}
        <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-[var(--label-2)]">میزان پیشرفت تا هدف نهایی شاگرد:</span>
            <span className="font-black text-amber-600 dark:text-amber-400">
              {toPersianDigits(progressPct)}٪ محقق شده
            </span>
          </div>
          <div className="w-full h-3 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"
            />
          </div>
        </div>
      </div>

      {/* 3-Stage Milestone Phases */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3.5">
        <h3 className="text-sm font-black text-[var(--label)] m-0 flex items-center gap-2">
          <Icon name="layers" size={16} className="text-indigo-500" />
          <span>مراحل سه‌گانه نقشه راه پیشرفت (3-Stage Roadmap)</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {stages.map(st => (
            <div
              key={st.id}
              className={`p-4 rounded-xl border space-y-2 relative overflow-hidden ${st.color}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-black/10 dark:bg-white/10">
                  {st.badge}
                </span>
                <span className="text-xs font-bold">{st.weeks}</span>
              </div>
              <h4 className="text-xs font-black text-[var(--label)] m-0">{st.title}</h4>
              <p className="text-[11px] text-[var(--label-3)] m-0 leading-relaxed">
                {st.desc}
              </p>
              {st.completed && (
                <div className="text-[10.5px] font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1 pt-1">
                  <Icon name="check" size={13} />
                  <span>تکمیل‌شده</span>
                </div>
              )}
              {st.current && (
                <div className="text-[10.5px] font-black text-amber-600 dark:text-amber-400 flex items-center gap-1 pt-1">
                  <span className="w-2 h-2 rounded-full bg-amber-500 inline-block animate-ping" />
                  <span>در حال اجرا</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Trainee Checkpoints & Milestones Checklist */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-[var(--label)] m-0 flex items-center gap-2">
            <Icon name="checkSquare" size={16} className="text-emerald-500" />
            <span>چک‌پوینت‌ها و دستاوردهای شاگرد (Checkpoints)</span>
          </h3>
          <span className="text-xs font-bold text-[var(--label-3)]">
            {toPersianDigits(completedMilestones)} از {toPersianDigits(milestonesChecklist.length)} انجام شده
          </span>
        </div>

        <div className="space-y-2">
          {milestonesChecklist.map(m => (
            <div
              key={m.id}
              onClick={() => toggleMilestone(m.id)}
              className={`p-3 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                m.done
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                  : 'bg-[var(--surface-2)] border-[var(--sep)] text-[var(--label-2)] hover:border-amber-500/50'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className={`w-5 h-5 rounded-md border flex items-center justify-center text-xs ${
                  m.done
                    ? 'bg-emerald-500 text-white border-emerald-600'
                    : 'border-[var(--sep)] bg-[var(--surface)]'
                }`}>
                  {m.done && '✓'}
                </div>
                <span className={`text-xs font-bold ${m.done ? 'line-through opacity-80' : ''}`}>
                  {m.label}
                </span>
              </div>
              <span className="text-[10px] font-black text-[var(--label-3)]">
                {m.done ? 'پاس شده' : 'در انتظار'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
