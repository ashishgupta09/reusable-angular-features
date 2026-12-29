import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { Model } from './model';

@Component({
  imports: [Model],
  template: `
    <app-model [isOpen]="open()" title="Projected Modal" variant="form">
      <p class="projected-body">Custom form fields</p>
      <div modal-footer>
        <button type="button" class="projected-save">Save</button>
      </div>
    </app-model>
  `,
})
class ProjectedModalHost {
  readonly open = signal(true);
}

describe('Model', () => {
  let component: Model;
  let fixture: ComponentFixture<Model>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Model, ProjectedModalHost],
    }).compileComponents();

    fixture = TestBed.createComponent(Model);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and remain hidden when isOpen is false', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.modal-backdrop')).toBeNull();
  });

  it('renders config title, subtitle, message, size, and variant when open', async () => {
    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('config', {
      id: 'm1',
      title: 'Confirm Action',
      subtitle: 'Step 2 of 2',
      message: 'Proceed with deployment?',
      variant: 'confirm',
      size: 'lg',
    });
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const dialog = el.querySelector('.modal-dialog');
    expect(dialog).not.toBeNull();
    expect(dialog?.classList.contains('variant-confirm')).toBe(true);
    expect(dialog?.classList.contains('size-lg')).toBe(true);
    expect(el.querySelector('.modal-title')?.textContent?.trim()).toBe('Confirm Action');
    expect(el.querySelector('.modal-subtitle')?.textContent?.trim()).toBe('Step 2 of 2');
    expect(el.querySelector('.modal-message')?.textContent?.trim()).toBe('Proceed with deployment?');

    const buttons = Array.from(el.querySelectorAll('.modal-action-btn button')).map((b) =>
      b.textContent?.trim(),
    );
    expect(buttons).toEqual(['Cancel', 'Confirm']);
  });

  it('supports danger and info default actions as well as custom actions', async () => {
    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('config', {
      title: 'Delete Item',
      variant: 'danger',
    });
    await fixture.whenStable();

    const dangerBtns = fixture.nativeElement.querySelectorAll('.modal-action-btn button');
    expect(dangerBtns[1].textContent?.trim()).toBe('Delete');
    expect(dangerBtns[1].classList.contains('btn-danger')).toBe(true);

    fixture.componentRef.setInput('config', {
      title: 'Info Notice',
      variant: 'info',
    });
    await fixture.whenStable();
    const infoBtns = fixture.nativeElement.querySelectorAll('.modal-action-btn button');
    expect(infoBtns.length).toBe(1);
    expect(infoBtns[0].textContent?.trim()).toBe('Close');
  });

  it('emits closed on close button, backdrop click, and Escape key when allowed', async () => {
    const closeSpy = vi.fn();
    component.closed.subscribe(closeSpy);

    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('title', 'Closable Modal');
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    (el.querySelector('.modal-close-btn button') as HTMLButtonElement).click();
    expect(closeSpy).toHaveBeenCalledTimes(1);

    (el.querySelector('.modal-backdrop') as HTMLElement).click();
    expect(closeSpy).toHaveBeenCalledTimes(2);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(closeSpy).toHaveBeenCalledTimes(3);
  });

  it('respects closable=false and closeOnBackdrop=false', async () => {
    const closeSpy = vi.fn();
    component.closed.subscribe(closeSpy);

    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('title', 'Locked Modal');
    fixture.componentRef.setInput('closeOnBackdrop', false);
    fixture.componentRef.setInput('closeOnEscape', false);
    await fixture.whenStable();

    (fixture.nativeElement.querySelector('.modal-backdrop') as HTMLElement).click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(closeSpy).not.toHaveBeenCalled();

    fixture.componentRef.setInput('closable', false);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.modal-close-btn')).toBeNull();
  });

  it('emits actionClick with modalId, actionId, and data and respects closeOnClick=false', async () => {
    const actionSpy = vi.fn();
    const closeSpy = vi.fn();
    component.actionClick.subscribe(actionSpy);
    component.closed.subscribe(closeSpy);

    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('config', {
      id: 'custom-modal',
      title: 'Custom Actions',
      data: { recordId: 42 },
      actions: [
        { id: 'stay', label: 'Apply', type: 'secondary', closeOnClick: false },
        { id: 'disabled', label: 'Locked', type: 'primary', disabled: true },
      ],
    });
    await fixture.whenStable();

    const buttons = fixture.nativeElement.querySelectorAll('.modal-action-btn button');
    (buttons[0] as HTMLButtonElement).click();
    expect(actionSpy).toHaveBeenCalledWith({
      modalId: 'custom-modal',
      actionId: 'stay',
      data: { recordId: 42 },
    });
    expect(closeSpy).not.toHaveBeenCalled();

    (buttons[1] as HTMLButtonElement).click();
    expect(actionSpy).toHaveBeenCalledTimes(1);
  });

  it('projects custom body and footer content', async () => {
    const hostFixture = TestBed.createComponent(ProjectedModalHost);
    await hostFixture.whenStable();

    const el = hostFixture.nativeElement as HTMLElement;
    expect(el.querySelector('.projected-body')?.textContent?.trim()).toBe('Custom form fields');
    expect(el.querySelector('.projected-save')?.textContent?.trim()).toBe('Save');
  });
});
