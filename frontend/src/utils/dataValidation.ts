import type { ExerciseMetadata, IndicatorRecord } from '../types';

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function hasStringField(value: unknown, key: string): boolean {
  return isObject(value) && typeof value[key] === 'string';
}

export function isExerciseMetadata(value: unknown): value is ExerciseMetadata {
  if (!isObject(value)) return false;
  if (!hasStringField(value, 'admin0Label')) return false;
  if (!hasStringField(value, 'admin2Label')) return false;
  if (!Array.isArray(value.summaryTypes)) return false;
  if (value.summaryTypes.length !== 2) return false;

  const summaryTypeIds = value.summaryTypes.map(item => (isObject(item) ? item.id : undefined));
  if (summaryTypeIds.some(id => typeof id !== 'string')) return false;
  if (new Set(summaryTypeIds as string[]).size !== 2) return false;

  if (!Array.isArray(value.ageGroups)) return false;
  if (!Array.isArray(value.indicators)) return false;

  const summaryTypesValid = value.summaryTypes.every(
    item => hasStringField(item, 'id') && hasStringField(item, 'label'),
  );
  const ageGroupsValid = value.ageGroups.every(
    item => hasStringField(item, 'id') && hasStringField(item, 'label'),
  );
  const indicatorsValid = value.indicators.every(
    item =>
      hasStringField(item, 'id') &&
      hasStringField(item, 'label') &&
      hasStringField(item, 'description'),
  );

  return summaryTypesValid && ageGroupsValid && indicatorsValid;
}

export function isIndicatorRecords(value: unknown): value is IndicatorRecord[] {
  if (!Array.isArray(value)) return false;
  return value.every(
    record =>
      hasStringField(record, 'admin0Id') &&
      hasStringField(record, 'admin2Id') &&
      hasStringField(record, 'summaryType'),
  );
}

export function validateIndicatorRecords(metadata: ExerciseMetadata, records: IndicatorRecord[]): string | null {
  const summaryTypeIds = new Set(metadata.summaryTypes.map(st => st.id));
  const ageGroupIds = new Set(metadata.ageGroups.map(ag => ag.id));
  const indicatorIds = new Set(metadata.indicators.map(ind => ind.id));

  for (let i = 0; i < records.length; i += 1) {
    const record = records[i] as Record<string, unknown>;

    if (typeof record.summaryType !== 'string' || !summaryTypeIds.has(record.summaryType)) {
      return `exerciseData.json row ${i}: invalid summaryType "${String(record.summaryType)}"`;
    }

    if ('age' in record && record.age !== undefined && record.age !== null) {
      if (typeof record.age !== 'string' || !ageGroupIds.has(record.age)) {
        return `exerciseData.json row ${i}: invalid age "${String(record.age)}"`;
      }
    }

    for (const key of Object.keys(record)) {
      if (key === 'admin0Id' || key === 'admin2Id' || key === 'summaryType' || key === 'age') continue;
      if (!indicatorIds.has(key)) continue;

      const cell = record[key];
      if (cell !== undefined && cell !== null && typeof cell !== 'number') {
        return `exerciseData.json row ${i}: indicator "${key}" must be a number when present`;
      }
    }
  }

  return null;
}
