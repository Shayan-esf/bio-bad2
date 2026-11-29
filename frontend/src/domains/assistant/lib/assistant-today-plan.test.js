// @vitest-environment happy-dom

import { afterEach, describe, expect, it, vi } from 'vitest';
import { sendAssistantStreamMessage } from './assistant-api.js';
import { AI_SHORTCUTS } from './assistant-prompt-bank.js';
import { EXIDX } from '@domains/exercises/lib/exercises.js';
import { getMovementPattern } from '@domains/exercises/lib/smart-swap.js';
import { fetchHealthSummary } from '@domains/health/platform/health-api.js';
import { fmtNum } from '@shared/lib/i18n/format.js';

vi.mock('@domains/health/platform/health-api.js', () => ({
  fetchHealthSummary: vi.fn(),
}));

describe('today’s saved training plan', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('reads every scheduled routine and only uses saved targets', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 29, 12));
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const result = await sendAssistantStreamMessage({
      message: 'امروز چه برنامه ای دارم؟',
      S: {
        unit: 'lb',
        week: { 0: ['a', 'b'] },
        routines: [
          { id: 'a', name: 'جلسه اول', ex: [{ id: 'custom', name: 'حرکت شخصی', sets: 5, repsMin: 6, reps: 9, weight: 25 }] },
          { id: 'b', name: 'جلسه دوم', ex: [{ id: 'second', name: 'حرکت دوم' }] },
        ],
      },
    });
    expect(result.provider).toBe('saved-plan');
    expect(result.reply).toContain('حرکت شخصی (5 ست، 6–9 تکرار، 25 lb)');
    expect(result.reply).toContain('**جلسه دوم**\n• حرکت دوم');
    expect(result.metrics).toEqual([]);
    expect(result.exercises).toEqual([]);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('distinguishes a rest override from an unavailable schedule', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 29, 12));
    const message = 'برنامه تمرینی امروز من';
    const rest = await sendAssistantStreamMessage({
      message,
      S: { routines: [{ id: 'a', name: 'جلسه اول' }], week: { 0: ['a'] }, dayPlan: { '2026-11-29': 'rest' } },
    });
    expect(rest.reply).toContain('ثبت نشده است');
    const unavailable = await sendAssistantStreamMessage({ message, context: {} });
    expect(unavailable.reply).toContain('در دسترسم نیست');
  });

  it('prioritizes the actionable comparison using only earlier completed sets at the planned load', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 29, 12));
    const result = await sendAssistantStreamMessage({
      message: 'برنامه تمرینی امروز را تحلیل کن',
      S: {
        week: { 0: ['push'] },
        routines: [{ id: 'push', name: 'Push', ex: [{ id: '0025', name: 'My press', sets: 3, reps: 10, repsMin: 8, weight: 30 }] }],
        workouts: [{ d: '2026-11-26', routineId: 'push', entries: [{ id: '0025', sets: [
          { w: 30, r: 8, done: true }, { w: 30, r: 6, done: true },
          { w: 25, r: 12, done: true }, { w: 30, r: 10, done: false },
        ] }] }],
      },
    });
    const summary = result.reply.split('\n\n')[0];
    expect(summary).toContain('My press');
    expect(summary).toContain('1 از 2 ست');
    expect(summary).toContain('حداقل 8 تکرار');
    expect(result.reply).toContain('My press (3 ست');
    expect(result.suggestions).toContain(AI_SHORTCUTS.find(item => item.id === 'planned_exercise_history').prompt);
  });
});

