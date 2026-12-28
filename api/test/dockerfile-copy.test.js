/* The api image carries only the files named on api/Dockerfile's COPY line (plus coach/). A
   root-level module that server.js imports and that line forgets is invisible to every test run
   from the source tree and shows up only when the published image boots — as
   ERR_MODULE_NOT_FOUND, on every instance that pulled it. So the line is checked here, for
   server.js's own imports and for whatever those modules import from the api root in turn. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const API = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(API, f), 'utf8');

// Every `./name.js` a file imports, statically or dynamically — root-level only; coach/ is
// copied as a whole directory.
const rootImports = src => [...src.matchAll(/(?:from\s+|import\s*\(\s*)['"]\.\/([^'"/]+\.js)['"]/g)].map(m => m[1]);

test('every root-level module server.js needs is on the Dockerfile COPY line', () => {
  const line = read('Dockerfile').split('\n').find(l => /^COPY\s+api\/server\.js\b/.test(l));
  assert.ok(line, 'the COPY line that carries server.js');
  const copied = new Set(line.trim().split(/\s+/).slice(1, -1).map(f => f.replace(/^api\//, '')));

  const needed = new Set(['server.js']);
  const queue = ['server.js'];
  while (queue.length) {
    for (const dep of rootImports(read(queue.shift()))) {
      if (!needed.has(dep)) { needed.add(dep); queue.push(dep); }
    }
  }
  assert.ok(needed.has('media.js'), 'the walk finds the media store');
  const missing = [...needed].filter(f => !copied.has(f));
  assert.deepEqual(missing, [], `add ${missing.join(', ')} to the COPY line in api/Dockerfile`);
  for (const f of copied) {
    // `openapi.yaml*` is a glob; the file it must match is the name without the star.
    const target = f.endsWith('*') ? f.slice(0, -1) : f;
    assert.ok(fs.existsSync(path.join(API, target)), `${f} is copied but does not exist`);
  }
});

/* Root-level modules are covered above, but a module directory imported from server.js (diet/,
   checkin/, …) is a whole-tree COPY line of its own. When one is forgotten the image still
   builds and only the boot fails, which is exactly how /app/diet/routes.js went missing. */
test('every module directory server.js imports is copied by Dockerfile', () => {
  const dockerfile = read('Dockerfile');
  const copiedDirs = new Set(
    [...dockerfile.matchAll(/^COPY\s+api\/(\S+)\s+\.\/(\S+)\s*$/gm)]
      .filter(m => m[1] === m[2])
      .map(m => m[1]),
  );
  const dirs = new Set(
    [...read('server.js').matchAll(/(?:from\s+|import\s*\(\s*)['"]\.\/([^'"/]+)\//g)].map(m => m[1]),
  );
  assert.ok(dirs.size > 0, 'server.js imports at least one module directory');
  const missing = [...dirs].filter(d => !copiedDirs.has(d));
  assert.deepEqual(missing, [], `add COPY ${missing.join(' ./')} to api/Dockerfile`);
  for (const d of copiedDirs) assert.ok(fs.existsSync(path.join(API, d)), `${d} is copied but does not exist`);
});
/* The walk above follows `./name.js` out of server.js and out of each root module it reaches. A
   module *inside* a directory reaches the api root the other way — `../../challenge-program.js` —
   and that specifier never matches `./name.js`, so a root file added for a module stayed invisible
   to this gate: challenge-program.js (added for coach/management.js and
   admin/thirty-day-challenges.js) was missing from the COPY line, the image still built, and the
   container crash-looped on ERR_MODULE_NOT_FOUND. So resolve every relative specifier instead of
   matching its shape: the only question is which api-root file it lands on. */
test('every api-root module a directory imports is on the Dockerfile COPY line', () => {
  const line = read('Dockerfile').split('\n').find(l => /^COPY\s+api\/server\.js\b/.test(l));
  assert.ok(line, 'the COPY line that carries server.js');
  const copied = new Set(line.trim().split(/\s+/).slice(1, -1).map(f => f.replace(/^api\//, '')));

  const landed = new Set();
  for (const file of jsFilesUnder('modules', 'kernel', 'store')) {
    for (const spec of relativeImports(read(file))) {
      const target = path.resolve(path.dirname(path.join(API, file)), spec);
      if (path.dirname(target) !== path.resolve(API)) continue;
      landed.add(path.basename(target));
    }
  }
  assert.ok(landed.size > 0, 'a module directory imports at least one api-root file');
  const missing = [...landed].filter(f => !copied.has(f)).sort();
  assert.deepEqual(missing, [], `add ${missing.join(', ')} to the COPY line in api/Dockerfile`);
});

test('challenge seed data is copied to the path resolved inside the image', () => {
  const source = 'packages/shared/challenges/biopad-official-challenges.json';
  assert.ok(fs.existsSync(path.join(API, '..', source)));
  assert.match(read('Dockerfile'), /^COPY packages\/shared \/packages\/shared$/m);
  assert.doesNotMatch(read('Dockerfile'), /^COPY frontend\//m);
});

// Every .js file under the given api-level directories, as paths relative to the api root.
const jsFilesUnder = (...dirs) => dirs.flatMap(dir => fs
  .readdirSync(path.join(API, dir), { withFileTypes: true, recursive: true })
  .filter(e => e.isFile() && e.name.endsWith('.js'))
  .map(e => path.relative(API, path.join(e.parentPath ?? e.path, e.name)).split(path.sep).join('/')));

// Every relative specifier ending in .js, from a static import/export or a dynamic import().
const relativeImports = src => [...src.matchAll(/(?:from\s+|import\s*\(\s*)['"](\.{1,2}\/[^'"]+\.js)['"]/g)].map(m => m[1]);
