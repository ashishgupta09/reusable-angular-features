import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ToastService } from '../../services/toast.service';
import { Toast } from './toast';

describe('Toast', () => {
  let component: Toast;
  let fixture: ComponentFixture<Toast>;
  let toastService: ToastService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Toast],
    }).compileComponents();

    toastService = TestBed.inject(ToastService);
    toastService.clear();

    fixture = TestBed.createComponent(Toast);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and render nothing when there are no toasts', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.toast-container')).toBeNull();
  });

  it('renders centralized toasts from ToastService with type and position classes', async () => {
    toastService.setPosition('bottom-center');
    toastService.success('Saved item', 'Done', 0);
    toastService.error('Network issue', 'Oops', 0);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const container = el.querySelector('.toast-container');
    expect(container?.classList.contains('pos-bottom-center')).toBe(true);

    const items = el.querySelectorAll('.toast-item');
    expect(items.length).toBe(2);
    expect(items[0].classList.contains('toast-success')).toBe(true);
    expect(items[0].getAttribute('role')).toBe('status');
    expect(items[1].classList.contains('toast-error')).toBe(true);
    expect(items[1].getAttribute('role')).toBe('alert');
  });

  it('dismisses toast when close button is clicked and emits dismissed', async () => {
    const dismissSpy = vi.fn();
    component.dismissed.subscribe(dismissSpy);

    const id = toastService.info('Notice', 'Info', 0);
    await fixture.whenStable();

    const closeBtn = fixture.nativeElement.querySelector('.toast-close-btn button') as HTMLButtonElement;
    closeBtn.click();
    await fixture.whenStable();

    expect(dismissSpy).toHaveBeenCalledWith(id);
    expect(toastService.toasts().length).toBe(0);
  });

  it('invokes toast action callback and dismisses the toast', async () => {
    const actionCallback = vi.fn();
    toastService.show({
      title: 'Archived',
      message: 'Item moved to archive.',
      type: 'warning',
      duration: 0,
      action: { label: 'Undo', callback: actionCallback },
    });
    await fixture.whenStable();

    const actionBtn = fixture.nativeElement.querySelector(
      '.toast-action-btn button',
    ) as HTMLButtonElement;
    actionBtn.click();
    await fixture.whenStable();

    expect(actionCallback).toHaveBeenCalledTimes(1);
    expect(toastService.toasts().length).toBe(0);
  });
});
