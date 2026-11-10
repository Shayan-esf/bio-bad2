/* The system routines a member starts from.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

export function workoutRoutes({
  db, json
}) {
  return {
    'GET /api/system-routines': async (req, res) => {
      db.systemRoutines = db.systemRoutines || [];
      // Draft packs belong to the admin desk only; the app's starter chooser lists published ones.
      json(res, 200, { systemRoutines: db.systemRoutines.filter(r => r.published !== false) });
    },

  };
}
