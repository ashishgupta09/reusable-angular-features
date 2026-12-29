import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UsersTable } from './users-table';

describe('UsersTable', () => {
  let component: UsersTable;
  let fixture: ComponentFixture<UsersTable>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UsersTable],
    }).compileComponents();

    fixture = TestBed.createComponent(UsersTable);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('renders Observable-backed team directory and supports density toggling', async () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.table-title')?.textContent?.trim()).toBe('Team Directory');
    expect(el.querySelectorAll('tbody tr.data-row').length).toBe(5);
    expect(el.querySelector('.member-avatar')?.textContent?.trim()).toBe('AM');

    component.toggleDensity();
    await fixture.whenStable();
    expect(el.querySelector('.table-shell')?.classList.contains('density-compact')).toBe(true);
  });

  it('adds a new member through the modal form and updates the Observable stream', async () => {
    component.openAddModal();
    component.draftName = 'Priya Nair';
    component.draftEmail = 'priya.nair@practice.dev';
    component.draftRole = 'Editor';
    component.draftDepartment = 'Platform';
    component.addMember();
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.member-name')?.textContent?.trim()).toBe('Priya Nair');
  });
});
