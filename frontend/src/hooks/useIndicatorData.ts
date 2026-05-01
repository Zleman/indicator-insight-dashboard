import { useEffect, useState } from 'react';
import { fetchMetadata, fetchRecords } from '../services/api';
import { assertSingleAgeStratifiedIndicator } from '../utils/dataUtils';
import { validateIndicatorRecords } from '../utils/dataValidation';
import type { ExerciseMetadata, IndicatorRecord } from '../types';

type DataState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; metadata: ExerciseMetadata; records: IndicatorRecord[] };

export function useIndicatorData() {
  const [state, setState] = useState<DataState>({ status: 'loading' });

  useEffect(() => {
    Promise.all([fetchMetadata(), fetchRecords()])
      .then(([metadata, records]) => {
        const recordsError = validateIndicatorRecords(metadata, records);
        if (recordsError) {
          throw new Error(recordsError);
        }
        assertSingleAgeStratifiedIndicator(records, metadata);
        setState({ status: 'ready', metadata, records });
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : 'Failed to load data.';
        setState({ status: 'error', message });
      });
  }, []);

  return state;
}
