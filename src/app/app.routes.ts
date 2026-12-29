import { Routes } from '@angular/router';
import { APP_METADATA, APP_ROUTE_PATHS } from './core/constants/app.constants';

export const routes: Routes = [
  {
    path: APP_ROUTE_PATHS.WORKSPACE,
    pathMatch: 'full',
    loadComponent: () => import('./features/workspace/workspace').then((m) => m.Workspace),
    title: `${APP_METADATA.TITLE_PREFIX}Workspace`,
  },
  {
    path: APP_ROUTE_PATHS.CATALOG,
    loadComponent: () =>
      import('./features/catalog/components/catalog-table/catalog-table').then(
        (m) => m.CatalogTable,
      ),
    title: `${APP_METADATA.TITLE_PREFIX}Catalog Inventory`,
  },
  {
    path: APP_ROUTE_PATHS.USERS,
    loadComponent: () =>
      import('./features/users/components/users-table/users-table').then((m) => m.UsersTable),
    title: `${APP_METADATA.TITLE_PREFIX}Team Directory`,
  },
  {
    path: APP_ROUTE_PATHS.ORDERS,
    loadComponent: () =>
      import('./features/orders/components/orders-table/orders-table').then((m) => m.OrdersTable),
    title: `${APP_METADATA.TITLE_PREFIX}Orders Ledger`,
  },
  {
    path: APP_ROUTE_PATHS.FORMS,
    loadChildren: () =>
      import('./features/member-onboarding/member-onboarding.routes').then(
        (m) => m.MEMBER_ONBOARDING_ROUTES,
      ),
  },
  {
    path: '**',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
    title: `${APP_METADATA.TITLE_PREFIX}Page Not Found`,
  },
];
