import { describe, expect, it } from 'vitest';
import type { ExerciseMetadata, IndicatorRecord, SummaryTypeMetadata } from '../types';
import {
  assertSingleAgeStratifiedIndicator,
  buildAdmissionsData,
  buildScalarRows,
  getCountries,
  getIndicatorGroups,
  getRegions,
  parseSummaryTypePair,
} from '../utils/dataUtils';

const summaryTypes: SummaryTypeMetadata[] = [
  { id: 'mean', label: 'Mean' },
  { id: 'standardDeviation', label: 'Standard deviation' },
];

const metadataFixture: ExerciseMetadata = {
  admin0Label: 'Country',
  admin2Label: 'Region',
  summaryTypes,
  ageGroups: [
    { id: '0_4', label: '0-4' },
    { id: '5_9', label: '5-9' },
  ],
  indicators: [
    { id: 'forceOfInfection', label: 'Force of infection', description: 'Annual risk' },
    { id: 'prevalenceAmong9YearOlds', label: 'Seroprevalence at age 9 years', description: 'Prev' },
    { id: 'hospitalAdmissions', label: 'Hospital admissions', description: 'Age stratified' },
  ],
};

const record = (partial: Record<string, unknown>): IndicatorRecord => partial as IndicatorRecord;

const recordsFixture: IndicatorRecord[] = [
  record({ admin0Id: 'AGO', admin2Id: 'AGO.1_1', summaryType: 'mean', forceOfInfection: 0.12, prevalenceAmong9YearOlds: 0.33 }),
  record({ admin0Id: 'AGO', admin2Id: 'AGO.1_1', summaryType: 'standardDeviation', forceOfInfection: 0.02, prevalenceAmong9YearOlds: 0.04 }),
  record({ admin0Id: 'AGO', admin2Id: 'AGO.1_1', summaryType: 'mean', age: '0_4', hospitalAdmissions: 10 }),
  record({ admin0Id: 'AGO', admin2Id: 'AGO.1_1', summaryType: 'mean', age: '5_9', hospitalAdmissions: 20 }),
  record({ admin0Id: 'AGO', admin2Id: 'AGO.1_1', summaryType: 'standardDeviation', age: '0_4', hospitalAdmissions: 1 }),
  record({ admin0Id: 'AGO', admin2Id: 'AGO.1_1', summaryType: 'standardDeviation', age: '5_9', hospitalAdmissions: 3 }),
  record({ admin0Id: 'AGO', admin2Id: 'AGO.2_1', summaryType: 'mean', forceOfInfection: 0.07, prevalenceAmong9YearOlds: 0.21 }),
  record({ admin0Id: 'AGO', admin2Id: 'AGO.2_1', summaryType: 'standardDeviation', forceOfInfection: 0.01, prevalenceAmong9YearOlds: 0.03 }),
  record({ admin0Id: 'AGO', admin2Id: 'AGO.2_1', summaryType: 'mean', age: '0_4', hospitalAdmissions: 5 }),
  record({ admin0Id: 'AGO', admin2Id: 'AGO.2_1', summaryType: 'mean', age: '5_9', hospitalAdmissions: 7 }),
  record({ admin0Id: 'AGO', admin2Id: 'AGO.2_1', summaryType: 'standardDeviation', age: '0_4', hospitalAdmissions: 0.5 }),
  record({ admin0Id: 'AGO', admin2Id: 'AGO.2_1', summaryType: 'standardDeviation', age: '5_9', hospitalAdmissions: 0.7 }),
  record({ admin0Id: 'BRA', admin2Id: 'BRA.1_1', summaryType: 'mean', forceOfInfection: 0.2, prevalenceAmong9YearOlds: 0.4 }),
];

describe('dataUtils', () => {
  it('lists unique sorted countries', () => {
    expect(getCountries(recordsFixture)).toEqual(['AGO', 'BRA']);
  });

  it('lists regions for the selected country only', () => {
    expect(getRegions(recordsFixture, 'AGO')).toEqual(['AGO.1_1', 'AGO.2_1']);
    expect(getRegions(recordsFixture, 'BRA')).toEqual(['BRA.1_1']);
  });

  it('classifies indicators into scalar vs age-stratified from record shape', () => {
    expect(getIndicatorGroups(recordsFixture, metadataFixture)).toEqual({
      scalarIds: ['forceOfInfection', 'prevalenceAmong9YearOlds'],
      ageStratifiedIds: ['hospitalAdmissions'],
    });
  });

  it('parseSummaryTypePair requires two distinct summary type ids', () => {
    expect(() =>
      parseSummaryTypePair([
        { id: 'mean', label: 'Mean' },
        { id: 'mean', label: 'Duplicate' },
      ]),
    ).toThrowError();
  });

  it('assertSingleAgeStratifiedIndicator passes when exactly one stratified indicator exists', () => {
    expect(() => assertSingleAgeStratifiedIndicator(recordsFixture, metadataFixture)).not.toThrow();
  });

  it('assertSingleAgeStratifiedIndicator throws when no age-stratified indicator exists', () => {
    const scalarOnlyRecords = recordsFixture.filter(r => typeof r.age !== 'string');
    expect(() => assertSingleAgeStratifiedIndicator(scalarOnlyRecords, metadataFixture)).toThrowError();
  });

  it('assertSingleAgeStratifiedIndicator throws when multiple age-stratified indicators exist', () => {
    const extraAgeRecords = [
      ...recordsFixture,
      record({ admin0Id: 'AGO', admin2Id: 'AGO.1_1', summaryType: 'mean', age: '0_4', forceOfInfection: 0.1 }),
    ];
    expect(() => assertSingleAgeStratifiedIndicator(extraAgeRecords, metadataFixture)).toThrowError();
  });

  it('buildScalarRows joins mean and standard deviation summary types per scalar indicator', () => {
    const scalarRows = buildScalarRows(
      recordsFixture,
      ['forceOfInfection', 'prevalenceAmong9YearOlds'],
      'AGO',
      summaryTypes,
    );

    expect(scalarRows).toHaveLength(2);
    expect(scalarRows[0].cells).toHaveLength(2);

    const row = scalarRows.find(r => r.regionId === 'AGO.1_1');
    expect(row?.cells).toEqual([
      { indicatorId: 'forceOfInfection', mean: 0.12, sd: 0.02 },
      { indicatorId: 'prevalenceAmong9YearOlds', mean: 0.33, sd: 0.04 },
    ]);
  });

  it('buildScalarRows leaves sd null when the uncertainty row is missing', () => {
    const rows = buildScalarRows(
      recordsFixture,
      ['forceOfInfection', 'prevalenceAmong9YearOlds'],
      'BRA',
      summaryTypes,
    );

    expect(rows).toHaveLength(1);
    expect(rows[0].cells).toEqual([
      { indicatorId: 'forceOfInfection', mean: 0.2, sd: null },
      { indicatorId: 'prevalenceAmong9YearOlds', mean: 0.4, sd: null },
    ]);
  });

  it('buildAdmissionsData aligns age groups with mean and sd summary types', () => {
    const points = buildAdmissionsData(
      recordsFixture,
      metadataFixture.ageGroups,
      'AGO',
      'AGO.1_1',
      'hospitalAdmissions',
      summaryTypes,
    );

    expect(points).toEqual([
      { ageGroupId: '0_4', ageGroupLabel: '0-4', mean: 10, sd: 1 },
      { ageGroupId: '5_9', ageGroupLabel: '5-9', mean: 20, sd: 3 },
    ]);
  });
});
