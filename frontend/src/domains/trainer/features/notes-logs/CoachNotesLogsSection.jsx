import { useState, useMemo } from 'react'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'

// ── FMS 7-Movement Protocol Definition ───────────────────────────────────────
const FMS_TESTS = [
  {
    id: 'deepSquat',
    name: 'اسکوات بالای سر (Deep Overhead Squat)',
    domain: 'تحرک همزمان مچ، زانو، هیپ و اکستنشن سینه',
    defaultScore: 2,
  },
  {
    id: 'hurdleStep',
    name: 'عبور از مانع (Hurdle Step)',
    domain: 'ثبات تک‌پایی، تعادل پلویک و تحرک مفصل ران',
    defaultScore: 2,
  },
  {
    id: 'inLineLunge',
    name: 'لانج در یک خط (In-Line Lunge)',
    domain: 'ثبات چرخش لگن و انتقال نیرو در صفحه ساجیتال',
    defaultScore: 3,
  },
  {
    id: 'shoulderMobility',
    name: 'تحرک کمربند شانه‌ای (Shoulder Mobility)',
    domain: 'چرخش داخلی/خارجی همزمان و رترکشن اسکاپولا',
    defaultScore: 2,
  },
  {
    id: 'legRaise',
    name: 'بالا آوردن پای صاف (Active Straight-Leg Raise)',
    domain: 'انعطاف زنجیره خلفی و همسترینگ بدون چرخش لگن',
    defaultScore: 3,
  },
  {
    id: 'trunkStability',
    name: 'شنای ثبات تنه (Trunk Stability Push-Up)',
    domain: 'ثبات ضد اکستنشن کور و انتقال توان بالاتنه',
    defaultScore: 2,
  },
  {
    id: 'rotaryStability',
    name: 'ثبات چرخشی (Rotary Stability)',
    domain: 'کنترل عصبی-عضلانی چندصفحه‌ای لگن و ستون فقرات',
    defaultScore: 2,
  },
]

// ── 1RM Core Lifts Benchmark Definition ──────────────────────────────────────
const DEFAULT_1RM_BENCHMARKS = [
  { id: 'squat', name: 'اسکوات هالتر از پشت', currentKg: 125, initialKg: 110, category: 'پایین‌تنه' },
  { id: 'bench', name: 'پرس سینه هالتر تخت', currentKg: 95, initialKg: 85, category: 'بالاتنه فشاری' },
  { id: 'deadlift', name: 'ددلیفت کانونیکال', currentKg: 145, initialKg: 130, category: 'زنجیره خلفی' },
  { id: 'press', name: 'پرس سرشانه هالتر نظامی', currentKg: 62.5, initialKg: 55, category: 'کمربند شانه' },
]

