import { Component, CUSTOM_ELEMENTS_SCHEMA, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AccordionPanelDirective } from '../../shared/directives/accordion-panel.directive';
import { Model } from '../../shared/components/model/model';
import { ReusableAccordion } from '../../shared/components/reusable-accordion/reusable-accordion';
import { ReusableButton } from '../../shared/components/reusable-button/reusable-button';
import { ReusableCard } from '../../shared/components/reusable-card/reusable-card';
import { ModalService } from '../../shared/services/modal.service';
import { ToastService } from '../../shared/services/toast.service';
import { createAccordion } from '../../utils/functions/accordion.function';
import { AccordionItem, AccordionToggleEvent } from '../../utils/interfaces/accordion.interfaces';
import { CardStatus, CardVariant, DynamicCard } from '../../utils/interfaces/card.interfaces';
import { CatalogTable } from '../catalog-table/catalog-table';
import { OrdersTable } from '../orders-table/orders-table';
import { UsersTable } from '../users-table/users-table';

export type WorkspaceView = 'cards' | 'catalog' | 'users' | 'orders';

@Component({
  imports: [
    FormsModule,
    ReusableCard,
    ReusableAccordion,
    AccordionPanelDirective,
    Model,
    ReusableButton,
    CatalogTable,
    UsersTable,
    OrdersTable,
  ],
  selector: 'app-workspace',
  styleUrl: './workspace.scss',
  templateUrl: './workspace.html',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class Workspace {
  protected readonly modalService = inject(ModalService);
  protected readonly toastService = inject(ToastService);

  protected readonly title = signal('practice');
  protected readonly activeView = signal<WorkspaceView>('cards');
  protected readonly lastEvent = signal<string>(
    'Select a card or action button to inspect events.',
  );

  protected readonly isCreateModalOpen = signal(false);
  protected draftTitle = '';
  protected draftDescription = '';
  protected draftCategory = 'General';
  protected draftStatus: CardStatus = 'Active';
  protected draftVariant: CardVariant = 'default';

  protected readonly cardAccordion = createAccordion({
    id: 'cards-accordion',
    allowMultiple: true,
    initialExpandedIds: [1],
  });

  protected readonly cards = signal<DynamicCard[]>([
    {
      id: 1,
      title: 'Design System Starter Kit',
      description:
        'Modular UI primitives with accessible tokens, responsive grids, and themeable surfaces.',
      category: 'Product',
      status: 'Active',
      variant: 'featured',
      price: 2499,
      rating: 4.9,
      author: 'Design Ops',
      date: 'Dec 2026',
      tags: ['UI Kit', 'Tokens', 'SCSS'],
      actions: [
        { label: 'Preview', type: 'primary' },
        { label: 'Details', type: 'secondary' },
      ],
    },
    {
      id: 2,
      title: 'Angular Signals Workshop',
      description: 'Hands-on guide to reactive inputs, computed state, and clean component APIs.',
      category: 'Course',
      status: 'Active',
      variant: 'default',
      price: 1299,
      rating: 4.8,
      author: 'Aarav Mehta',
      date: '18 Dec 2026',
      tags: ['Angular', 'Signals'],
      actions: [{ label: 'Enroll', type: 'primary' }],
    },
    {
      id: 3,
      title: 'Release Checklist v2.4',
      description: 'Pre-deployment audit items awaiting final QA sign-off.',
      category: 'Operations',
      status: 'Pending',
      variant: 'compact',
      author: 'Release Team',
      date: '21 Dec 2026',
      tags: ['QA', 'Checklist'],
      actions: [
        { label: 'Approve', type: 'primary' },
        { label: 'Reject', type: 'danger' },
      ],
    },
    {
      id: 4,
      title: 'Legacy Billing Adapter',
      description: 'Scheduled for deprecation after migration to the unified webhook pipeline.',
      category: 'Service',
      status: 'Inactive',
      variant: 'horizontal',
      author: 'Platform Team',
      date: 'Nov 2026',
      tags: ['Backend', 'Deprecated'],
      actions: [{ label: 'Remove', type: 'danger', disabled: true }],
    },
  ]);

  protected readonly accordionItems = computed<AccordionItem<DynamicCard>[]>(() =>
    this.cards().map((card) => ({
      id: card.id,
      title: card.title,
      subtitle: `${card.category ?? 'General'} • ${card.author ?? 'Workspace'}`,
      content: card.description,
      badge: card.status,
      data: card,
    })),
  );

  protected onCardSelected(cardId: number): void {
    const card = this.cards().find((item) => item.id === cardId);
    if (!card) {
      return;
    }

    this.lastEvent.set(`Card #${cardId} clicked`);
    this.toastService.info(`Viewing "${card.title}"`, 'Card Selected');
    this.openCardDetailsModal(card);
  }

  protected onCardAction(event: { cardId: number; action: string }): void {
    const card = this.cards().find((item) => item.id === event.cardId);
    if (!card) {
      return;
    }

    this.lastEvent.set(`Action "${event.action}" triggered on card #${event.cardId}`);

    if (event.action === 'Preview' || event.action === 'Details') {
      this.openCardDetailsModal(card);
      return;
    }

    if (event.action === 'Reject') {
      this.modalService.open<DynamicCard>(
        {
          title: `Reject "${card.title}"?`,
          subtitle: 'Danger confirmation',
          message: 'This will mark the item as Inactive. You can re-activate it later.',
          variant: 'danger',
          size: 'sm',
          data: card,
          actions: [
            { id: 'cancel', label: 'Keep Pending', type: 'secondary' },
            { id: 'confirm', label: 'Mark Inactive', type: 'danger' },
          ],
        },
        (result) => {
          if (result?.actionId === 'confirm') {
            this.updateCardStatus(card.id, 'Inactive');
            this.lastEvent.set(`Marked card #${card.id} as Inactive`);
            this.toastService.warning(`"${card.title}" was marked Inactive.`, 'Status Updated');
          }
        },
      );
      return;
    }

    this.modalService.open<DynamicCard>(
      {
        title: `${event.action}: ${card.title}`,
        subtitle: `Category: ${card.category ?? 'General'}`,
        message: `Confirm "${event.action}" action for "${card.title}"?`,
        variant: 'confirm',
        size: 'sm',
        data: card,
      },
      (result) => {
        if (result?.actionId === 'confirm') {
          if (event.action === 'Approve') {
            this.updateCardStatus(card.id, 'Active');
          }
          this.lastEvent.set(`Confirmed "${event.action}" on card #${card.id}`);
          this.toastService.success(
            `Confirmed "${event.action}" on "${card.title}".`,
            'Action Completed',
          );
        }
      },
    );
  }

  protected openCreateModal(): void {
    this.draftTitle = '';
    this.draftDescription = '';
    this.draftCategory = 'General';
    this.draftStatus = 'Active';
    this.draftVariant = 'default';
    this.isCreateModalOpen.set(true);
  }

  protected closeCreateModal(): void {
    this.isCreateModalOpen.set(false);
  }

  protected createCard(): void {
    const title = this.draftTitle.trim();
    if (!title) {
      this.toastService.error('Please enter a card title before creating.', 'Validation Error');
      return;
    }

    const nextId = Math.max(0, ...this.cards().map((c) => c.id)) + 1;
    const newCard: DynamicCard = {
      id: nextId,
      title,
      description: this.draftDescription.trim() || undefined,
      category: this.draftCategory.trim() || 'General',
      status: this.draftStatus,
      variant: this.draftVariant,
      date: 'Dec 2026',
      actions: [{ label: 'Preview', type: 'primary' }],
    };

    this.cards.update((list) => [...list, newCard]);
    this.lastEvent.set(`Created card #${nextId} ("${title}")`);
    this.toastService.success(`Card "${title}" added to the grid.`, 'Card Created');
    this.closeCreateModal();
  }

  protected showDemoToasts(): void {
    this.toastService.success('Changes saved successfully.', 'Success');
    this.toastService.info('New card variations are ready to preview.', 'Information');
    this.toastService.warning('One legacy service is scheduled for deprecation.', 'Warning');
    this.toastService.error('Unable to sync remote metadata right now.', 'Error');
  }

  protected setActiveView(view: WorkspaceView): void {
    this.activeView.set(view);
  }

  protected onCatalogStatusChange(event: { cardIds: number[]; status: CardStatus }): void {
    const idSet = new Set(event.cardIds);
    this.cards.update((list) =>
      list.map((item) => (idSet.has(item.id) ? { ...item, status: event.status } : item)),
    );
    this.lastEvent.set(`Updated ${event.cardIds.length} catalog item(s) to ${event.status}`);
  }

  protected onAccordionToggled(event: AccordionToggleEvent<DynamicCard>): void {
    const state = event.expanded ? 'Expanded' : 'Collapsed';
    this.lastEvent.set(`${state} accordion item #${event.itemId}`);
  }

  private openCardDetailsModal(card: DynamicCard): void {
    this.modalService.open<DynamicCard>({
      title: card.title,
      subtitle: `${card.category ?? 'General'} • ${card.status ?? 'Standard'}`,
      message: card.description ?? 'No additional description provided.',
      variant: 'info',
      size: 'md',
      data: card,
    });
  }

  private updateCardStatus(cardId: number, status: CardStatus): void {
    this.cards.update((list) =>
      list.map((item) => (item.id === cardId ? { ...item, status } : item)),
    );
  }
}
