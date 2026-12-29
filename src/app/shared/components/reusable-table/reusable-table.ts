import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  computed,
  contentChildren,
  effect,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { Observable, isObservable } from 'rxjs';
import { TableCellDirective } from '../../directives/table-cell.directive';
import {
  TableAction,
  TableActionEvent,
  TableBadgeTone,
  TableCellContext,
  TableColumn,
  TableDensity,
  TablePageChangeEvent,
  TableRowClickEvent,
  TableSelectionMode,
  TableSortState,
  TableVariant,
} from '../../interfaces/table.interfaces';
import { ReusableButton } from '../reusable-button/reusable-button';

const DEFAULT_BADGE_TONES: Record<string, TableBadgeTone> = {
  active: 'success',
  completed: 'success',
  approved: 'success',
  paid: 'success',
  success: 'success',
  online: 'success',
  pending: 'warning',
  processing: 'warning',
  review: 'warning',
  warning: 'warning',
  inactive: 'danger',
  failed: 'danger',
  rejected: 'danger',
  cancelled: 'danger',
  error: 'danger',
  offline: 'danger',
  info: 'info',
  refunded: 'info',
  new: 'info',
  draft: 'neutral',
};

@Component({
  imports: [NgTemplateOutlet, ReusableButton],
  selector: 'app-reusable-table',
  styleUrl: './reusable-table.scss',
  templateUrl: './reusable-table.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReusableTable<T extends object = Record<string, unknown>> {
  /** Column definitions controlling headers, types, sorting, formatting, and actions. */
  readonly columns = input.required<readonly TableColumn<T>[]>();

  /** Data source: either a synchronous array or a reactive Observable stream. */
  readonly data = input<readonly T[] | Observable<readonly T[]>>([]);

  readonly title = input<string | undefined>(undefined);
  readonly subtitle = input<string | undefined>(undefined);
  readonly variant = input<TableVariant>('default');
  readonly density = input<TableDensity>('comfortable');
  readonly stickyHeader = input<boolean>(false);

  readonly searchable = input<boolean>(true);
  readonly searchPlaceholder = input<string>('Search records...');
  readonly searchQuery = input<string>('');

  readonly paginated = input<boolean>(true);
  readonly pageSize = input<number>(10);
  readonly pageSizeOptions = input<readonly number[]>([5, 10, 25, 50]);

  readonly selectable = input<TableSelectionMode>('none');
  readonly selectedRows = input<readonly T[] | undefined>(undefined);
  readonly clickableRows = input<boolean>(false);

  readonly loading = input<boolean>(false);
  readonly errorMessage = input<string | null>(null);
  readonly emptyTitle = input<string>('No records found');
  readonly emptyMessage = input<string>('There is no data matching your current criteria.');

  readonly trackByKey = input<string>('id');
  readonly currencySymbol = input<string>('₹');
  readonly defaultSort = input<TableSortState | null>(null);
  readonly manualMode = input<boolean>(false);
  readonly totalItems = input<number | undefined>(undefined);
  readonly ariaLabel = input<string>('Data table');

  readonly rowClick = output<TableRowClickEvent<T>>();
  readonly actionClick = output<TableActionEvent<T>>();
  readonly selectionChange = output<T[]>();
  readonly sortChange = output<TableSortState | null>();
  readonly pageChange = output<TablePageChangeEvent>();
  readonly searchChange = output<string>();
  readonly retry = output<void>();

  readonly projectedCellTemplates = contentChildren(TableCellDirective);

  private readonly streamRows = signal<readonly T[]>([]);
  private readonly streamLoading = signal<boolean>(false);
  private readonly streamError = signal<string | null>(null);

  readonly internalSearch = linkedSignal(() => this.searchQuery());
  readonly activeSort = linkedSignal<TableSortState | null>(() => this.defaultSort());
  readonly internalPageSize = linkedSignal(() => Math.max(1, this.pageSize()));
  readonly currentPage = signal<number>(1);
  readonly internalSelectedRows = linkedSignal<readonly T[]>(() => this.selectedRows() ?? []);

  readonly isLoading = computed<boolean>(() => this.loading() || this.streamLoading());
  readonly resolvedError = computed<string | null>(() => this.errorMessage() ?? this.streamError());

  readonly sourceRows = computed<readonly T[]>(() => {
    const dataSource = this.data();
    return isObservable(dataSource) ? this.streamRows() : dataSource;
  });

  readonly projectedTemplateMap = computed<Map<string, TemplateRef<TableCellContext<T>>>>(() => {
    const map = new Map<string, TemplateRef<TableCellContext<T>>>();
    for (const directive of this.projectedCellTemplates()) {
      map.set(
        directive.columnKey(),
        directive.templateRef as unknown as TemplateRef<TableCellContext<T>>,
      );
    }
    return map;
  });

  readonly filteredRows = computed<readonly T[]>(() => {
    const rows = this.sourceRows();
    if (this.manualMode() || !this.searchable()) {
      return rows;
    }

    const query = this.internalSearch().trim().toLowerCase();
    if (!query) {
      return rows;
    }

    const searchableColumns = this.columns().filter(
      (col) => col.type !== 'actions' && col.filterable !== false,
    );

    return rows.filter((row) =>
      searchableColumns.some((col) => {
        const raw = this.getNestedValue(row, col.key);
        const formatted = col.format ? col.format(raw, row) : String(raw ?? '');
        return (
          String(raw ?? '')
            .toLowerCase()
            .includes(query) || formatted.toLowerCase().includes(query)
        );
      }),
    );
  });

  readonly sortedRows = computed<readonly T[]>(() => {
    const rows = this.filteredRows();
    const sort = this.activeSort();

    if (this.manualMode() || !sort) {
      return rows;
    }

    const column = this.columns().find((col) => col.key === sort.column);
    if (!column) {
      return rows;
    }

    const multiplier = sort.direction === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => {
      const aVal = column.sortAccessor
        ? column.sortAccessor(a)
        : this.getNestedValue(a, column.key);
      const bVal = column.sortAccessor
        ? column.sortAccessor(b)
        : this.getNestedValue(b, column.key);
      return this.compareValues(aVal, bVal) * multiplier;
    });
  });

  readonly totalCount = computed<number>(() => {
    if (this.manualMode() && this.totalItems() !== undefined) {
      return Math.max(0, this.totalItems() ?? 0);
    }
    return this.sortedRows().length;
  });

  readonly totalPages = computed<number>(() => {
    if (!this.paginated()) {
      return 1;
    }
    return Math.max(1, Math.ceil(this.totalCount() / this.internalPageSize()));
  });

  readonly safePage = computed<number>(() =>
    Math.min(Math.max(1, this.currentPage()), this.totalPages()),
  );

  readonly displayRows = computed<readonly T[]>(() => {
    const rows = this.sortedRows();
    if (!this.paginated() || this.manualMode()) {
      return rows;
    }
    const start = (this.safePage() - 1) * this.internalPageSize();
    return rows.slice(start, start + this.internalPageSize());
  });

  readonly pageRangeStart = computed<number>(() => {
    if (this.totalCount() === 0) {
      return 0;
    }
    if (!this.paginated()) {
      return 1;
    }
    return (this.safePage() - 1) * this.internalPageSize() + 1;
  });

  readonly pageRangeEnd = computed<number>(() => {
    if (this.totalCount() === 0) {
      return 0;
    }
    if (!this.paginated()) {
      return this.totalCount();
    }
    return Math.min(this.safePage() * this.internalPageSize(), this.totalCount());
  });

  readonly allPageRowsSelected = computed<boolean>(() => {
    const rows = this.displayRows();
    return rows.length > 0 && rows.every((row) => this.isRowSelected(row));
  });

  readonly somePageRowsSelected = computed<boolean>(() => {
    const rows = this.displayRows();
    if (rows.length === 0) {
      return false;
    }
    const selectedOnPage = rows.filter((row) => this.isRowSelected(row)).length;
    return selectedOnPage > 0 && selectedOnPage < rows.length;
  });

  readonly columnCount = computed<number>(
    () => this.columns().length + (this.selectable() !== 'none' ? 1 : 0),
  );

  readonly hasActiveSearch = computed<boolean>(() => this.internalSearch().trim().length > 0);

  constructor() {
    effect((onCleanup) => {
      const dataSource = this.data();
      if (!isObservable(dataSource)) {
        this.streamLoading.set(false);
        this.streamError.set(null);
        return;
      }

      this.streamLoading.set(true);
      this.streamError.set(null);

      const subscription = dataSource.subscribe({
        next: (rows) => {
          this.streamRows.set(rows);
          this.streamLoading.set(false);
          this.streamError.set(null);
        },
        error: (err: unknown) => {
          this.streamLoading.set(false);
          this.streamError.set(err instanceof Error ? err.message : 'Unable to load table data.');
        },
      });

      onCleanup(() => subscription.unsubscribe());
    });
  }

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.internalSearch.set(value);
    this.currentPage.set(1);
    this.searchChange.emit(value);
  }

  clearSearch(): void {
    this.internalSearch.set('');
    this.currentPage.set(1);
    this.searchChange.emit('');
  }

  toggleSort(column: TableColumn<T>): void {
    if (!column.sortable || column.type === 'actions') {
      return;
    }

    const current = this.activeSort();
    let next: TableSortState | null;

    if (!current || current.column !== column.key) {
      next = { column: column.key, direction: 'asc' };
    } else if (current.direction === 'asc') {
      next = { column: column.key, direction: 'desc' };
    } else {
      next = null;
    }

    this.activeSort.set(next);
    this.currentPage.set(1);
    this.sortChange.emit(next);
  }

  getAriaSort(column: TableColumn<T>): 'ascending' | 'descending' | 'none' | null {
    if (!column.sortable || column.type === 'actions') {
      return null;
    }
    const sort = this.activeSort();
    if (!sort || sort.column !== column.key) {
      return 'none';
    }
    return sort.direction === 'asc' ? 'ascending' : 'descending';
  }

  goToPage(page: number): void {
    const clamped = Math.min(Math.max(1, page), this.totalPages());
    if (clamped === this.safePage()) {
      return;
    }
    this.currentPage.set(clamped);
    this.pageChange.emit({ page: clamped, pageSize: this.internalPageSize() });
  }

  onPageSizeChange(event: Event): void {
    const nextSize = Number((event.target as HTMLSelectElement).value);
    if (!Number.isFinite(nextSize) || nextSize < 1) {
      return;
    }
    this.internalPageSize.set(nextSize);
    this.currentPage.set(1);
    this.pageChange.emit({ page: 1, pageSize: nextSize });
  }

  toggleSelectAllOnPage(): void {
    if (this.selectable() !== 'multiple') {
      return;
    }

    const pageRows = this.displayRows();
    const current = [...this.internalSelectedRows()];

    if (this.allPageRowsSelected()) {
      const remaining = current.filter(
        (selected) => !pageRows.some((pageRow) => this.areSameRow(selected, pageRow)),
      );
      this.internalSelectedRows.set(remaining);
      this.selectionChange.emit(remaining);
      return;
    }

    const merged = [...current];
    for (const row of pageRows) {
      if (!merged.some((selected) => this.areSameRow(selected, row))) {
        merged.push(row);
      }
    }
    this.internalSelectedRows.set(merged);
    this.selectionChange.emit(merged);
  }

  toggleRowSelection(row: T, event?: Event): void {
    event?.stopPropagation();
    const mode = this.selectable();
    if (mode === 'none') {
      return;
    }

    if (mode === 'single') {
      const alreadySelected = this.isRowSelected(row);
      const next = alreadySelected ? [] : [row];
      this.internalSelectedRows.set(next);
      this.selectionChange.emit(next);
      return;
    }

    const current = [...this.internalSelectedRows()];
    const existingIndex = current.findIndex((item) => this.areSameRow(item, row));
    if (existingIndex >= 0) {
      current.splice(existingIndex, 1);
    } else {
      current.push(row);
    }
    this.internalSelectedRows.set(current);
    this.selectionChange.emit(current);
  }

  isRowSelected(row: T): boolean {
    return this.internalSelectedRows().some((selected) => this.areSameRow(selected, row));
  }

  onRowClick(row: T, index: number): void {
    if (!this.clickableRows()) {
      return;
    }
    this.rowClick.emit({ row, index });
  }

  onRowKeydown(row: T, index: number, event: KeyboardEvent): void {
    if (!this.clickableRows()) {
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.onRowClick(row, index);
    }
  }

  onActionClick(action: TableAction<T>, row: T, index: number): void {
    if (this.isActionDisabled(action, row)) {
      return;
    }
    this.actionClick.emit({
      actionId: action.id,
      row,
      index,
    });
  }

  isActionHidden(action: TableAction<T>, row: T): boolean {
    return typeof action.hidden === 'function' ? action.hidden(row) : (action.hidden ?? false);
  }

  isActionDisabled(action: TableAction<T>, row: T): boolean {
    return typeof action.disabled === 'function'
      ? action.disabled(row)
      : (action.disabled ?? false);
  }

  resolveCellTemplate(column: TableColumn<T>): TemplateRef<TableCellContext<T>> | null {
    return column.cellTemplate ?? this.projectedTemplateMap().get(column.key) ?? null;
  }

  getRowTrackKey(row: T, index: number): unknown {
    const keyVal = this.getNestedValue(row, this.trackByKey());
    return keyVal !== undefined && keyVal !== null ? keyVal : `${index}`;
  }

  getCellValue(row: T, key: string): unknown {
    return this.getNestedValue(row, key);
  }

  formatCellValue(row: T, column: TableColumn<T>): string {
    const value = this.getNestedValue(row, column.key);
    if (column.format) {
      return column.format(value, row);
    }

    if (value === null || value === undefined || value === '') {
      return column.emptyText ?? '—';
    }

    switch (column.type) {
      case 'currency': {
        const numeric = Number(value);
        if (!Number.isFinite(numeric)) {
          return String(value);
        }
        const symbol = column.currencySymbol ?? this.currencySymbol();
        const formatted = numeric.toLocaleString('en-US', {
          minimumFractionDigits: Number.isInteger(numeric) ? 0 : 2,
          maximumFractionDigits: 2,
        });
        return `${symbol}${formatted}`;
      }
      case 'number': {
        const numeric = Number(value);
        return Number.isFinite(numeric) ? numeric.toLocaleString('en-US') : String(value);
      }
      case 'boolean':
        return value ? 'Yes' : 'No';
      case 'date': {
        const parsed = value instanceof Date ? value : new Date(String(value));
        if (Number.isNaN(parsed.getTime())) {
          return String(value);
        }
        return new Intl.DateTimeFormat('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        }).format(parsed);
      }
      default:
        return String(value);
    }
  }

  resolveBadgeTone(row: T, column: TableColumn<T>): TableBadgeTone {
    const value = this.getNestedValue(row, column.key);
    const label = String(value ?? '').trim();
    if (!label) {
      return 'neutral';
    }
    const mapped = column.badgeMap?.[label];
    if (mapped) {
      return mapped;
    }
    return DEFAULT_BADGE_TONES[label.toLowerCase()] ?? 'neutral';
  }

  private getNestedValue(obj: object, path: string): unknown {
    if (!path) {
      return undefined;
    }
    let current: unknown = obj;
    for (const segment of path.split('.')) {
      if (current === null || current === undefined || typeof current !== 'object') {
        return undefined;
      }
      current = Reflect.get(current, segment);
    }
    return current;
  }

  private areSameRow(a: T, b: T): boolean {
    if (a === b) {
      return true;
    }
    const key = this.trackByKey();
    const aKey = this.getNestedValue(a, key);
    const bKey = this.getNestedValue(b, key);
    return aKey !== undefined && aKey !== null && aKey === bKey;
  }

  private compareValues(a: unknown, b: unknown): number {
    const aMissing = a === null || a === undefined || a === '';
    const bMissing = b === null || b === undefined || b === '';
    if (aMissing && bMissing) {
      return 0;
    }
    if (aMissing) {
      return 1;
    }
    if (bMissing) {
      return -1;
    }

    if (a instanceof Date && b instanceof Date) {
      return a.getTime() - b.getTime();
    }

    if (typeof a === 'number' && typeof b === 'number') {
      return a - b;
    }

    if (typeof a === 'boolean' && typeof b === 'boolean') {
      return Number(a) - Number(b);
    }

    return String(a).localeCompare(String(b), undefined, {
      numeric: true,
      sensitivity: 'base',
    });
  }
}
