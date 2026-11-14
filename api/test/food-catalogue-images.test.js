/* The portion sheet renders `foodItem.image` as its header band, so a wrong URL is not a broken
   icon — it is a full-width photo of something else on top of the food the user opened. That is
   what the catalogue shipped: an athletic entry for peanuts carried an Unsplash photo of a barber
   cutting hair, almonds a man on a beach, cuttlefish a scuba diver, honey a watermelon, and one
   salad photo was reused for seven unrelated foods. Nothing in the app could catch it, because a
   200 from images.unsplash.com is a 200 for any subject.

   The fix deleted the thirty photos the audit could not match and kept the thirty-six it could.
   The rule enforced here is the one that was missing: a catalogue photo may only exist if a human
   opened it and described it in test/fixtures/food-image-credits.json. A fabricated id cannot
   pass, because there is no credit for it. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const API = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.join(API, '..');

const CREDITS = JSON.parse(
  fs.readFileSync(path.join(API, 'test', 'fixtures', 'food-image-credits.json'), 'utf8'),
).verified;

const CATALOGUES = [
  path.join('modules', 'calories', 'data', 'high_protein_foods.json'),
  path.join('modules', 'calories', 'data', 'foods.json'),
];

// https://images.unsplash.com/photo-<id>?auto=format&fit=crop&w=600&q=80
const PHOTO_URL = /^https:\/\/images\.unsplash\.com\/(photo-[\w-]+)\?auto=format&fit=crop&w=\d+&q=\d+$/;

const loadCatalogue = rel => JSON.parse(fs.readFileSync(path.join(API, rel), 'utf8'));

test('every catalogue photo is one the audit opened and matched to its food', () => {
  const ids = new Set();

  for (const rel of CATALOGUES) {
    for (const food of loadCatalogue(rel)) {
      ids.add(food.id);
      if (!('image' in food)) continue;

      const match = PHOTO_URL.exec(food.image);
      assert.ok(
        match,
        `${rel} :: ${food.id} carries an image that is not a plain Unsplash photo URL: ${food.image}`,
      );

      const credit = CREDITS[food.id];
      assert.ok(
        credit,
        `${food.id} has a photo no audit ever verified — open ${food.image}, say what it shows in ` +
          'api/test/fixtures/food-image-credits.json, then keep it',
      );
      assert.equal(
        match[1],
        credit.photo,
        `${food.id} points at ${match[1]} but the verified photo is ${credit.photo}`,
      );
      assert.ok(
        typeof credit.shows === 'string' && credit.shows.length > 3,
        `${food.id} credit has to describe what the photo shows`,
      );
    }
  }

  for (const [id, credit] of Object.entries(CREDITS)) {
    assert.ok(ids.has(id), `credit for ${id} is stale — no catalogue entry carries that id`);
    assert.match(credit.photo, /^photo-[\w-]+$/, `${id} credit carries a bad photo id`);
  }
});

test('the frontend copy of the athletic catalogue is the served one, byte for byte', t => {
  const served = fs.readFileSync(path.join(API, CATALOGUES[0]), 'utf8');
  const mirror = path.join(REPO, 'frontend', 'src', 'domains', 'nutrition', 'features', 'calories', 'high_protein_foods.json');

  // The api image copies api/ only, so this file is absent when the suite runs inside the
  // container. On the host — where `npm --prefix api test` is the documented gate — it is there.
  if (!fs.existsSync(mirror)) {
    t.diagnostic('frontend mirror not present in this checkout; copy check skipped');
    return;
  }

  const frontend = fs.readFileSync(mirror, 'utf8');
  assert.equal(
    frontend.replace(/\r\n/g, '\n'),
    served.replace(/\r\n/g, '\n'),
    'frontend/src/domains/nutrition/features/calories/high_protein_foods.json drifted from ' +
      'api/modules/calories/data/high_protein_foods.json — the app renders the mirror, the API serves the other',
  );
});

test('a food without a verified photo carries no image key at all', () => {
  const athletic = loadCatalogue(CATALOGUES[0]);
  const peanuts = athletic.find(food => food.id === 'hp_peanuts');
  assert.ok(peanuts, 'the athletic catalogue still carries hp_peanuts');

  // The reported bug: this entry pointed at a barber shop. A missing photo is an emoji header;
  // a wrong photo is a lie, so the entry must stay photo-less until someone verifies a real one.
  assert.equal('image' in peanuts, false);
  assert.equal(peanuts.icon, '🥜');

  const photoless = athletic.filter(food => !('image' in food));
  assert.ok(photoless.length > 0, 'the emoji fallback path is exercised by the catalogue');
  for (const food of photoless) {
    assert.ok(food.icon, `${food.id} has neither a verified photo nor an emoji to fall back to`);
  }
});
