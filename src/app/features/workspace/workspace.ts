import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ModalService } from '../../core/services/modal.service';
import { ToastService } from '../../core/services/toast.service';
import { Modal } from '../../shared/components/modal/modal';
import { ReusableAccordion } from '../../shared/components/reusable-accordion/reusable-accordion';
import { ReusableButton } from '../../shared/components/reusable-button/reusable-button';
import { ReusableCard } from '../../shared/components/reusable-card/reusable-card';
import { ReusableForm } from '../../shared/components/reusable-form/reusable-form';
import { AccordionPanelDirective } from '../../shared/directives/accordion-panel.directive';
import { RecordStatus } from '../../shared/enums/domain.enums';
import { AccordionItem, AccordionToggleEvent } from '../../shared/interfaces/accordion.interfaces';
import { DynamicCard } from '../../shared/interfaces/card.interfaces';
import { FormConfig, FormSubmitEvent } from '../../shared/interfaces/form.interfaces';
import { createAccordion } from '../../shared/utils/accordion.utils';
import { trimmedRequiredValidator } from '../../shared/validators/form.validators';
import { CatalogTable } from '../catalog/components/catalog-table/catalog-table';
import {
  CatalogStatusChangeEvent,
  CreateCatalogCardPayload,
} from '../catalog/models/catalog.model';
import { CatalogService } from '../catalog/services/catalog.service';
import { OrdersTable } from '../orders/components/orders-table/orders-table';
import { UsersTable } from '../users/components/users-table/users-table';

export type WorkspaceView = 'cards' | 'catalog' | 'users' | 'orders';

@Component({
  imports: [
    RouterLink,
    ReusableCard,
    ReusableAccordion,
    AccordionPanelDirective,
    Modal,
    ReusableButton,
    ReusableForm,
    CatalogTable,
    UsersTable,
    OrdersTable,
  ],
  selector: 'app-workspace',
  styleUrl: './workspace.scss',
  templateUrl: './workspace.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Workspace {
  protected readonly modalService = inject(ModalService);
  protected readonly toastService = inject(ToastService);
  private readonly catalogService = inject(CatalogService);

  protected readonly title = signal<string>('practice');
  protected readonly activeView = signal<WorkspaceView>('cards');
  protected readonly lastEvent = signal<string>(
    'Select a card or action button to inspect events.',
  );

  protected readonly isCreateModalOpen = signal<boolean>(false);
  protected readonly cards = this.catalogService.cards;

  protected readonly createCardFormConfig: FormConfig<CreateCatalogCardPayload> = {
    id: 'workspace-create-card-form',
    layout: 'grid',
    columns: 3,
    variant: 'compact',
    submitLabel: 'Create Card',
    cancelLabel: 'Cancel',
    showCancel: true,
    resetOnSubmit: true,
    fields: [
      {
        name: 'title',
        label: 'Title',
        type: 'text',
        placeholder: 'e.g., Component Migration Guide',
        colSpan: 'full',
        validators: {
          required: true,
          minLength: 2,
          customValidators: [trimmedRequiredValidator],
        },
      },
      {
        name: 'description',
        label: 'Description',
        type: 'textarea',
        rows: 3,
        placeholder: 'Short summary...',
        colSpan: 'full',
      },
      {
        name: 'category',
        label: 'Category',
        type: 'text',
        defaultValue: 'General',
      },
      {
        name: 'status',
        label: 'Status',
        type: 'select',
        defaultValue: RecordStatus.Active,
        options: [
          { label: 'Active', value: RecordStatus.Active },
          { label: 'Pending', value: RecordStatus.Pending },
          { label: 'Inactive', value: RecordStatus.Inactive },
        ],
      },
      {
        name: 'variant',
        label: 'Variant',
        type: 'select',
        defaultValue: 'default',
        options: [
          { label: 'Default', value: 'default' },
          { label: 'Featured', value: 'featured' },
          { label: 'Compact', value: 'compact' },
          { label: 'Horizontal', value: 'horizontal' },
        ],
      },
    ],
  };

  protected readonly cardAccordion = createAccordion({
    id: 'cards-accordion',
    allowMultiple: true,
    initialExpandedIds: [1],
  });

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
            this.catalogService.updateCardStatus(card.id, RecordStatus.Inactive);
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
            this.catalogService.updateCardStatus(card.id, RecordStatus.Active);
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
    this.isCreateModalOpen.set(true);
  }

  protected closeCreateModal(): void {
    this.isCreateModalOpen.set(false);
  }

  protected onCreateCardSubmit(event: FormSubmitEvent<CreateCatalogCardPayload>): void {
    const newCard = this.catalogService.createCard(event.rawValue);
    this.lastEvent.set(`Created card #${newCard.id} ("${newCard.title}")`);
    this.toastService.success(`Card "${newCard.title}" added to the grid.`, 'Card Created');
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

  protected onCatalogStatusChange(event: CatalogStatusChangeEvent): void {
    this.catalogService.bulkUpdateStatus(event.cardIds, event.status);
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
}
