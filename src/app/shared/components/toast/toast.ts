import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';
import { ToastItem, ToastPosition, ToastType } from '../../interfaces/toast.interfaces';
import { ReusableButton } from '../reusable-button/reusable-button';

const TOAST_ICONS: Record<ToastType, string> = {
  success: '✓',
  error: '!',
  warning: '⚠',
  info: 'i',
};

@Component({
  imports: [ReusableButton],
  selector: 'app-toast',
  styleUrl: './toast.scss',
  templateUrl: './toast.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Toast {
  private readonly toastService = inject(ToastService);

  /** Optional explicit toast list; defaults to centralized `ToastService.toasts()`. */
  readonly toasts = input<readonly ToastItem[] | undefined>(undefined);

  /** Optional position override; defaults to `ToastService.position()`. */
  readonly position = input<ToastPosition | undefined>(undefined);

  readonly dismissed = output<string>();

  readonly resolvedToasts = computed<readonly ToastItem[]>(
    () => this.toasts() ?? this.toastService.toasts(),
  );
  readonly resolvedPosition = computed<ToastPosition>(
    () => this.position() ?? this.toastService.position(),
  );

  getIcon(type: ToastType): string {
    return TOAST_ICONS[type];
  }

  onDismiss(id: string): void {
    if (this.toasts() === undefined) {
      this.toastService.dismiss(id);
    }
    this.dismissed.emit(id);
  }

  onAction(toast: ToastItem): void {
    toast.action?.callback?.();
    this.onDismiss(toast.id);
  }
}
