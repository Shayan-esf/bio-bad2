#!/usr/bin/env node
/* Q02: Independent multi-suite test runner.
   Runs api, telegram-bot, and frontend suites independently so a failure in one
   never hides the report of the others. Exits non-zero if any suite fails. */

import { spawnSync } from 'node:child_process';

const SUITES = [
  { name: 'api', cmd: 'npm', args: ['--prefix', 'api', 'test'] },
  { name: 'api:routes', cmd: 'npm', args: ['--prefix', 'api', 'run', 'routes:check'] },
  { name: 'telegram-bot', cmd: 'npm', args: ['--prefix', 'telegram-bot', 'test'] },
  { name: 'frontend:arch', cmd: 'npm', args: ['--prefix', 'frontend', 'run', 'test:arch'] },
  { name: 'frontend:lint', cmd: 'npm', args: ['--prefix', 'frontend', 'run', 'lint'] },
  { name: 'frontend:test', cmd: 'npm', args: ['--prefix', 'frontend', 'test'] },
];

const requested = new Set(process.argv.slice(2));
const selected = requested.size > 0
  ? SUITES.filter(s => requested.has(s.name))
  : SUITES;

const results = [];
for (const suite of selected) {
  const start = Date.now();
  const fullCmd = `${suite.cmd} ${suite.args.join(' ')}`;
  process.stdout.write(`\n=== [${suite.name}] running: ${fullCmd} ===\n`);
  const res = spawnSync(fullCmd, { stdio: 'inherit', shell: true });
  const durationSec = ((Date.now() - start) / 1000).toFixed(1);
  results.push({ name: suite.name, ok: res.status === 0, code: res.status ?? 1, durationSec });
}

process.stdout.write('\n=== Multi-Suite Summary ===\n');
for (const r of results) {
  process.stdout.write(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name.padEnd(16)} (${r.durationSec}s, exit=${r.code})\n`);
}

if (results.some(r => !r.ok)) {
  process.exit(1);
}
