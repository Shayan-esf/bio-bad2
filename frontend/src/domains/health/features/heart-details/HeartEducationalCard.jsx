import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import HealthEducationalCard from '../../components/HealthEducationalCard.jsx'

export default function HeartEducationalCard() {
  const isFa = baseLang(getLang()) === 'fa'

  const items = [
    {
      id: 'hrv-interval',
      title: t("1. Heartbeat intervals are not identical"),
      desc: isFa
        ? 'قلب سالم مانند مترونوم مکانیکی ضربان نمی‌زند؛ فاصله میلی‌ثانیه‌ای بین هر دو ضربه متوالی پیوسته در حال تغییر است. این نوسان طبیعی را تغییرپذیری ضربان قلب (HRV) می‌نامند.'
        : 'A healthy heart does not beat like a metronome. Millisecond variations between successive R-R intervals represent natural adaptability.'
    },
    {
      id: 'cns-balance',
      title: t("2. Autonomic Nervous System Window"),
      desc: isFa
        ? 'سیستم سمپاتیک (پدال گاز / استرس) ضربان را تندتر و یکنواخت‌تر می‌کند؛ سیستم پاراسمپاتیک (ترمز / ریکاوری واگال) فاصله بین ضربان‌ها را متغیر می‌سازد. HRV بالا یعنی شاخه ریکاوری قوی و آماده دریافت بار تمرینی سنگین.'
        : 'Sympathetic tone accelerates heart rate and decreases variability. Parasympathetic tone enhances RMSSD variability, indicating neural readiness.'
    },
    {
      id: 'autoregulation',
      title: t("3. Training Autoregulation"),
      desc: isFa
        ? 'اگر HRV صبحگاهی شما به زیر محدوده معمول افت کند، نشانه بار اضافه، کم‌خوابی یا کم‌آبی است. در این روزها برنامه BioPad هوشمندانه پیشنهاد سبک کردن حجم یا جابجایی تمرین پرفشار را می‌دهد.'
        : 'Morning HRV below personal baseline signals incomplete recovery or systemic stress, recommending workout volume deloading.'
    }
  ]

  return (
    <HealthEducationalCard
      title={t("What is HRV and why does it matter?")}
      icon="book"
      tone="purple"
      items={items}
      initialExpandedIndex={0}
    />
  )
}
