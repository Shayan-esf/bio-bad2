/* The public exercise library.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

export function exerciseRoutes({
  db, json
}) {
  return {
    'GET /api/exercises': async (req, res) => {
      db.exercises = db.exercises || [];
      json(res, 200, { exercises: db.exercises });
    },

  };
}
