import { useEffect, useRef } from 'react';
import './BarChart.css';

export interface BarChartBar {
  /** Shown under the bar, e.g. "Ep 1". Must be unique within the chart. */
  label: string;
  /** Negative values hang below the zero line. */
  value: number;
}

export interface BarChartProps {
  bars: BarChartBar[];
  /** Any CSS color, normally one of the --color-player tokens. */
  color: string;
  /** Describes the chart for screen readers, e.g. "Points each episode". */
  'aria-label': string;
}

// One color of vertical bars, each with its value above it. Sits on parchment surfaces.
export function BarChart({ bars, color, 'aria-label': ariaLabel }: BarChartProps) {
  const scrollRef = useRef<HTMLUListElement>(null);

  // Start at the latest bars when they don't all fit. Not a layout effect, because inside a BottomSheet those run
  // before the sheet opens, while the chart has no width to scroll.
  useEffect(() => {
    const scroller = scrollRef.current;
    if (scroller) scroller.scrollLeft = scroller.scrollWidth;
  }, [bars.length]);

  const values = bars.map(bar => bar.value);
  const top = Math.max(0, ...values);
  const bottom = Math.min(0, ...values);
  const range = top - bottom || 1;   // all zeros would divide by zero
  const percent = (amount: number) => `${(amount / range) * 100}%`;

  return (
    <ul ref={scrollRef} aria-label={ariaLabel} className="bar-chart">
      {bars.map(({ label, value }) => (
        <li key={label} className="bar-chart-column">
          <div className="bar-chart-plot">
            <div
              className={`bar-chart-bar ${value < 0 ? 'bar-chart-bar-negative' : ''}`}
              style={{
                backgroundColor: color,
                bottom: percent(Math.min(0, value) - bottom),
                height: percent(Math.abs(value)),
              }}
            >
              <span className="bar-chart-value">{value}</span>
            </div>
          </div>
          <span className="bar-chart-label">{label}</span>
        </li>
      ))}
    </ul>
  );
}
