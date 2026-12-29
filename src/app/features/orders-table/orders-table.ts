import { Component, DestroyRef, inject, signal } from '@angular/core';
import { ReusableButton } from '../../shared/components/reusable-button/reusable-button';
import { ReusableTable } from '../../shared/components/reusable-table/reusable-table';
import { ModalService } from '../../shared/services/modal.service';
import { ToastService } from '../../shared/services/toast.service';
import {
  TableActionEvent,
  TableColumn,
  TableRowClickEvent,
  TableSortState,
} from '../../utils/interfaces/table.interfaces';

export interface OrderRecord {
  id: string;
  customer: string;
  plan: 'Starter' | 'Growth' | 'Enterprise';
  amount: number;
  status: 'Completed' | 'Processing' | 'Refunded' | 'Failed';
  orderedAt: string;
}

const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: 'ORD-2401',
    customer: 'Northstar Labs',
    plan: 'Enterprise',
    amount: 4800,
    status: 'Completed',
    orderedAt: '2026-12-19',
  },
  {
    id: 'ORD-2402',
    customer: 'Vertex Studio',
    plan: 'Growth',
    amount: 1299,
    status: 'Processing',
    orderedAt: '2026-12-20',
  },
  {
    id: 'ORD-2403',
    customer: 'PixelCraft Co.',
    plan: 'Starter',
    amount: 499,
    status: 'Completed',
    orderedAt: '2026-12-18',
  },
  {
    id: 'ORD-2404',
    customer: 'Aurora Systems',
    plan: 'Enterprise',
    amount: 5200,
    status: 'Failed',
    orderedAt: '2026-12-17',
  },
  {
    id: 'ORD-2405',
    customer: 'Lumen Analytics',
    plan: 'Growth',
    amount: 1499,
    status: 'Refunded',
    orderedAt: '2026-12-15',
  },
  {
    id: 'ORD-2406',
    customer: 'Cobalt Cloud',
    plan: 'Enterprise',
    amount: 6400,
    status: 'Completed',
    orderedAt: '2026-12-21',
  },
];

@Component({
  imports: [ReusableTable, ReusableButton],
  selector: 'app-orders-table',
  styleUrl: './orders-table.scss',
  templateUrl: './orders-table.html',
})
export class OrdersTable {
  private readonly modalService = inject(ModalService);
  private readonly toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  private refreshTimer: ReturnType<typeof setTimeout> | null = null;

  readonly orders = signal<OrderRecord[]>(INITIAL_ORDERS);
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
        Starter: 'neutral',
        Growth: 'info',
        Enterprise: 'success',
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
        Completed: 'success',
        Processing: 'warning',
        Refunded: 'info',
        Failed: 'danger',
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
          disabled: (row) => row.status !== 'Completed',
        },
      ],
    },
  ];

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.refreshTimer !== null) {
        clearTimeout(this.refreshTimer);
      }
    });
  }

  refreshOrders(): void {
    if (this.isLoading()) {
      return;
    }
    this.isLoading.set(true);
    this.refreshTimer = setTimeout(() => {
      this.isLoading.set(false);
      this.refreshTimer = null;
      this.toastService.info('Order ledger synchronized.', 'Synced');
    }, 350);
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
            this.orders.update((list) =>
              list.map((item) => (item.id === order.id ? { ...item, status: 'Refunded' } : item)),
            );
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
