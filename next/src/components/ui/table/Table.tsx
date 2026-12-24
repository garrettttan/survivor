import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Icon } from '../icon/Icon';
import './Table.css';

export interface Column<T> {
  header: string;
  render: (row: T) => ReactNode;
  align?: 'start' | 'end';
  /** Any CSS width. Columns without one share the remaining space. */
  width?: string;
}

export interface TableProps<T> {
  columns: Column<T>[];
  rows: T[];
  getRowKey: (row: T) => string | number;
  /** Makes each whole row a link with a trailing chevron. `label` names the link for screen readers. */
  getRowLink?: (row: T) => { href: string; label: string };
  /** Hides the header from view but not from screen readers, for a table that continues the one above it. */
  hideHeader?: boolean;
}

// Has no background or corners of its own: put it inside a Card.
export function Table<T>({ columns, rows, getRowKey, getRowLink, hideHeader = false }: TableProps<T>) {
  return (
    <table className="table">
      <thead className={hideHeader ? 'table-header-hidden' : undefined}>
        <tr>
          {columns.map((column, i) => (
            <th key={i} scope="col" className={`table-${column.align ?? 'start'}`} style={{ width: column.width }}>
              <span>{column.header}</span>
            </th>
          ))}
          {getRowLink && <td className="table-chevron" />}
        </tr>
      </thead>
      <tbody>
        {rows.map(row => {
          const link = getRowLink?.(row);
          return (
            <tr key={getRowKey(row)} className={link && 'table-row-link'}>
              {columns.map((column, i) => (
                <td key={i} className={`table-${column.align ?? 'start'}`}>{column.render(row)}</td>
              ))}
              {link && (
                <td className="table-chevron">
                  <Link to={link.href} aria-label={link.label}><Icon name="chevron-right" /></Link>
                </td>
              )}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export interface TextCellProps {
  text: ReactNode;
  subtext?: ReactNode;
}

// A cell's bold text with an optional muted line under it. Return it from a column's `render`.
export function TextCell({ text, subtext }: TextCellProps) {
  return (
    <>
      <div className="text-cell-text">{text}</div>
      {subtext && <div className="text-cell-subtext">{subtext}</div>}
    </>
  );
}

export interface NumberCellProps {
  value: number;
}

// A rank or point total in the display font. Return it from a column's `render`.
export function NumberCell({ value }: NumberCellProps) {
  return <span className="number-cell">{value}</span>;
}
