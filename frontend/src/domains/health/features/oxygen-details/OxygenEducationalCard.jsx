import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import HealthEducationalCard from '../../components/HealthEducationalCard.jsx'

export default function OxygenEducationalCard() {
  const isFa = baseLang(getLang()) === 'fa'

  const video = {
    title: isFa
      ? 'اکسیژن خون هنگام خواب چه چیزی نشان می‌دهد؟'
      : 'What nocturnal SpO2 reveals about recovery',
    subtitle: isFa ? 'ویدیو آموزشی' : 'Educational Video',
    duration: '۰۳:۴۵'
  }

  const items = [
    {
      id: 'nocturnal_dip',
      title: isFa ? 'چرا اکسیژن در طول خواب افت می‌کند؟' : 'Why does oxygen dip during sleep?',
      desc: isFa
        ? 'در طول خواب عمیق و فاز REM، عضلات مجاری تنفسی شل شده و ریتم تنفس آرام‌تر می‌شود. افت ۱ تا ۳ درصدی کاملاً طبیعی است؛ افت‌های مکرر به زیر ۹۰٪ نیازمند پیگیری بالینی است.'
        : 'During deep and REM sleep, respiratory muscles relax, naturally lowering SpO2 by 1-3%. Drops below 90% warrant clinical attention.'
    },
    {
      id: 'apnea_signs',
      title: isFa ? 'نشانه‌های هشدار آپنه انسدادی خواب چیست؟' : 'What are warning signs of sleep apnea?',
      desc: isFa
        ? 'خرخر بلند و منقطع، احساس خفگی یا بیدار شدن با دهان خشک، سردرد صبحگاهی و احساس خستگی مداوم در طول روز از نشانه‌های کاهش اکسیژن شبانه هستند.'
        : 'Loud irregular snoring, waking with dry mouth, morning headaches, and daytime sleepiness are classic indicators of nocturnal hypoxia.'
    },
    {
      id: 'sensor_accuracy',
      title: isFa ? 'چگونه دقت پایشگر ساعت را افزایش دهیم؟' : 'How to optimize smartwatch SpO2 accuracy?',
      desc: isFa
        ? 'ساعت را یک بند انگشت بالاتر از برآمدگی مچ ببندید تا روی رگ‌ها فیکس باشد. دست‌های سرد، تعریق زیاد یا تکان دادن دست حین خواب می‌تواند درصد را موقتاً پایین‌تر نشان دهد.'
        : 'Wear the band one finger-width above the wrist bone snug against skin. Cold extremities can temporarily yield lower readings.'
    }
  ]

  return (
    <HealthEducationalCard
      title={isFa ? 'دانشنامه اشباع اکسیژن و تنفس شبانه' : 'Blood Oxygen & Respiration Science'}
      subtitle={isFa ? 'راهنمای بالینی اشباع شریانی SpO2 و آپنه خواب' : 'Clinical guide to arterial SpO2 & sleep apnea'}
      icon="drop"
      tone="cyan"
      video={video}
      items={items}
      initialExpandedIndex={0}
    />
  )
}
