/* The boot-time check on the dependency bag (Phase 7.5).

 * `server.js` builds one `routeDeps` object and hands the same bag to every route factory; each
 * factory destructures the names it wants out of it. That is a contract written twice — once in
 * the bag, once in the parameter list — and when the two stop agreeing the failure is a
 * `TypeError` on the first request that touches that route, long after boot said nothing.
 *
 * The check reads the parameter list itself (`Function.prototype.toString`), so a factory cannot
 * drift away from the bag without the process refusing to start. It is deliberately not a
 * validator of types or shapes: it answers "does the name exist", which is the question the bag
 * can actually be wrong about.
 *
 * A factory that names no keys at all (`adminRoutes(ctx)`) takes the whole bag, so none of the
 * entries can be called unused while it is wired — that is reported separately, not assumed.
 */

/* The identifier list of a destructured first parameter, or null when the factory takes the bag
   by name. Comments and defaults are stripped; nested objects are not read into, only their key. */
function destructuredNames(build) {
  const src = build.toString();
  const open = src.indexOf('(');
  if (open === -1) return null;
  // Find the matching brace of an object-pattern first parameter: ({ a, b }) => … or function ({ a }) {}
  const afterParen = src.slice(open + 1);
  const startsWithPattern = /^\s*\{/.test(afterParen);
  if (!startsWithPattern) return null;
  const braceStart = afterParen.indexOf('{');
  let depth = 0, end = -1;
  for (let i = braceStart; i < afterParen.length; i++) {
    const ch = afterParen[i];
    if (ch === '{') depth++;
    else if (ch === '}') { depth--; if (depth === 0) { end = i; break } }
  }
  if (end === -1) return null;
  const body = afterParen.slice(braceStart + 1, end);
  const names = new Set();
  let current = '';
  let depth2 = 0;
  for (const ch of body) {
    if ('([{'.includes(ch)) depth2++;
    else if (')]}'.includes(ch)) depth2--;
    if (ch === ',' && depth2 === 0) { addName(current); current = ''; } else current += ch;
  }
  addName(current);
  function addName(entry) {
    // `name`, `name = default`, `key: local` — the bag answers to the leading key.
    // A rest pattern (`...rest`) has no key of its own and is left out.
    const match = /^[A-Za-z_$][A-Za-z0-9_$]*/.exec(entry.trim());
    if (match) names.add(match[0]);
  }
  return names;
}

/** What a factory reads out of the bag: a Set of names, or `'whole'` when it takes the bag itself. */
export function declaredDeps(build) {
  const names = destructuredNames(build);
  return names === null ? 'whole' : names;
}

/* Factories are usually passed as the array server.js merges in, where two same-named functions
   still get checked twice; a name→factory object reads better in a test. */
function entriesOf(factories) {
  return Array.isArray(factories)
    ? factories.map(build => [build.name || 'anonymous factory', build])
    : Object.entries(factories);
}

/** Every name a list of factories destructures that the bag does not carry.
    Empty array means the contract holds. */
export function missingBagKeys(factories, bag) {
  const have = new Set(Object.keys(bag));
  const missing = [];
  for (const [name, build] of entriesOf(factories)) {
    const deps = declaredDeps(build);
    if (deps === 'whole') continue;
    for (const key of deps) if (!have.has(key)) missing.push(`${name} → ${key}`);
  }
  return missing.sort();
}

/** Every bag entry no factory destructures. A factory that takes the whole bag opts the list out,
    because nothing here can see which keys it reads dynamically. */
export function unusedBagKeys(factories, bag) {
  const used = new Set();
  for (const [, build] of entriesOf(factories)) {
    const deps = declaredDeps(build);
    if (deps === 'whole') return [];
    for (const key of deps) used.add(key);
  }
  return Object.keys(bag).filter(key => !used.has(key)).sort();
}

/** The boot assert: refuse to start on a bag that cannot answer a factory's parameter list. */
export function checkRouteDeps(factories, bag) {
  const missing = missingBagKeys(factories, bag);
  if (missing.length) {
    throw new Error(
      `routeDeps cannot answer ${missing.length} destructured name(s): ${missing.join(', ')} — ` +
      'add the name to the bag or stop asking for it'
    );
  }
  return missing;
}
