import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { DynamicCard } from '../../utils/interfaces/card.interfaces';
import { CatalogTable } from './catalog-table';

describe('CatalogTable', () => {
  let component: CatalogTable;
  let fixture: ComponentFixture<CatalogTable>;

  const mockCards: DynamicCard[] = [
    {
      id: 1,
      title: 'Design System Starter Kit',
      category: 'Product',
      status: 'Active',
      price: 2499,
      rating: 4.9,
      author: 'Design Ops',
      date: 'Dec 2026',
      tags: ['UI Kit', 'Tokens'],
    },
    {
      id: 2,
      title: 'Release Checklist v2.4',
      category: 'Operations',
      status: 'Pending',
      author: 'Release Team',
      date: '21 Dec 2026',
      tags: ['QA'],
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CatalogTable],
    }).compileComponents();

    fixture = TestBed.createComponent(CatalogTable);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('items', mockCards);
    await fixture.whenStable();
  });

  it('renders catalog items using ReusableTable with custom title tags', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.table-title')?.textContent?.trim()).toBe('Catalog Inventory');
    expect(el.querySelectorAll('tbody tr.data-row').length).toBe(2);
    expect(el.querySelector('.catalog-item-title')?.textContent?.trim()).toBe(
      'Design System Starter Kit',
    );
    expect(
      Array.from(el.querySelectorAll('tbody tr.data-row:first-child .catalog-tag')).map((t) =>
        t.textContent?.trim(),
      ),
    ).toEqual(['UI Kit', 'Tokens']);
  });

  it('emits bulk statusChange for selected items', async () => {
    const statusSpy = vi.fn();
    component.statusChange.subscribe(statusSpy);

    const selectAll = fixture.nativeElement.querySelector(
      'thead .row-checkbox',
    ) as HTMLInputElement;
    selectAll.click();
    await fixture.whenStable();

    const activateBtn = Array.from(
      fixture.nativeElement.querySelectorAll(
        '.bulk-actions button',
      ) as NodeListOf<HTMLButtonElement>,
    ).find((b) => b.textContent?.trim() === 'Activate Selected');

    activateBtn?.click();
    expect(statusSpy).toHaveBeenCalledWith({ cardIds: [1, 2], status: 'Active' });
  });
});
