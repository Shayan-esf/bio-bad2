const fs = require('fs')
const p = 'src/views/admin/tabs/changelog/ChangelogEditorModal.jsx'
const raw = fs.readFileSync(p, 'utf8')
const crlf = raw.includes('\r\n')
const lines = raw.replace(/\r\n/g, '\n').split('\n')

const rootAt = lines.findIndex(l => l.includes('className="adm-modal"'))
if (rootAt < 0) throw new Error('no adm-modal root')
const rootOpen = lines.findIndex((l, i) => i > rootAt && l === '    >')
if (rootOpen < 0) throw new Error('no root open end')
const closes = lines.map((l, i) => ({ l, i })).filter(x => x.l.trim() === '</div>' && x.i > rootOpen)
const panelClose = closes[closes.length - 2]
if (!panelClose || panelClose.l !== '      </div>') throw new Error('panel close: ' + JSON.stringify(panelClose))
lines.splice(panelClose.i, 1)
for (let i = rootOpen + 1; i < panelClose.i; i++) if (lines[i].startsWith('  ')) lines[i] = lines[i].slice(2)
fs.writeFileSync(p, lines.join(crlf ? '\r\n' : '\n'), 'utf8')
const src = fs.readFileSync(p, 'utf8')
console.log('setIsEditorOpen:', (src.match(/setIsEditorOpen/g) || []).length, 'div open', (src.match(/<div\b/g) || []).length, 'close', (src.match(/<\/div>/g) || []).length)
