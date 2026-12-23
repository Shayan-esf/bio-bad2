import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { createBillingService } from '../modules/billing/service.js';
import { receiptPage } from '../modules/admin/receipt-page.js';

function createHarness() {
  let disk = { subscriptionReceipts: [{
    id: 'r', refNumber: 'tx', userId: 'u', tier: 'plus', cycle: 'monthly', status: 'pending',
    amount: 95000, expectedAmount: 99000, declaredAmount: 95000, amountMismatch: true,
  }] };
  let state = { subscription: { daysLeft: 0, pendingReceipt: { id: 'r' }, invoices: [{ id: 'r', status: 'pending' }] } };
  let saves = 0;
  function boot() {
    const db = structuredClone(disk);
    const service = createBillingService({
      db, crypto, recoverOnInit: true, readStateStrict: () => structuredClone(state),
      stateFile: () => '', atomicWrite: (_, s) => { state = JSON.parse(s); },
      saveDb() {
        if (++saves === 2) throw new Error('interrupted commit');
        disk = structuredClone(db);
      },
    });
    return service;
  }
  return { boot, receipt: () => disk.subscriptionReceipts[0], account: () => state.subscription };
}

for (const action of ['approve', 'reject']) {
  test('restart recovers ' + action + ' once after final save fails', () => {
    const { boot, receipt, account } = createHarness();
    const first = boot();
    const command = { receiptId: 'r', action, admin: { id: 'reviewer' }, rejectReason: 'not matched' };
    if (action === 'approve') {
      assert.equal(first.reviewReceipt(command).status, 409);
      command.confirmAmountMismatch = true;
    }
    assert.equal(first.reviewReceipt(command).status, 500);
    assert.equal(receipt().status, 'pending');
    const opposite = { ...command, action: action === 'approve' ? 'reject' : 'approve', confirmAmountMismatch: true };
    assert.equal(first.reviewReceipt(opposite).status, 409);
    boot();
    assert.equal(receipt().status, action === 'approve' ? 'approved' : 'rejected');
    assert.equal(receipt().reviewedById, 'reviewer');
    assert.equal(boot().reviewReceipt(command).idempotent, true);
    assert.equal(account().daysLeft, action === 'approve' ? 30 : 0);
    assert.equal(account().invoices.length, 1);
    if (action === 'reject') assert.equal(receipt().rejectReason, 'not matched');
    else assert.equal(account().invoices[0].amount, 99000);
  });
}

test('unrelated rejected invoice is insufficient proof for recovery', () => {
  const h = createHarness();
  h.receipt().decisionOp = { action: 'reject', phase: 'prepared', opId: 'uncommitted' };
  h.account().invoices[0].status = 'rejected';
  h.boot();
  assert.equal(h.receipt().status, 'pending');
});

test('pending counter, no image in list and cursor across insertions', () => {
  const rows = Array.from({ length: 125 }, (_, i) => ({
    id: String(i).padStart(3, '0'), createdAt: '2026-12-23', status: i < 25 ? 'pending' : 'approved',
    receiptImage: 'image', refNumber: 'ref' + i,
  }));
  const get = opts => receiptPage(rows, new URLSearchParams(opts));
  assert.equal(get({}).receipts.length, 100);
  assert.equal(get({ view: 'counts', status: 'pending' }).total, 25);
  const page = get({ status: 'pending', limit: 15, view: 'list' });
  assert.equal(page.receipts[0].hasImage, true);
  assert.equal('receiptImage' in page.receipts[0], false);
  rows.unshift({ id: 'new', createdAt: '2026-12-24', status: 'pending' });
  const next = get({ after: page.receipts.at(-1).id, status: 'pending', limit: 15 });
  assert.equal(next.receipts.length, 10);
  assert.equal(new Set([...page.receipts, ...next.receipts].map(r => r.id)).size, 25);
  assert.equal(get({ q: 'ref124' }).total, 1);
  assert.equal(get({ id: '001' }).receipts[0].receiptImage, 'image');
  assert.equal(get({ limit: -1 }), null);
});
