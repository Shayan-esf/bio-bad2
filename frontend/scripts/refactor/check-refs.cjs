// Reports identifiers referenced inside a function but never bound anywhere in the
// file (imports, any declaration at any depth, or a known global).
const fs = require('fs')
const path = require('path')
const espree = require('espree')
const { collect } = require(path.join(__dirname, 'scan-refs.cjs'))

const GLOBALS = new Set(['undefined', 'NaN', 'Infinity', 'arguments', 'console', 'Math', 'Number', 'String', 'Boolean', 'Array', 'Object', 'JSON', 'Date', 'Set', 'Map', 'WeakMap', 'Promise', 'Symbol', 'RegExp', 'Error', 'Intl', 'window', 'document', 'navigator', 'localStorage', 'sessionStorage', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame', 'URL', 'File', 'Blob', 'FileReader', 'FormData', 'fetch', 'AbortController', 'performance', 'structuredClone', 'alert', 'confirm', 'prompt', 'devicePixelRatio', 'matchMedia', 'Audio', 'Image', 'CustomEvent', 'Event', 'IntersectionObserver', 'ResizeObserver', 'MutationObserver', 'TextEncoder', 'TextDecoder', 'atob', 'btoa', 'isNaN', 'isFinite', 'parseInt', 'parseFloat', 'encodeURIComponent', 'decodeURIComponent', 'globalThis', 'process', 'Buffer', 'require', 'module', 'exports', 'queueMicrotask', 'reportError', 'crypto', 'getComputedStyle', 'DOMParser', 'XMLSerializer', 'Notification', 'MediaRecorder', 'SpeechSynthesisUtterance', 'webkitSpeechRecognition', 'SpeechRecognition', 'HTMLCanvasElement', 'ImageData', 'CanvasRenderingContext2D', 'HTMLVideoElement'])

const addPattern = (p, out) => {
  if (!p || typeof p.type !== 'string') return
  if (p.type === 'Identifier') out.add(p.name)
  else if (p.type === 'AssignmentPattern') addPattern(p.left, out)
  else if (p.type === 'RestElement') addPattern(p.argument, out)
  else if (p.type === 'ArrayPattern') for (const e of p.elements) addPattern(e, out)
  else if (p.type === 'ObjectPattern') for (const prop of p.properties) addPattern(prop.type === 'RestElement' ? prop : prop.value, out)
}

let bad = 0
for (const file of process.argv.slice(2)) {
  const src = fs.readFileSync(file, 'utf8')
  const ast = espree.parse(src, { ecmaVersion: 2024, sourceType: 'module', ecmaFeatures: { jsx: true } })
  // every binding anywhere in the file
  const bound = new Set()
  const walkAll = n => {
    if (!n || typeof n.type !== 'string') return
    if (n.type === 'ImportDeclaration') { for (const sp of n.specifiers) bound.add(sp.local.name); return }
    if (n.type === 'VariableDeclarator') addPattern(n.id, bound)
    else if ((n.type === 'FunctionDeclaration' || n.type === 'FunctionExpression' || n.type === 'ArrowFunctionExpression')) {
      if (n.id) bound.add(n.id.name)
      for (const p of n.params) addPattern(p, bound)
    } else if (n.type === 'ClassDeclaration' && n.id) bound.add(n.id.name)
    else if (n.type === 'CatchClause') addPattern(n.param, bound)
    for (const k of Object.keys(n)) {
      if (k === 'parent') continue
      const v = n[k]
      if (Array.isArray(v)) { for (const c of v) if (c && typeof c.type === 'string') walkAll(c) }
      else if (v && typeof v.type === 'string') walkAll(v)
    }
  }
  walkAll(ast)
  const allowed = new Set([...bound, ...GLOBALS])
  const report = []
  const visit = n => {
    if (!n || typeof n.type !== 'string') return
    if ((n.type === 'FunctionDeclaration' || n.type === 'ArrowFunctionExpression' || n.type === 'FunctionExpression') && n.start != null) {
      const code = src.slice(n.start, n.end)
      let refs
      try { refs = collect(code) } catch (e) { report.push('PARSE ' + e.message); return }
      const missing = [...refs].filter(r => !allowed.has(r))
      if (missing.length) report.push((n.id?.name || n.type) + ': ' + missing.join(', '))
      return
    }
    for (const k of Object.keys(n)) {
      if (k === 'parent') continue
      const v = n[k]
      if (Array.isArray(v)) { for (const c of v) if (c && typeof c.type === 'string') visit(c) }
      else if (v && typeof v.type === 'string') visit(v)
    }
  }
  visit(ast)
  if (report.length) { bad++; console.log('## ' + path.basename(file)); report.forEach(r => console.log('   ' + r)) }
}
console.log(bad ? 'FILES WITH PROBLEMS: ' + bad : 'ALL CLEAN')
