import { Routes } from '@angular/router';
import { APP_METADATA, APP_ROUTE_PATHS } from '../../core/constants/app.constants';
import { unsavedChangesGuard } from '../../core/guards/unsaved-changes.guard';

export const MEMBER_ONBOARDING_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: APP_ROUTE_PATHS.MEMBER_FORM,
  },
  {
    path: APP_ROUTE_PATHS.MEMBER_FORM,
    loadComponent: () =>
      import('./components/member-form/member-form').then((m) => m.MemberForm),
    canDeactivate: [unsavedChangesGuard],
    title: `${APP_METADATA.TITLE_PREFIX}Member Onboarding Form`,
  },
];
