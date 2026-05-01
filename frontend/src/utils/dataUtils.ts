import type { IndicatorRecord, ScalarRow, AdmissionsDataPoint } from '../types';
import type { AgeGroupMetadata, ExerciseMetadata, SummaryTypeMetadata } from '../types';

export function parseSummaryTypePair(summaryTypes: SummaryTypeMetadata[]): { centralId: string; uncertaintyId: string } {
  if (summaryTypes.length !== 2) {
    throw new Error('metadata.summaryTypes must contain exactly two entries');
  }

  const centralId = summaryTypes[0].id;
  const uncertaintyId = summaryTypes[1].id;

  if (centralId === uncertaintyId) {
    throw new Error('metadata.summaryTypes must contain two distinct ids');
  }

  return { centralId, uncertaintyId };
}

export function getCountries(records: IndicatorRecord[]): string[] {
  const ids = records.map(r => r.admin0Id);
  return [...new Set(ids)].sort();
}

export function getRegions(records: IndicatorRecord[], countryId: string): string[] {
  const ids = records
    .filter(r => r.admin0Id === countryId)
    .map(r => r.admin2Id);
  return [...new Set(ids)].sort();
}

function getAgeStratifiedIds(records: IndicatorRecord[], metadata: ExerciseMetadata): Set<string> {
  const result = new Set<string>();
  for (const r of records) {
    if (typeof r.age !== 'string') continue;
    for (const ind of metadata.indicators) {
      if (typeof r[ind.id] === 'number') result.add(ind.id);
    }
  }
  return result;
}

export function getIndicatorGroups(
  records: IndicatorRecord[],
  metadata: ExerciseMetadata,
): { scalarIds: string[]; ageStratifiedIds: string[] } {
  const ageStratified = getAgeStratifiedIds(records, metadata);
  const scalarIds: string[] = [];
  const ageStratifiedIds: string[] = [];

  for (const indicator of metadata.indicators) {
    if (ageStratified.has(indicator.id)) {
      ageStratifiedIds.push(indicator.id);
    } else {
      scalarIds.push(indicator.id);
    }
  }

  return { scalarIds, ageStratifiedIds };
}

export function assertSingleAgeStratifiedIndicator(records: IndicatorRecord[], metadata: ExerciseMetadata): void {
  const { ageStratifiedIds } = getIndicatorGroups(records, metadata);
  if (ageStratifiedIds.length === 0) {
    throw new Error('No age-stratified indicator found for admissions chart');
  }
  if (ageStratifiedIds.length > 1) {
    throw new Error('Multiple age-stratified indicators found; ambiguous chart selection');
  }
}

function findScalarValue(
  records: IndicatorRecord[],
  countryId: string,
  regionId: string,
  summaryTypeId: string,
  indicatorId: string,
): number | null {
  const match = records.find(r => {
    if (r.admin0Id !== countryId) return false;
    if (r.admin2Id !== regionId) return false;
    if (r.summaryType !== summaryTypeId) return false;
    if (typeof r.age === 'string') return false;
    if (typeof r[indicatorId] !== 'number') return false;
    return true;
  });

  if (!match) return null;
  const value = match[indicatorId];
  return typeof value === 'number' ? value : null;
}

function findAgeStratifiedValue(
  records: IndicatorRecord[],
  countryId: string,
  regionId: string,
  summaryTypeId: string,
  indicatorId: string,
  ageGroupId: string,
): number | null {
  const match = records.find(r => {
    if (r.admin0Id !== countryId) return false;
    if (r.admin2Id !== regionId) return false;
    if (r.summaryType !== summaryTypeId) return false;
    if (r.age !== ageGroupId) return false;
    if (typeof r[indicatorId] !== 'number') return false;
    return true;
  });

  if (!match) return null;
  const value = match[indicatorId];
  return typeof value === 'number' ? value : null;
}

export function buildScalarRows(
  records: IndicatorRecord[],
  scalarIndicatorIds: string[],
  countryId: string,
  summaryTypes: SummaryTypeMetadata[],
): ScalarRow[] {
  const { centralId: primaryId, uncertaintyId } = parseSummaryTypePair(summaryTypes);
  const regions = getRegions(records, countryId);

  return regions.map(regionId => ({
    regionId,
    cells: scalarIndicatorIds.map(indicatorId => ({
      indicatorId,
      mean: findScalarValue(records, countryId, regionId, primaryId, indicatorId),
      sd: findScalarValue(records, countryId, regionId, uncertaintyId, indicatorId),
    })),
  }));
}

export function buildAdmissionsData(
  records: IndicatorRecord[],
  ageGroups: AgeGroupMetadata[],
  countryId: string,
  regionId: string,
  indicatorId: string,
  summaryTypes: SummaryTypeMetadata[],
): AdmissionsDataPoint[] {
  const { centralId: primaryId, uncertaintyId } = parseSummaryTypePair(summaryTypes);

  return ageGroups.map(ageGroup => ({
    ageGroupId: ageGroup.id,
    ageGroupLabel: ageGroup.label,
    mean: findAgeStratifiedValue(records, countryId, regionId, primaryId, indicatorId, ageGroup.id),
    sd: findAgeStratifiedValue(records, countryId, regionId, uncertaintyId, indicatorId, ageGroup.id),
  }));
}
