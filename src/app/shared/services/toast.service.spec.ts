import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({});
    service = TestBed.inject(ToastService);
  });

  afterEach(() => {
    service.clear();
    vi.useRealTimers();
  });

  it('adds success, error, warning, and info toasts', () => {
    service.success('Saved');
    service.error('Failed');
    service.warning('Careful');
    service.info('Heads up');

    const types = service.toasts().map((t) => t.type);
    expect(types).toEqual(['success', 'error', 'warning', 'info']);
  });

  it('auto-dismisses toasts after their duration expires', () => {
    const id = service.show({ message: 'Temporary', duration: 2500 });
    expect(service.toasts().some((t) => t.id === id)).toBe(true);

    vi.advanceTimersByTime(2499);
    expect(service.toasts().length).toBe(1);

    vi.advanceTimersByTime(1);
    expect(service.toasts().length).toBe(0);
  });

  it('keeps persistent toasts (duration: 0) until dismissed or cleared', () => {
    const id = service.show({ message: 'Sticky notice', duration: 0 });
    vi.advanceTimersByTime(10000);
    expect(service.toasts().length).toBe(1);

    service.dismiss(id);
    expect(service.toasts().length).toBe(0);
  });

  it('enforces maxToasts limit by evicting the oldest toast', () => {
    service.maxToasts.set(2);
    service.info('First');
    service.info('Second');
    service.info('Third');

    expect(service.toasts().map((t) => t.message)).toEqual(['Second', 'Third']);
  });

  it('clear removes all active toasts and updates position', () => {
    service.success('One');
    service.error('Two');
    service.setPosition('bottom-left');

    expect(service.position()).toBe('bottom-left');
    service.clear();
    expect(service.toasts()).toEqual([]);
  });
});
