import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject, throwError } from 'rxjs';
import { vi } from 'vitest';
import { TableColumn } from '../../../utils/interfaces/table.interfaces';
import { ReusableTable } from './reusable-table';
import { TableCellDirective } from './table-cell.directive';

interface SampleRecord {
  id: number;
  name: string;
  department: { name: string };
  amount: number;
  status: 'Active' | 'Pending' | 'Inactive';
  verified: boolean;
  joinedAt: string;
}

const SAMPLE_DATA: SampleRecord[] = [
  {
    id: 1,
    name: 'Aarav Mehta',
    department: { name: 'Engineering' },
    amount: 2400,
    status: 'Active',
    verified: true,
    joinedAt: '2026-01-15',
  },
  {
    id: 2,
    name: 'Diya Sharma',
    department: { name: 'Design' },
    amount: 1250,
    status: 'Pending',
    verified: false,
    joinedAt: '2026-03-10',
  },
  {
    id: 3,
    name: 'Kabir Nair',
    department: { name: 'Operations' },
    amount: 3100,
    status: 'Inactive',
    verified: true,
    joinedAt: '2026-02-20',
  },
];

@Component({
  imports: [ReusableTable, TableCellDirective],
  template: `
    <app-reusable-table
      title="Custom Cells"
      [columns]="columns"
      [data]="rows()"
      [paginated]="false"
    >
      <div table-toolbar>
        <button type="button" class="toolbar-btn">Export</button>
      </div>
      <ng-template appTableCell="name" let-row let-value="value">
        <span class="custom-name-cell">{{ value }} ({{ row.department.name }})</span>
      </ng-template>
    </app-reusable-table>
  `,
})
class CustomCellTableHost {
  readonly rows = signal(SAMPLE_DATA);
  readonly columns: TableColumn<SampleRecord>[] = [
    { key: 'name', header: 'Member' },
    { key: 'status', header: 'Status', type: 'badge' },
  ];
}

