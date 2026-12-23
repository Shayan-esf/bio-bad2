const statuses = new Set(['pending', 'approved', 'rejected']);

function newestFirst(a, b) {
  return String(b.createdAt || '').localeCompare(String(a.createdAt || '')) ||
    String(b.id).localeCompare(String(a.id));
}

/** Return the filtered page and global counters. A cursor stays stable across new submissions. */
export function receiptPage(rows, params) {
  const status = params.get('status') || '';
  const query = (params.get('q') || '').trim().toLowerCase();
  const limit = Number(params.get('limit') ?? 100);
  const offset = Number(params.get('offset') ?? 0);
  const after = params.get('after');
  const view = params.get('view') || 'full';
  const id = params.get('id');
  if ((status && !statuses.has(status)) || query.length > 100 ||
      !Number.isSafeInteger(limit) || limit < 1 || limit > 100 ||
      !Number.isSafeInteger(offset) || offset < 0 ||
      (after && (offset || !/^[a-zA-Z0-9_-]{1,100}$/.test(after))) ||
      (id && !/^[a-zA-Z0-9_-]{1,100}$/.test(id)) ||
      !['counts', 'list', 'full'].includes(view)) return null;

  const counts = { pending: 0, approved: 0, rejected: 0, all: rows.length };
  const filtered = [];
  let anchor;
  for (const row of rows) {
    const current = row.status || 'pending';
    if (statuses.has(current)) counts[current]++;
    if (row.id === after) anchor = row;
    if (view === 'counts' || (id && row.id !== id) || (status && current !== status)) continue;
    if (query && ![row.userName, row.userPhone, row.refNumber, row.tier].some(
      value => String(value || '').toLowerCase().includes(query)
    )) continue;
    filtered.push(row);
  }
  if (view === 'counts') return { ok: true, counts, total: counts[status || 'all'], receipts: [], hasMore: false };
  if (after && !anchor) return null;
  filtered.sort(newestFirst);
  const start = anchor ? filtered.findIndex(row => newestFirst(row, anchor) > 0) : offset;
  const index = start < 0 ? filtered.length : start;
  const page = filtered.slice(index, index + limit);
  const receipts = view === 'list' ? page.map(row => {
    const { receiptImage, decisionOp, ...item } = row;
    return { ...item, hasImage: Boolean(receiptImage) };
  }) : page;
  return {
    ok: true, receipts, counts, total: filtered.length, limit, offset: index,
    hasMore: index + page.length < filtered.length,
  };
}
