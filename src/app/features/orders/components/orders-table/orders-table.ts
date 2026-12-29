import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ModalService } from '../../../../core/services/modal.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ReusableButton } from '../../../../shared/components/reusable-button/reusable-button';
import { ReusableTable } from '../../../../shared/components/reusable-table/reusable-table';
import { OrderStatus, PlanTier } from '../../../../shared/enums/domain.enums';
import {
  TableActionEvent,
  TableColumn,
  TableRowClickEvent,
  TableSortState,
} from '../../../../shared/interfaces/table.interfaces';
import { OrderRecord } from '../../models/order.model';
import { OrdersService } from '../../services/orders.service';

export type { OrderRecord } from '../../models/order.model';

@Component({
  imports: [ReusableTable, ReusableButton],
  selector: 'app-orders-table',
  styleUrl: './orders-table.scss',
  templateUrl: './orders-table.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdersTable {
  private readonly modalService = inject(ModalService);
  private readonly toastService = inject(ToastService);
  private readonly ordersService = inject(OrdersService);
  private readonly destroyRef = inject(DestroyRef);

  readonly orders = this.ordersService.orders;
  readonly isLoading = signal<boolean>(false);
  readonly selectedOrder = signal<OrderRecord[]>([]);
  readonly defaultSort: TableSortState = { column: 'orderedAt', direction: 'desc' };

  readonly columns: readonly TableColumn<OrderRecord>[] = [
    { key: 'id', header: 'Order ID', sortable: true },
    { key: 'customer', header: 'Customer', sortable: true, minWidth: '170px' },
    {
      key: 'plan',
      header: 'Plan',
      type: 'badge',
      sortable: true,
      badgeMap: {
        [PlanTier.Starter]: 'neutral',
        [PlanTier.Growth]: 'info',
        [PlanTier.Enterprise]: 'success',
      },
    },
    {
      key: 'amount',
      header: 'Amount',
      type: 'currency',
      currencySymbol: '$',
      sortable: true,
      align: 'right',
    },
    {
      key: 'status',
      header: 'Status',
      type: 'badge',
      sortable: true,
      badgeMap: {
        [OrderStatus.Completed]: 'success',
        [OrderStatus.Processing]: 'warning',
        [OrderStatus.Refunded]: 'info',
        [OrderStatus.Failed]: 'danger',
      },
    },
    { key: 'orderedAt', header: 'Order Date', type: 'date', sortable: true },
    {
      key: 'actions',
      header: 'Actions',
      type: 'actions',
      align: 'right',
      actions: [
        { id: 'inspect', label: 'Inspect', variant: 'outline' },
        {
          id: 'refund',
          label: 'Refund',
          variant: 'danger',
          disabled: (row) => row.status !== OrderStatus.Completed,
        },
      ],
    },
  ];

  refreshOrders(): void {
    if (this.isLoading()) {
      return;
    }
    this.isLoading.set(true);
    this.ordersService
      .refreshOrders()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.isLoading.set(false);
          this.toastService.info('Order ledger synchronized.', 'Synced');
        },
        error: () => {
          this.isLoading.set(false);
        },
      });
  }

  onSelectionChange(rows: OrderRecord[]): void {
    this.selectedOrder.set(rows);
  }

  onRowClick(event: TableRowClickEvent<OrderRecord>): void {
    this.openOrderModal(event.row);
  }

  onActionClick(event: TableActionEvent<OrderRecord>): void {
    const order = event.row;
    if (event.actionId === 'inspect') {
      this.openOrderModal(order);
      return;
    }

    if (event.actionId === 'refund') {
      this.modalService.open<OrderRecord>(
        {
          title: `Issue refund for ${order.id}?`,
          subtitle: `${order.customer} • $${order.amount.toLocaleString('en-US')}`,
          message: 'Confirming will mark this transaction as Refunded.',
          variant: 'danger',
          size: 'sm',
          data: order,
          actions: [
            { id: 'cancel', label: 'Keep Completed', type: 'secondary' },
            { id: 'confirm', label: 'Refund Order', type: 'danger' },
          ],
        },
        (result) => {
          if (result?.actionId === 'confirm') {
            this.ordersService.refundOrder(order.id);
            this.toastService.warning(`Order ${order.id} has been refunded.`, 'Refund Issued');
          }
        },
      );
    }
  }

  private openOrderModal(order: OrderRecord): void {
    this.modalService.open<OrderRecord>({
      title: `Order ${order.id}`,
      subtitle: `${order.customer} • ${order.plan} Plan`,
      message: `Amount: $${order.amount.toLocaleString('en-US')} • Status: ${order.status} • Ordered on ${order.orderedAt}`,
      variant: 'info',
      size: 'md',
      data: order,
    });
  }
}
