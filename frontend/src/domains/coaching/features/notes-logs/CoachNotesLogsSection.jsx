import { useState, useMemo } from 'react'
import { toPersianDigits, getPersianDate } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

// ── FMS 7-Movement Protocol Definition ───────────────────────────────────────
const FMS_TESTS = [
  {
    id: 'deepSquat',
    name: 'اسکوات بالای سر (Deep Overhead Squat)',
    domain: 'تحرک همزمان مچ، زانو، هیپ و اکستنشن سینه',
  },
  {
    id: 'hurdleStep',
    name: 'عبور از مانع (Hurdle Step)',
    domain: 'ثبات تک‌پایی، تعادل پلویک و تحرک مفصل ران',
  },
  {
    id: 'inLineLunge',
    name: 'لانج در یک خط (In-Line Lunge)',
    domain: 'ثبات چرخش لگن و انتقال نیرو در صفحه ساجیتال',
  },
  {
    id: 'shoulderMobility',
    name: 'تحرک کمربند شانه‌ای (Shoulder Mobility)',
    domain: 'چرخش داخلی/خارجی همزمان و رترکشن اسکاپولا',
  },
  {
    id: 'legRaise',
    name: 'بالا آوردن پای صاف (Active Straight-Leg Raise)',
    domain: 'انعطاف زنجیره خلفی و همسترینگ بدون چرخش لگن',
  },
  {
    id: 'trunkStability',
    name: 'شنای ثبات تنه (Trunk Stability Push-Up)',
    domain: 'ثبات ضد اکستنشن کور و انتقال توان بالاتنه',
  },
  {
    id: 'rotaryStability',
    name: 'ثبات چرخشی (Rotary Stability)',
    domain: 'کنترل عصبی-عضلانی چندصفحه‌ای لگن و ستون فقرات',
  },
]

// ── 1RM Core Lifts Benchmark Definition ──────────────────────────────────────
const DEFAULT_1RM_BENCHMARKS = [
  { id: 'squat', name: 'اسکوات هالتر', keyword: 'اسکوات', category: 'پایین‌تنه' },
  { id: 'bench', name: 'پرس سینه هالتر', keyword: 'پرس سینه', category: 'بالاتنه فشاری' },
  { id: 'deadlift', name: 'ددلیفت', keyword: 'ددلیفت', category: 'زنجیره خلفی' },
  { id: 'press', name: 'پرس سرشانه هالتر نظامی', keyword: 'پرس سرشانه', category: 'کمربند شانه' },
]

const NOT_LOGGED = 'ثبت نشده'

function num(value) {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : null
}

function fmsScoreOf(notes, testId) {
  const stored = notes?.fms?.[testId] ?? notes?.fmsScores?.[testId]
  const n = Number(stored)
  return Number.isFinite(n) && n >= 0 && n <= 3 ? n : null
}

function buildBenchmarks(strengthProgress, notes) {
  const records = Array.isArray(strengthProgress) ? strengthProgress : []
  return DEFAULT_1RM_BENCHMARKS.map(row => {
    const found = records.find(r => String(r?.exercise || '').includes(row.keyword))
    return {
      id: row.id,
      name: found?.exercise || row.name,
      category: row.category,
      currentKg: num(found?.current1RM ?? found?.currentKg) ?? num(notes?.oneRm?.[row.id]),
      initialKg: num(found?.start1RM ?? found?.initialKg),
    }
  })
}

