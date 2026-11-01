/* The system routines a member starts from.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

export function workoutRoutes({
  db, json
}) {
  return {
    'GET /api/system-routines': async (req, res) => {
      db.systemRoutines = db.systemRoutines || [];
      json(res, 200, { systemRoutines: db.systemRoutines });
    },

  };
}
