import { DailyIntakeCardHeader } from '@domains/nutrition/index.js'

export default function MedicalSupplementsHeader({
  isFa,
  total,
  takenCount,
  children,
}) {
  return (
    <DailyIntakeCardHeader id="daily-supplement-title" title={isFa ? 'مکمل‌های روزانه' : 'Daily supplements'}
      subtitle={isFa ? 'ثبت و پیگیری مصرف امروز' : 'Track today’s supplement intake'}
      icon="pill" isFa={isFa} done={takenCount} total={total}>
      {children}
    </DailyIntakeCardHeader>
  )
}
