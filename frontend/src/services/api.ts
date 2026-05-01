import type { ExerciseMetadata, IndicatorRecord } from '../types';
import { isExerciseMetadata, isIndicatorRecords } from '../utils/dataValidation';

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`${path} returned ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export async function fetchMetadata(): Promise<ExerciseMetadata> {
  const metadata = await fetchJson<unknown>('/data/exerciseMetadata.json');
  if (!isExerciseMetadata(metadata)) {
    throw new Error('exerciseMetadata.json is invalid');
  }
  return metadata;
}

export async function fetchRecords(): Promise<IndicatorRecord[]> {
  const records = await fetchJson<unknown>('/data/exerciseData.json');
  if (!isIndicatorRecords(records)) {
    throw new Error('exerciseData.json is invalid');
  }
  return records;
}
