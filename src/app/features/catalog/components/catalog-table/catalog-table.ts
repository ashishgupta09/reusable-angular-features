import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { ModalService } from '../../../../core/services/modal.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ReusableButton } from '../../../../shared/components/reusable-button/reusable-button';
import { ReusableTable } from '../../../../shared/components/reusable-table/reusable-table';
import { TableCellDirective } from '../../../../shared/directives/table-cell.directive';
import { RecordStatus } from '../../../../shared/enums/domain.enums';
import { CardStatus, DynamicCard } from '../../../../shared/interfaces/card.interfaces';
import {
  TableActionEvent,
  TableColumn,
  TableRowClickEvent,
} from '../../../../shared/interfaces/table.interfaces';
import { CatalogStatusChangeEvent } from '../../models/catalog.model';
import { CatalogService } from '../../services/catalog.service';

@Component({
  imports: [ReusableTable, TableCellDirective, ReusableButton],
  selector: 'app-catalog-table',
  styleUrl: './catalog-table.scss',
  templateUrl: './catalog-table.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogTable {
  private readonly modalService = inject(ModalService);
  private readonly toastService = inject(ToastService);
  private readonly catalogService = inject(CatalogService);

  readonly items = input<readonly DynamicCard[] | undefined>(undefined);

  readonly statusChange = output<CatalogStatusChangeEvent>();
  readonly createRequested = output<void>();
  readonly itemSelected = output<number>();

  readonly selectedItems = signal<DynamicCard[]>([]);

  readonly resolvedItems = computed<readonly DynamicCard[]>(
    () => this.items() ?? this.catalogService.cards(),
  );

  readonly selectedIds = computed<number[]>(() => this.selectedItems().map((item) => item.id));

  readonly columns: readonly TableColumn<DynamicCard>[] = [
    { key: 'title', header: 'Item', sortable: true, minWidth: '220px' },
    {
      key: 'category',
      header: 'Category',
      sortable: true,
      format: (value) => (value ? String(value) : 'General'),
    },
    {
      key: 'status',
      header: 'Status',
      type: 'badge',
      sortable: true,
      badgeMap: {
        [RecordStatus.Active]: 'success',
        [RecordStatus.Pending]: 'warning',
        [RecordStatus.Inactive]: 'danger',
      },
    },
    {
      key: 'price',
      header: 'Price',
      type: 'currency',
      sortable: true,
      align: 'right',
    },
    {
      key: 'rating',
      header: 'Rating',
      type: 'number',
      sortable: true,
      align: 'center',
      format: (value) => (value !== undefined && value !== null ? `★ ${value}` : '—'),
    },
    { key: 'author', header: 'Owner', sortable: true },
    { key: 'date', header: 'Updated', sortable: true },
    {
      key: 'actions',
      header: 'Actions',
      type: 'actions',
      align: 'right',
      actions: [
        { id: 'preview', label: 'Preview', variant: 'outline' },
        {
          id: 'approve',
          label: 'Activate',
          variant: 'success',
          hidden: (row) => row.status === RecordStatus.Active,
        },
        {
          id: 'reject',
          label: 'Deactivate',
          variant: 'danger',
          hidden: (row) => row.status === RecordStatus.Inactive,
        },
      ],
    },
  ];

  onSelectionChange(rows: DynamicCard[]): void {
    this.selectedItems.set(rows);
  }

  onRowClick(event: TableRowClickEvent<DynamicCard>): void {
    this.itemSelected.emit(event.row.id);
  }

  onActionClick(event: TableActionEvent<DynamicCard>): void {
    const item = event.row;
    if (event.actionId === 'preview') {
      this.itemSelected.emit(item.id);
      return;
    }

    if (event.actionId === 'approve') {
      this.emitStatusUpdate([item.id], RecordStatus.Active);
      this.toastService.success(`"${item.title}" is now Active.`, 'Catalog Updated');
      return;
    }

    if (event.actionId === 'reject') {
      this.modalService.open<DynamicCard>(
        {
          title: `Deactivate "${item.title}"?`,
          subtitle: 'Catalog item status update',
          message: 'This will mark the catalog item as Inactive.',
          variant: 'danger',
          size: 'sm',
          data: item,
          actions: [
            { id: 'cancel', label: 'Cancel', type: 'secondary' },
            { id: 'confirm', label: 'Mark Inactive', type: 'danger' },
          ],
        },
        (result) => {
          if (result?.actionId === 'confirm') {
            this.emitStatusUpdate([item.id], RecordStatus.Inactive);
            this.toastService.warning(`"${item.title}" marked Inactive.`, 'Catalog Updated');
          }
        },
      );
    }
  }

  applyBulkStatus(status: CardStatus): void {
    const ids = this.selectedIds();
    if (ids.length === 0) {
      return;
    }
    this.emitStatusUpdate(ids, status);
    this.selectedItems.set([]);
    this.toastService.info(`Updated ${ids.length} item(s) to ${status}.`, 'Bulk Update');
  }

  private emitStatusUpdate(cardIds: number[], status: CardStatus): void {
    if (this.items() === undefined) {
      this.catalogService.bulkUpdateStatus(cardIds, status);
    }
    this.statusChange.emit({ cardIds, status });
  }
}
