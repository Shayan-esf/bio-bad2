import data from '../../frontend/src/domains/challenges/lib/biopad-official-challenges.json' with { type: 'json' };

export const SEED_THIRTY_DAY_IDS = data.challenges.map(ch => ch.id);

export function createThirtyDayChallengeSeeds({ db, saveDb }) {
  function seedDefaultThirtyDayChallenges(forceReset = false) {
    db.thirtyDayChallenges ||= [];
    if (!forceReset && db.thirtyDayChallenges.length) return 0;
    db.thirtyDayChallenges = structuredClone(data.challenges);
    db.biopadChallengeCatalogVersion = 6;
    saveDb();
    return data.challenges.length;
  }

  // One-time replacement requested for the old catalogue. Later admin edits are preserved.
  if (!db.biopadChallengeCatalogVersion) {
    db.thirtyDayChallenges = structuredClone(data.challenges);
    db.biopadChallengeCatalogVersion = 6;
    saveDb();
  } else if (db.biopadChallengeCatalogVersion === 1) {
    for (const challenge of db.thirtyDayChallenges || []) {
      if (!SEED_THIRTY_DAY_IDS.includes(challenge.id)) continue;
      for (const day of challenge.program?.days || []) {
        for (const field of ['exercises', 'warmupExercises', 'cooldownExercises']) {
          for (const exercise of day[field] || []) {
            const mapped = data.legacyExerciseMap[exercise.exId];
            if (mapped) {
              if (exercise.name !== mapped.name) exercise.alternative = '';
              Object.assign(exercise, mapped);
            }
          }
        }
      }
    }
    db.biopadChallengeCatalogVersion = 2;
    saveDb();
  }
  if (db.biopadChallengeCatalogVersion === 2) {
    db.thirtyDayChallenges ||= [];
    const newIds = new Set(data.challenges.slice(2, 7).map(ch => ch.id));
    for (const challenge of data.challenges) {
      if (newIds.has(challenge.id) && !db.thirtyDayChallenges.some(ch => ch.id === challenge.id)) {
        db.thirtyDayChallenges.push(structuredClone(challenge));
      }
    }
    db.biopadChallengeCatalogVersion = 3;
    saveDb();
  }
  if (db.biopadChallengeCatalogVersion === 3) {
    db.thirtyDayChallenges ||= [];
    for (const challenge of data.challenges.slice(7, 9)) {
      if (!db.thirtyDayChallenges.some(ch => ch.id === challenge.id)) db.thirtyDayChallenges.push(structuredClone(challenge));
    }
    db.biopadChallengeCatalogVersion = 4;
    saveDb();
  }
  if (db.biopadChallengeCatalogVersion === 4) {
    db.thirtyDayChallenges ||= [];
    for (const challenge of data.challenges.slice(9)) {
      if (!db.thirtyDayChallenges.some(ch => ch.id === challenge.id)) db.thirtyDayChallenges.push(structuredClone(challenge));
    }
    db.biopadChallengeCatalogVersion = 5;
    saveDb();
  }
  if (db.biopadChallengeCatalogVersion === 5) {
    db.thirtyDayChallenges ||= [];
    for (const challenge of data.challenges.slice(11, 15)) {
      if (!db.thirtyDayChallenges.some(ch => ch.id === challenge.id)) db.thirtyDayChallenges.push(structuredClone(challenge));
    }
    db.biopadChallengeCatalogVersion = 6;
    saveDb();
  }
  return { seedDefaultThirtyDayChallenges };
}
