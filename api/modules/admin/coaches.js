import { adminCoachesDirectoryRoutes } from './coaches-directory.js';
import { adminCoachesTraineeRoutes } from './coaches-trainees.js';

export function adminCoachesRoutes({
  audit, crypto, db, json, normalizeCoachCertificates,
  normalizeCoachGallery, readBody, requireAdmin, saveDb, sessions,
  text
}) {
  const ctx = { audit, crypto, db, json, normalizeCoachCertificates, normalizeCoachGallery, readBody, requireAdmin, saveDb, sessions, text };
  return {
    ...adminCoachesDirectoryRoutes(ctx),
    ...adminCoachesTraineeRoutes(ctx),
  };
}