export default function CoachNotesLogsSection({
  selectedTrainee,
  onAddCoachNote,
  onExportPdf,
  onUpdateMedicalNotes,
}) {
  const [isEditingMedical, setIsEditingMedical] = useState(false)
  const [injuries, setInjuries] = useState(
    selectedTrainee?.notes?.injuries || 'آسیب‌دیدگی قدیمی مهره L5-S1 (دیسک خفیف کمری)'
  )
  const [prohibitedExercises, setProhibitedExercises] = useState(
    selectedTrainee?.notes?.prohibitedExercises || 'ددلیفت سنگین هالتر، اسکوات آزاد با بار بیش از ۸۰٪ 1RM'
  )
  const [medicalCaveats, setMedicalCaveats] = useState(
    selectedTrainee?.notes?.medicalNotes || 'پرهیز از حرکات با بار محوری مستقیم روی ستون فقرات بدون تکیه‌گاه'
  )

  // FMS Module State
  const [fmsScores, setFmsScores] = useState({
    deepSquat: 2,
    hurdleStep: 2,
    inLineLunge: 3,
    shoulderMobility: 2,
    legRaise: 3,
    trunkStability: 2,
    rotaryStability: 2,
  })
  const [isEditingFms, setIsEditingFms] = useState(false)

  // 1RM Benchmarks State
  const [benchmarks, setBenchmarks] = useState(DEFAULT_1RM_BENCHMARKS)
  const [editingLiftId, setEditingLiftId] = useState(null)
  const [newKgVal, setNewKgVal] = useState('')

  // Coach Note Form State
  const [isAddingNote, setIsAddingNote] = useState(false)
  const [noteText, setNoteText] = useState('')

  // Calculate total FMS score out of 21
  const totalFmsScore = useMemo(() => {
    return Object.values(fmsScores).reduce((acc, score) => acc + (Number(score) || 0), 0)
  }, [fmsScores])

  const fmsEvaluation = useMemo(() => {
    if (totalFmsScore >= 18) {
      return {
        label: 'بیومکانیک عالی و ریسک آسیب حداقل',
        status: 'optimal',
        badgeColor: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
        desc: 'شاگرد در اجرای الگوهای حرکتی تقارن کامل دارد و مجاز به استفاده از بارهای حداکثری و تمرینات پرتوان است.',
      }
    }
    if (totalFmsScore >= 14) {
      return {
        label: 'زنجیره حرکتی قابل‌قبول (نیازمند اصلاح)',
        status: 'moderate',
        badgeColor: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25',
        desc: 'وجود جبران‌های حرکتی جزئی؛ حرکات اصلاحی پیش از شروع ست‌های سنگین الزامی است.',
      }
    }
    return {
      label: 'هشدار ریسک بالای آسیب عضلانی-اسکلتی',
      status: 'high_risk',
      badgeColor: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/25 animate-pulse',
      desc: 'اختلال عملکردی در زنجیره حرکتی؛ از بارهای محوری و تمرینات پرتوان خودداری شود.',
    }
  }, [totalFmsScore])

  const handleSaveMedical = () => {
    onUpdateMedicalNotes?.({
      injuries,
      prohibitedExercises,
      medicalNotes: medicalCaveats,
    })
    setIsEditingMedical(false)
  }

  const handleSaveNote = () => {
    if (!noteText.trim()) return
    onAddCoachNote?.({
      date: '۱۴۰۵/۰۱/۲۵',
      author: 'مربی ارشد',
      text: noteText.trim(),
    })
    setNoteText('')
    setIsAddingNote(false)
  }

  const handleUpdate1RmRecord = liftId => {
    const num = Number(newKgVal)
    if (!num || num <= 0) return
    setBenchmarks(prev =>
      prev.map(b => (b.id === liftId ? { ...b, currentKg: num } : b))
    )
    setEditingLiftId(null)
    setNewKgVal('')
  }

  const coachLogs = selectedTrainee?.notes?.coachLogs || [
    {
      date: '۱۴۰۵/۰۱/۱۵',
      author: 'مربی شایان',
      text: 'پیشرفت عالی در اجرای فرم اسکوات جعبه؛ درد ناحیه کمری کاملاً برطرف شده است.',
    },
    {
      date: '۱۴۰۴/۱۲/۲۰',
      author: 'مربی شایان',
      text: 'پایبندی شاگرد به برنامه غذایی بالای ۸۵ درصد است. حجم عضلات سینه در فاز هایپرتروفی صعودی است.',
    },
  ]

  const traineeWeightKg = selectedTrainee?.weightKg || 82

  return (
    <div className="space-y-4 font-sans text-start">
      {/* 1. Medical Advisories & Biomechanical Restrictions Card */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3.5">
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <Icon name="alertTriangle" size={17} />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[var(--label)] m-0">
                ملاحظات پزشکی، آسیب‌دیدگی‌ها و هشدارهای بیومکانیک
              </h3>
              <p className="text-xs text-[var(--label-3)] m-0 mt-0.5">
                هماهنگ با موتور تطبیق خودکار پرهیزهای حرکتی در طراح برنامه تمرینی
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsEditingMedical(v => !v)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
          >
            <Icon name={isEditingMedical ? 'x' : 'edit'} size={13} />
            <span>{isEditingMedical ? 'انصراف' : 'ویرایش محدودیت‌ها'}</span>
          </button>
        </div>

        {isEditingMedical ? (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 space-y-3 text-xs">
            <div>
              <label className="font-bold text-rose-700 dark:text-rose-400 block mb-1">
                سوابق آسیب‌دیدگی یا درد مفاصل (زانو، دیسک کمر، شانه):
              </label>
              <input
                type="text"
                value={injuries}
                onChange={e => setInjuries(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] focus:outline-none"
              />
            </div>

            <div>
              <label className="font-bold text-rose-700 dark:text-rose-400 block mb-1">
                حرکات ممنوعه یا پرخطر (لیست سیاه حرکتی):
              </label>
              <input
                type="text"
                value={prohibitedExercises}
                onChange={e => setProhibitedExercises(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] focus:outline-none"
              />
            </div>

            <div>
              <label className="font-bold text-rose-700 dark:text-rose-400 block mb-1">
                توصیه‌های بیومکانیک مربی در طول تمرین:
              </label>
              <input
                type="text"
                value={medicalCaveats}
                onChange={e => setMedicalCaveats(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] focus:outline-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSaveMedical}
                className="px-4 py-1.5 rounded-xl bg-rose-600 text-white font-black cursor-pointer hover:bg-rose-500 shadow-2xs"
              >
                ذخیره در پروفایل سلامت شاگرد
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-rose-500/5 border border-rose-500/15 space-y-1">
              <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400">آسیب‌دیدگی‌های ثبت‌شده:</span>
              <p className="text-xs font-semibold text-[var(--label)] m-0">
                {injuries || 'آسیب‌دیدگی خاصی ثبت نشده است.'}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-rose-500/5 border border-rose-500/15 space-y-1">
              <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400">حرکات ممنوعه بیومکانیک:</span>
              <p className="text-xs font-bold text-rose-600 dark:text-rose-400 m-0">
                {prohibitedExercises || 'موردی تعریف نشده'}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1">
              <span className="text-[11px] font-bold text-[var(--label-2)]">ملاحظات و تمهیدات اجرایی:</span>
              <p className="text-xs font-medium text-[var(--label)] m-0">
                {medicalCaveats || 'موردی ثبت نشده'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 2. Functional Movement Screen (FMS) Assessment Module */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Icon name="target" size={17} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-extrabold text-[var(--label)] m-0">
                  غربالگری عملکردی ۷ گانه حرکتی (FMS Protocol)
                </h3>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${fmsEvaluation.badgeColor}`}>
                  امتیاز کل: {toPersianDigits(totalFmsScore)} از ۲۱
                </span>
              </div>
              <p className="text-xs text-[var(--label-3)] m-0 mt-0.5">
                ارزیابی زنجیره حرکتی، عدم تقارن مفاصل و پایش ریسک آسیب عضلانی-اسکلتی
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsEditingFms(v => !v)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
          >
            <Icon name={isEditingFms ? 'x' : 'edit'} size={13} />
            <span>{isEditingFms ? 'اتمام ثبت' : 'ثبت نمرات تست FMS'}</span>
          </button>
        </div>

        {/* FMS Overall Score Banner */}
        <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between flex-wrap gap-2 text-xs">
          <div className="space-y-0.5">
            <div className="font-extrabold text-[var(--label)]">
              وضعیت ارزیابی بیومکانیک: <span className="underline">{fmsEvaluation.label}</span>
            </div>
            <div className="text-[11px] text-[var(--label-3)]">{fmsEvaluation.desc}</div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-end">
              <div className="text-[10px] text-[var(--label-3)]">نمره FMS شاگرد</div>
              <div className="text-lg font-black font-mono text-purple-600 dark:text-purple-400">
                {toPersianDigits(totalFmsScore)} / ۲۱
              </div>
            </div>
          </div>
        </div>

        {/* FMS 7-Tests Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {FMS_TESTS.map((test, idx) => {
            const score = fmsScores[test.id] || 0
            return (
              <div
                key={test.id}
                className="p-3 rounded-xl bg-[var(--surface-2)]/60 border border-[var(--sep)] flex flex-col justify-between space-y-2"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[var(--label)]">
                      {idx + 1}. {test.name.split('(')[0]}
                    </span>
                    <span
                      className={`text-[10px] font-black px-1.5 py-0.5 rounded font-mono ${
                        score === 3
                          ? 'bg-emerald-500/15 text-emerald-600'
                          : score === 2
                          ? 'bg-blue-500/15 text-blue-600'
                          : score === 1
                          ? 'bg-amber-500/15 text-amber-600'
                          : 'bg-rose-500/15 text-rose-600'
                      }`}
                    >
                      نمره {toPersianDigits(score)}
                    </span>
                  </div>
                  <div className="text-[10px] text-[var(--label-3)] mt-1">{test.domain}</div>
                </div>

                {isEditingFms ? (
                  <div className="flex items-center justify-between pt-1 border-t border-[var(--sep)]">
                    <span className="text-[10px] text-[var(--label-3)]">نمره (۰ تا ۳):</span>
                    <div className="flex gap-1">
                      {[0, 1, 2, 3].map(sVal => (
                        <button
                          key={sVal}
                          type="button"
                          onClick={() => setFmsScores(prev => ({ ...prev, [test.id]: sVal }))}
                          className={`w-6 h-6 rounded text-[11px] font-bold cursor-pointer transition-colors ${
                            score === sVal
                              ? 'bg-purple-600 text-white shadow-2xs'
                              : 'bg-[var(--surface)] text-[var(--label-2)] border border-[var(--sep)]'
                          }`}
                        >
                          {toPersianDigits(sVal)}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-[10px] text-[var(--label-3)] pt-1 border-t border-[var(--sep)]">
                    {score === 3 && '✅ الگوی حرکتی بدون انحراف'}
                    {score === 2 && '⚠️ جبران حرکتی در مفاصل مجاور'}
                    {score === 1 && '❌ ناتوانی در تکمیل بدون نقص دامنه'}
                    {score === 0 && '⛔ احساس درد در مفصل حین آزمون'}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* 3. 1RM Benchmark Tracker Card */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Icon name="dumbbell" size={17} />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[var(--label)] m-0">
                پایش رکوردهای بیشینه ۱RM در حرکات اصلی
              </h3>
              <p className="text-xs text-[var(--label-3)] m-0 mt-0.5">
                تطبیق توان قدرتی بر اساس وزن بدن ({toPersianDigits(traineeWeightKg)} کیلوگرم) و محاسبه نرخ رشد دوره
              </p>
            </div>
          </div>
        </div>

        {/* 1RM Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {benchmarks.map(lift => {
            const growthPct = Math.round(((lift.currentKg - lift.initialKg) / lift.initialKg) * 100 * 10) / 10
            const strengthRatio = (lift.currentKg / traineeWeightKg).toFixed(2)

            return (
              <div
                key={lift.id}
                className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[var(--label)]">{lift.name}</span>
                    <span className="text-[10px] text-[var(--label-3)]">{lift.category}</span>
                  </div>

                  <div className="flex items-baseline gap-1 mt-2 font-mono">
                    <span className="text-xl font-black text-[var(--label)]">
                      {toPersianDigits(lift.currentKg)}
                    </span>
                    <span className="text-xs text-[var(--label-3)] font-normal">کیلوگرم</span>
                  </div>

                  <div className="flex items-center justify-between text-[10.5px] mt-1 pt-1 border-t border-[var(--sep)]">
                    <span className="text-[var(--label-3)]">رشد دوره:</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                      +{toPersianDigits(growthPct)}٪
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[10.5px] mt-0.5">
                    <span className="text-[var(--label-3)]">نسبت به وزن:</span>
                    <span className="font-bold text-blue-600 dark:text-blue-400 font-mono">
                      {toPersianDigits(strengthRatio)}× BW
                    </span>
                  </div>
                </div>

                {editingLiftId === lift.id ? (
                  <div className="flex items-center gap-1 pt-2 border-t border-[var(--sep)]">
                    <input
                      type="number"
                      placeholder="وزنه (kg)"
                      value={newKgVal}
                      onChange={e => setNewKgVal(e.target.value)}
                      className="w-full px-2 py-1 rounded border border-[var(--sep)] bg-[var(--surface)] text-xs font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => handleUpdate1RmRecord(lift.id)}
                      className="px-2 py-1 rounded bg-amber-600 text-white text-[10px] font-bold cursor-pointer"
                    >
                      ثبت
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingLiftId(null)}
                      className="px-1.5 py-1 text-[var(--label-3)] text-[10px] cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => { setEditingLiftId(lift.id); setNewKgVal(String(lift.currentKg)) }}
                    className="w-full py-1 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-[10.5px] font-bold text-[var(--label-2)] hover:text-amber-600 transition-colors cursor-pointer"
                  >
                    ثبت رکورد جدید
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* 4. Confidential Coach Log & Notes Card */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3.5">
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Icon name="bookmark" size={17} />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[var(--label)] m-0">
                یادداشت‌های محرمانه مربی و سوابق رفتاری
              </h3>
              <p className="text-xs text-[var(--label-3)] m-0 mt-0.5">
                ثبت تاریخچه پیشرفت، انگیزه و بازخوردهای خصوصی مربی
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onExportPdf}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
            >
              <Icon name="download" size={13} />
              <span>خروجی PDF</span>
            </button>
            <button
              type="button"
              onClick={() => setIsAddingNote(v => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black bg-purple-600 hover:bg-purple-500 text-white shadow-xs cursor-pointer transition-colors"
            >
              <Icon name={isAddingNote ? 'x' : 'plus'} size={13} />
              <span>{isAddingNote ? 'انصراف' : 'ثبت یادداشت'}</span>
            </button>
          </div>
        </div>

        {isAddingNote && (
          <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/20 space-y-2 text-xs">
            <label className="font-bold text-purple-700 dark:text-purple-300 block">
              متن یادداشت محرمانه مربی برای این جلسه یا دوره:
            </label>
            <textarea
              rows={3}
              value={noteText}
              onChange={e => setNoteText(e.target.value)}
              placeholder="مثلاً: وضعیت ریکاوری شاگرد بررسی شد. در ست‌های پایانی اسکوات نیاز به حمایت ذهنی بیشتر دارد..."
              className="w-full p-2.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] focus:outline-none"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSaveNote}
                className="px-4 py-1.5 rounded-xl bg-purple-600 text-white font-black cursor-pointer hover:bg-purple-500 shadow-2xs"
              >
                ثبت در سوابق شاگرد
              </button>
            </div>
          </div>
        )}

        {/* Coach Logs List */}
        <div className="space-y-2.5">
          {coachLogs.map((log, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1.5"
            >
              <div className="flex items-center justify-between text-xs text-[var(--label-3)]">
                <span className="font-mono">{log.date}</span>
                <span className="font-bold text-[var(--label-2)]">مربی: {log.author}</span>
              </div>
              <p className="text-xs text-[var(--label)] leading-relaxed m-0 font-medium">
                {log.text}
              </p>
            </div>
          ))}

          {coachLogs.length === 0 && (
            <div className="p-6 text-center text-xs text-[var(--label-3)]">
              یادداشتی برای این شاگرد ثبت نشده است.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
