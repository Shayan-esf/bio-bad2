import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

/* Muscle Distribution Bars Card */
export function MuscleBarsCard({ isFa, muscleList, selectedMuscle, setSelectedMuscle }) {
  return (
    <div className="wd-muscle-bars-card">
      <div style={{ fontWeight: 700, fontSize: 14 }}>
        {isFa ? 'سهم درگیری عضلات' : 'Muscle Workload Share'}
      </div>

      {muscleList.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {muscleList.map(item => {
            const isSelected = selectedMuscle === item.slug
            return (
              <div
                key={item.slug}
                className={`wd-muscle-bar-item ${isSelected ? 'selected' : ''}`}
                onClick={() => setSelectedMuscle(prev => prev === item.slug ? null : item.slug)}
              >
                <div className="wd-muscle-bar-header">
                  <span style={{ fontWeight: isSelected ? 800 : 600 }}>{item.name}</span>
                  <span className="dim small" style={{ fontVariantNumeric: 'tabular-nums' }}>
                    {isFa ? `${toPersianDigits(item.sets)} ست · ${toPersianDigits(item.pct)}٪` : `${item.sets} sets · ${item.pct}%`}
                  </span>
                </div>
                <div className="wd-muscle-bar-track">
                  <div
                    className={`wd-muscle-bar-fill ${item.isHigh ? 'high' : ''}`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="dim small text-center" style={{ textAlign: 'center', padding: '12px 0' }}>
          {isFa ? 'هیچ عضله‌ای در این جلسه به عنوان هدف مستقیم ثبت نشده است.' : 'No direct muscle stimulus logged for this workout.'}
        </div>
      )}
    </div>
  )
}
