import type { ReactNode } from 'react';
import { Icon } from '../icon/Icon';
import './Table.css';

export interface Column<T> {
  header: string;
  render: (row: T) => ReactNode;
  align?: 'start' | 'end';
  /** Any CSS width. Columns without one share the remaining space. */
  width?: string;
}

// `href` makes the row a link; `onClick` makes it a button. `label` names it for screen readers.
export type RowLink = { label: string } & ({ href: string; onClick?: never } | { href?: never; onClick: () => void });

export interface TableProps<T> {
  columns: Column<T>[];
  rows: T[];
  getRowKey: (row: T) => string | number;
  /** Makes each whole row clickable, with a trailing chevron. */
  getRowLink?: (row: T) => RowLink;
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
                  {link.onClick ? (
                    <button type="button" aria-label={link.label} onClick={link.onClick}><Icon name="chevron-right" /></button>
                  ) : (
                    <a href={link.href} aria-label={link.label}><Icon name="chevron-right" /></a>
                  )}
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
