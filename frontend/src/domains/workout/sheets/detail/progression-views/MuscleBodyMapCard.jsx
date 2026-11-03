import BodyMap from '@shared/ui/charts/BodyMap.jsx'

/* BodyMap Card */
export function MuscleBodyMapCard({ isFa, st, loadMap, selectedMuscle, setSelectedMuscle }) {
  return (
    <div className="wd-bodymap-card">
      <div className="row between" style={{ width: '100%', alignItems: 'center' }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>{isFa ? 'نقشه توزیع فشار عضلانی' : 'Trained Muscle Heatmap'}</div>
          <div className="dim small" style={{ fontSize: 12, marginTop: 2 }}>
            {isFa ? 'تفکیک عضلات درگیر بر اساس تعداد ست‌های مؤثر' : 'Stimulation based on completed work sets'}
          </div>
        </div>
        {selectedMuscle && (
          <button
            className="tag nocap"
            style={{ cursor: 'pointer', padding: '3px 8px' }}
            onClick={() => setSelectedMuscle(null)}
          >
            {isFa ? 'نمایش همه' : 'Clear filter'}
          </button>
        )}
      </div>

      <div className="wd-bodymap-box">
        <BodyMap load={loadMap} body={st.body} onMuscle={m => setSelectedMuscle(prev => prev === m ? null : m)} selected={selectedMuscle} />
      </div>
    </div>
  )
}
