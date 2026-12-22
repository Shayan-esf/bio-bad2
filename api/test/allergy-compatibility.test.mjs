import test from 'node:test';
import assert from 'node:assert/strict';
import { checkDrugAllergyConflict } from '../modules/medication/allergy-check.js';
import { evaluateFoodCompatibility } from '../modules/calories/compatibility.js';

test('checkDrugAllergyConflict detects direct penicillin class conflict', () => {
  const res = checkDrugAllergyConflict('آموکسی‌سیلین ۵۰۰', ['penicillin']);
  assert.equal(res.safe, false);
  assert.equal(res.conflicts.length, 1);
  assert.equal(res.conflicts[0].allergyId, 'penicillin');
  assert.equal(res.conflicts[0].severity, 'high');
});

test('checkDrugAllergyConflict warns on penicillin -> cephalosporin cross-reactivity', () => {
  const res = checkDrugAllergyConflict('Cefixime 400mg', ['penicillin']);
  assert.equal(res.safe, false);
  assert.equal(res.conflicts[0].severity, 'medium');
});

test('checkDrugAllergyConflict matches custom free-text drug allergy', () => {
  const res = checkDrugAllergyConflict('کلیندامایسین ۱۵۰', ['other'], 'کلیندامایسین، لیدوکائین');
  assert.equal(res.safe, false);
  assert.equal(res.conflicts[0].allergyId, 'other');
});

test('checkDrugAllergyConflict returns safe when no allergies match', () => {
  const res = checkDrugAllergyConflict('ویتامین D3', ['penicillin', 'nsaid_aspirin']);
  assert.equal(res.safe, true);
  assert.equal(res.conflicts.length, 0);
});

test('evaluateFoodCompatibility returns unknown when profile has no health data', () => {
  const res = evaluateFoodCompatibility({ productNameFa: 'بیسکویت' }, {});
  assert.equal(res.verdict, 'unknown');
  assert.equal(res.hasProfileData, false);
});

test('evaluateFoodCompatibility flags direct food allergy and traces', () => {
  const product = {
    productNameFa: 'بیسکویت سبوس‌دار',
    ingredientsRaw: ['آرد گندم', 'شکر', 'لسیتین سویا'],
    tracesRaw: ['ممکن است حاوی ردی از بادام‌زمینی باشد'],
  };
  const res = evaluateFoodCompatibility(product, {
    foodAllergies: ['gluten', 'peanuts'],
  });
  assert.equal(res.verdict, 'avoid');
  assert.ok(res.flags.some(f => f.id === 'allergy_gluten' && f.severity === 'high'));
  assert.ok(res.flags.some(f => f.id === 'allergy_trace_peanuts' && f.severity === 'medium'));
});

test('evaluateFoodCompatibility flags statin + grapefruit and hypertension + high sodium', () => {
  const juice = {
    productNameFa: 'آب گریپ‌فروت طبیعی',
    ingredientsRaw: ['کنسانتره گریپ‌فروت', 'شکر'],
    nutrientsPer100g: { sodiumMg: 480, sugars: 18 },
    iranTrafficLight: { salt: 'red', sugar: 'red' },
  };
  const res = evaluateFoodCompatibility(juice, {
    medicalConditions: ['hypertension', 'diabetes'],
    medications: ['atorvastatin'],
  });
  assert.equal(res.verdict, 'avoid');
  assert.ok(res.flags.some(f => f.id === 'drug_statin_grapefruit'));
  assert.ok(res.flags.some(f => f.id === 'cond_hypertension_sodium_high'));
  assert.ok(res.flags.some(f => f.id === 'cond_diabetes_sugar_high'));
});

test('evaluateFoodCompatibility returns safe when product has no conflicts', () => {
  const cleanMeal = {
    productNameFa: 'سینه مرغ گریل',
    ingredientsRaw: ['سینه مرغ', 'روغن زیتون', 'آبلیمو'],
    nutrientsPer100g: { kcal: 165, fat: 3.6, sugars: 0, sodiumMg: 75 },
    iranTrafficLight: { sugar: 'green', fat: 'green', salt: 'green', transFat: 'green' },
  };
  const res = evaluateFoodCompatibility(cleanMeal, {
    medicalConditions: ['hypertension', 'diabetes'],
    foodAllergies: ['gluten', 'lactose'],
    medications: ['atorvastatin'],
  });
  assert.equal(res.verdict, 'safe');
  assert.equal(res.flags.length, 0);
  assert.equal(res.score, 100);
});

test('evaluateFoodCompatibility escalates trace warning to high/avoid when allergy severity is severe', () => {
  const product = {
    productNameFa: 'شکلات تلخ',
    ingredientsRaw: ['کاکائو', 'شکر'],
    tracesRaw: ['ممکن است حاوی ردی از بادام‌زمینی باشد'],
  };
  const mildRes = evaluateFoodCompatibility(product, {
    foodAllergies: ['peanuts'],
    foodAllergySeverity: { peanuts: 'allergy' },
  });
  assert.equal(mildRes.verdict, 'caution');

  const severeRes = evaluateFoodCompatibility(product, {
    foodAllergies: ['peanuts'],
    foodAllergySeverity: { peanuts: 'severe' },
  });
  assert.equal(severeRes.verdict, 'avoid');
  assert.equal(severeRes.flags[0].severity, 'high');
});
