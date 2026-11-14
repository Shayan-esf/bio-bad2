import { motion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import CardIcon from '@shared/ui/CardIcon.jsx'

export default function WeightScienceInsightBanner({
  targetW,
  goalDelta,
  rateAnalysis,
  displayUnit,
  isFa,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.15 }}
      className="card card-energy mb-4 !p-4 flex items-start gap-3"
    >
      <CardIcon name="sparkles" tone="amber" size="sm" className="mt-0.5" />

      <div className="text-[11.5px] text-[var(--label-2)] leading-relaxed flex-1 min-w-0 space-y-1.5">
        <div className="font-extrabold text-[var(--label)] text-[12.5px] flex items-center gap-1.5 flex-wrap">
          <span>{isFa ? 'تحلیل فیزیولوژیک وزن و متابولیسم' : 'Physiological weight analysis'}</span>
          <span className="text-[9.5px] text-[var(--brand-blue)] font-extrabold bg-[rgba(21,93,252,0.1)] px-2 py-0.5 rounded-full whitespace-nowrap">
            {isFa ? 'هوش مصنوعی بیوپاد' : 'BioPad AI'}
          </span>
        </div>

        {targetW && goalDelta != null ? (
          goalDelta === 0 ? (
            <p className="m-0">
              {isFa
                ? 'تبریک! وزن هدف شما کاملاً محقق شده است. در این مرحله تثبیت کالری دریافتی و ارتقای رکورد حرکات چندمفصلی اولویت اول است.'
                : 'Target weight achieved! Focus on progressive overload and maintenance.'}
            </p>
          ) : goalDelta > 0 ? (
            <p className="m-0">
              {isFa ? (
                <>
                  شما <span className="font-bold text-[var(--label)]">{toPersianDigits(fmtNum(goalDelta))} {displayUnit}</span> بالاتر از وزن هدف هستید. کاهش تدریجی ۰٫۵ تا ۱ درصد وزن بدن در هفته برای حفظ حداکثری توده عضلانی و جلوگیری از افت نرخ متابولیسم پایه (BMR) بهینه است.
                </>
              ) : (
                `${fmtNum(goalDelta)} ${displayUnit} above target. Controlled 0.5-1% weekly reduction preserves muscle.`
              )}
            </p>
          ) : (
            <p className="m-0">
              {isFa ? (
                <>
                  شما <span className="font-bold text-[var(--label)]">{toPersianDigits(fmtNum(Math.abs(goalDelta)))} {displayUnit}</span> تا وزن هدف فاصله دارید. برای هایپرتروفی پاک و بدون افزایش چربی شکمی، مازاد کالری روزانه ۲۰۰ تا ۳۰۰ کیلوکالری همراه با دریافت ۱٫۸ تا ۲٫۲ گرم پروتئین به ازای هر کیلو وزن توصیه می‌شود.
                </>
              ) : (
                `${fmtNum(Math.abs(goalDelta))} ${displayUnit} to target. Maintain controlled 200-300 kcal surplus.`
              )}
            </p>
          )
        ) : rateAnalysis ? (
          <p className="m-0">
            {isFa ? (
              <>
                میانگین نرخ تغییرات اخیر شما: <span className="font-mono font-bold text-[var(--label)]">{rateAnalysis.avgWeeklyDelta > 0 ? '+' : ''}{toPersianDigits(fmtNum(rateAnalysis.avgWeeklyDelta))} {displayUnit}</span> در هفته. به خاطر داشته باشید نوسانات روزانه تا ۱٫۵ کیلوگرم به علت احتباس آب ناشی از سدیم یا گلیکوژن کاملاً طبیعی است.
              </>
            ) : (
              `Recent change: ${rateAnalysis.avgWeeklyDelta > 0 ? '+' : ''}${fmtNum(rateAnalysis.avgWeeklyDelta)} ${displayUnit}/week. Daily shifts reflect hydration and glycogen.`
            )}
          </p>
        ) : (
          <p className="m-0">
            {isFa
              ? 'وزن‌کشی منظم در شرایط یکنواخت (صبح ناشتا پس از تخلیه روده) دقیق‌ترین روش علمی برای سنجش روند پیشرفت چربی‌سوزی یا عضله‌سازی است.'
              : 'Consistent weigh-ins under identical morning conditions yield accurate metabolic tracking.'}
          </p>
        )}
      </div>
    </motion.div>
  )
}
