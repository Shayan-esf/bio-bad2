import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toFaNum, MEAL_SLOTS } from '../../../../domains/calories/calorie-data.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import { appBase } from '../../../../lib/api/app-base.js'

// Where this copy of the app is served from (lib/api/app-base.js). A bare '/api/...' reached the
// reverse proxy's own root under a subpath deployment instead of the app's own API.
const scanUrl = () => appBase().replace(/\/$/, '') + '/api/calorie/scan'

const PIPELINE_STEPS = [
  'دریافت تصویر و تحلیل بافت نوری...',
  'پردازش بینایی هوش مصنوعی و تفکیک اجزای بشقاب...',
  'تطبیق با بانک غذاهای اصیل ایرانی...',
  'تخمین حجم، وزن و محاسبه درشت‌مغذی‌ها...',
]

export default function FoodScanFlow({
  initialSlot = 'lunch',
  onClose,
  onConfirmLog,
}) {
  const [selectedSlot, setSelectedSlot] = useState(initialSlot)
  const [scanMode, setScanMode] = useState('plate') // 'plate' | 'barcode'
  const [stage, setStage] = useState('camera') // 'camera' | 'analyzing' | 'result'
  const [analysisStep, setAnalysisStep] = useState(0)
  const [capturedImage, setCapturedImage] = useState(null)
  const [scanResult, setScanResult] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')

  const fileInputRef = useRef(null)

  const handleCapture = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = async () => {
      const dataUrl = reader.result
      setCapturedImage(dataUrl)
      setStage('analyzing')
      setErrorMsg('')

      // Step animations
      setAnalysisStep(0)
      const t1 = setTimeout(() => setAnalysisStep(1), 600)
      const t2 = setTimeout(() => setAnalysisStep(2), 1200)
      const t3 = setTimeout(() => setAnalysisStep(3), 1800)

      try {
        const resp = await fetch(scanUrl(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            image: dataUrl,
            mealSlot: selectedSlot,
          }),
        })

        const data = await resp.json()
        clearTimeout(t1)
        clearTimeout(t2)
        clearTimeout(t3)

        if (data.ok) {
          setScanResult(data)
          setStage('result')
        } else {
          setErrorMsg(data.error || 'خطا در تحلیل تصویر')
          setStage('camera')
        }
      } catch (err) {
        console.error('Scan error:', err)
        setErrorMsg('ارتباط با سرور برقرار نشد')
        setStage('camera')
      }
    }
    reader.readAsDataURL(file)
  }

  const handleSimulateInstant = async () => {
    setCapturedImage('https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80')
    setStage('analyzing')
    setErrorMsg('')

    setAnalysisStep(0)
    setTimeout(() => setAnalysisStep(1), 500)
    setTimeout(() => setAnalysisStep(2), 1000)
    setTimeout(() => setAnalysisStep(3), 1500)

    try {
      const resp = await fetch(scanUrl(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: 'mock',
          mealSlot: selectedSlot,
        }),
      })

      const data = await resp.json()
      if (data.ok) {
        setScanResult(data)
        setStage('result')
      } else {
        setErrorMsg('خطا در تحلیل')
        setStage('camera')
      }
    } catch {
      setErrorMsg('ارتباط با سرور برقرار نشد')
      setStage('camera')
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col justify-end md:justify-center items-center p-0 md:p-4 select-none" style={{ direction: 'rtl' }}>
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className="card select-none w-full max-w-lg rounded-t-3xl md:rounded-3xl p-0 overflow-hidden shadow-2xl flex flex-col max-h-[92vh]"
      >
        {/* Modal Header */}
        <div className="p-4 border-b border-black/5 dark:border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CardIcon name="camera" tone="emerald" size="md" />
            <div>
              <h2 className="text-[15px] font-black text-[var(--label)] m-0 leading-tight">
                اسکن هوشمند بشقاب با دوربین
              </h2>
              <p className="text-[11px] text-[var(--label-2)] font-medium mt-0.5">
                تفکیک اجزا، تخمین حجم و محاسبه کالری با بینایی کامپیوتر
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="iconbtn cursor-pointer"
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>

        {/* Slot Selector Strip */}
        <div className="px-4 py-2.5 bg-[var(--surface-2)] border-b border-black/5 dark:border-white/5 flex items-center justify-between">
          <span className="text-xs font-black text-[var(--label-2)]">وعده هدف:</span>
          <div className="flex items-center gap-1.5">
            {['breakfast', 'lunch', 'dinner', 'snack'].map(s => {
              const info = MEAL_SLOTS[s]
              const active = selectedSlot === s
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSelectedSlot(s)}
                  className={`px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    active
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5'
                  }`}
                >
                  {info.labelFa}
                </button>
              )
            })}
          </div>
        </div>

        {/* Body content based on stage */}
        <div className="p-5 overflow-y-auto flex-1">
          {stage === 'camera' && (
            <div className="flex flex-col items-center">
              {/* Reticle Viewfinder Mockup */}
              <div className="w-full aspect-square max-w-[280px] rounded-3xl bg-neutral-900 border-2 border-emerald-500/40 relative overflow-hidden flex flex-col items-center justify-center shadow-inner group">
                {/* Viewfinder Corners */}
                <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-emerald-400" />
                <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-emerald-400" />
                <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-emerald-400" />
                <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-emerald-400" />

                {/* Laser scan line animation */}
                <motion.div
                  className="absolute inset-x-4 h-0.5 bg-emerald-400 shadow-[0_0_12px_#34d399]"
                  animate={{ y: [0, 200, 0] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                />

                <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-3">
                  <Icon name="camera" size={32} />
                </div>
                <p className="text-xs text-neutral-300 font-bold text-center px-4">
                  بشقاب غذا را در کادر تنظیم کنید
                </p>
                <span className="text-[10.5px] text-neutral-400 mt-1 font-medium">
                  نور کافی دقت تفکیک اجزا را بالا می‌برد
                </span>
              </div>

              {/* Error warning if any */}
              {errorMsg && (
                <div className="mt-3 p-2.5 rounded-xl bg-rose-500/10 text-rose-600 text-xs text-center font-bold border border-rose-500/20">
                  {errorMsg}
                </div>
              )}

              {/* Mode toggle */}
              <div className="flex items-center gap-1.5 mt-4 p-1 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
                <button
                  type="button"
                  onClick={() => setScanMode('plate')}
                  className={`px-3 py-1 rounded-lg text-xs transition-all cursor-pointer ${
                    scanMode === 'plate'
                      ? 'bg-[var(--surface)] text-[var(--label)] shadow-2xs font-black'
                      : 'text-[var(--label-2)] font-bold'
                  }`}
                >
                  اسکن بشقاب غذا
                </button>
                <button
                  type="button"
                  onClick={() => setScanMode('barcode')}
                  className={`px-3 py-1 rounded-lg text-xs transition-all cursor-pointer ${
                    scanMode === 'barcode'
                      ? 'bg-[var(--surface)] text-[var(--label)] shadow-2xs font-black'
                      : 'text-[var(--label-2)] font-bold'
                  }`}
                >
                  بارکد بسته‌بندی
                </button>
              </div>

              {/* Camera Actions */}
              <div className="flex items-center gap-3 mt-6 w-full">
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  ref={fileInputRef}
                  onChange={handleCapture}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition-all cursor-pointer active:scale-98"
                >
                  <Icon name="camera" size={18} />
                  <span>عکس‌برداری با دوربین</span>
                </button>

                <button
                  type="button"
                  onClick={handleSimulateInstant}
                  className="px-4 py-3.5 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/5 dark:border-white/5 text-[var(--label)] font-black text-xs transition-colors cursor-pointer"
                  title="تست نمونه آماده"
                >
                  تست هوش مصنوعی
                </button>
              </div>
            </div>
          )}

          {stage === 'analyzing' && (
            <div className="py-10 flex flex-col items-center text-center">
              {/* Pulsing AI scanner circle */}
              <div className="relative w-24 h-24 mb-6 flex items-center justify-center">
                <motion.div
                  className="absolute inset-0 rounded-full border-2 border-emerald-500"
                  animate={{ scale: [1, 1.3, 1], opacity: [0.8, 0, 0.8] }}
                  transition={{ duration: 1.8, repeat: Infinity }}
                />
                <div className="w-20 h-20 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <Icon name="sparkles" size={36} />
                </div>
              </div>

              <h3 className="text-base font-black text-[var(--label)] mb-1">
                در حال پردازش هوشمند تصویر...
              </h3>
              <p className="text-xs text-[var(--label-2)] max-w-xs mb-6 font-medium">
                مدل بینایی در حال آنالیز لایه‌های رنگ، بافت و مقیاس غذا است
              </p>

              {/* Step checklist */}
              <div className="w-full max-w-xs space-y-2 text-right">
                {PIPELINE_STEPS.map((s, idx) => {
                  const done = analysisStep > idx
                  const current = analysisStep === idx
                  return (
                    <div
                      key={idx}
                      className={`p-2.5 rounded-xl border text-xs flex items-center gap-2.5 transition-all ${
                        done
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-black'
                          : current
                          ? 'bg-[var(--surface-2)] border-black/10 dark:border-white/10 text-[var(--label)] font-black animate-pulse'
                          : 'bg-[var(--surface-2)]/30 border-transparent text-[var(--label-3)] font-medium'
                      }`}
                    >
                      <div className="w-4 h-4 rounded-full flex items-center justify-center text-[10px]">
                        {done ? '✓' : current ? '●' : '○'}
                      </div>
                      <span>{s}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {stage === 'result' && scanResult && (
            <div>
              {/* Dish Title Banner */}
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 mb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                      تشخیص داده شد
                    </span>
                    <h3 className="text-base font-black text-[var(--label)] mt-0.5">
                      {scanResult.dishNameFa}
                    </h3>
                  </div>

                  <div className="text-left font-mono">
                    <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                      دقت {toFaNum(Math.round(scanResult.confidence * 100))}٪
                    </span>
                  </div>
                </div>

                {scanResult.notesFa && (
                  <p className="text-xs text-[var(--label-2)] mt-2 border-t border-emerald-500/20 pt-2 font-medium">
                    {scanResult.notesFa}
                  </p>
                )}
              </div>

              {/* Total Metrics Banner */}
              <div className="grid grid-cols-4 gap-2 p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 text-center mb-4">
                <div>
                  <div className="text-sm font-black text-[var(--label)] font-mono">{toFaNum(scanResult.totals.kcal)}</div>
                  <div className="text-[10px] text-[var(--label-2)] font-bold">کالری کل</div>
                </div>
                <div>
                  <div className="text-sm font-black text-sky-600 dark:text-sky-400 font-mono">{toFaNum(scanResult.totals.protein)}g</div>
                  <div className="text-[10px] text-[var(--label-2)] font-bold">پروتئین</div>
                </div>
                <div>
                  <div className="text-sm font-black text-amber-600 dark:text-amber-400 font-mono">{toFaNum(scanResult.totals.carbs)}g</div>
                  <div className="text-[10px] text-[var(--label-2)] font-bold">کربوهیدرات</div>
                </div>
                <div>
                  <div className="text-sm font-black text-purple-600 dark:text-purple-400 font-mono">{toFaNum(scanResult.totals.fat)}g</div>
                  <div className="text-[10px] text-[var(--label-2)] font-bold">چربی</div>
                </div>
              </div>

              {/* Detected Items Breakdown */}
              <div className="space-y-2 mb-6">
                <h4 className="text-xs font-black text-[var(--label)]">اجزای تفکیک‌شده بشقاب</h4>
                {scanResult.items.map(item => (
                  <div
                    key={item.id}
                    className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex items-center justify-between shadow-2xs"
                  >
                    <div>
                      <div className="text-xs font-black text-[var(--label)]">{item.nameFa}</div>
                      <div className="text-[11px] text-[var(--label-2)] mt-0.5 font-bold">
                        {toFaNum(item.amount)} {item.unit} ({toFaNum(item.grams)} گرم)
                      </div>
                    </div>

                    <div className="text-left font-mono">
                      <span className="text-xs font-black text-[var(--label)] bg-[var(--surface)] px-2.5 py-1 rounded-xl border border-black/5 dark:border-white/5">
                        {toFaNum(item.kcal)} کالری
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Confirmation Buttons */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStage('camera')}
                  className="px-4 py-3 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/5 dark:border-white/5 text-[var(--label)] font-black text-xs transition-colors cursor-pointer"
                >
                  اسکن مجدد
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onConfirmLog(selectedSlot, scanResult.items)
                    onClose()
                  }}
                  className="flex-1 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition-all cursor-pointer active:scale-98"
                >
                  <Icon name="check" size={18} />
                  <span>ثبت تمام اقلام در {MEAL_SLOTS[selectedSlot]?.labelFa}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}

