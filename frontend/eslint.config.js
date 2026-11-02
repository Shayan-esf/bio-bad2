// ESLint flat config — the editor-time mirror of src/tests/architecture/boundaries.test.js.
// The pins come from boundary-pins.js, the shared source of truth, so the two cannot drift;
// `npm run test:arch` remains the enforceable contract, this config surfaces the same
// violations in the editor. Only correctness rules live here — no formatting opinions.
import importX from 'eslint-plugin-import-x'
import reactHooks from 'eslint-plugin-react-hooks'
import { SHARED_DOMAIN_PINS, DOMAIN_VIEW_PINS, VIEW_APP_PINS } from './src/tests/architecture/boundary-pins.js'

const SHARED_PINS = new Set(SHARED_DOMAIN_PINS)
const DOMAIN_PINS = new Set(DOMAIN_VIEW_PINS)
const VIEW_PINS = new Set(VIEW_APP_PINS)

const LAYERS = ['app', 'shared', 'domains', 'views', 'data', 'store']
const layerOf = rel => rel.split('/')[1]
const isAlias = (spec, name) => spec === `@${name}` || spec.startsWith(`@${name}/`)

// A relative specifier that leaves its own layer, in its normalised form (mirrors the test).
function relativeTarget(file, spec) {
  if (!spec.startsWith('.')) return null
  const parts = file.slice(0, file.lastIndexOf('/')).split('/')
  for (const p of spec.split('/')) {
    if (p === '..') parts.pop()
    else if (p !== '.') parts.push(p)
  }
  return parts.join('/')
}

// The layer contract for one (file, specifier) pair. Returns a short reason string or null.
function violation(file, spec) {
  const layer = layerOf(file)
  if (spec.startsWith('.')) {
    const target = relativeTarget(file, spec)
    // Tests may pull in build tooling from scripts/; the layer contract covers the src tree.
    if (target && target.startsWith('scripts/')) return null
    if (target && !target.startsWith('src/')) return 'relative import leaves src/ — use an alias or keep tooling imports out of the tree'
    if (target && layerOf(target) !== layer) return `relative import crosses into src/${layerOf(target)}/ — that is what the aliases are for`
    return null
  }
  if (!spec.startsWith('@')) return null // npm package
  // The sheet host must be named through its alias everywhere outside app/.
  if (/(^|\/)sheets\.jsx$/.test(spec) && !(spec === '@app/sheets.jsx' || (layer === 'app' && relativeTarget(file, spec) === 'src/app/sheets.jsx'))) {
    return 'the sheet host is reached through @app/sheets.jsx, never a path (a second module instance would mean a second sheet host)'
  }
  if (layer === 'data') {
    // The locale packs inherit from one another, so data/ may import its own.
    return isAlias(spec, 'data') ? null : 'data/ is a leaf: static data imports nothing from outside data/'
  }
  if (layer === 'shared') {
    if (isAlias(spec, 'views')) return 'shared/ is the bottom of the app: it may not know about a view'
    if (isAlias(spec, 'app')) return spec.startsWith('@app/lib/') ? null : 'shared/ may call app/lib platform glue only'
    if (isAlias(spec, 'domains')) return SHARED_PINS.has(`${file} :: ${spec}`) ? null : 'shared/ may not know about a domain (pinned exceptions live in boundary-pins.js)'
    return null
  }
  if (layer === 'store') {
    if (isAlias(spec, 'views')) return 'store/ must not know a view'
    if (isAlias(spec, 'app')) return (spec.startsWith('@app/lib/') || spec === '@app/sheets.jsx') ? null : 'store/ may import app/lib glue and the sheet host only'
    if (isAlias(spec, 'domains')) return /^@domains\/[a-z-]+\/(lib|platform)\//.test(spec) ? null : 'store/ imports domain lib/platform modules, never components'
    return null
  }
  if (layer === 'domains') {
    if (isAlias(spec, 'views')) return DOMAIN_PINS.has(`${file} :: ${spec}`) ? null : 'a domain must not import a view (pinned exceptions live in boundary-pins.js)'
    if (isAlias(spec, 'app')) return (spec.startsWith('@app/lib/') || spec === '@app/sheets.jsx') ? null : 'a domain may import app/lib glue and the sheet host only'
    // Cross-domain UI is public only through the domain barrel index.js; deep .js stays free.
    if (isAlias(spec, 'domains')) {
      const own = file.split('/')[2]
      const target = 'src/domains/' + spec.slice('@domains/'.length)
      const other = target.match(/^src\/domains\/([^/]+)/)?.[1]
      if (other && other !== own && target !== `src/domains/${other}/index.js` && target.endsWith('.jsx')) {
        return `a domain's UI is reached through @domains/${other}/index.js, never a deep .jsx`
      }
    }
    return null
  }
  if (layer === 'views') {
    if (isAlias(spec, 'app')) {
      if (spec.startsWith('@app/lib/') || spec.startsWith('@app/styles/') || spec === '@app/sheets.jsx') return null
      return VIEW_PINS.has(`${file} :: ${spec}`) ? null : 'views/ mount the shell only through @app/sheets and app/lib glue'
    }
    return null
  }
  return null // app/ is the top: no alias restrictions
}

