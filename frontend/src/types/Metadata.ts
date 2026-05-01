export interface SummaryTypeMetadata {
  id: string;
  label: string;
}

export interface AgeGroupMetadata {
  id: string;
  label: string;
}

export interface IndicatorMetadata {
  id: string;
  label: string;
  description: string;
}

export interface ExerciseMetadata {
  admin0Label: string;
  admin2Label: string;
  summaryTypes: SummaryTypeMetadata[];
  ageGroups: AgeGroupMetadata[];
  indicators: IndicatorMetadata[];
}
