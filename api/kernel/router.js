/* Turning a request's method and path into a route-table entry.
 *
 * The table itself is still an object literal in server.js: every key is a literal
 * `'METHOD /api/path'`, which is what the route inventory and the OpenAPI contract scan. This
 * module only owns the one piece of matching that is not a dictionary lookup — the handful of
 * routes whose path carries a parameter — and the order in which those templates are tried.
 */

// Tried in order; the first match wins. `method` and `unless` keep the literal routes that share
// a prefix (POST /api/vision/rules/query, GET /api/coaches/my-request) on their own keys.
export const PARAM_ROUTES = [
  { re: /^\/api\/media\/([0-9a-f]{64})$/, key: '/api/media/{hash}', names: ['mediaHash'] },
  { re: /^\/api\/exercise-media\/([a-zA-Z0-9_.-]+)$/, key: '/api/exercise-media/{file}', names: ['mediaFile'] },
  { re: /^\/api\/calorie\/foods\/([a-zA-Z0-9_.-]+)$/, key: '/api/calorie/foods/{id}', names: ['foodId'] },
  { re: /^\/api\/calorie\/barcode\/([a-zA-Z0-9_.-]+)$/, key: '/api/calorie/barcode/{code}', names: ['barcodeCode'], method: 'GET' },
  { re: /^\/api\/recipes\/([A-Za-z0-9_.-]+)\/scale$/, key: '/api/recipes/{id}/scale', names: ['recipeId'], method: 'POST' },
  { re: /^\/api\/recipes\/([A-Za-z0-9_.-]+)\/favorite$/, key: '/api/recipes/{id}/favorite', names: ['recipeId'], method: 'POST' },
  { re: /^\/api\/recipes\/(?!categories$|preview$)([A-Za-z0-9_.-]+)$/, key: '/api/recipes/{id}', names: ['recipeId'] },
  { re: /^\/api\/workouts\/mets\/(?!categories$)([A-Za-z0-9_.-]+)$/, key: '/api/workouts/mets/{id}', names: ['activityId'], method: 'GET' },
  { re: /^\/api\/vision\/models\/([a-zA-Z0-9_.-]+)$/, key: '/api/vision/models/{file}', names: ['modelFile'] },
  { re: /^\/api\/vision\/rules\/([a-zA-Z0-9_.-]+)$/, key: '/api/vision/rules/{rulesId}', names: ['rulesId'], method: 'GET', unless: 'query' },
  { re: /^\/api\/vision\/analytics\/set\/([a-zA-Z0-9_.-]+)$/, key: '/api/vision/analytics/set/{sessionId}', names: ['visionSessionId'], method: 'GET' },
  // Coach profile page. GET-only, so the literal POST routes under /api/coaches keep their own keys.
  { re: /^\/api\/coaches\/([A-Za-z0-9_.-]+)$/, key: '/api/coaches/{id}', names: ['coachId'], method: 'GET', unless: 'my-request' },
  // Video course detail. GET-only: the literal POST routes under /api/video-courses keep their keys.
  { re: /^\/api\/video-courses\/([A-Za-z0-9_.-]+)$/, key: '/api/video-courses/{id}', names: ['courseId'], method: 'GET' },
  // Multi-vendor shop routes: master product & coach offers
  { re: /^\/api\/shop\/products\/([A-Za-z0-9_.-]+)\/offers\/([A-Za-z0-9_.-]+)$/, key: '/api/shop/products/{id}/offers/{offerId}', names: ['productId', 'offerId'] },
  { re: /^\/api\/shop\/products\/([A-Za-z0-9_.-]+)\/offers$/, key: '/api/shop/products/{id}/offers', names: ['productId'] },
  { re: /^\/api\/shop\/products\/([A-Za-z0-9_.-]+)$/, key: '/api/shop/products/{id}', names: ['productId'] },
  // PostHog reverse proxy (ingest + static assets)
  { re: /^\/api\/analytics\/([a-zA-Z0-9_./-]+)$/, key: '/api/analytics/{path}', names: ['analyticsPath'] },
]

/** The route key a request resolves to, plus the parameters cut out of its path. */
export function resolveRoute(method, pathname) {
  for (const route of PARAM_ROUTES) {
    if (route.method && route.method !== method) continue
    const m = route.re.exec(pathname)
    if (!m || (route.unless && m[1] === route.unless)) continue
    const params = {}
    route.names.forEach((name, i) => { params[name] = m[i + 1] })
    return { key: method + ' ' + route.key, params }
  }
  return { key: method + ' ' + pathname, params: null }
}

/** A lookup over a route table object. `match` returns null for a path nothing serves. */
export function createRouter(routes) {
  return {
    match(method, pathname) {
      const { key, params } = resolveRoute(method, pathname)
      const handler = routes[key]
      return handler ? { key, handler, params } : null
    },
  }
}
