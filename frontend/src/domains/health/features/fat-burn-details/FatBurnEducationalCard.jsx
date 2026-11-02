import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import HealthEducationalCard from '../../components/HealthEducationalCard.jsx'
import { FAT_BURN_EDUCATIONAL_POINTS } from '../../lib/fat-burn/fat-burn-helper.js'

export default function FatBurnEducationalCard() {
  const isFa = baseLang(getLang()) === 'fa'

  const items = FAT_BURN_EDUCATIONAL_POINTS.map((pt, idx) => ({
    id: pt.id || `fat-burn-edu-${idx}`,
    title: isFa ? pt.titleFa : pt.titleEn,
    desc: isFa ? pt.descFa : pt.descEn
  }))

  return (
    <HealthEducationalCard
      title={isFa ? 'دانشنامه فیزیولوژی چربی‌سوزی' : 'Fat Metabolism Science'}
      subtitle={isFa ? 'راهنمای علمی زون ۲، حداکثر اکسیداسیون چربی (MFO) و اثر EPOC' : 'Clinical guide to Zone 2, MFO & EPOC'}
      icon="flame"
      tone="amber"
      items={items}
      initialExpandedIndex={0}
    />
  )
}
