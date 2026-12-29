import { Routes } from '@angular/router';
import { Workspace } from './features/workspace/workspace';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    component: Workspace,
    title: 'Practice | Workspace',
  },
  {
    path: 'users',
    loadComponent: () => import('./features/users-table/users-table').then((m) => m.UsersTable),
    title: 'Practice | Team Directory',
  },
  {
    path: 'orders',
    loadComponent: () => import('./features/orders-table/orders-table').then((m) => m.OrdersTable),
    title: 'Practice | Orders Ledger',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
