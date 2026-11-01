# frontend architecture

`src/` is six layers. The direction of every import is enforced by
`src/tests/architecture/` — this file explains the intent behind those tests.

| layer | what lives there | may import |
|---|---|---|
| `app/` | entry point, router (`routes.jsx`), providers, styles, platform glue (`app/lib`), the sheet host (`sheets.jsx`) | `shared`, `domains`, `views`, `store`, `data` |
| `shared/` | UI primitives, api client, hooks, i18n, shared models — no business rules | `shared`, `@app/lib`, a pinned set of domain values |
| `domains/` | one folder per business domain: `lib/`, `components/`, `features/`, `hooks/`, `platform/` | its own folder, `shared`, `@app/lib`, other domains through their barrel |
| `views/` | route pages and the wiring that mounts them | `domains` (barrel), `views`, `shared`, `@app/lib`, `@app/sheets.jsx` |
| `data/` | locales, instructions, exercise JSON — a leaf | nothing outside `data/` |
| `store/` | client state stores | domain `lib/` + `platform/`, `@app/lib`, `@app/sheets.jsx` |

## Aliases

`@app @shared @domains @views @data @store` map to the layer roots; `@server` maps to `../api`
and only works under Vite (`server.fs.allow: ['..']`). A relative specifier never crosses a
layer: if it has to leave its own layer, it uses the alias. Within a layer, relative paths are
fine (and `shared/lib/**` is also loaded directly by Node in `scripts/fatigue-monotonic-probe.mjs`).

## Barrels

- Every domain publishes `src/domains/<x>/index.js`; it is the only door out. Named exports
  only — no `export default`, no `export *` at the domain root (sub-barrels may use `export *`
  because the root lists their names explicitly).
- Every folder under `src/views/` publishes `index.js` with the pages it mounts, and every
  `*View.jsx` is named there. Pages live in `views/<area>/` — a route never mounts a page from
  `domains/` — and a page keeps its own dialogs and cards beside it (`views/nutrition/calories/`).
  `src/tests/architecture/views-layout.test.js` holds both rules.
- `src/shared/ui/index.js`, `src/app/components/index.js` and `src/store` follow the same rule.

Two tiers, and the difference is not cosmetic:

- **UI (`.jsx`)** from another domain is reached through that domain's barrel, so the file can
  move inside its domain without rippling.
- **Pure `.js` (`lib/`, `platform/`)** is imported directly. Routing it through a barrel folds
  every domain into one module cycle, and a cycle around a top-level `const` is a runtime TDZ
  (`src/domains/workout/lib/progression/starter.js:63` is the case that proved it).

## Known exceptions

`src/tests/architecture/boundaries.test.js` pins every edge that contradicts the rules above as
`file :: specifier` with a reason next to it. Pins are paid off one at a time; a new pin without
a reason is not accepted. `src/tests/architecture/domain-barrels.test.js` holds the barrel rules,
`components-barrels.test.js` the component barrels, `src/views/barrels.test.js` the pages each
view barrel publishes, and `src/store/barrels.test.js` the store surface.

## Structure health (cleanup 2026-11-01)

Two scripts, run from `frontend/`, own the health of the tree:

```
node scripts/refactor/orphans.mjs        # files reachable from src/app/main.jsx or a test
node scripts/refactor/pure-in-views.cjs src/views
```

- **No orphans.** Every module is reachable from the entry point or from a test. Barrels are
  reported separately (they are imported by name, not by path). The one kept exception is
  `domains/today/features/gym-membership/GymMembershipCard.jsx`: it is the only export of that
  feature barrel. Removed files were copied to a quarantine folder outside the repo first, so
  nothing unique was destroyed.
- **Pure logic stays out of `views/`**, target ≤ 300 lines. Copy tables and helper functions
  move to `domains/<x>/lib/` (store-free) or `data/` (static tables, a leaf). The two remaining
  view-local helpers are store-coupled by nature: `views/admin/lib/headers.js` (Coach endpoint
  headers) and `views/plan/lib/routine-remove.js` (remove + undo writes state). Pure reordering
  lives in `domains/workout/lib/routine-edit.js`.
- **Store-coupled hooks stay where they are used** (`views/<area>/hooks/`, or
  `domains/<x>/hooks/` when the domain owns the screen). Splitting `useCoachTrainees.js` into
  eight focused hooks would change the view's API, so it is tracked as debt, not done here.
- Extraction maps for the waves F/G/H live in `scripts/refactor/maps/p5{f,g,h}-*.json`, next to
  the earlier P1–P5 maps. They are records of what moved, not scripts to re-run.

## Adding a domain

1. Create `src/domains/<name>/` with `index.js` publishing named exports only.
2. Put logic in `lib/`, UI in `components/` or `features/<feature>/`, and a sub-barrel per
   feature if it grows.
3. Repoint callers to `@domains/<name>/index.js` (UI) or the deep `.js` (logic).
4. Add the domain to `domain-barrels.test.js` expectations if it needs one; run
   `npm run verify`.

## Commands

```
npm run check       # every import specifier resolves (scripts/refactor/codemod.mjs check)
npm run check:i18n  # locale packs are in sync, and every t('...') key exists (reports drift; red on HEAD)
npm run test:arch   # layer, barrel and page-placement contracts
npm run verify      # build + check + test:arch
```

`npm test` runs the whole vitest suite. Several tests fail on HEAD (see the plan's baseline);
they are pre-existing and tracked by name, not by count.
