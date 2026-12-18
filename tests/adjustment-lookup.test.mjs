import assert from 'node:assert/strict';
import test from 'node:test';
import { SCENARIO_STAGES } from '@/data/scenario';
import { recordKey, validateAdjustments } from '@/planning/scenarioPlanning';

test('batch validation compares each edit with the selected scenario', () => {
  for (const [id, stage] of Object.entries(SCENARIO_STAGES)) {
    const values = Object.fromEntries(stage.records.map(record => [
      recordKey(record.clinicId, record.specialtyId),
      {
        waitingWeeks: record.waitingWeeksHistory.at(-1),
        freeHours: record.freeSpecialistHoursPerWeek,
        referrals: record.referralsPerWeek,
      },
    ]));
    assert.deepEqual(validateAdjustments(id, values), {});
    const key = Object.keys(values).at(-1);
    values[key].referrals += 1;
    assert.deepEqual(validateAdjustments(id, values), { [key]: values[key] });
  }
});

test('unknown stages and clinic keys cannot resolve through inherited properties', () => {
  assert.throws(() => validateAdjustments('constructor', {}), /Unknown scenario/);
  assert.throws(() => validateAdjustments('baseline', { toString: {} }), /Unknown clinic or specialty/);
});
