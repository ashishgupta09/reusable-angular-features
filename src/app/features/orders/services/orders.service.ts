import { Injectable, Signal, signal } from '@angular/core';
import { Observable, map, timer } from 'rxjs';
import { OrderStatus } from '../../../shared/enums/domain.enums';
import { INITIAL_ORDERS, OrderRecord } from '../models/order.model';

@Injectable({
  providedIn: 'root',
})
export class OrdersService {
  private readonly _orders = signal<OrderRecord[]>(INITIAL_ORDERS);

  readonly orders: Signal<readonly OrderRecord[]> = this._orders.asReadonly();

  refreshOrders(): Observable<readonly OrderRecord[]> {
    return timer(350).pipe(map(() => this._orders()));
  }

  refundOrder(orderId: string): void {
    this._orders.update((list) =>
      list.map((item) =>
        item.id === orderId ? { ...item, status: OrderStatus.Refunded } : item,
      ),
    );
  }
}
