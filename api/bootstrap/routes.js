/* Route factory assembly for opengym-api. Keeps server.js focused on bootstrap & wiring. */
import { checkRouteDeps } from '../kernel/wiring.js';
import { coachRoutes } from '../modules/coach/routes.js';
import { assistantRoutes } from '../modules/assistant/routes.js';
import { calorieRoutes } from '../modules/calories/routes.js';
import { recipeRoutes } from '../modules/recipes/routes.js';
import { healthRoutes } from '../modules/health/routes.js';
import { dietRoutes } from '../modules/diet/routes.js';
import { supplementRoutes } from '../modules/supplements/routes.js';
import { checkinRoutes } from '../modules/checkin/routes.js';
import { membershipRoutes } from '../modules/membership/routes.js';
import { visionRoutes } from '../modules/vision/routes.js';
import { referralRoutes } from '../modules/referrals/routes.js';
import { badgesRoutes } from '../modules/badges/routes.js';
import { goalsRoutes } from '../modules/goals/routes.js';
import { solarRoutes } from '../modules/solar/routes.js';
import { stravaRoutes } from '../modules/strava/routes.js';
import { medicationRoutes } from '../modules/medication/routes.js';
import { accountRoutes } from '../modules/account/routes.js';
import { authRoutes } from '../modules/auth/routes.js';
import { gymRoutes } from '../modules/gym/routes.js';
import { coachingRoutes } from '../modules/coaching/routes.js';
import { coachManagementRoutes } from '../modules/coach/management.js';
import { pushRoutes } from '../modules/push/routes.js';
import { mediaApiRoutes } from '../modules/media/routes.js';
import { challengeRoutes } from '../modules/challenges/routes.js';
import { videoCourseRoutes } from '../modules/video-courses/routes.js';
import { coachVideoCourseRoutes } from '../modules/coach/video-courses.js';
import { shopRoutes } from '../modules/shop/routes.js';
import { syncRoutes } from '../modules/sync/routes.js';
import { contentRoutes } from '../modules/content/routes.js';
import { billingRoutes } from '../modules/billing/routes.js';
import { systemRoutes } from '../modules/system/routes.js';
import { exerciseRoutes } from '../modules/exercises/routes.js';
import { workoutRoutes } from '../modules/workouts/routes.js';
import { visionModelRoutes } from '../modules/vision/models.js';
import { adminRoutes } from '../modules/admin/index.js';
import { passwordRoutes } from '../modules/auth/password.js';
import { telegramSyncRoutes } from '../modules/telegram-sync/index.js';
import { analyticsRoutes } from '../modules/analytics/routes.js';

/**
 * Validates `routeDeps` against every active route factory and merges their route tables.
 * @param {object} routeDeps
 * @param {{ PASSWORD_LOGIN: boolean, MEDIA_ON: boolean }} flags
 * @returns {Record<string, Function>}
 */
export function buildRoutes(routeDeps, { PASSWORD_LOGIN, MEDIA_ON }) {
  const routeFactories = [
    visionModelRoutes, workoutRoutes, exerciseRoutes, systemRoutes, billingRoutes, videoCourseRoutes, shopRoutes,
    contentRoutes, syncRoutes, challengeRoutes, pushRoutes, coachManagementRoutes, coachVideoCourseRoutes, coachingRoutes,
    gymRoutes, adminRoutes, accountRoutes, authRoutes, referralRoutes,
    ...(PASSWORD_LOGIN ? [passwordRoutes] : []),
    coachRoutes, assistantRoutes, calorieRoutes, recipeRoutes, healthRoutes, dietRoutes, supplementRoutes, checkinRoutes,
    membershipRoutes, visionRoutes, badgesRoutes, goalsRoutes, solarRoutes, telegramSyncRoutes, stravaRoutes, medicationRoutes, analyticsRoutes,
    ...(MEDIA_ON ? [mediaApiRoutes] : []),
  ];

  checkRouteDeps(routeFactories, routeDeps);
  return Object.assign({}, ...routeFactories.map(build => build(routeDeps)));
}
