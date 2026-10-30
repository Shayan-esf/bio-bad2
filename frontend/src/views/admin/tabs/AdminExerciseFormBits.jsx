// Form bits for the admin exercises tab: the form field labels, the CSV parse and the file helper, and CustomSelect.
import Icon from '@shared/ui/Icon.jsx'

export const BODYPART_LABELS = {
  chest: 'سینه',
  back: 'پشت و زیربغل',
  'upper legs': 'چهارسر و ران',
  'lower legs': 'ساق پا',
  'upper arms': 'بازو (جلوبازو و پشت‌بازو)',
  'lower arms': 'ساعد',
  shoulders: 'سرشانه و دلتوئید',
  waist: 'شکم و میانتنه',
  neck: 'گردن',
  cardio: 'هوازی و سیستم قلبی',
  'full body': 'کل بدن',
}

export const CATEGORY_LABELS = {
  strength: 'قدرتی / هایپرتروفی',
  calisthenics: 'کالیستنیکس / وزن بدن',
  olympic: 'وزنه‌برداری المپیک',
  plyometrics: 'پلیومتریک / انفجاری',
  isometric: 'ایزومتریک / ایستا',
  cardio: 'کاردیو و هوازی',
  stretching: 'کشش عضلانی',
  mobility: 'موبیلیتی و تحرک‌پذیری',
  yoga: 'یوگا',
  pilates: 'پیلاتس',
  combat: 'رزمی / فانکشنال',
  rehab: 'اصلاحی و توانبخشی',
}

export function CustomSelect({ value, onChange, options = [], style, selectStyle, ...props }) {
  return (
    <div style={{ position: 'relative', width: '100%', ...style }}>
      <select
        value={value}
        onChange={onChange}
        style={{
          width: '100%',
          padding: '10px 14px 10px 36px',
          borderRadius: 12,
          background: 'var(--surface-2, var(--surface))',
          border: '1.5px solid var(--sep)',
          fontSize: 13,
          fontWeight: 600,
          color: 'var(--label)',
          outline: 'none',
          appearance: 'none',
          WebkitAppearance: 'none',
          cursor: 'pointer',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
          transition: 'border-color 0.15s ease, background-color 0.15s ease',
          ...selectStyle,
        }}
        {...props}
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value} style={{ background: 'var(--surface)', color: 'var(--label)' }}>
            {opt.label}
          </option>
        ))}
      </select>
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: 12,
          transform: 'translateY(-50%)',
          pointerEvents: 'none',
          color: 'var(--label-2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name="chevronDown" size={13} />
      </div>
    </div>
  )
}

export const DIFFICULTY_MAP = {
  beginner: { label: 'مبتدی', color: '#10b981', bg: 'rgba(16, 185, 129, 0.12)', border: 'rgba(16, 185, 129, 0.3)' },
  intermediate: { label: 'متوسط', color: '#0284c7', bg: 'rgba(2, 132, 199, 0.12)', border: 'rgba(2, 132, 199, 0.3)' },
  advanced: { label: 'پیشرفته', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.12)', border: 'rgba(245, 158, 11, 0.3)' },
}

export const fileToBase64 = file => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => resolve(reader.result)
  reader.onerror = reject
  reader.readAsDataURL(file)
})

export function parseCsvExercises(text) {
  const lines = text.split(/\r?\n/).filter(l => l.trim())
  if (lines.length < 2) return []
  const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, '').toLowerCase())
  const results = []
  for (let i = 1; i < lines.length; i++) {
    const row = []
    let inQuotes = false
    let current = ''
    for (const char of lines[i]) {
      if (char === '"') inQuotes = !inQuotes
      else if (char === ',' && !inQuotes) {
        row.push(current.trim())
        current = ''
      } else {
        current += char
      }
    }
    row.push(current.trim())
    const item = {}
    headers.forEach((h, idx) => {
      let val = row[idx] || ''
      if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1).replace(/""/g, '"')
      item[h] = val
    })
    if (item.name || item.n) {
      results.push({
        n: item.name || item.n,
        nameFa: item.namefa || item.fa || '',
        bp: item.bodypart || item.bp || 'chest',
        eq: item.equipment || item.eq || 'bodyweight',
        cat: item.category || item.cat || 'strength',
        difficulty: item.difficulty || 'intermediate',
        desc: item.desc || item.description || '',
        instructions: item.instructions ? item.instructions.split(';').map(s => s.trim()).filter(Boolean) : [],
        tempo: item.tempo || '',
        rest: Number(item.rest) || 60,
        img: item.img || item.image || '',
        gif: item.gif || item.video || '',
      })
    }
  }
  return results
}

