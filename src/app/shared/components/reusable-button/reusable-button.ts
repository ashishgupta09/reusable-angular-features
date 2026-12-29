import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import {
  ButtonIconPosition,
  ButtonSize,
  ButtonType,
  ButtonVariant,
} from '../../interfaces/button.interfaces';

@Component({
  imports: [],
  selector: 'app-reusable-button',
  styleUrl: './reusable-button.scss',
  templateUrl: './reusable-button.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.full-width]': 'fullWidth()',
  },
})
export class ReusableButton {
  /** Optional text label; projected content is also supported via `<ng-content />`. */
  readonly label = input<string>('');
  readonly variant = input<ButtonVariant>('primary');
  readonly size = input<ButtonSize>('md');
  readonly type = input<ButtonType>('button');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
  readonly fullWidth = input<boolean>(false);
  readonly icon = input<string | undefined>(undefined);
  readonly iconPosition = input<ButtonIconPosition>('start');
  readonly ariaLabel = input<string | undefined>(undefined);
  readonly stopPropagation = input<boolean>(false);

  readonly clicked = output<MouseEvent>();

  readonly isDisabled = computed<boolean>(() => this.disabled() || this.loading());

  onClick(event: MouseEvent): void {
    if (this.stopPropagation()) {
      event.stopPropagation();
    }
    if (this.isDisabled()) {
      event.preventDefault();
      return;
    }
    this.clicked.emit(event);
  }
}