describe('workout shortcuts', () => {
  const prompt = id => AI_SHORTCUTS.find(item => item.id === id).prompt;
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('uses consumed food and same-day measured expenditure, and does not treat active calories as total', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 29, 12));
    const S = { calories: { days: { '2026-11-29': { lunch: [{ kcal: 450 }, { kcal: 500, consumed: false }] } } } };
    const message = prompt('calorie_report');
    vi.mocked(fetchHealthSummary).mockResolvedValueOnce({ summaries: [
      { date: '2026-11-28', totalCalories: 2200 },
      { date: '2026-11-29', activeCalories: 240, totalCalories: 240 },
    ] }).mockResolvedValueOnce({ summaries: [
      { date: '2026-11-29', activeCalories: 240, totalCalories: 1100 },
    ] });
    const partial = await sendAssistantStreamMessage({ message, S });
    expect(partial.provider).toBe('health-data');
    expect(partial.reply).toContain(fmtNum(450));
    expect(partial.reply).toContain(fmtNum(240));
    expect(partial.reply).not.toContain(fmtNum(950));
    expect(partial.reply).not.toContain(fmtNum(2200));
    expect(partial.reply).not.toContain('اختلاف ثبت‌شده');
    const full = await sendAssistantStreamMessage({ message, S });
    expect(full.reply).toContain(fmtNum(1100));
    expect(full.reply).toContain(fmtNum(-650));
    vi.mocked(fetchHealthSummary).mockClear();
    const breakdown = await sendAssistantStreamMessage({ message: full.suggestions[0], S });
    expect(breakdown.reply).toContain(`ناهار: ${fmtNum(450)}`);
    expect(breakdown.reply).not.toContain(fmtNum(500));
    expect(fetchHealthSummary).not.toHaveBeenCalled();
  });

  it('analyzes scheduled routines and flags missing targets using saved data', async () => {
    const S = { week: { 1: ['active'] }, routines: [
      { id: 'active', name: 'Active program', ex: [
        { id: '0025', name: 'Planned press', sets: 3 },
        { id: '0652', name: 'Unset target' },
      ] },
      { id: 'archive', name: 'Archived program', ex: [{ id: '0025', sets: 12 }] },
    ] };
    const result = await sendAssistantStreamMessage({ message: prompt('current_program_analysis'), S });
    expect(result.provider).toBe('workout-data');
    expect(result.reply).toContain('Active program');
    expect(result.reply).toContain('3 ست کاری');
    expect(result.reply).toContain('برای Unset target');
    expect(result.reply).not.toContain('Archived program');
  });

  it('puts a concrete proposed change before the saved schedule without editing it', async () => {
    const S = { week: { 1: ['push', 'pull'] }, routines: [
      { id: 'push', name: 'Push session', ex: [{ id: '0025', name: 'My press', sets: 6 }] },
      { id: 'pull', name: 'Pull session', ex: [{ id: '0652', name: 'My pull', sets: 2 }] },
    ] };
    const result = await sendAssistantStreamMessage({ message: prompt('current_program_analysis'), S });
    const preview = result.reply.split('\n\n')[0];
    expect(preview).toContain('«My press» در «Push session» از 6 به 5 ست');
    expect(preview).toContain('«My pull» در «Pull session» از 2 به 3 ست');
    expect(result.action.route).toBe('/plan');
    expect(S.routines.map(routine => routine.ex[0].sets)).toEqual([6, 2]);
  });

  it('reads the next trainable date from the calendar and honors rest overrides', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 29, 12));
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const S = {
      week: { 1: ['skipped'], 2: ['next'] },
      dayPlan: { '2026-11-30': 'rest' },
      routines: [
        { id: 'skipped', name: 'Skipped session', ex: [{ id: '0025' }] },
        { id: 'next', name: 'Next session', ex: [{ id: 'custom', name: 'My saved movement' }] },
      ],
    };
    const result = await sendAssistantStreamMessage({ message: prompt('next_training_day'), S });
    expect(result.provider).toBe('workout-data');
    expect(result.reply).toContain('Next session');
    expect(result.reply).toContain('My saved movement');
    expect(result.reply).not.toContain('Skipped session');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('shows only saved working sets for the exercises planned today', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 29, 12));
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const S = {
      unit: 'kg',
      week: { 0: ['today'] },
      routines: [{ id: 'today', ex: [{ id: '0025', name: 'Planned press' }, { id: '0652', name: 'New movement' }] }],
      workouts: [{ d: '2026-11-26', routineId: 'today', entries: [
        { id: '0025', sets: [{ w: 30, r: 8, done: true }, { w: 90, r: 2, done: false }] },
        { id: '0026', sets: [{ w: 120, r: 6, done: true }] },
      ] }],
    };
    const result = await sendAssistantStreamMessage({ message: prompt('planned_exercise_history'), S });
    expect(result.provider).toBe('workout-data');
    expect(result.reply).toMatch(/Planned press[^\n]+30\s*×\s*8/);
    expect(result.reply).toContain('New movement · ست کاری ثبت‌شده‌ای در سابقه پیدا نشد.');
    expect(result.reply).not.toMatch(/90\s*×|120\s*×/);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('uses the selected entry, offers different equipment, and ties the swap to the original slot', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const source = EXIDX['0025'];
    const result = await sendAssistantStreamMessage({
      message: prompt('exercise_swap'),
      S: { routines: [], active: { id: 'live', cur: 1, entries: [{ id: '0652' }, { id: source.id }] } },
    });
    expect(result.provider).toBe('workout-data');
    expect(result.exercises.length).toBeGreaterThan(0);
    for (const option of result.exercises) {
      expect(option.ex.eq).not.toBe(source.eq);
      expect(getMovementPattern(option.ex)).toBe(getMovementPattern(source));
      expect(option.swap).toEqual({ workoutId: 'live', index: 1, sourceId: source.id });
    }
    expect(fetch).not.toHaveBeenCalled();
  });

  it('asks for a movement in an empty session and accepts the user’s next answer', async () => {
    const message = prompt('exercise_swap');
    const S = { routines: [], workouts: [] };
    const question = await sendAssistantStreamMessage({ message, S });
    expect(question.exercises).toEqual([]);
    expect(question.reply).toContain('اسم حرکت');
    const options = await sendAssistantStreamMessage({
      message: 'Barbell Bench Press',
      S,
      history: [{ role: 'assistant', text: question.reply }],
    });
    expect(options.exercises.length).toBeGreaterThan(0);
    expect(options.exercises.every(option => !option.swap)).toBe(true);
    const review = await sendAssistantStreamMessage({ message: prompt('workout_review'), S });
    expect(review.reply).toContain('ثبت نشده است');
  });
});
