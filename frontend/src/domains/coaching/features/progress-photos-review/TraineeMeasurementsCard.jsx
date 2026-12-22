import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'

export default function TraineeMeasurementsCard({
  DossierCard,
  MetricTile,
  reduce,
  EASE,
  compactBtn,
  fieldCls,
  isAddingMeasurement,
  setIsAddingMeasurement,
  newChest,
  setNewChest,
  newWaist,
  setNewWaist,
  newHip,
  setNewHip,
  newArm,
  setNewArm,
  newThigh,
  setNewThigh,
  handleSaveMeasurement,
  latestMeasurement,
  num,
  mdash,
}) {
  return (
    <DossierCard
      icon="dumbbell"
      title="سوابق محیط عضلات و نسبت‌های آنتروپومتریک"
      delay={0.12}
      actions={
        <button
          type="button"
          onClick={() => setIsAddingMeasurement(v => !v)}
          className={`${compactBtn} border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label)] hover:bg-[var(--surface-3)]`}
        >
          <Icon name={isAddingMeasurement ? 'xmark' : 'plus'} size={13} />
          <span>{isAddingMeasurement ? 'انصراف' : 'ثبت سایز جدید'}</span>
        </button>
      }
    >
      {isAddingMeasurement && (
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.26, ease: EASE }}
          className="flex flex-col gap-2 rounded-xl border border-[var(--amber)]/20 bg-[var(--amber)]/[0.07] p-3.5"
        >
          <div className="text-xs font-bold text-[var(--label)]">ثبت اندازه‌های جدید دور عضلات (سانتی‌متر):</div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            <input type="number" placeholder="دور سینه (cm)" value={newChest} onChange={e => setNewChest(e.target.value)} className={fieldCls} />
            <input type="number" placeholder="دور کمر (cm)" value={newWaist} onChange={e => setNewWaist(e.target.value)} className={fieldCls} />
            <input type="number" placeholder="دور باسن (cm)" value={newHip} onChange={e => setNewHip(e.target.value)} className={fieldCls} />
            <input type="number" placeholder="دور بازو (cm)" value={newArm} onChange={e => setNewArm(e.target.value)} className={fieldCls} />
            <input type="number" placeholder="دور ران (cm)" value={newThigh} onChange={e => setNewThigh(e.target.value)} className={fieldCls} />
          </div>
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={handleSaveMeasurement}
              className={`${compactBtn} border-[var(--amber)] bg-[var(--amber)] text-[#20160a] hover:brightness-105`}
            >
              ذخیره اندازه‌ها در پروفایل
            </button>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-2 gap-2 min-[560px]:grid-cols-5">
        {[
          { label: 'دور سینه', key: 'chest', draft: newChest },
          { label: 'دور کمر', key: 'waist', draft: newWaist },
          { label: 'دور باسن', key: 'hip', draft: newHip },
          { label: 'دور بازو', key: 'arm', draft: newArm },
          { label: 'دور ران', key: 'thigh', draft: newThigh },
        ].map(size => {
          const value = num(size.draft) ?? num(latestMeasurement?.[size.key])
          return (
            <MetricTile
              key={size.key}
              label={size.label}
              value={mdash(value, 'cm')}
              className="items-center"
            />
          )
        })}
      </div>

      {!latestMeasurement && (
        <p className="m-0 text-[11px] text-[var(--label-3)]">
          اندازه‌های دور عضلات از آخرین ثبت‌شده نمایش داده می‌شود؛ هنوز سایزی برای این شاگرد ثبت نشده است.
        </p>
      )}
    </DossierCard>
  )
}
