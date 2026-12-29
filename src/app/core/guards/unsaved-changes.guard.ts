import { inject } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';
import { Observable, of } from 'rxjs';
import { ModalService } from '../services/modal.service';

export interface CanDeactivateComponent {
  hasUnsavedChanges(): boolean;
}

/**
 * Prevents accidental navigation away from forms with unsaved user edits
 * by opening a confirmation dialog through `ModalService`.
 */
export const unsavedChangesGuard: CanDeactivateFn<CanDeactivateComponent> = (
  component,
): Observable<boolean> => {
  if (!component || !component.hasUnsavedChanges()) {
    return of(true);
  }

  const modalService = inject(ModalService);

  return new Observable<boolean>((observer) => {
    let settled = false;
    const modalId = modalService.open(
      {
        title: 'Discard unsaved changes?',
        subtitle: 'Unsaved form progress',
        message: 'You have unsaved edits on this form. Leaving now will discard your changes.',
        variant: 'danger',
        size: 'sm',
        actions: [
          { id: 'cancel', label: 'Keep Editing', type: 'secondary', closeOnClick: true },
          { id: 'confirm', label: 'Discard Changes', type: 'danger', closeOnClick: true },
        ],
      },
      (result) => {
        if (settled) {
          return;
        }
        settled = true;
        observer.next(result?.actionId === 'confirm');
        observer.complete();
      },
    );

    return () => {
      if (!settled) {
        settled = true;
        modalService.close(modalId, null);
      }
    };
  });
};
