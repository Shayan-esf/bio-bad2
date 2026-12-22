const list = v => (Array.isArray(v) ? v : []);

/** Whether two lists hold the routines both have in a different order (sync-merge.js orderMoved). */
export function orderMoved(a, b) {
  const ida = list(a).map(r => r?.id).filter(id => id != null);
  const idb = list(b).map(r => r?.id).filter(id => id != null);
  const inA = new Set(ida);
  const inB = new Set(idb);
  return JSON.stringify(ida.filter(id => inB.has(id))) !== JSON.stringify(idb.filter(id => inA.has(id)));
}

// `xs` with the routines `order` also has in its order, each other one after its nearest earlier
// neighbour in `xs` (sync-merge.js unionByNeighbours).
export function inOrderOf(order, xs) {
  const by = new Map(list(xs).filter(x => x?.id != null).map(x => [x.id, x]));
  const out = list(order).filter(x => x?.id != null && by.has(x.id)).map(x => by.get(x.id));
  const at = new Set(out.map(x => x.id));
  let prev = null;
  for (const x of list(xs)) {
    if (x?.id == null) { out.push(x); continue; }
    if (!at.has(x.id)) {
      const i = prev == null ? -1 : out.findIndex(y => y?.id === prev);
      out.splice(i + 1, 0, x);
      at.add(x.id);
    }
    prev = x.id;
  }
  return out;
}

const BOOKKEEPING = new Set(['_ts', '_f', '_u', '_rev', '_wid', '_wids', '_unstamped', '_prior', 'edited', 'deleted', 'undone']);
export const stripBookkeepingContent = S => JSON.stringify(S, (k, v) => (BOOKKEEPING.has(k) ? undefined : v));
