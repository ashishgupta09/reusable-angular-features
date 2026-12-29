import { computed, Injectable, Signal, signal } from '@angular/core';
import { ModalConfig, ModalResult } from '../../shared/interfaces/modal.interfaces';

export interface ActiveModal<T = unknown, R = unknown> {
  id: string;
  config: ModalConfig<T>;
  onClose?: (result: ModalResult<R> | null) => void;
}

@Injectable({
  providedIn: 'root',
})
export class ModalService {
  private nextId = 1;
  private readonly _modals = signal<ActiveModal[]>([]);

  /** All currently open modals in stack order (last element is top-most). */
  readonly modals: Signal<readonly ActiveModal[]> = this._modals.asReadonly();

  /** Top-most active modal, or `null` when none are open. */
  readonly activeModal: Signal<ActiveModal | null> = computed(
    () => this._modals().at(-1) ?? null,
  );

  /** Whether at least one modal is currently open. */
  readonly hasOpenModals: Signal<boolean> = computed(() => this._modals().length > 0);

  /** Opens a modal and returns its resolved unique identifier. */
  open<T = unknown, R = unknown>(
    config: ModalConfig<T>,
    onClose?: (result: ModalResult<R> | null) => void,
  ): string {
    const id = config.id ?? `modal-${this.nextId++}`;
    const entry: ActiveModal<T, R> = {
      id,
      config: { ...config, id },
      onClose,
    };

    this._modals.update((current) => [...current.filter((m) => m.id !== id), entry as ActiveModal]);
    return id;
  }

  /** Closes the modal with `modalId` (or the top-most modal if omitted). */
  close<R = unknown>(modalId?: string, result: ModalResult<R> | null = null): void {
    const current = this._modals();
    if (current.length === 0) {
      return;
    }

    const target = modalId ? current.find((m) => m.id === modalId) : current.at(-1);
    if (!target) {
      return;
    }

    this._modals.update((list) => list.filter((m) => m.id !== target.id));
    target.onClose?.(result);
  }

  /** Closes all open modals without emitting action results. */
  closeAll(): void {
    const current = this._modals();
    this._modals.set([]);
    for (const modal of current) {
      modal.onClose?.(null);
    }
  }
}
