import { ordinal } from '../../ordinal';
import { Chart, type ChartScale, type ChartSeries } from '../ui';

export interface SeasonChartProps {
  metric: 'points' | 'rank';
  /** One per team. Values are running totals for points, or positions (1 is best) for rank. */
  series: ChartSeries[];
  /** One per value, e.g. "Ep 1". */
  episodeLabels: string[];
}

function pointsScale(series: ChartSeries[]): ChartScale {
  const values = series.flatMap(s => s.values);
  const top = Math.max(1, ...values);
  const bottom = Math.min(0, ...values); // totals can go negative

  // The smallest 1, 2 or 5 times a power of ten that needs at most four steps
  const roughStep = (top - bottom) / 4;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const niceStep = [1, 2, 5, 10].map(n => n * magnitude).find(n => n >= roughStep) ?? roughStep;
  const step = Math.max(1, niceStep); // points are whole numbers

  const gridlines: ChartScale['gridlines'] = [];
  for (let value = Math.ceil(bottom / step) * step; value <= top; value += step) {
    // The zero line goes unlabeled because every team starts near it, right where the label would sit
    gridlines.push({ value, label: value === 0 ? undefined : String(value) });
  }
  return { top, bottom, gridlines };
}

function rankScale(series: ChartSeries[]): ChartScale {
  const gridlines = series.map((_, i) => ({ value: i + 1, label: ordinal(i + 1) }));
  return { top: 1, bottom: Math.max(2, series.length), gridlines };
}

// Each team's points or standings position, episode by episode.
export function SeasonChart({ metric, series, episodeLabels }: SeasonChartProps) {
  return (
    <Chart
      scale={metric === 'rank' ? rankScale(series) : pointsScale(series)}
      series={series}
      xLabels={episodeLabels}
      keyLabel="Highlight a team"
      aria-label={metric === 'rank' ? 'Standings rank per episode' : 'Cumulative points per episode'}
    />
  );
}
