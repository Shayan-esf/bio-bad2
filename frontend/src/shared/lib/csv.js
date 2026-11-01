// CSV import for the admin exercise catalogue: header row in, normalized exercise rows out.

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
