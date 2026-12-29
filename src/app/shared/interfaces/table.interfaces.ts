import { TemplateRef } from '@angular/core';
import { ButtonVariant } from './button.interfaces';

export type TableColumnType =
  | 'text'
  | 'number'
  | 'currency'
  | 'date'
  | 'badge'
  | 'boolean'
  | 'actions'
  | 'custom';

export type TableColumnAlign = 'left' | 'center' | 'right';

export type TableSortDirection = 'asc' | 'desc';

export type TableSelectionMode = 'none' | 'single' | 'multiple';

export type TableDensity = 'compact' | 'comfortable' | 'spacious';

export type TableVariant = 'default' | 'striped' | 'bordered';

export type TableBadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export type TableColumnKey<T extends object> = (keyof T & string) | (string & {});

export interface TableSortState {
  column: string;
  direction: TableSortDirection;
}

export interface TableCellContext<T extends object = Record<string, unknown>> {
  $implicit: T;
  row: T;
  column: TableColumn<T>;
  value: unknown;
  rowIndex: number;
}

export interface TableAction<T extends object = Record<string, unknown>> {
  id: string;
  label: string;
  variant?: ButtonVariant;
  icon?: string;
  disabled?: boolean | ((row: T) => boolean);
  hidden?: boolean | ((row: T) => boolean);
  ariaLabel?: string;
}

export interface TableColumn<T extends object = Record<string, unknown>> {
  key: TableColumnKey<T>;
  header: string;
  type?: TableColumnType;
  sortable?: boolean;
  filterable?: boolean;
  align?: TableColumnAlign;
  width?: string;
  minWidth?: string;
  currencySymbol?: string;
  emptyText?: string;
  badgeMap?: Record<string, TableBadgeTone>;
  format?: (value: unknown, row: T) => string;
  sortAccessor?: (row: T) => string | number | boolean | Date | null | undefined;
  cellTemplate?: TemplateRef<TableCellContext<T>>;
  actions?: TableAction<T>[];
}

export interface TableRowClickEvent<T extends object = Record<string, unknown>> {
  row: T;
  index: number;
}

export interface TableActionEvent<T extends object = Record<string, unknown>> {
  actionId: string;
  row: T;
  index: number;
}

export interface TablePageChangeEvent {
  page: number;
  pageSize: number;
}

export interface TableDataSource<T extends object = Record<string, unknown>> {
  rows: readonly T[];
  totalCount?: number;
}
