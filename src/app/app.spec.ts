import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Hello, practice');
  });

  it('switches between Cards Grid and table-backed feature views', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const tabs = Array.from(el.querySelectorAll('.view-tab')) as HTMLButtonElement[];
    expect(tabs.length).toBe(4);
    expect(el.querySelector('.cards-grid')).not.toBeNull();

    tabs[1].click();
    await fixture.whenStable();
    expect(el.querySelector('app-catalog-table')).not.toBeNull();

    tabs[2].click();
    await fixture.whenStable();
    expect(el.querySelector('app-users-table')).not.toBeNull();

    tabs[3].click();
    await fixture.whenStable();
    expect(el.querySelector('app-orders-table')).not.toBeNull();
  });
});
