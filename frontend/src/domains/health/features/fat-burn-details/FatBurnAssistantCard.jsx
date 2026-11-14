import { useNavigate } from 'react-router-dom'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

export default function FatBurnAssistantCard({ data }) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const hasData = Boolean(data?.hasData)
  const score = hasData ? (data?.qualityScore || 80) : null
  const z2Mins = hasData ? (data?.fatBurnMinutes || 0) : null

  return (
    <div className="card p-4 rounded-3xl bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-transparent border border-emerald-500/20 shadow-xs text-start relative overflow-hidden">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Icon name="sparkles" size={16} />
          </span>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white m-0">
              {isFa ? 'تحلیل دستیار متابولیک بیوپاد' : 'BioPad Metabolic Assistant'}
            </h4>
            <span className="text-[10px] text-slate-400">
              {isFa ? 'توصیه هوشمند برای تثبیت زون ۲ و کاهش چربی احشایی' : 'Smart pacing guidance for fat loss'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => nav('/coach')}
          className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
        >
          <span>{isFa ? 'گفتگو با مربی' : 'Ask Coach'}</span>
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={12} />
        </button>
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
        {!hasData
          ? (isFa
              ? 'برای تحلیل هوشمند اکسیداسیون چربی، تفکیک زون‌های تمرینی و بازده متابولیک، نیاز به همگام‌سازی ضربان قلب است.'
              : 'Connect smartwatch or heart rate sensor to generate Zone 2 metabolic insights.')
          : (isFa
              ? `امروز با ${toPersianDigits(z2Mins)} دقیقه ماندن در زون ۲، میتوکندری‌های عضلانی در فاز ایده‌آل چربی‌سوزی قرار گرفتند. برای جلسه فردا، حفظ ضربان قلب در بازه ۱۱۰ تا ۱۲۵ تپش در دقیقه به تسریع ریکاوری و تداوم چربی‌سوزی پس از تمرین (EPOC) کمک می‌کند.`
              : `You accumulated ${z2Mins} min in Zone 2 today, keeping mitochondria in optimal oxidation. Pacing in 110-125 BPM tomorrow will sustain afterburn without autonomic fatigue.`)}
      </p>

      <div className="flex items-center gap-2 flex-wrap">
        <span className="px-2.5 py-1 rounded-xl text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-white/10 text-slate-700 dark:text-slate-300 flex items-center gap-1">
          <Icon name="check" size={11} className="text-emerald-500" />
          <span>
            {isFa ? 'نمره بهره‌وری متابولیک: ' : 'Efficiency Score: '}
            {!hasData || score == null ? '--' : `${toPersianDigits(score)}/۱۰۰`}
          </span>
        </span>
        <span className="px-2.5 py-1 rounded-xl text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-white/10 text-slate-700 dark:text-slate-300 flex items-center gap-1">
          <Icon name="flame" size={11} className="text-amber-500" />
          <span>
            {isFa ? 'هدف هفتگی زون ۲: ' : 'Weekly Zone 2 Target: '}
            {!hasData ? '--' : '۱۵۰ دقیقه'}
          </span>
        </span>
      </div>
    </div>
  )
}
