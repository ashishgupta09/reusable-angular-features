import { Injectable } from '@angular/core';
import { AbstractControl, AsyncValidatorFn, ValidationErrors } from '@angular/forms';
import { Observable, map, of, timer } from 'rxjs';
import { RESERVED_WORKSPACE_EMAILS } from '../../../core/constants/app.constants';
import { MemberOnboardingPayload } from '../models/member-onboarding.model';

@Injectable({
  providedIn: 'root',
})
export class MemberOnboardingService {
  /**
   * Returns an async validator verifying the workspace email is not already reserved.
   */
  createUniqueEmailValidator(): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      const email = String(control.value ?? '')
        .trim()
        .toLowerCase();
      if (!email || !email.includes('@')) {
        return of(null);
      }

      return timer(250).pipe(
        map(() =>
          RESERVED_WORKSPACE_EMAILS.has(email)
            ? { emailTaken: 'This workspace email is already registered.' }
            : null,
        ),
      );
    };
  }

  /**
   * Submits an onboarding payload and returns the created member record stream.
   */
  submitOnboarding(payload: MemberOnboardingPayload): Observable<MemberOnboardingPayload> {
    return timer(350).pipe(map(() => payload));
  }
}
