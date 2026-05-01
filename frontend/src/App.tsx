import { useMemo, useState } from 'react';
import { useIndicatorData } from './hooks/useIndicatorData';
import {
  buildScalarRows,
  buildAdmissionsData,
  getCountries,
  getRegions,
  getIndicatorGroups,
} from './utils/dataUtils';
import { CountryFilter, RegionFilter } from './components/Controls';
import ScalarTable from './components/ScalarTable';
import AdmissionsChart from './components/AdmissionsChart';
import EmptyState from './components/EmptyState';
import type { ExerciseMetadata, IndicatorRecord } from './types';

export default function App() {
  const dataState = useIndicatorData();

  if (dataState.status === 'loading') {
    return <EmptyState message="Loading…" />;
  }

  if (dataState.status === 'error') {
    return <EmptyState message={dataState.message} role="alert" />;
  }

  return <Dashboard metadata={dataState.metadata} records={dataState.records} />;
}

interface DashboardProps {
  metadata: ExerciseMetadata;
  records: IndicatorRecord[];
}

function Dashboard({ metadata, records }: DashboardProps) {
  const countries = getCountries(records);
  const [selectedCountry, setSelectedCountry] = useState(countries[0] ?? '');
  const regions = getRegions(records, selectedCountry);
  const [selectedRegion, setSelectedRegion] = useState(regions[0] ?? '');

  function handleCountryChange(countryId: string) {
    setSelectedCountry(countryId);
    const nextRegions = getRegions(records, countryId);
    setSelectedRegion(nextRegions[0] ?? '');
  }

  const { scalarIds, ageStratifiedIds } = useMemo(
    () => getIndicatorGroups(records, metadata),
    [records, metadata],
  );

  const scalarIndicators = metadata.indicators.filter(indicator => scalarIds.includes(indicator.id));
  const ageStratifiedIndicatorId = ageStratifiedIds[0] ?? '';
  const ageStratifiedIndicator = metadata.indicators.find(i => i.id === ageStratifiedIndicatorId);
  const chartYAxisLabel = ageStratifiedIndicator?.label ?? 'Value';

  const scalarRows = useMemo(
    () => buildScalarRows(records, scalarIds, selectedCountry, metadata.summaryTypes),
    [records, scalarIds, selectedCountry, metadata.summaryTypes],
  );

  const admissionsData = useMemo(
    () =>
      buildAdmissionsData(
        records,
        metadata.ageGroups,
        selectedCountry,
        selectedRegion,
        ageStratifiedIndicatorId,
        metadata.summaryTypes,
      ),
    [
      records,
      metadata.ageGroups,
      selectedCountry,
      selectedRegion,
      ageStratifiedIndicatorId,
      metadata.summaryTypes,
    ],
  );

  return (
    <main className="app-shell">
      <header className="hero">
        <img src="/assets/logo.png" alt="RESIDE logo" className="hero-logo" />
        <p className="eyebrow">RESIDE candidate exercise</p>
        <h1>Indicators by region</h1>
        <p>
          Mean ± standard deviation for regions in the selected country, with age-stratified
          data shown in the chart.
        </p>
      </header>

      <section className="panel">
        <CountryFilter
          countries={countries}
          selectedCountry={selectedCountry}
          onCountryChange={handleCountryChange}
        />
        <ScalarTable
          rows={scalarRows}
          scalarIndicators={scalarIndicators}
          regionLabel={metadata.admin2Label}
        />
      </section>

      <section className="panel">
        <RegionFilter
          regions={regions}
          selectedRegion={selectedRegion}
          onRegionChange={setSelectedRegion}
        />
        <AdmissionsChart data={admissionsData} regionId={selectedRegion} yAxisLabel={chartYAxisLabel} />
      </section>
    </main>
  );
}
