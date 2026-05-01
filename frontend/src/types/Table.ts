export interface ScalarCell {
  indicatorId: string;
  mean: number | null;
  sd: number | null;
}

export interface ScalarRow {
  regionId: string;
  cells: ScalarCell[];
}

export interface AdmissionsDataPoint {
  ageGroupId: string;
  ageGroupLabel: string;
  mean: number | null;
  sd: number | null;
}
