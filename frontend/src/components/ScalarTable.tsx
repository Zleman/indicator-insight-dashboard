import { formatMeanSd } from '../utils/formatUtils';
import type { IndicatorMetadata, ScalarRow } from '../types';

interface ScalarTableProps {
  rows: ScalarRow[];
  scalarIndicators: IndicatorMetadata[];
  regionLabel: string;
}

export default function ScalarTable({ rows, scalarIndicators, regionLabel }: ScalarTableProps) {
  if (rows.length === 0) return null;

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th scope="col">{regionLabel}</th>
            {scalarIndicators.map(indicator => (
              <th key={indicator.id} scope="col">
                {indicator.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.regionId}>
              <th scope="row">{row.regionId}</th>
              {row.cells.map(cell => (
                <td key={cell.indicatorId}>{formatMeanSd(cell.mean, cell.sd)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
