import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { TeamName } from '../../team-name/TeamName';
import { Icon } from '../icon/Icon';
import './Chart.css';

export interface ChartSeries {
  /** Shown in the key. Must be unique within the chart. */
  name: string;
  /** Any CSS color, normally one of the --color-player tokens. */
  color: string;
  /** One value per x label. */
  values: number[];
}

export interface ChartScale {
  /** The values at the plot's top and bottom edges. A top smaller than the bottom puts low values first. */
  top: number;
  bottom: number;
  gridlines: { value: number; label?: string }[];
}

export interface ChartProps {
  scale: ChartScale;
  series: ChartSeries[];
  /** One per value, e.g. "Ep 1". */
  xLabels: string[];
  /** Names the key for screen readers, e.g. "Highlight a team". */
  keyLabel: string;
  /** Describes the plot for screen readers, e.g. "Cumulative points per episode". */
  'aria-label': string;
}

// Percentages of the plot's height. The top gap leaves room for the label above the highest gridline.
const PLOT_TOP = 12.5;
const PLOT_BOTTOM = 95;

// A line per series, with a key whose pills each highlight one line. Sits on the teal page ground.
export function Chart({ scale, series, xLabels, keyLabel, 'aria-label': ariaLabel }: ChartProps) {
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const [hasMoreLeft, setHasMoreLeft] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  // Where the pointer and the plot were when a mouse drag began, or null when not dragging
  const dragStart = useRef<{ x: number; scrollLeft: number } | null>(null);

  // Start at the latest values when they don't all fit
  useLayoutEffect(() => {
    const scroller = scrollRef.current;
    if (scroller) scroller.scrollLeft = scroller.scrollWidth;
  }, [xLabels.length]);

  // Browsers scroll by touch on their own, but not by dragging with a mouse
  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    dragStart.current = { x: event.clientX, scrollLeft: event.currentTarget.scrollLeft };
    // Keeps the drag going when the mouse leaves the plot
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragStart.current) return;
    event.currentTarget.scrollLeft = dragStart.current.scrollLeft - (event.clientX - dragStart.current.x);
  };

  const { top, bottom, gridlines } = scale;
  // The middle of the label's column
  const x = (index: number) => ((index + 0.5) / xLabels.length) * 100;
  const y = (value: number) => PLOT_TOP + ((top - value) / (top - bottom)) * (PLOT_BOTTOM - PLOT_TOP);

  const seriesClass = (name: string) => {
    if (highlighted === null) return 'chart-series';
    return `chart-series ${name === highlighted ? 'chart-series-highlighted' : 'chart-series-dimmed'}`;
  };
  // SVG paints in order, so this puts the first series on top
  const paintOrder = [...series].reverse();

  return (
    <div className="chart">
      {hasMoreLeft && (
        <div className="chart-scroll-cue">
          <Icon name="chevron-left" />
        </div>
      )}
      <div
        ref={scrollRef}
        className="chart-scroller"
        onScroll={event => setHasMoreLeft(event.currentTarget.scrollLeft > 0)}
        onPointerDown={startDrag}
        onPointerMove={drag}
        onLostPointerCapture={() => { dragStart.current = null; }}
      >
        <div className="chart-content" style={{ minWidth: `calc(${xLabels.length} * var(--chart-column))` }}>
          <svg role="img" aria-label={ariaLabel} className="chart-plot">
            {gridlines.map(({ value, label }) => (
              <g key={value}>
                <line x1="0" x2="100%" y1={`${y(value)}%`} y2={`${y(value)}%`} className="chart-gridline" />
                <text x="0" y={`${y(value)}%`} dy="-0.4em" className="chart-gridline-label">{label}</text>
              </g>
            ))}
            {/* polyline can't take percentages, so the lines get their own 100x100 space stretched to fit */}
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              {paintOrder.map(({ name, color, values }) => (
                <polyline
                  key={name}
                  className={`chart-line ${seriesClass(name)}`}
                  style={{ stroke: color }}
                  points={values.map((value, i) => `${x(i)},${y(value)}`).join(' ')}
                />
              ))}
            </svg>
            {/* Outside the stretched space, which would squash them into ovals */}
            {paintOrder.map(({ name, color, values }) => values.length > 0 && (
              <circle
                key={name}
                className={`chart-dot ${seriesClass(name)}`}
                style={{ fill: color }}
                cx={`${x(values.length - 1)}%`}
                cy={`${y(values[values.length - 1])}%`}
              />
            ))}
          </svg>
          <div className="chart-x-labels">
            {xLabels.map(label => <span key={label}>{label}</span>)}
          </div>
        </div>
      </div>
      <div role="group" aria-label={keyLabel} className="chart-key">
        {series.map(({ name, color }) => (
          <button
            key={name}
            type="button"
            aria-pressed={name === highlighted}
            className="chart-key-pill"
            onClick={() => setHighlighted(name === highlighted ? null : name)}
          >
            <TeamName name={name} color={color} />
          </button>
        ))}
      </div>
    </div>
  );
}