describe('ReusableTable', () => {
  let component: ReusableTable<SampleRecord>;
  let fixture: ComponentFixture<ReusableTable<SampleRecord>>;

  const baseColumns: TableColumn<SampleRecord>[] = [
    { key: 'name', header: 'Name', sortable: true },
    { key: 'department.name', header: 'Department', sortable: true },
    { key: 'amount', header: 'Budget', type: 'currency', sortable: true, align: 'right' },
    { key: 'status', header: 'Status', type: 'badge', sortable: true },
    { key: 'verified', header: 'Verified', type: 'boolean' },
    { key: 'joinedAt', header: 'Joined', type: 'date' },
    {
      key: 'actions',
      header: 'Actions',
      type: 'actions',
      actions: [
        { id: 'view', label: 'View', variant: 'primary' },
        {
          id: 'approve',
          label: 'Approve',
          variant: 'success',
          hidden: (row) => row.status === 'Active',
        },
        {
          id: 'remove',
          label: 'Remove',
          variant: 'danger',
          disabled: (row) => row.status === 'Inactive',
        },
      ],
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReusableTable, CustomCellTableHost],
    }).compileComponents();

    fixture = TestBed.createComponent(ReusableTable<SampleRecord>);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('columns', baseColumns);
    fixture.componentRef.setInput('data', SAMPLE_DATA);
    await fixture.whenStable();
  });

  it('should create and render headers and formatted cells', () => {
    expect(component).toBeTruthy();

    const el = fixture.nativeElement as HTMLElement;
    const headers = Array.from(el.querySelectorAll('thead th')).map((th) =>
      th.textContent?.replace(/[⇅▲▼]/g, '').trim(),
    );
    expect(headers).toEqual([
      'Name',
      'Department',
      'Budget',
      'Status',
      'Verified',
      'Joined',
      'Actions',
    ]);

    const rows = el.querySelectorAll('tbody tr.data-row');
    expect(rows.length).toBe(3);

    const firstRowCells = Array.from(rows[0].querySelectorAll('td'));
    expect(firstRowCells[0].textContent?.trim()).toBe('Aarav Mehta');
    expect(firstRowCells[1].textContent?.trim()).toBe('Engineering');
    expect(firstRowCells[2].textContent?.trim()).toBe('₹2,400');
    expect(firstRowCells[3].querySelector('.cell-badge')?.classList.contains('tone-success')).toBe(
      true,
    );
    expect(firstRowCells[4].textContent?.trim()).toBe('Yes');
  });

  it('filters rows by search query and clears search', async () => {
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector('.search-input') as HTMLInputElement;
    input.value = 'Design';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(el.querySelectorAll('tbody tr.data-row').length).toBe(1);
    expect(el.querySelector('tbody tr.data-row td')?.textContent?.trim()).toBe('Diya Sharma');

    const clearBtn = el.querySelector('.search-clear') as HTMLButtonElement;
    clearBtn.click();
    await fixture.whenStable();
    expect(el.querySelectorAll('tbody tr.data-row').length).toBe(3);
  });

  it('cycles column sort through asc, desc, and unsorted', async () => {
    const el = fixture.nativeElement as HTMLElement;
    const sortButtons = el.querySelectorAll('thead th .sort-trigger');
    const budgetSortBtn = sortButtons[2] as HTMLButtonElement;

    budgetSortBtn.click();
    await fixture.whenStable();
    let names = Array.from(el.querySelectorAll('tbody tr.data-row td:first-child')).map((td) =>
      td.textContent?.trim(),
    );
    expect(names).toEqual(['Diya Sharma', 'Aarav Mehta', 'Kabir Nair']);

    budgetSortBtn.click();
    await fixture.whenStable();
    names = Array.from(el.querySelectorAll('tbody tr.data-row td:first-child')).map((td) =>
      td.textContent?.trim(),
    );
    expect(names).toEqual(['Kabir Nair', 'Aarav Mehta', 'Diya Sharma']);

    budgetSortBtn.click();
    await fixture.whenStable();
    names = Array.from(el.querySelectorAll('tbody tr.data-row td:first-child')).map((td) =>
      td.textContent?.trim(),
    );
    expect(names).toEqual(['Aarav Mehta', 'Diya Sharma', 'Kabir Nair']);
  });

  it('paginates rows and changes page size', async () => {
    fixture.componentRef.setInput('pageSize', 2);
    fixture.componentRef.setInput('pageSizeOptions', [2, 5]);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('tbody tr.data-row').length).toBe(2);
    expect(el.querySelector('.page-indicator')?.textContent?.trim()).toBe('Page 1 of 2');

    const pageBtns = el.querySelectorAll('.page-buttons button');
    (pageBtns[1] as HTMLButtonElement).click();
    await fixture.whenStable();

    expect(el.querySelectorAll('tbody tr.data-row').length).toBe(1);
    expect(el.querySelector('.page-indicator')?.textContent?.trim()).toBe('Page 2 of 2');

    const select = el.querySelector('.page-size-select') as HTMLSelectElement;
    select.value = '5';
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(el.querySelectorAll('tbody tr.data-row').length).toBe(3);
  });

  it('supports multiple and single row selection', async () => {
    const selectionSpy = vi.fn();
    component.selectionChange.subscribe(selectionSpy);

    fixture.componentRef.setInput('selectable', 'multiple');
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const selectAllCheckbox = el.querySelector('thead .row-checkbox') as HTMLInputElement;
    selectAllCheckbox.click();
    await fixture.whenStable();

    expect(selectionSpy).toHaveBeenLastCalledWith(SAMPLE_DATA);
    expect(el.querySelector('.selection-count')?.textContent?.trim()).toBe('3 rows selected');

    selectAllCheckbox.click();
    await fixture.whenStable();
    expect(selectionSpy).toHaveBeenLastCalledWith([]);

    fixture.componentRef.setInput('selectable', 'single');
    await fixture.whenStable();
    const rowRadios = el.querySelectorAll('tbody .row-checkbox');
    (rowRadios[1] as HTMLInputElement).click();
    await fixture.whenStable();
    expect(selectionSpy).toHaveBeenLastCalledWith([SAMPLE_DATA[1]]);
  });

  it('handles row clicks and row actions with dynamic disabled and hidden states', async () => {
    const rowSpy = vi.fn();
    const actionSpy = vi.fn();
    component.rowClick.subscribe(rowSpy);
    component.actionClick.subscribe(actionSpy);

    fixture.componentRef.setInput('clickableRows', true);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const rows = el.querySelectorAll('tbody tr.data-row');

    // Row 0 (Active): Approve is hidden, View and Remove are shown
    const row0Buttons = rows[0].querySelectorAll('.table-action-btn button');
    expect(Array.from(row0Buttons).map((b) => b.textContent?.trim())).toEqual(['View', 'Remove']);

    // Click View action without bubbling to rowClick
    (row0Buttons[0] as HTMLButtonElement).click();
    expect(actionSpy).toHaveBeenCalledWith({ actionId: 'view', row: SAMPLE_DATA[0], index: 0 });
    expect(rowSpy).not.toHaveBeenCalled();

    // Row 2 (Inactive): Remove is disabled
    const row2Buttons = rows[2].querySelectorAll('.table-action-btn button');
    const removeBtn = Array.from(row2Buttons).find(
      (b) => b.textContent?.trim() === 'Remove',
    ) as HTMLButtonElement;
    expect(removeBtn.disabled).toBe(true);
    removeBtn.click();
    expect(actionSpy).toHaveBeenCalledTimes(1);

    // Clicking the row emits rowClick
    (rows[1] as HTMLElement).click();
    expect(rowSpy).toHaveBeenCalledWith({ row: SAMPLE_DATA[1], index: 1 });
  });

  it('supports Observable data sources and error retry', async () => {
    const subject = new BehaviorSubject<SampleRecord[]>(SAMPLE_DATA.slice(0, 2));
    fixture.componentRef.setInput('data', subject.asObservable());
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('tbody tr.data-row').length).toBe(2);

    subject.next(SAMPLE_DATA);
    await fixture.whenStable();
    expect(el.querySelectorAll('tbody tr.data-row').length).toBe(3);

    const retrySpy = vi.fn();
    component.retry.subscribe(retrySpy);
    fixture.componentRef.setInput(
      'data',
      throwError(() => new Error('Stream offline')),
    );
    await fixture.whenStable();

    expect(el.querySelector('.state-error .state-message')?.textContent?.trim()).toBe(
      'Stream offline',
    );
    (el.querySelector('.state-error button') as HTMLButtonElement).click();
    expect(retrySpy).toHaveBeenCalledTimes(1);
  });

  it('renders loading overlay, empty state, and projected custom cell templates', async () => {
    fixture.componentRef.setInput('data', []);
    fixture.componentRef.setInput('loading', true);
    fixture.componentRef.setInput('variant', 'striped');
    fixture.componentRef.setInput('density', 'compact');
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.table-shell')?.classList.contains('variant-striped')).toBe(true);
    expect(el.querySelector('.table-shell')?.classList.contains('density-compact')).toBe(true);
    expect(el.querySelector('.table-loading-overlay')).not.toBeNull();
    expect(el.querySelector('.state-empty')).not.toBeNull();

    const hostFixture = TestBed.createComponent(CustomCellTableHost);
    await hostFixture.whenStable();
    const hostEl = hostFixture.nativeElement as HTMLElement;
    expect(hostEl.querySelector('.toolbar-btn')?.textContent?.trim()).toBe('Export');
    expect(hostEl.querySelector('.custom-name-cell')?.textContent?.trim()).toBe(
      'Aarav Mehta (Engineering)',
    );
  });
});
