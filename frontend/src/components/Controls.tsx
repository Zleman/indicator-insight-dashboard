interface LabeledSelectProps {
  label: string;
  value: string;
  optionValues: string[];
  onChange: (value: string) => void;
}

function LabeledSelect({ label, value, optionValues, onChange }: LabeledSelectProps) {
  return (
    <label className="field">
      {label}
      <select value={value} onChange={event => onChange(event.target.value)}>
        {optionValues.map(optionValue => (
          <option key={optionValue} value={optionValue}>
            {optionValue}
          </option>
        ))}
      </select>
    </label>
  );
}

interface CountryFilterProps {
  countries: string[];
  selectedCountry: string;
  onCountryChange: (countryId: string) => void;
}

export function CountryFilter({ countries, selectedCountry, onCountryChange }: CountryFilterProps) {
  return (
    <form className="filters" aria-label="Filters">
      <LabeledSelect
        label="Country"
        value={selectedCountry}
        optionValues={countries}
        onChange={onCountryChange}
      />
    </form>
  );
}

interface RegionFilterProps {
  regions: string[];
  selectedRegion: string;
  onRegionChange: (regionId: string) => void;
}

export function RegionFilter({ regions, selectedRegion, onRegionChange }: RegionFilterProps) {
  return (
    <LabeledSelect
      label="Region"
      value={selectedRegion}
      optionValues={regions}
      onChange={onRegionChange}
    />
  );
}
