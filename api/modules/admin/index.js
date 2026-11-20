/* Admin: the console's routes, one file per tab. Every factory takes the same dependency bag
   the entry point assembles, and returns its own key -> handler table. */

import { adminUsersRoutes } from './users.js';
import { adminRolesRoutes } from './roles.js';
import { adminAccessRoutes } from './access.js';
import { adminOperationsRoutes } from './operations.js';
import { adminCoachesRoutes } from './coaches.js';
import { adminCoachFeaturePacksRoutes } from './coach-feature-packs.js';
import { adminGymsRoutes } from './gyms.js';
import { adminSubscriptionsRoutes } from './subscriptions.js';
import { adminPromoCodesRoutes } from './promo-codes.js';
import { adminContentRoutes } from './content.js';
import { adminThirtyDayChallengesRoutes } from './thirty-day-challenges.js';
import { adminExercisesRoutes } from './exercises.js';
import { adminWorkoutsRoutes } from './workouts.js';
import { adminProgramBundlesRoutes } from './program-bundles.js';
import { adminVideoCoursesRoutes } from './video-courses.js';

export function adminRoutes(ctx) {
  return {
    ...adminUsersRoutes(ctx),
    ...adminRolesRoutes(ctx),
    ...adminAccessRoutes(ctx),
    ...adminOperationsRoutes(ctx),
    ...adminCoachesRoutes(ctx),
    ...adminCoachFeaturePacksRoutes(ctx),
    ...adminGymsRoutes(ctx),
    ...adminSubscriptionsRoutes(ctx),
    ...adminPromoCodesRoutes(ctx),
    ...adminContentRoutes(ctx),
    ...adminThirtyDayChallengesRoutes(ctx),
    ...adminExercisesRoutes(ctx),
    ...adminWorkoutsRoutes(ctx),
    ...adminProgramBundlesRoutes(ctx),
    ...adminVideoCoursesRoutes(ctx),
  };
}
