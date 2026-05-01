export type IndicatorRecord = {
  admin0Id: string;
  admin2Id: string;
  summaryType: string;
  age?: string;
} & Record<string, string | number | undefined>;
