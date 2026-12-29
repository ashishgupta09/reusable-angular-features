import { OrderStatus, PlanTier } from '../../../shared/enums/domain.enums';

export type OrderPlan = PlanTier | 'Starter' | 'Growth' | 'Enterprise';
export type OrderState = OrderStatus | 'Completed' | 'Processing' | 'Refunded' | 'Failed';

export interface OrderRecord {
  id: string;
  customer: string;
  plan: OrderPlan;
  amount: number;
  status: OrderState;
  orderedAt: string;
}

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: 'ORD-2401',
    customer: 'Northstar Labs',
    plan: PlanTier.Enterprise,
    amount: 4800,
    status: OrderStatus.Completed,
    orderedAt: '2026-12-19',
  },
  {
    id: 'ORD-2402',
    customer: 'Vertex Studio',
    plan: PlanTier.Growth,
    amount: 1299,
    status: OrderStatus.Processing,
    orderedAt: '2026-12-20',
  },
  {
    id: 'ORD-2403',
    customer: 'PixelCraft Co.',
    plan: PlanTier.Starter,
    amount: 499,
    status: OrderStatus.Completed,
    orderedAt: '2026-12-18',
  },
  {
    id: 'ORD-2404',
    customer: 'Aurora Systems',
    plan: PlanTier.Enterprise,
    amount: 5200,
    status: OrderStatus.Failed,
    orderedAt: '2026-12-17',
  },
  {
    id: 'ORD-2405',
    customer: 'Lumen Analytics',
    plan: PlanTier.Growth,
    amount: 1499,
    status: OrderStatus.Refunded,
    orderedAt: '2026-12-15',
  },
  {
    id: 'ORD-2406',
    customer: 'Cobalt Cloud',
    plan: PlanTier.Enterprise,
    amount: 6400,
    status: OrderStatus.Completed,
    orderedAt: '2026-12-21',
  },
];
