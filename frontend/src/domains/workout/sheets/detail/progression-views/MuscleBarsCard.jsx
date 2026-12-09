import { useMemo } from 'react'
import MuscleRadarDetails from '@domains/stats/features/muscle-balance/MuscleRadarDetails.jsx'

/* Muscle Distribution Radar Card */
export function MuscleBarsCard({ isFa, body = 'male', loadMap = null, muscleList = [], selectedMuscle, setSelectedMuscle }) {
  const load = useMemo(() => {
    if (loadMap && Object.keys(loadMap).length > 0) return loadMap
    return Object.fromEntries((muscleList || []).map(item => [item.slug, item.sets]))
  }, [loadMap, muscleList])

  return (
    <div className="wd-muscle-bars-card">
      <div style={{ fontWeight: 700, fontSize: 14 }}>
        {isFa ? 'سهم درگیری عضلات' : 'Muscle Workload Share'}
      </div>

      {muscleList.length > 0 ? (
        <MuscleRadarDetails
          load={load}
          body={body}
          selected={selectedMuscle}
          onSelect={slug => setSelectedMuscle(prev => prev === slug ? null : slug)}
          showShare
        />
      ) : (
        <div className="dim small text-center" style={{ textAlign: 'center', padding: '12px 0' }}>
          {isFa ? 'هیچ عضله‌ای در این جلسه به عنوان هدف مستقیم ثبت نشده است.' : 'No direct muscle stimulus logged for this workout.'}
        </div>
      )}
    </div>
  )
}
