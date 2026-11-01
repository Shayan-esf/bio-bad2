/* Phase 0's architecture guardrails. The rules below are about the layout the later phases are
   moving towards, so they activate themselves when `modules/` appears instead of failing today
   on a directory that does not exist yet. Route uniqueness is already pinned by
   test/route-inventory.test.js. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const API = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const MODULES = path.join(API, 'modules')
const MODULES_EXIST = fs.existsSync(MODULES)
const WHEN_MODULES_EXIST = MODULES_EXIST ? false : 'modules/ does not exist yet — activated when phase 1 creates it'

function sourceFiles(dir) {
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...sourceFiles(full))
    else if (/\.(?:c|m)?js$/.test(entry.name)) out.push(full)
  }
  return out
}

/* The eight subsystems that moved under modules/ in phase 5 came with their own file access — a
   Coach that spawns runtimes, an assistant that keeps its cache, per-feature stores beside their
   routes. The rule is about the modules this cleanup writes, so they are listed here rather than
   quietly dropped from the sweep; a new module under modules/ is covered from its first file. */
const LEGACY_FS = new Set(['assistant', 'calories', 'checkin', 'coach', 'diet', 'health', 'membership', 'vision'])

test('route modules never import fs directly — storage belongs behind store/', { skip: WHEN_MODULES_EXIST }, () => {
  for (const file of sourceFiles(MODULES)) {
    if (LEGACY_FS.has(path.relative(MODULES, file).split(path.sep)[0])) continue
    const src = fs.readFileSync(file, 'utf8')
    assert.ok(
      !/from\s+['"](?:node:)?fs['"]/.test(src),
      `${path.relative(API, file)} imports fs — put file access in store/`
    )
  }
})

test('route modules never import server.js — the entry point wires modules, not the reverse', { skip: WHEN_MODULES_EXIST }, () => {
  for (const file of sourceFiles(MODULES)) {
    const src = fs.readFileSync(file, 'utf8')
    assert.ok(
      !/from\s+['"][^'"]*server\.js['"]/.test(src),
      `${path.relative(API, file)} imports server.js — that is a cycle`
    )
  }
})
