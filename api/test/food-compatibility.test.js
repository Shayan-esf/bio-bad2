import assert from 'node:assert/strict';
import { test } from 'node:test';
import { evaluateFoodCompatibility as serverEval } from '../modules/calories/compatibility.js';
import { evaluateFoodCompatibility as clientEval } from '../../frontend/src/domains/nutrition/lib/calorie/health-compatibility.js';

const cases = [
  {
    name: 'warfarin + spinach triggers high-severity Vitamin K flag with alternative',
    product: { productNameFa: 'سالاد اسفناج و کلم بروکلی', ingredientsText: 'اسفناج، بروکلی، روغن زیتون' },
    profile: { medications: ['کومادین'] },
    expectedVerdict: 'avoid',
    expectedFlagId: 'drug_warfarin_vitamin_k',
  },
  {
    name: 'ciprofloxacin + milk triggers antibiotic absorption timing flag',
    product: { productNameFa: 'شیر کم‌چرب', ingredientsText: 'شیر پاستوریزه گاو' },
    profile: { medications: ['سیپروبی'] },
    expectedVerdict: 'caution',
    expectedFlagId: 'drug_antibiotic_calcium_iron',
  },
  {
    name: 'MAOI + aged cheese triggers high-severity tyramine flag',
    product: { productNameFa: 'پیتزا پپرونی با پنیر پارمزان', ingredientsText: 'پپرونی، پنیر پارمزان' },
    profile: { medications: ['selegiline'] },
    expectedVerdict: 'avoid',
    expectedFlagId: 'drug_maoi_tyramine',
  },
  {
    name: 'NSAID + spicy sauce triggers GI irritation flag',
    product: { productNameFa: 'سس تند فلفلی', ingredientsText: 'فلفل تند، سرکه، نمک' },
    profile: { medications: ['ژلوفن'] },
    expectedVerdict: 'caution',
    expectedFlagId: 'drug_nsaid_alcohol_spicy',
  },
  {
    name: 'clopidogrel (Plavix) + omega-3 supplement triggers bleeding risk caution',
    product: { productNameFa: 'کپسول روغن ماهی امگا ۳', ingredientsText: 'روغن ماهی، ژلاتین' },
    profile: { medications: ['پلویکس'] },
    expectedVerdict: 'caution',
    expectedFlagId: 'drug_blood_thinner_herbal',
  },
  {
    name: 'sedative + espresso triggers caffeine conflict with herbal tea alternative',
    product: { productNameFa: 'اسپرسو دوبل', ingredientsText: 'قهوه، کافئین' },
    profile: { medications: ['زولپیدم'] },
    expectedVerdict: 'caution',
    expectedFlagId: 'drug_sedative_caffeine',
  },
  {
    name: 'safe product with no conflicts returns safe verdict',
    product: { productNameFa: 'خیار و هویج تازه', ingredientsText: 'خیار، هویج' },
    profile: { medications: ['وارفارین'], medicalConditions: ['hypertension'] },
    expectedVerdict: 'safe',
    expectedFlagId: null,
  },
];

test('expanded drug-food rules fire accurately and stay in exact backend/frontend parity', () => {
  for (const tc of cases) {
    const serverRes = serverEval(tc.product, tc.profile);
    const clientRes = clientEval(tc.product, tc.profile);

    assert.equal(serverRes.verdict, tc.expectedVerdict, `${tc.name} (server verdict)`);
    assert.equal(clientRes.verdict, serverRes.verdict, `${tc.name} (parity verdict)`);
    assert.equal(clientRes.score, serverRes.score, `${tc.name} (parity score)`);

    const serverIds = serverRes.flags.map(f => f.id).sort();
    const clientIds = clientRes.flags.map(f => f.id).sort();
    assert.deepEqual(clientIds, serverIds, `${tc.name} (parity flag IDs)`);

    if (tc.expectedFlagId) {
      const hit = serverRes.flags.find(f => f.id === tc.expectedFlagId);
      assert.ok(hit, `${tc.name} (missing flag ${tc.expectedFlagId})`);
      assert.ok(hit.alternativeFa && hit.alternativeFa.length > 0, `${tc.name} (missing alternativeFa)`);
    }
  }
});
