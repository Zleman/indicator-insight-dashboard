import { describe, expect, it } from 'vitest';
import type { ExerciseMetadata } from '../types';
import { isExerciseMetadata } from '../utils/dataValidation';

describe('dataValidation', () => {
  it('isExerciseMetadata requires exactly two summary types with distinct ids', () => {
    const base: ExerciseMetadata = {
      admin0Label: 'Country',
      admin2Label: 'Region',
      summaryTypes: [
        { id: 'mean', label: 'Mean' },
        { id: 'standardDeviation', label: 'Standard deviation' },
      ],
      ageGroups: [{ id: '0_4', label: '0-4' }],
      indicators: [{ id: 'x', label: 'X', description: 'Y' }],
    };

    expect(isExerciseMetadata({ ...base, summaryTypes: [{ id: 'mean', label: 'Mean' }] })).toBe(false);

    expect(
      isExerciseMetadata({
        ...base,
        summaryTypes: [
          { id: 'mean', label: 'Mean' },
          { id: 'mean', label: 'Duplicate' },
        ],
      }),
    ).toBe(false);
  });
});
