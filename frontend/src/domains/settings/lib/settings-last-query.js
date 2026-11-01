// What was typed into the settings search, kept while you step into a hit and back out again:
// tied to the history entry it was typed on, so Back brings the results back, while Settings
// opened afresh from anywhere (the gear, a tab) starts at the root.
let lastQuery = { q: '', key: null }

export function lastQueryFor(key) {
  return key && lastQuery.key === key ? lastQuery.q : ''
}

export function rememberLastQuery(q, key) {
  lastQuery = { q, key }
}
