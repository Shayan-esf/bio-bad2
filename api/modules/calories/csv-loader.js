/* The calorie lookups the routes reach for.
 *
 * csv-parse.js reads the packaged tables and food-index.js searches them; this door is what
 * `modules/calories/routes.js` imports. Below it sits handleCalorieRequest, the pre-kernel handler
 * shape the router stopped registering once the calorie routes moved into routes.js.
 */
import { CATEGORIES, getFoodById, searchFoods } from './food-index.js';
import { log } from '../../kernel/log.js';

export { CATEGORIES, getFoodById, searchFoods };

export function handleCalorieRequest(req, res) {
  try {
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
      res.statusCode = 204;
      res.end();
      return true;
    }

    const url = new URL(req.url, 'http://127.0.0.1');
    const pathname = url.pathname;

    res.setHeader('Access-Control-Allow-Origin', '*');

    if (pathname === '/api/calorie/categories') {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ ok: true, categories: CATEGORIES }));
      return true;
    }

    if (pathname === '/api/calorie/foods') {
      const q = (url.searchParams.get('q') || '').trim();
      const category = (url.searchParams.get('category') || 'all').trim();
      const onlyHighProtein = url.searchParams.get('onlyHighProtein') === 'true';
      const minProtein = parseFloat(url.searchParams.get('minProtein')) || 0;
      const maxFat = url.searchParams.has('maxFat') ? parseFloat(url.searchParams.get('maxFat')) : null;
      const maxCarbs = url.searchParams.has('maxCarbs') ? parseFloat(url.searchParams.get('maxCarbs')) : null;
      const minProteinRatio = parseFloat(url.searchParams.get('minProteinRatio')) || 0;
      const proteinSource = url.searchParams.get('proteinSource') || 'all';
      const sortBy = url.searchParams.get('sortBy') || '';
      const limit = Math.min(250, Math.max(1, parseInt(url.searchParams.get('limit') || '100', 10)));
      const offset = Math.max(0, parseInt(url.searchParams.get('offset') || '0', 10));

      const result = searchFoods({
        q,
        category,
        onlyHighProtein,
        minProtein,
        maxFat,
        maxCarbs,
        minProteinRatio,
        proteinSource,
        sortBy,
        limit,
        offset
      });
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({
        ok: true,
        total: result.total,
        count: result.count,
        foods: result.foods
      }));
      return true;
    }

    const fmm = /^\/api\/calorie\/foods\/([a-zA-Z0-9_.-]+)$/.exec(pathname);
    if (fmm) {
      const foodId = fmm[1];
      const food = getFoodById(foodId);
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      if (!food) {
        res.statusCode = 404;
        res.end(JSON.stringify({ ok: false, error: 'غذای مورد نظر یافت نشد' }));
      } else {
        res.end(JSON.stringify({ ok: true, food }));
      }
      return true;
    }
  } catch (err) {
    log.error('[csv-loader] handleCalorieRequest error:', err);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ ok: false, error: err.message }));
    return true;
  }

  return false;
}
