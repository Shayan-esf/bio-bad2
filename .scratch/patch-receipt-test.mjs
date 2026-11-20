import fs from 'node:fs'

const file = 'api/test/subscription-receipts.test.js'
let text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n')

const from = `  const adminListAfter = await h.getAdmin('/api/admin/subscription-receipts');
  assert.equal(adminListAfter.body.receipts[0].status, 'approved');
});`

const to = `  const adminListAfter = await h.getAdmin('/api/admin/subscription-receipts');
  assert.equal(adminListAfter.body.receipts[0].status, 'approved');

  // 6. The approval is what activates the athlete's plan: the profile document the client
  //    syncs must already carry the plan, the days and the paid invoice.
  const dataRes = await h.getUser('/api/data');
  assert.equal(dataRes.status, 200);
  const sub = dataRes.body.state.subscription;
  assert.equal(sub.tier, 'plus');
  assert.equal(sub.status, 'active');
  assert.equal(sub.periodDays, 30);
  assert.ok(
    (sub.invoices || []).some(i => i.refId === 'TRK-987654321' && i.status === 'paid'),
    'the approved receipt is recorded as a paid invoice'
  );
});`

if (!text.includes(from)) throw new Error('anchor not found')
text = text.replace(from, to)
fs.writeFileSync(file, text.replace(/\n/g, '\r\n'))
console.log('patched', file)
