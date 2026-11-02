import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import HealthEducationalCard from '../../components/HealthEducationalCard.jsx'
import { TEMPERATURE_EDUCATIONAL_POINTS } from '../../lib/temperature/temperature-helper.js'

export default function TemperatureEducationalCard() {
  const isFa = baseLang(getLang()) === 'fa'

  const items = TEMPERATURE_EDUCATIONAL_POINTS.map((p, idx) => ({
    id: `temp-edu-${idx}`,
    title: isFa ? p.titleFa : p.titleEn,
    desc: isFa ? p.descFa : p.descEn
  }))

  return (
    <HealthEducationalCard
      title={isFa ? 'دانشنامه فیزیولوژی دمای پوست' : 'Skin Temperature Clinical Science'}
      subtitle={isFa ? 'ریتم شبانه‌روزی و دفع حرارت خواب' : 'Circadian rhythm & nocturnal vasodilation'}
      icon="thermometer"
      tone="peach"
      items={items}
      initialExpandedIndex={0}
    />
  )
}
