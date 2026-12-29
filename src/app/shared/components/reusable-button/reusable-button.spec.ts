import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ReusableButton } from './reusable-button';

@Component({
  imports: [ReusableButton],
  template: `<app-reusable-button variant="outline" size="lg">Projected Text</app-reusable-button>`,
})
class ProjectedButtonHost {}

describe('ReusableButton', () => {
  let component: ReusableButton;
  let fixture: ComponentFixture<ReusableButton>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReusableButton, ProjectedButtonHost],
    }).compileComponents();

    fixture = TestBed.createComponent(ReusableButton);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('label', 'Submit');
    await fixture.whenStable();
  });

  it('should create with default primary variant and md size', () => {
    expect(component).toBeTruthy();
    const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(btn.type).toBe('button');
    expect(btn.textContent?.trim()).toBe('Submit');
    expect(btn.classList.contains('btn-primary')).toBe(true);
    expect(btn.classList.contains('btn-md')).toBe(true);
  });

  it('applies variants, sizes, type, fullWidth, and ariaLabel', async () => {
    fixture.componentRef.setInput('variant', 'danger');
    fixture.componentRef.setInput('size', 'sm');
    fixture.componentRef.setInput('type', 'submit');
    fixture.componentRef.setInput('fullWidth', true);
    fixture.componentRef.setInput('ariaLabel', 'Delete record');
    await fixture.whenStable();

    const host = fixture.nativeElement as HTMLElement;
    const btn = host.querySelector('button') as HTMLButtonElement;
    expect(host.classList.contains('full-width')).toBe(true);
    expect(btn.classList.contains('btn-danger')).toBe(true);
    expect(btn.classList.contains('btn-sm')).toBe(true);
    expect(btn.classList.contains('btn-full')).toBe(true);
    expect(btn.type).toBe('submit');
    expect(btn.getAttribute('aria-label')).toBe('Delete record');
  });

  it('renders icon at start or end position', async () => {
    fixture.componentRef.setInput('icon', '★');
    fixture.componentRef.setInput('iconPosition', 'start');
    await fixture.whenStable();

    let children = Array.from(
      (fixture.nativeElement.querySelector('button') as HTMLButtonElement).children,
    );
    expect(children[0].classList.contains('btn-icon')).toBe(true);
    expect(children[1].classList.contains('btn-label')).toBe(true);

    fixture.componentRef.setInput('iconPosition', 'end');
    await fixture.whenStable();
    children = Array.from(
      (fixture.nativeElement.querySelector('button') as HTMLButtonElement).children,
    );
    expect(children[0].classList.contains('btn-label')).toBe(true);
    expect(children[1].classList.contains('btn-icon')).toBe(true);
  });

  it('emits clicked when enabled and suppresses clicks when disabled or loading', async () => {
    const clickSpy = vi.fn();
    component.clicked.subscribe(clickSpy);

    const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    btn.click();
    expect(clickSpy).toHaveBeenCalledTimes(1);

    fixture.componentRef.setInput('disabled', true);
    await fixture.whenStable();
    expect(btn.disabled).toBe(true);
    btn.click();
    expect(clickSpy).toHaveBeenCalledTimes(1);

    fixture.componentRef.setInput('disabled', false);
    fixture.componentRef.setInput('loading', true);
    await fixture.whenStable();
    expect(btn.disabled).toBe(true);
    expect(btn.getAttribute('aria-busy')).toBe('true');
    expect(fixture.nativeElement.querySelector('.btn-spinner')).not.toBeNull();
    btn.click();
    expect(clickSpy).toHaveBeenCalledTimes(1);
  });

  it('supports projected content when label is omitted', async () => {
    const hostFixture = TestBed.createComponent(ProjectedButtonHost);
    await hostFixture.whenStable();

    const btn = hostFixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(btn.textContent?.trim()).toBe('Projected Text');
    expect(btn.classList.contains('btn-outline')).toBe(true);
    expect(btn.classList.contains('btn-lg')).toBe(true);
  });
});
