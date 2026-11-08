import { useState, useMemo } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { toPersianDigits, getPersianDate } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { TextField, TextArea } from '@shared/ui/controls.jsx'
import DossierCard from '@domains/coaching/components/ui/DossierCard.jsx'
import DossierEmptyState from '@domains/coaching/components/ui/DossierEmptyState.jsx'
import MetricTile from '@domains/coaching/components/ui/MetricTile.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'

const EASE = [0.22, 1, 0.36, 1]

const compactBtn =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 text-[12px] font-extrabold transition-colors active:scale-[0.98]'
const amberBtn =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[var(--amber)] px-3.5 text-[12px] font-black text-[#20160a] transition-[filter] hover:brightness-105 active:scale-[0.98]'

const FMS_TONE = { unrated: 'neutral', optimal: 'ok', moderate: 'amber', high_risk: 'rose' }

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
  const reduce = useReducedMotion()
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
        desc: 'با «ثبت نمرات تست FMS» نمرات هر الگوی حرکتی را وارد کنید؛ جمع و تفسیر بر اساس همان نمرات محاسبه می‌شود.',
      }
    }
    if (totalFmsScore >= 18) {
      return {
        label: 'بیومکانیک عالی و ریسک آسیب حداقل',
        status: 'optimal',
        desc: 'شاگرد در اجرای الگوهای حرکتی تقارن کامل دارد و مجاز به استفاده از بارهای حداکثری و تمرینات پرتوان است.',
      }
    }
    if (totalFmsScore >= 14) {
      return {
        label: 'زنجیره حرکتی قابل‌قبول (نیازمند اصلاح)',
        status: 'moderate',
        desc: 'وجود جبران‌های حرکتی جزئی؛ حرکات اصلاحی پیش از شروع ست‌های سنگین الزامی است.',
      }
    }
    return {
      label: 'هشدار ریسک بالای آسیب عضلانی-اسکلتی',
      status: 'high_risk',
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
      <DossierCard
        icon="warning"
        tone="danger"
        title="ملاحظات پزشکی، آسیب‌دیدگی‌ها و هشدارهای بیومکانیک"
        subtitle="هماهنگ با موتور تطبیق خودکار پرهیزهای حرکتی در طراح برنامه تمرینی"
        delay={0.04}
        actions={
          <button
            type="button"
            onClick={() => setIsEditingMedical(v => !v)}
            aria-expanded={isEditingMedical}
            className={`${compactBtn} ${
              isEditingMedical
                ? 'border-[var(--red)]/40 bg-[var(--red)]/10 text-[var(--red)]'
                : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
            }`}
          >
            <Icon name={isEditingMedical ? 'xmark' : 'pencil'} size={14} className="shrink-0" />
            <span>{isEditingMedical ? 'انصراف' : 'ویرایش محدودیت‌ها'}</span>
          </button>
        }
      >
        {isEditingMedical ? (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.26, ease: EASE }}
            className="flex flex-col gap-2.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3"
          >
            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] font-extrabold text-[var(--label-2)]">
                سوابق آسیب‌دیدگی یا درد مفاصل (زانو، دیسک کمر، شانه):
              </span>
              <TextField
                type="text"
                value={injuries}
                placeholder="مثلاً: دیسک خفیف کمری — یا خالی اگر موردی نیست"
                onChange={e => setInjuries(e.target.value)}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] font-extrabold text-[var(--label-2)]">
                حرکات ممنوعه یا پرخطر (لیست سیاه حرکتی):
              </span>
              <TextField
                type="text"
                value={prohibitedExercises}
                placeholder="حرکت‌هایی که برای این شاگرد ممنوع است"
                onChange={e => setProhibitedExercises(e.target.value)}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] font-extrabold text-[var(--label-2)]">
                توصیه‌های بیومکانیک مربی در طول تمرین:
              </span>
              <TextField
                type="text"
                value={medicalCaveats}
                placeholder="تمهیدات اجرایی مربی در حین تمرین"
                onChange={e => setMedicalCaveats(e.target.value)}
              />
            </label>

            <button
              type="button"
              onClick={handleSaveMedical}
              className={`${amberBtn} w-full min-[520px]:w-auto min-[520px]:self-end`}
            >
              <Icon name="check" size={14} className="shrink-0" />
              ذخیره در پروفایل سلامت شاگرد
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 gap-2 min-[560px]:grid-cols-3">
            <div className="flex flex-col gap-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3">
              <span className="text-[11px] font-extrabold text-[var(--red)]">آسیب‌دیدگی‌های ثبت‌شده:</span>
              <p className="m-0 text-[12px] font-semibold leading-6 text-[var(--label)]">
                {injuries || 'آسیب‌دیدگی خاصی ثبت نشده است.'}
              </p>
            </div>

            <div className="flex flex-col gap-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3">
              <span className="text-[11px] font-extrabold text-[var(--red)]">حرکات ممنوعه بیومکانیک:</span>
              <p className="m-0 text-[12px] font-bold leading-6 text-[var(--red)]">
                {prohibitedExercises || 'موردی تعریف نشده'}
              </p>
            </div>

            <div className="flex flex-col gap-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3">
              <span className="text-[11px] font-extrabold text-[var(--label-2)]">ملاحظات و تمهیدات اجرایی:</span>
              <p className="m-0 text-[12px] font-medium leading-6 text-[var(--label)]">
                {medicalCaveats || 'موردی ثبت نشده'}
              </p>
            </div>
          </div>
        )}
      </DossierCard>
      <DossierCard
        icon="target"
        title="غربالگری عملکردی ۷ گانه حرکتی (FMS Protocol)"
        subtitle="ارزیابی زنجیره حرکتی، عدم تقارن مفاصل و پایش ریسک آسیب عضلانی-اسکلتی"
        delay={0.08}
        status={
          <StatusPill tone={FMS_TONE[fmsEvaluation.status] || 'neutral'}>
            {totalFmsScore == null
              ? `امتیاز کل: ${NOT_LOGGED}`
              : `امتیاز کل: ${toPersianDigits(totalFmsScore)} از ۲۱`}
          </StatusPill>
        }
        actions={
          <button
            type="button"
            onClick={() => setIsEditingFms(v => !v)}
            aria-expanded={isEditingFms}
            className={`${compactBtn} ${
              isEditingFms
                ? 'border-[var(--amber)]/40 bg-[var(--amber)]/12 text-[var(--amber)]'
                : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
            }`}
          >
            <Icon name={isEditingFms ? 'xmark' : 'pencil'} size={14} className="shrink-0" />
            <span>{isEditingFms ? 'اتمام ثبت' : 'ثبت نمرات تست FMS'}</span>
          </button>
        }
      >
        <div className="flex flex-col gap-2.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3 min-[560px]:flex-row min-[560px]:items-center min-[560px]:justify-between">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="text-[12px] font-extrabold text-[var(--label)]">
              وضعیت ارزیابی بیومکانیک: <span className="underline">{fmsEvaluation.label}</span>
            </span>
            <span className="text-[10.5px] font-semibold leading-5 text-[var(--label-3)]">{fmsEvaluation.desc}</span>
          </div>
          <MetricTile
            className="shrink-0 min-[560px]:w-44"
            label="نمره FMS شاگرد"
            value={totalFmsScore == null ? '—' : `${toPersianDigits(totalFmsScore)} / ۲۱`}
            tone="amber"
            hint={
              totalFmsScore != null && scoredFms.length < FMS_TESTS.length
                ? `${toPersianDigits(scoredFms.length)} از ${toPersianDigits(FMS_TESTS.length)} حرکت نمره‌گیری شده`
                : undefined
            }
          />
        </div>

        <div className="grid grid-cols-1 gap-2 min-[560px]:grid-cols-2 lg:grid-cols-3">
          {FMS_TESTS.map((test, idx) => {
            const score = fmsScores[test.id]
            return (
              <motion.div
                key={test.id}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0 : 0.24, delay: reduce ? 0 : Math.min(idx, 6) * 0.03, ease: EASE }}
                className="flex flex-col justify-between gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)]/60 p-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate text-[12px] font-extrabold text-[var(--label)]">
                      {idx + 1}. {test.name.split('(')[0]}
                    </span>
                    <StatusPill
                      className="shrink-0"
                      tone={score == null ? 'neutral' : score === 3 ? 'ok' : score === 2 ? 'amber' : score === 1 ? 'neutral' : 'rose'}
                    >
                      {score == null ? NOT_LOGGED : `نمره ${toPersianDigits(score)}`}
                    </StatusPill>
                  </div>
                  <div className="mt-1 text-[10px] leading-4 text-[var(--label-3)]">{test.domain}</div>
                </div>

                {isEditingFms ? (
                  <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-[var(--sep)] pt-2">
                    <span className="text-[10.5px] font-semibold text-[var(--label-3)]">نمره (۰ تا ۳):</span>
                    <div className="flex gap-1">
                      {[0, 1, 2, 3].map(sVal => (
                        <button
                          key={sVal}
                          type="button"
                          onClick={() => setFmsScores(prev => ({ ...prev, [test.id]: sVal }))}
                          className={`grid h-11 w-11 cursor-pointer place-items-center rounded-lg text-[13px] font-black transition-colors ${
                            score === sVal
                              ? 'bg-[var(--amber)] text-[#20160a]'
                              : 'border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)]'
                          }`}
                        >
                          {toPersianDigits(sVal)}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="border-t border-[var(--sep)] pt-2 text-[10px] leading-4 text-[var(--label-3)]">
                    {score === 3 && 'الگوی حرکتی بدون انحراف'}
                    {score === 2 && 'جبران حرکتی در مفاصل مجاور'}
                    {score === 1 && 'ناتوانی در تکمیل بدون نقص دامنه'}
                    {score === 0 && 'احساس درد در مفصل حین آزمون'}
                    {score == null && 'نمره‌ای برای این حرکت ثبت نشده است.'}
                  </div>
                )}
              </motion.div>
            )
          })}
        </div>
      </DossierCard>
      <DossierCard
        icon="dumbbell"
        title="پایش رکوردهای بیشینه ۱RM در حرکات اصلی"
        subtitle={
          traineeWeightKg == null
            ? `وزن بدن این شاگرد ${NOT_LOGGED} است؛ نسبت قدرتی محاسبه نمی‌شود.`
            : `تطبیق توان قدرتی بر اساس وزن بدن ${toPersianDigits(traineeWeightKg)} کیلوگرم`
        }
        delay={0.12}
      >
        <div className="grid grid-cols-1 gap-2 min-[560px]:grid-cols-2 lg:grid-cols-4">
          {benchmarks.map((lift, idx) => {
            const growthPct =
              lift.currentKg == null || lift.initialKg == null
                ? null
                : Math.round(((lift.currentKg - lift.initialKg) / lift.initialKg) * 100 * 10) / 10
            const strengthRatio =
              lift.currentKg == null || traineeWeightKg == null
                ? null
                : (lift.currentKg / traineeWeightKg).toFixed(2)

            return (
              <motion.div
                key={lift.id}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0 : 0.24, delay: reduce ? 0 : Math.min(idx, 6) * 0.035, ease: EASE }}
                className="flex flex-col justify-between gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3"
              >
                <div className="flex min-w-0 flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate text-[12px] font-extrabold text-[var(--label)]">{lift.name}</span>
                    <span className="shrink-0 whitespace-nowrap text-[10px] text-[var(--label-3)]">{lift.category}</span>
                  </div>

                  <div className="flex items-baseline gap-1">
                    <span
                      className={`text-[20px] font-black tabular-nums ${lift.currentKg == null ? 'text-[var(--label-3)]' : 'text-[var(--label)]'}`}
                    >
                      {lift.currentKg == null ? '—' : toPersianDigits(lift.currentKg)}
                    </span>
                    <span className="text-[11px] font-semibold text-[var(--label-3)]">
                      {lift.currentKg == null ? NOT_LOGGED : 'کیلوگرم'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[var(--sep)] pt-1.5 text-[10.5px]">
                    <span className="text-[var(--label-3)]">رشد دوره:</span>
                    {growthPct == null ? (
                      <span className="font-mono font-bold text-[var(--label-3)]">—</span>
                    ) : (
                      <span
                        className={`font-mono font-bold ${growthPct < 0 ? 'text-[var(--amber)]' : 'text-[var(--green)]'}`}
                      >
                        {growthPct >= 0 ? '+' : '−'}
                        {toPersianDigits(Math.abs(growthPct))}٪
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[10.5px]">
                    <span className="text-[var(--label-3)]">نسبت به وزن:</span>
                    <span className="font-mono font-bold text-[var(--label-2)]">
                      {strengthRatio == null ? '—' : `${toPersianDigits(strengthRatio)}× BW`}
                    </span>
                  </div>
                </div>

                {editingLiftId === lift.id ? (
                  <div className="flex items-center gap-1 border-t border-[var(--sep)] pt-2">
                    <TextField
                      type="number"
                      placeholder="وزنه (kg)"
                      aria-label="وزنه جدید به کیلوگرم"
                      value={newKgVal}
                      onChange={e => setNewKgVal(e.target.value)}
                      className="min-w-0 flex-1 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => handleUpdate1RmRecord(lift.id)}
                      className={`${amberBtn} shrink-0`}
                    >
                      ثبت
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingLiftId(null)}
                      aria-label="انصراف از ثبت رکورد"
                      className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-xl text-[var(--label-3)] transition-colors active:bg-[var(--surface-3)]"
                    >
                      <Icon name="xmark" size={15} />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => { setEditingLiftId(lift.id); setNewKgVal(lift.currentKg == null ? '' : String(lift.currentKg)) }}
                    className={`${compactBtn} w-full border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--amber)]`}
                  >
                    {lift.currentKg == null ? 'ثبت اولین رکورد' : 'ثبت رکورد جدید'}
                  </button>
                )}
              </motion.div>
            )
          })}
        </div>
      </DossierCard>
      <DossierCard
        icon="bookmark"
        title="یادداشت‌های محرمانه مربی و سوابق رفتاری"
        subtitle="ثبت تاریخچه پیشرفت، انگیزه و بازخوردهای خصوصی مربی"
        delay={0.16}
        status={coachLogs.length > 0 ? <StatusPill>{toPersianDigits(coachLogs.length)} یادداشت</StatusPill> : null}
        actions={
          <>
            <button
              type="button"
              onClick={onExportPdf}
              className={`${compactBtn} flex-1 border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label)] hover:bg-[var(--surface-3)] sm:flex-none`}
            >
              <Icon name="download" size={14} className="shrink-0" />
              <span>خروجی PDF</span>
            </button>
            <button
              type="button"
              onClick={() => setIsAddingNote(v => !v)}
              aria-expanded={isAddingNote}
              className={`${amberBtn} flex-1 sm:flex-none`}
            >
              <Icon name={isAddingNote ? 'xmark' : 'plus'} size={14} className="shrink-0" />
              <span>{isAddingNote ? 'انصراف' : 'ثبت یادداشت'}</span>
            </button>
          </>
        }
      >
        {isAddingNote && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.26, ease: EASE }}
            className="flex flex-col gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3"
          >
            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] font-extrabold text-[var(--label-2)]">
                متن یادداشت محرمانه مربی برای این جلسه یا دوره:
              </span>
              <TextArea
                rows={3}
                value={noteText}
                onChange={e => setNoteText(e.target.value)}
                placeholder="مثلاً: وضعیت ریکاوری شاگرد بررسی شد. در ست‌های پایانی اسکوات نیاز به حمایت ذهنی بیشتر دارد..."
              />
            </label>
            <button
              type="button"
              onClick={handleSaveNote}
              className={`${amberBtn} w-full min-[520px]:w-auto min-[520px]:self-end`}
            >
              <Icon name="check" size={14} className="shrink-0" />
              ثبت در سوابق شاگرد
            </button>
          </motion.div>
        )}

        {coachLogs.length === 0 ? (
          <DossierEmptyState
            icon="note"
            title="یادداشتی برای این شاگرد ثبت نشده است."
            hint="با «ثبت یادداشت» اولین بازخورد محرمانه مربی را برای این شاگرد ثبت کنید."
          />
        ) : (
          <div className="flex flex-col gap-2">
            {coachLogs.map((log, idx) => (
              <motion.article
                key={idx}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0 : 0.24, delay: reduce ? 0 : Math.min(idx, 6) * 0.035, ease: EASE }}
                className="flex flex-col gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3"
              >
                <div className="flex items-center justify-between gap-2 text-[10.5px] text-[var(--label-3)]">
                  <span className="shrink-0 whitespace-nowrap font-mono tabular-nums">{log.date || NOT_LOGGED}</span>
                  <span className="min-w-0 truncate font-bold text-[var(--label-2)]">مربی: {log.author || 'مربی رسمی بیوپاد'}</span>
                </div>
                <p className="m-0 text-[12px] font-medium leading-6 text-[var(--label)]">
                  {log.text}
                </p>
              </motion.article>
            ))}
          </div>
        )}
      </DossierCard>
    </div>
  )
}
