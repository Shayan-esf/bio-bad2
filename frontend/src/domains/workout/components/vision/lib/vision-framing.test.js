import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DEFAULT_RULES, PUSH_UP_RULE, TIMED_RULES } from '@domains/workout/lib/vision/rules.js';
import { _setLangState } from '@shared/lib/i18n/i18n-core.js';
import faDict from '@data/i18n/locales/fa.js';
import { getVisionFraming } from './vision-framing.js';

describe('getVisionFraming', () => {
  beforeAll(() => { _setLangState('fa', faDict); });
  afterAll(() => { _setLangState('en', {}); });
  it('focuses on arms only for bicep curl and emits practical target/tempo chips', () => {
    const framing = getVisionFraming(DEFAULT_RULES.bicep_curl, ['biceps']);
    expect(framing.scope).toBe('arms');
    expect(framing.joints).toEqual([11, 13, 15, 12, 14, 16]);
    expect(framing.joints).not.toContain(23);
    expect(framing.joints).not.toContain(27);
    expect(framing.chips).toContain('فقط شانه، آرنج و مچ');
    expect(framing.chips).toContain('زاویهٔ هدف: ۵۵°');
    expect(framing.chips).toContain('برگشت ۲ث');
    expect(framing.chips.join(' ')).not.toContain('تمام بدن');
  });

  it('scopes unilateral sets to the locked side only', () => {
    const framing = getVisionFraming({ ...DEFAULT_RULES.bicep_curl, lockedSide: 'left' }, ['biceps']);
    expect(framing.joints).toEqual([11, 13, 15]);
    expect(framing.connections).toEqual([[11, 13], [13, 15]]);
  });

  it('focuses on torso only for side bend', () => {
    const framing = getVisionFraming(DEFAULT_RULES.side_bend, ['obliques']);
    expect(framing.scope).toBe('trunk');
    expect(framing.joints).toEqual([11, 12, 23, 24]);
    expect(framing.chips).toContain('نمای روبه‌رو');
    expect(framing.chips).toContain('دامنهٔ هدف: تا ۳۰°');
  });

  it('includes hip, knee, ankle, and shoulder (without arms) for squat', () => {
    const framing = getVisionFraming(DEFAULT_RULES.squat, ['quadriceps']);
    expect(framing.scope).toBe('squat');
    expect(framing.joints).not.toContain(13);
    expect(framing.joints).not.toContain(15);
    expect(framing.joints).toContain(11);
    expect(framing.joints).toContain(25);
    expect(framing.joints).toContain(27);
  });

  it('scopes hip-hinge deadlift to shoulder, hip, and knee only', () => {
    const framing = getVisionFraming(DEFAULT_RULES.deadlift, ['hamstring']);
    expect(framing.scope).toBe('hip_knee');
    expect(framing.joints).toEqual([11, 23, 25, 12, 24, 26]);
  });

  it('scopes push-up and plank to body line segments', () => {
    const pushUp = getVisionFraming(PUSH_UP_RULE, ['chest']);
    expect(pushUp.scope).toBe('body_line');
    expect(pushUp.joints).toContain(15);
    expect(pushUp.joints).toContain(27);

    const plank = getVisionFraming(TIMED_RULES.plank, ['abs']);
    expect(plank.scope).toBe('body_line');
    expect(plank.joints).not.toContain(13);
    expect(plank.chips).toContain('هدف: خط صاف');
  });

  it('scopes overlay-only exercises from primary muscles', () => {
    const calves = getVisionFraming({ metric: 'overlay' }, ['calves']);
    expect(calves.scope).toBe('calves');
    expect(calves.joints).toEqual([25, 27, 26, 28]);
    expect(calves.partLabel).toBe('زانو تا مچ پا');

    const biceps = getVisionFraming({ metric: 'overlay' }, ['biceps']);
    expect(biceps.scope).toBe('arms');
    expect(biceps.joints).toEqual([11, 13, 15, 12, 14, 16]);
  });
});
