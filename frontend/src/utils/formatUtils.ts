export function formatValue(value: number | null): string {
  if (value === null) return '—';
  return value.toLocaleString(undefined, { maximumFractionDigits: 3 });
}

export function formatMeanSd(mean: number | null, sd: number | null): string {
  if (mean === null) return '—';
  if (sd === null) return formatValue(mean);
  return `${formatValue(mean)} ±${formatValue(sd)}`;
}
