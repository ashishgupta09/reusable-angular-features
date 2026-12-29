import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CardAction, CardVariant, DynamicCard } from '../../interfaces/card.interfaces';
import { ReusableButton } from '../reusable-button/reusable-button';

@Component({
  imports: [ReusableButton],
  selector: 'app-reusable-card',
  styleUrl: './reusable-card.scss',
  templateUrl: './reusable-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReusableCard {
  /** Card data and optional variation configuration. */
  readonly card = input.required<DynamicCard>();

  /** Optional visual variant override; defaults to `card().variant` or `'default'`. */
  readonly variant = input<CardVariant | undefined>(undefined);

  /** Whether clicking or pressing Enter/Space on the card emits `cardClick`. */
  readonly clickable = input<boolean>(true);

  /** Currency prefix rendered before `card().price`. */
  readonly currencySymbol = input<string>('₹');

  readonly cardClick = output<number>();

  readonly actionClick = output<{
    cardId: number;
    action: string;
  }>();

  readonly resolvedVariant = computed<CardVariant>(
    () => this.variant() ?? this.card().variant ?? 'default',
  );

  onCardClick(): void {
    if (!this.clickable()) {
      return;
    }
    this.cardClick.emit(this.card().id);
  }

  onCardKeydown(event: KeyboardEvent): void {
    if (!this.clickable()) {
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.onCardClick();
    }
  }

  onActionClick(action: CardAction, event: Event): void {
    event.stopPropagation();
    if (action.disabled) {
      return;
    }
    this.actionClick.emit({
      cardId: this.card().id,
      action: action.label,
    });
  }
}