export default function CoachNotesLogsSection({
  selectedTrainee,
  onAddCoachNote,
  onExportPdf,
  onUpdateMedicalNotes,
}) {
  const [isEditingMedical, setIsEditingMedical] = useState(false)
  const [injuries, setInjuries] = useState(selectedTrainee?.notes?.injuries || '')
  const [prohibitedExercises, setProhibitedExercises] = useState(
    selectedTrainee?.notes?.prohibitedExercises || ''
  )
  const [medicalCaveats, setMedicalCaveats] = useState(selectedTrainee?.notes?.medicalNotes || '')

  // FMS Module State
  const [fmsScores, setFmsScores] = useState(() => {
    const seeded = {}
    FMS_TESTS.forEach(test => {
      seeded[test.id] = fmsScoreOf(selectedTrainee?.notes, test.id)
    })
    return seeded
  })
  const [isEditingFms, setIsEditingFms] = useState(false)

  // 1RM Benchmarks State
  const [benchmarks, setBenchmarks] = useState(() =>
    buildBenchmarks(selectedTrainee?.strengthProgress, selectedTrainee?.notes)
  )
  const [editingLiftId, setEditingLiftId] = useState(null)
  const [newKgVal, setNewKgVal] = useState('')

  // Coach Note Form State
  const [isAddingNote, setIsAddingNote] = useState(false)
  const [noteText, setNoteText] = useState('')

  // Calculate total FMS score out of 21 — only from movements actually scored
  const scoredFms = useMemo(
    () => FMS_TESTS.map(test => fmsScores[test.id]).filter(score => score != null),
    [fmsScores]
  )
  const totalFmsScore = useMemo(
    () => (scoredFms.length === 0 ? null : scoredFms.reduce((acc, score) => acc + Number(score), 0)),
    [scoredFms]
  )

  const fmsEvaluation = useMemo(() => {
    if (totalFmsScore == null) {
      return {
        label: `غربالگری FMS برای این شاگرد ${NOT_LOGGED} است`,
        status: 'unrated',
        badgeColor: 'bg-[var(--surface-3)] text-[var(--label-3)] border-[var(--sep)]',
        desc: 'با «ثبت نمرات تست FMS» نمرات هر الگوی حرکتی را وارد کنید؛ جمع و تفسیر بر اساس همان نمرات محاسبه می‌شود.',
      }
    }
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
      badgeColor: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/25',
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
    const today = getPersianDate(new Date())
    onAddCoachNote?.({
      date: toPersianDigits(
        `${today.year}/${String(today.month).padStart(2, '0')}/${String(today.day).padStart(2, '0')}`
      ),
      author: selectedTrainee?.coachName || 'مربی رسمی بیوپاد',
      text: noteText.trim(),
    })
    setNoteText('')
    setIsAddingNote(false)
  }

  const handleUpdate1RmRecord = liftId => {
    const value = Number(newKgVal)
    if (!value || value <= 0) return
    setBenchmarks(prev =>
      prev.map(b => (b.id === liftId ? { ...b, currentKg: value } : b))
    )
    setEditingLiftId(null)
    setNewKgVal('')
  }

  const coachLogs = Array.isArray(selectedTrainee?.notes?.coachLogs)
    ? selectedTrainee.notes.coachLogs
    : []

  const traineeWeightKg = num(
    selectedTrainee?.biometrics?.weightKg ?? selectedTrainee?.weightKg
  )

  return (
    <div className="dossier-section-wrap font-sans text-start">
      {/* 1. Medical Advisories & Biomechanical Restrictions Card */}
      <div className="coach-card space-y-3.5">
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <Icon name="warning" size={17} />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[var(--label)] m-0">
                ملاحظات پزشکی، آسیب‌دیدگی‌ها و هشدارهای بیومکانیک
              </h3>
              <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
                هماهنگ با موتور تطبیق خودکار پرهیزهای حرکتی در طراح برنامه تمرینی
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsEditingMedical(v => !v)}
            className="inline-flex items-center justify-center gap-1 min-h-11 px-3 rounded-xl text-xs font-bold bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)] hover:bg-[var(--surface-3)] cursor-pointer transition-colors"
          >
            <Icon name={isEditingMedical ? 'xmark' : 'pencil'} size={14} />
            <span>{isEditingMedical ? 'انصراف' : 'ویرایش محدودیت‌ها'}</span>
          </button>
        </div>

        {isEditingMedical ? (
          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-3 text-xs">
            <div>
              <label className="font-bold text-[var(--label-2)] block mb-1">
                سوابق آسیب‌دیدگی یا درد مفاصل (زانو، دیسک کمر، شانه):
              </label>
              <input
                type="text"
                value={injuries}
                placeholder="مثلاً: دیسک خفیف کمری — یا خالی اگر موردی نیست"
                onChange={e => setInjuries(e.target.value)}
                className="w-full min-h-11 px-3 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-base text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
              />
            </div>

            <div>
              <label className="font-bold text-[var(--label-2)] block mb-1">
                حرکات ممنوعه یا پرخطر (لیست سیاه حرکتی):
              </label>
              <input
                type="text"
                value={prohibitedExercises}
                placeholder="حرکت‌هایی که برای این شاگرد ممنوع است"
                onChange={e => setProhibitedExercises(e.target.value)}
                className="w-full min-h-11 px-3 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-base text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
              />
            </div>

            <div>
              <label className="font-bold text-[var(--label-2)] block mb-1">
                توصیه‌های بیومکانیک مربی در طول تمرین:
              </label>
              <input
                type="text"
                value={medicalCaveats}
                placeholder="تمهیدات اجرایی مربی در حین تمرین"
                onChange={e => setMedicalCaveats(e.target.value)}
                className="w-full min-h-11 px-3 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-base text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSaveMedical}
                className="min-h-11 px-4 rounded-xl bg-[var(--amber)] text-[#20160a] text-xs font-black cursor-pointer hover:brightness-105 transition-[filter]"
              >
                ذخیره در پروفایل سلامت شاگرد
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1">
              <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400">آسیب‌دیدگی‌های ثبت‌شده:</span>
              <p className="text-xs font-semibold text-[var(--label)] m-0">
                {injuries || 'آسیب‌دیدگی خاصی ثبت نشده است.'}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1">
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
      <div className="coach-card space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[var(--amber)]/15 text-[var(--amber)] flex items-center justify-center">
              <Icon name="target" size={17} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-extrabold text-[var(--label)] m-0">
                  غربالگری عملکردی ۷ گانه حرکتی (FMS Protocol)
                </h3>
                <span className={`text-[10.5px] font-black px-2 py-0.5 rounded-full border ${fmsEvaluation.badgeColor}`}>
                  {totalFmsScore == null
                    ? `امتیاز کل: ${NOT_LOGGED}`
                    : `امتیاز کل: ${toPersianDigits(totalFmsScore)} از ۲۱`}
                </span>
              </div>
              <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
                ارزیابی زنجیره حرکتی، عدم تقارن مفاصل و پایش ریسک آسیب عضلانی-اسکلتی
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsEditingFms(v => !v)}
            className="inline-flex items-center justify-center gap-1 min-h-11 px-3 rounded-xl text-xs font-bold bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)] hover:bg-[var(--surface-3)] cursor-pointer transition-colors"
          >
            <Icon name={isEditingFms ? 'xmark' : 'pencil'} size={14} />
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
              <div className="text-[10.5px] text-[var(--label-3)]">نمره FMS شاگرد</div>
              <div className="text-lg font-black font-mono text-[var(--amber)]">
                {totalFmsScore == null ? '—' : `${toPersianDigits(totalFmsScore)} / ۲۱`}
              </div>
              {totalFmsScore != null && scoredFms.length < FMS_TESTS.length && (
                <div className="text-[10.5px] text-[var(--label-3)]">
                  {toPersianDigits(scoredFms.length)} از {toPersianDigits(FMS_TESTS.length)} حرکت نمره‌گیری شده
                </div>
              )}
            </div>
          </div>
        </div>

        {/* FMS 7-Tests Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {FMS_TESTS.map((test, idx) => {
            const score = fmsScores[test.id]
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
                        score == null
                          ? 'bg-[var(--surface-3)] text-[var(--label-3)]'
                          : score === 3
                          ? 'bg-emerald-500/15 text-emerald-600'
                          : score === 2
                          ? 'bg-[var(--amber)]/15 text-[var(--amber)]'
                          : score === 1
                          ? 'bg-[var(--surface-3)] text-[var(--label-2)]'
                          : 'bg-rose-500/15 text-rose-600'
                      }`}
                    >
                      {score == null ? NOT_LOGGED : `نمره ${toPersianDigits(score)}`}
                    </span>
                  </div>
                  <div className="text-[10px] text-[var(--label-3)] mt-1">{test.domain}</div>
                </div>

                {isEditingFms ? (
                  <div className="flex items-center justify-between pt-1 border-t border-[var(--sep)] flex-wrap gap-1.5">
                    <span className="text-[10.5px] text-[var(--label-3)]">نمره (۰ تا ۳):</span>
                    <div className="flex gap-1">
                      {[0, 1, 2, 3].map(sVal => (
                        <button
                          key={sVal}
                          type="button"
                          onClick={() => setFmsScores(prev => ({ ...prev, [test.id]: sVal }))}
                          className={`w-11 h-11 rounded-lg text-[13px] font-bold cursor-pointer transition-colors ${
                            score === sVal
                              ? 'bg-[var(--amber)] text-[#20160a] shadow-2xs'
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
                    {score === 3 && 'الگوی حرکتی بدون انحراف'}
                    {score === 2 && 'جبران حرکتی در مفاصل مجاور'}
                    {score === 1 && 'ناتوانی در تکمیل بدون نقص دامنه'}
                    {score === 0 && 'احساس درد در مفصل حین آزمون'}
                    {score == null && 'نمره‌ای برای این حرکت ثبت نشده است.'}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* 3. 1RM Benchmark Tracker Card */}
      <div className="coach-card space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[var(--amber)]/15 text-[var(--amber)] flex items-center justify-center">
              <Icon name="dumbbell" size={17} />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[var(--label)] m-0">
                پایش رکوردهای بیشینه ۱RM در حرکات اصلی
              </h3>
              <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
                {traineeWeightKg == null
                  ? `وزن بدن این شاگرد ${NOT_LOGGED} است؛ نسبت قدرتی محاسبه نمی‌شود.`
                  : `تطبیق توان قدرتی بر اساس وزن بدن ${toPersianDigits(traineeWeightKg)} کیلوگرم`}
              </p>
            </div>
          </div>
        </div>

        {/* 1RM Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {benchmarks.map(lift => {
            const growthPct =
              lift.currentKg == null || lift.initialKg == null
                ? null
                : Math.round(((lift.currentKg - lift.initialKg) / lift.initialKg) * 100 * 10) / 10
            const strengthRatio =
              lift.currentKg == null || traineeWeightKg == null
                ? null
                : (lift.currentKg / traineeWeightKg).toFixed(2)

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
                    <span
                      className={`text-xl font-black ${lift.currentKg == null ? 'text-[var(--label-3)]' : 'text-[var(--label)]'}`}
                    >
                      {lift.currentKg == null ? '—' : toPersianDigits(lift.currentKg)}
                    </span>
                    <span className="text-xs text-[var(--label-3)] font-normal">
                      {lift.currentKg == null ? NOT_LOGGED : 'کیلوگرم'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[10.5px] mt-1 pt-1 border-t border-[var(--sep)]">
                    <span className="text-[var(--label-3)]">رشد دوره:</span>
                    {growthPct == null ? (
                      <span className="font-bold text-[var(--label-3)] font-mono">—</span>
                    ) : (
                      <span
                        className={`font-bold font-mono ${
                          growthPct < 0 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {growthPct >= 0 ? '+' : '−'}
                        {toPersianDigits(Math.abs(growthPct))}٪
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[10.5px] mt-0.5">
                    <span className="text-[var(--label-3)]">نسبت به وزن:</span>
                    <span className="font-bold text-[var(--label-2)] font-mono">
                      {strengthRatio == null ? '—' : `${toPersianDigits(strengthRatio)}× BW`}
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
                      className="w-full min-w-0 min-h-11 px-2 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-base font-mono focus:outline-none focus:border-[var(--amber)]"
                    />
                    <button
                      type="button"
                      onClick={() => handleUpdate1RmRecord(lift.id)}
                      className="shrink-0 min-h-11 px-3 rounded-lg bg-[var(--amber)] text-[#20160a] text-xs font-bold cursor-pointer"
                    >
                      ثبت
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingLiftId(null)}
                      aria-label="انصراف از ثبت رکورد"
                      className="shrink-0 w-11 h-11 rounded-lg text-[var(--label-3)] text-base cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => { setEditingLiftId(lift.id); setNewKgVal(lift.currentKg == null ? '' : String(lift.currentKg)) }}
                    className="w-full min-h-11 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-[11px] font-bold text-[var(--label-2)] hover:text-[var(--amber)] transition-colors cursor-pointer"
                  >
                    {lift.currentKg == null ? 'ثبت اولین رکورد' : 'ثبت رکورد جدید'}
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* 4. Confidential Coach Log & Notes Card */}
      <div className="coach-card space-y-3.5">
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[var(--amber)]/15 text-[var(--amber)] flex items-center justify-center">
              <Icon name="bookmark" size={17} />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[var(--label)] m-0">
                یادداشت‌های محرمانه مربی و سوابق رفتاری
              </h3>
              <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
                ثبت تاریخچه پیشرفت، انگیزه و بازخوردهای خصوصی مربی
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
            <button
              type="button"
              onClick={onExportPdf}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-11 px-3 rounded-xl text-xs font-bold bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)] hover:bg-[var(--surface-3)] cursor-pointer transition-colors"
            >
              <Icon name="download" size={14} />
              <span>خروجی PDF</span>
            </button>
            <button
              type="button"
              onClick={() => setIsAddingNote(v => !v)}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-11 px-3 rounded-xl text-xs font-black bg-[var(--amber)] hover:brightness-105 text-[#20160a] shadow-xs cursor-pointer transition-[filter]"
            >
              <Icon name={isAddingNote ? 'xmark' : 'plus'} size={14} />
              <span>{isAddingNote ? 'انصراف' : 'ثبت یادداشت'}</span>
            </button>
          </div>
        </div>

        {isAddingNote && (
          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2 text-xs">
            <label className="font-bold text-[var(--label-2)] block">
              متن یادداشت محرمانه مربی برای این جلسه یا دوره:
            </label>
            <textarea
              rows={3}
              value={noteText}
              onChange={e => setNoteText(e.target.value)}
              placeholder="مثلاً: وضعیت ریکاوری شاگرد بررسی شد. در ست‌های پایانی اسکوات نیاز به حمایت ذهنی بیشتر دارد..."
              className="w-full min-h-[92px] p-3 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-base sm:text-xs text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSaveNote}
                className="min-h-11 px-4 rounded-xl bg-[var(--amber)] text-[#20160a] text-xs font-black cursor-pointer hover:brightness-105 transition-[filter]"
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
                <span className="font-mono">{log.date || NOT_LOGGED}</span>
                <span className="font-bold text-[var(--label-2)]">مربی: {log.author || 'مربی رسمی بیوپاد'}</span>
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