// Every module specifier a file names: imports, re-exports, dynamic import(), vi.mock family.
function specifiers(context) {
  const out = []
  const srcDir = context.filename.replace(/\\/g, '/')
  const text = context.sourceCode.getText()
  const mocks = new Set([...text.matchAll(/\bvi\.(?:mock|doMock|unmock|importActual|importMock)\(\s*'([^']+)'/g)].map(m => m[1]))
  return {
    ImportDeclaration(node) { out.push([node.source.value, node.source]) },
    'ImportDeclaration:exit'() {},
    ExportNamedDeclaration(node) { if (node.source) out.push([node.source.value, node.source]) },
    ExportAllDeclaration(node) { out.push([node.source.value, node.source]) },
    CallExpression(node) {
      const arg = node.arguments[0]
      if (!arg || arg.type !== 'Literal' || typeof arg.value !== 'string') return
      if (node.callee.type === 'Import') out.push([arg.value, arg])
      else if (node.callee.type === 'MemberExpression' && /^vi$/i.test(context.sourceCode.getText(node.callee.object))) out.push([arg.value, arg])
    },
    'Program:exit'() {
      const rel = srcDir.slice(srcDir.indexOf('src/'))
      for (const [spec, locNode] of out) {
        if (mocks.has(spec)) continue
        const reason = violation(rel, spec)
        if (reason) context.report({ node: locNode, messageId: 'violation', data: { spec, reason } })
      }
    },
  }
}

const boundaryPlugin = {
  meta: { name: 'boundary-mirror', version: '1.0.0' },
  rules: {
    imports: {
      meta: {
        type: 'problem',
        schema: [],
        messages: { violation: "'{{spec}}' crosses a layer boundary: {{reason}}" },
      },
      create: specifiers,
    },
  },
}

export default [
  { ignores: ['dist/**', 'node_modules/**', 'coverage/**', 'android/**', 'ios/**'] },
  {
    files: ['src/app/**/*.{js,jsx}', 'src/shared/**/*.{js,jsx}', 'src/domains/**/*.{js,jsx}', 'src/views/**/*.{js,jsx}', 'src/data/**/*.{js,jsx}', 'src/store/**/*.{js,jsx}'],
    linterOptions: {
      // react-hooks rules stay off below, so its disable directives read as unused; that noise
      // hides real reports. The suite, not the disables, is the gate for hook deps.
      reportUnusedDisableDirectives: 'off',
    },
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    // react-hooks is registered so existing eslint-disable directives for its rules resolve;
    // its rules stay off here (correctness-only config, and the suite is the gate).
    plugins: { boundary: boundaryPlugin, 'import-x': importX, 'react-hooks': reactHooks },
    rules: {
      'boundary/imports': 'error',
      // Warning only, and only where the resolver can see the graph: a signal, not a gate.
      // The one store↔ui edge back is a deliberate dynamic import (useStore lazy-loads useUI to
      // break the static cycle), so dynamic cycle edges do not count.
      'import-x/no-cycle': ['warn', { allowUnsafeDynamicCyclicDependency: true }],
    },
  },
  {
    // Tooling and config files: no layer contract, keep the run quiet.
    files: ['scripts/**/*.{js,mjs,cjs}', '*.config.{js,mjs,cjs}', 'vite.config.js'],
    rules: { 'boundary/imports': 'off' },
  },
  {
    files: ['src/tests/**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: { 'no-unused-vars': ['error', { args: 'none', varsIgnorePattern: '^(React|describe|it|test|expect|vi|beforeEach|afterEach|beforeAll|afterAll)$' }] },
  },
]
