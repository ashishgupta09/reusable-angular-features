import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import {
  ModalAction,
  ModalConfig,
  ModalResult,
  ModalSize,
  ModalVariant,
} from '../../interfaces/modal.interfaces';
import { ReusableButton } from '../reusable-button/reusable-button';

let nextInstanceId = 1;

@Component({
  imports: [ReusableButton],
  selector: 'app-modal, app-model',
  styleUrl: './modal.scss',
  templateUrl: './modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscapeKey($event)',
  },
})
export class Modal {
  readonly instanceId = `app-modal-${nextInstanceId++}`;

  /** Controls whether the modal dialog is visible. */
  readonly isOpen = input<boolean>(false);

  /** Full modal configuration object; individual inputs override these values when set. */
  readonly config = input<ModalConfig | null>(null);

  /** Optional direct overrides for declarative usage. */
  readonly title = input<string | undefined>(undefined);
  readonly subtitle = input<string | undefined>(undefined);
  readonly message = input<string | undefined>(undefined);
  readonly variant = input<ModalVariant | undefined>(undefined);
  readonly size = input<ModalSize | undefined>(undefined);
  readonly closable = input<boolean | undefined>(undefined);
  readonly closeOnBackdrop = input<boolean | undefined>(undefined);
  readonly closeOnEscape = input<boolean | undefined>(undefined);
  readonly showFooter = input<boolean | undefined>(undefined);

  readonly closed = output<void>();
  readonly actionClick = output<ModalResult>();

  readonly resolvedId = computed<string>(() => this.config()?.id ?? this.instanceId);
  readonly resolvedTitle = computed<string>(() => this.title() ?? this.config()?.title ?? '');
  readonly resolvedSubtitle = computed<string>(() => this.subtitle() ?? this.config()?.subtitle ?? '');
  readonly resolvedMessage = computed<string>(() => this.message() ?? this.config()?.message ?? '');

  readonly resolvedVariant = computed<ModalVariant>(
    () => this.variant() ?? this.config()?.variant ?? 'default',
  );

  readonly resolvedSize = computed<ModalSize>(
    () => this.size() ?? this.config()?.size ?? 'md',
  );

  readonly isClosable = computed<boolean>(() => this.closable() ?? this.config()?.closable ?? true);
  readonly shouldCloseOnBackdrop = computed<boolean>(
    () => this.closeOnBackdrop() ?? this.config()?.closeOnBackdrop ?? true,
  );
  readonly shouldCloseOnEscape = computed<boolean>(
    () => this.closeOnEscape() ?? this.config()?.closeOnEscape ?? true,
  );
  readonly shouldShowFooter = computed<boolean>(
    () => this.showFooter() ?? this.config()?.showFooter ?? true,
  );

  readonly resolvedActions = computed<ModalAction[]>(() => {
    const customActions = this.config()?.actions;
    if (customActions !== undefined) {
      return customActions;
    }

    switch (this.resolvedVariant()) {
      case 'confirm':
        return [
          { id: 'cancel', label: 'Cancel', type: 'secondary', closeOnClick: true },
          { id: 'confirm', label: 'Confirm', type: 'primary', closeOnClick: true },
        ];
      case 'danger':
        return [
          { id: 'cancel', label: 'Cancel', type: 'secondary', closeOnClick: true },
          { id: 'confirm', label: 'Delete', type: 'danger', closeOnClick: true },
        ];
      case 'info':
        return [{ id: 'close', label: 'Close', type: 'primary', closeOnClick: true }];
      default:
        return [];
    }
  });

  onClose(): void {
    this.closed.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target !== event.currentTarget) {
      return;
    }
    if (this.isClosable() && this.shouldCloseOnBackdrop()) {
      this.onClose();
    }
  }

  onEscapeKey(event: Event): void {
    if (!this.isOpen() || !this.isClosable() || !this.shouldCloseOnEscape()) {
      return;
    }
    event.preventDefault();
    this.onClose();
  }

  onActionClick(action: ModalAction): void {
    if (action.disabled) {
      return;
    }

    this.actionClick.emit({
      modalId: this.resolvedId(),
      actionId: action.id,
      data: this.config()?.data,
    });

    if (action.closeOnClick ?? true) {
      this.onClose();
    }
  }
}

/** @deprecated Use `Modal` instead. Preserved for backward compatibility. */
export { Modal as Model };
