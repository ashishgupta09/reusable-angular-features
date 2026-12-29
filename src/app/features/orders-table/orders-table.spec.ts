import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalService } from '../../shared/services/modal.service';
import { OrdersTable } from './orders-table';

describe('OrdersTable', () => {
  let component: OrdersTable;
  let fixture: ComponentFixture<OrdersTable>;
  let modalService: ModalService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrdersTable],
    }).compileComponents();

    fixture = TestBed.createComponent(OrdersTable);
    component = fixture.componentInstance;
    modalService = TestBed.inject(ModalService);
    await fixture.whenStable();
  });

  it('renders bordered orders ledger sorted by orderedAt descending by default', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.table-shell')?.classList.contains('variant-bordered')).toBe(true);
    expect(el.querySelector('tbody tr.data-row td:nth-child(2)')?.textContent?.trim()).toBe(
      'ORD-2406',
    );
  });

  it('opens an inspection modal when clicking a row', async () => {
    const firstRow = fixture.nativeElement.querySelector('tbody tr.data-row') as HTMLElement;
    firstRow.click();
    await fixture.whenStable();

    expect(modalService.modals().length).toBe(1);
    expect(modalService.modals()[0].config.title).toContain('Order ORD-2406');
    modalService.closeAll();
  });
});
