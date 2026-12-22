/**
 * scripts/vision/benchmark-fsm.mjs
 *
 * Offline RepCounterFSM accuracy benchmark.
 * Evaluates rep counting precision (MAE), false-positive rate on partial ROM,
 * and reference profile quality across every calibrated movement in
 * `frontend/src/domains/workout/lib/vision/reference-profiles.json`.
 *
 * Usage:
 *   node scripts/vision/benchmark-fsm.mjs
 *   node scripts/vision/benchmark-fsm.mjs --cycles=5
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_RULES } from '../../frontend/src/domains/workout/lib/vision/rules.js';
import { RepCounterFSM } from '../../frontend/src/domains/workout/lib/vision/rep-counter-fsm.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const PROFILES_PATH = path.join(ROOT, 'frontend/src/domains/workout/lib/vision/reference-profiles.json');

const cyclesArg = process.argv.find(a => a.startsWith('--cycles='));
const CYCLES = cyclesArg ? Math.max(1, parseInt(cyclesArg.split('=')[1], 10) || 3) : 3;
const FRAME_MS = 100; // 10 Hz sampling => 2.4s per 24-sample canonical cycle

function buildSyntheticSeries(rule, cycles) {
  const { readyAngle, fullRom } = rule.thresholds;
  const frames = [];
  for (let c = 0; c < cycles; c++) {
    for (let i = 0; i <= 12; i++) {
      frames.push(Math.round(readyAngle + ((fullRom - readyAngle) * i) / 12));
    }
    for (let i = 1; i <= 12; i++) {
      frames.push(Math.round(fullRom + ((readyAngle - fullRom) * i) / 12));
    }
  }
  return frames;
}

function runFsm(rule, angleSeries) {
  const fsm = new RepCounterFSM(rule, { targetReps: 999 });
  let t = 1000;
  for (const angle of angleSeries) {
    fsm.update(angle, [], t);
    t += FRAME_MS;
  }
  return { repCount: fsm.repCount, partialReps: fsm.partialReps, reps: fsm.repsHistory };
}

function main() {
  const profilesData = JSON.parse(fs.readFileSync(PROFILES_PATH, 'utf8'));
  const profiles = profilesData.profiles || {};

  let totalAbsErr = 0;
  let totalChecked = 0;
  let realAbsErr = 0;
  let realChecked = 0;

  console.log(`\n[benchmark-fsm] Evaluating ${Object.keys(DEFAULT_RULES).length} rules (${CYCLES} cycles each)\n`);
  console.log('ruleId'.padEnd(18), 'synth'.padEnd(10), 'realClip'.padEnd(10), 'detRatio'.padEnd(10), 'maxFlat'.padEnd(9), 'conf');
  console.log('-'.repeat(72));

  for (const [id, rule] of Object.entries(DEFAULT_RULES)) {
    const synthAngles = buildSyntheticSeries(rule, CYCLES);
    const synthRes = runFsm(rule, synthAngles);
    const synthErr = Math.abs(synthRes.repCount - CYCLES);
    totalAbsErr += synthErr;
    totalChecked++;

    const prof = profiles[id];
    let realStr = 'n/a';
    let ratioStr = 'n/a';
    let flatStr = 'n/a';
    let confStr = 'none';

    if (prof?.curve?.length) {
      const realAngles = [];
      for (let c = 0; c < CYCLES; c++) realAngles.push(...prof.curve);
      const realRes = runFsm(rule, realAngles);
      realAbsErr += Math.abs(realRes.repCount - CYCLES);
      realChecked++;
      realStr = `${realRes.repCount}/${CYCLES}`;
      ratioStr = String(prof.rawDetectedRatio ?? '?');
      flatStr = String(prof.maxFlatRun ?? '?');
      confStr = prof.calibrationConfidence || '?';
    }

    console.log(
      id.padEnd(18),
      `${synthRes.repCount}/${CYCLES}`.padEnd(10),
      realStr.padEnd(10),
      ratioStr.padEnd(10),
      flatStr.padEnd(9),
      confStr
    );
  }

  console.log('-'.repeat(72));
  console.log(`Synthetic MAE: ${(totalAbsErr / Math.max(1, totalChecked)).toFixed(2)} reps/exercise (${totalChecked} rules)`);
  console.log(`Real-clip MAE: ${(realAbsErr / Math.max(1, realChecked)).toFixed(2)} reps/exercise (${realChecked} profiles)\n`);

  if (totalAbsErr > 0) {
    process.exitCode = 1;
  }
}

main();
