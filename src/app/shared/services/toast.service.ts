import { Injectable, signal } from '@angular/core';
import { ToastConfig, ToastItem, ToastPosition } from '../../utils/interfaces/toast.interfaces';

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  private nextId = 1;
  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>();

  private readonly _toasts = signal<ToastItem[]>([]);
  readonly toasts = this._toasts.asReadonly();

  readonly position = signal<ToastPosition>('top-right');
  readonly maxToasts = signal<number>(5);

  /** Displays a toast notification and returns its unique identifier. */
  show(config: ToastConfig): string {
    const id = config.id ?? `toast-${this.nextId++}`;
    this.clearTimer(id);

    const item: ToastItem = {
      id,
      title: config.title,
      message: config.message,
      type: config.type ?? 'info',
      duration: config.duration ?? 4000,
      dismissible: config.dismissible ?? true,
      action: config.action,
    };

    this._toasts.update((current) => {
      const filtered = current.filter((t) => t.id !== id);
      const next = [...filtered, item];
      const limit = this.maxToasts();
      if (limit > 0 && next.length > limit) {
        const evicted = next.slice(0, next.length - limit);
        for (const old of evicted) {
          this.clearTimer(old.id);
        }
        return next.slice(next.length - limit);
      }
      return next;
    });

    if (item.duration > 0) {
      const timer = setTimeout(() => this.dismiss(id), item.duration);
      this.timers.set(id, timer);
    }

    return id;
  }

  success(message: string, title = 'Success', duration = 4000): string {
    return this.show({ message, title, type: 'success', duration });
  }

  error(message: string, title = 'Error', duration = 5000): string {
    return this.show({ message, title, type: 'error', duration });
  }

  warning(message: string, title = 'Warning', duration = 4500): string {
    return this.show({ message, title, type: 'warning', duration });
  }

  info(message: string, title = 'Info', duration = 4000): string {
    return this.show({ message, title, type: 'info', duration });
  }

  dismiss(id: string): void {
    this.clearTimer(id);
    this._toasts.update((current) => current.filter((t) => t.id !== id));
  }

  clear(): void {
    for (const id of this.timers.keys()) {
      this.clearTimer(id);
    }
    this._toasts.set([]);
  }

  setPosition(position: ToastPosition): void {
    this.position.set(position);
  }

  private clearTimer(id: string): void {
    const existing = this.timers.get(id);
    if (existing !== undefined) {
      clearTimeout(existing);
      this.timers.delete(id);
    }
  }
}
