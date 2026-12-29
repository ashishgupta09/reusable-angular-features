import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ModalService } from './modal.service';

describe('ModalService', () => {
  let service: ModalService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ModalService);
  });

  it('opens and stacks multiple modals', () => {
    expect(service.hasOpenModals()).toBe(false);
    expect(service.activeModal()).toBeNull();

    const firstId = service.open({ title: 'First Modal', variant: 'info' });
    const secondId = service.open({ title: 'Second Modal', variant: 'confirm' });

    expect(service.hasOpenModals()).toBe(true);
    expect(service.modals().length).toBe(2);
    expect(service.activeModal()?.id).toBe(secondId);

    service.close(firstId);
    expect(service.modals().length).toBe(1);
    expect(service.activeModal()?.id).toBe(secondId);
  });

  it('invokes onClose callback with result when closing', () => {
    const onClose = vi.fn();
    const id = service.open({ title: 'Confirm Delete', variant: 'danger' }, onClose);

    service.close(id, { modalId: id, actionId: 'confirm', data: 99 });

    expect(onClose).toHaveBeenCalledWith({
      modalId: id,
      actionId: 'confirm',
      data: 99,
    });
    expect(service.hasOpenModals()).toBe(false);
  });

  it('closeAll clears all modals and notifies callbacks with null', () => {
    const firstClose = vi.fn();
    const secondClose = vi.fn();

    service.open({ title: 'One' }, firstClose);
    service.open({ title: 'Two' }, secondClose);
    service.closeAll();

    expect(service.modals()).toEqual([]);
    expect(service.hasOpenModals()).toBe(false);
    expect(firstClose).toHaveBeenCalledWith(null);
    expect(secondClose).toHaveBeenCalledWith(null);
  });
});
