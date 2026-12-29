import { Injectable, Signal, signal } from '@angular/core';
import { CardStatus, DynamicCard } from '../../../shared/interfaces/card.interfaces';
import { CreateCatalogCardPayload, INITIAL_CATALOG_CARDS } from '../models/catalog.model';

@Injectable({
  providedIn: 'root',
})
export class CatalogService {
  private readonly _cards = signal<DynamicCard[]>(INITIAL_CATALOG_CARDS);

  readonly cards: Signal<readonly DynamicCard[]> = this._cards.asReadonly();

  createCard(payload: CreateCatalogCardPayload): DynamicCard {
    const current = this._cards();
    const nextId = Math.max(0, ...current.map((card) => card.id)) + 1;
    const newCard: DynamicCard = {
      id: nextId,
      title: payload.title.trim(),
      description: payload.description.trim() || undefined,
      category: payload.category.trim() || 'General',
      status: payload.status,
      variant: payload.variant,
      date: 'Dec 2026',
      actions: [{ label: 'Preview', type: 'primary' }],
    };

    this._cards.update((list) => [...list, newCard]);
    return newCard;
  }

  updateCardStatus(cardId: number, status: CardStatus): void {
    this.bulkUpdateStatus([cardId], status);
  }

  bulkUpdateStatus(cardIds: readonly number[], status: CardStatus): void {
    if (cardIds.length === 0) {
      return;
    }
    const idSet = new Set(cardIds);
    this._cards.update((list) =>
      list.map((item) => (idSet.has(item.id) ? { ...item, status } : item)),
    );
  }
}
