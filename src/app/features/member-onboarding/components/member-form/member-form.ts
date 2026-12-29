import { JsonPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CanDeactivateComponent } from '../../../../core/guards/unsaved-changes.guard';
import { ToastService } from '../../../../core/services/toast.service';
import { ReusableButton } from '../../../../shared/components/reusable-button/reusable-button';
import { ReusableForm } from '../../../../shared/components/reusable-form/reusable-form';
import { FormFieldDirective } from '../../../../shared/directives/form-field.directive';
import { EmploymentType } from '../../../../shared/enums/domain.enums';
import { FormConfig, FormSubmitEvent } from '../../../../shared/interfaces/form.interfaces';
import {
  dateRangeValidator,
  matchFieldsValidator,
  minArrayLengthValidator,
  passwordStrengthValidator,
  phoneNumberValidator,
  trimmedRequiredValidator,
} from '../../../../shared/validators/form.validators';
import { MemberOnboardingPayload } from '../../models/member-onboarding.model';
import { MemberOnboardingService } from '../../services/member-onboarding.service';

export type { MemberOnboardingPayload } from '../../models/member-onboarding.model';

@Component({
  imports: [JsonPipe, RouterLink, ReusableForm, ReusableButton, FormFieldDirective],
  selector: 'app-member-form',
  styleUrl: './member-form.scss',
  templateUrl: './member-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberForm implements CanDeactivateComponent {
  private readonly toastService = inject(ToastService);
  private readonly onboardingService = inject(MemberOnboardingService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  private readonly reusableForm = viewChild(ReusableForm);

  protected readonly submitting = signal<boolean>(false);
  protected readonly readonlyMode = signal<boolean>(false);
  protected readonly initialValues = signal<Partial<MemberOnboardingPayload> | undefined>(
    undefined,
  );
  protected readonly serverErrors = signal<Record<string, string | null> | null>(null);
  protected readonly lastSubmitted = signal<MemberOnboardingPayload | null>(null);
  protected readonly liveValue = signal<Partial<MemberOnboardingPayload>>({});
  protected readonly formStatus = signal<string>('INVALID');

  protected readonly formConfig: FormConfig<MemberOnboardingPayload> = {
    id: 'member-onboarding-form',
    title: 'Member Onboarding Form',
    subtitle:
      'Dedicated Reactive Form powered by ReusableForm with sections, conditional fields, async email checks, and cross-field validation.',
    layout: 'grid',
    columns: 2,
    variant: 'card',
    submitLabel: 'Complete Onboarding',
    resetLabel: 'Clear Form',
    cancelLabel: 'Back',
    showReset: true,
    showCancel: true,
    validators: [
      matchFieldsValidator('password', 'confirmPassword', 'passwordMismatch'),
      dateRangeValidator('startDate', 'contractEndDate', 'invalidContractRange'),
    ],
    validationMessages: {
      passwordMismatch: 'Password and Confirm Password must match.',
      invalidContractRange: 'Contract end date cannot be earlier than the start date.',
    },
    sections: [
      {
        id: 'identity',
        title: 'Identity & Contact',
        description: 'Basic profile details used for workspace provisioning.',
        fields: [
          {
            name: 'fullName',
            label: 'Full Name',
            type: 'text',
            placeholder: 'e.g., Diya Sharma',
            autocomplete: 'name',
            validators: {
              required: true,
              minLength: 2,
              maxLength: 80,
              customValidators: [trimmedRequiredValidator],
            },
          },
          {
            name: 'email',
            label: 'Work Email',
            type: 'email',
            placeholder: 'name@practice.dev',
            hint: 'Try admin@practice.dev to see async duplicate validation.',
            autocomplete: 'email',
            validators: {
              required: true,
              email: true,
              asyncValidators: [this.onboardingService.createUniqueEmailValidator()],
            },
          },
          {
            name: 'phone',
            label: 'Phone Number',
            type: 'tel',
            prefix: '+91',
            placeholder: '9876543210',
            validators: {
              customValidators: [phoneNumberValidator()],
              messages: {
                phoneNumber: 'Enter a valid 10-digit phone number.',
              },
            },
          },
          {
            name: 'department',
            label: 'Department',
            type: 'select',
            placeholder: 'Select department...',
            defaultValue: '',
            options: [
              { label: 'Engineering', value: 'Engineering' },
              { label: 'Design Systems', value: 'Design Systems' },
              { label: 'Product QA', value: 'Product QA' },
              { label: 'Release Ops', value: 'Release Ops' },
              { label: 'Platform', value: 'Platform' },
            ],
            validators: {
              required: true,
            },
          },
        ],
      },
      {
        id: 'role-access',
        title: 'Role & Engagement',
        description: 'Access permissions, engagement schedule, and technical skills.',
        fields: [
          {
            name: 'role',
            label: 'Workspace Role',
            type: 'radio',
            defaultValue: 'editor',
            colSpan: 'full',
            options: [
              {
                label: 'Admin',
                value: 'admin',
                description: 'Full access to settings, billing, and member management.',
              },
              {
                label: 'Editor',
                value: 'editor',
                description: 'Can create and update components, tables, and workflows.',
              },
              {
                label: 'Viewer',
                value: 'viewer',
                description: 'Read-only access across shared views.',
              },
            ],
            validators: {
              required: true,
            },
          },
          {
            name: 'employmentType',
            label: 'Employment Type',
            type: 'select',
            defaultValue: EmploymentType.FullTime,
            options: [
              { label: 'Full-Time Employee', value: EmploymentType.FullTime },
              { label: 'External Contractor', value: EmploymentType.Contractor },
            ],
            validators: {
              required: true,
            },
          },
          {
            name: 'experienceYears',
            label: 'Years of Experience',
            type: 'number',
            defaultValue: 3,
            suffix: 'yrs',
            validators: {
              required: true,
              min: 0,
              max: 45,
            },
          },
          {
            name: 'startDate',
            label: 'Start Date',
            type: 'date',
            validators: {
              required: true,
            },
          },
          {
            name: 'contractEndDate',
            label: 'Contract End Date',
            type: 'date',
            hint: 'Shown only for External Contractors.',
            visibleWhen: (value) => value.employmentType === EmploymentType.Contractor,
            validators: {
              required: true,
            },
          },
          {
            name: 'weeklyCapacity',
            label: 'Weekly Allocation',
            type: 'custom',
            defaultValue: 40,
            hint: 'Projected custom reactive control using appFormField directive.',
            validators: {
              required: true,
              min: 10,
              max: 60,
            },
          },
          {
            name: 'skills',
            label: 'Core Capabilities',
            type: 'multiselect',
            defaultValue: ['Angular', 'TypeScript'],
            colSpan: 'full',
            options: [
              { label: 'Angular', value: 'Angular' },
              { label: 'TypeScript', value: 'TypeScript' },
              { label: 'RxJS', value: 'RxJS' },
              { label: 'Signals', value: 'Signals' },
              { label: 'Design Systems', value: 'Design Systems' },
              { label: 'Vitest', value: 'Vitest' },
            ],
            validators: {
              customValidators: [minArrayLengthValidator(1)],
              messages: {
                minArrayLength: 'Select at least one capability.',
              },
            },
          },
        ],
      },
      {
        id: 'security',
        title: 'Security & Preferences',
        description: 'Account credentials and two-factor hardware key configuration.',
        fields: [
          {
            name: 'password',
            label: 'Temporary Password',
            type: 'password',
            placeholder: 'Minimum 8 characters',
            autocomplete: 'new-password',
            validators: {
              required: true,
              minLength: 8,
              customValidators: [passwordStrengthValidator()],
            },
          },
          {
            name: 'confirmPassword',
            label: 'Confirm Password',
            type: 'password',
            placeholder: 'Re-enter password',
            autocomplete: 'new-password',
            validators: {
              required: true,
            },
          },
          {
            name: 'twoFactorEnabled',
            label: 'Require Two-Factor Authentication (2FA)',
            type: 'switch',
            defaultValue: true,
            colSpan: 'full',
          },
          {
            name: 'securityKeyId',
            label: 'Hardware Key Serial',
            type: 'text',
            placeholder: 'YK-2026-0042',
            hint: 'Enabled only when 2FA is turned on.',
            disabledWhen: (value) => !value.twoFactorEnabled,
            colSpan: 'full',
          },
          {
            name: 'bio',
            label: 'Onboarding Notes',
            type: 'textarea',
            rows: 3,
            placeholder: 'Team goals, tools needed, or setup preferences...',
            colSpan: 'full',
            validators: {
              maxLength: 300,
            },
          },
          {
            name: 'acceptTerms',
            label: 'I confirm that workspace security policies have been reviewed.',
            type: 'checkbox',
            defaultValue: false,
            colSpan: 'full',
            validators: {
              requiredTrue: true,
              messages: {
                requiredTrue: 'You must confirm the security policy before onboarding.',
              },
            },
          },
        ],
      },
    ],
  };

  hasUnsavedChanges(): boolean {
    return Boolean(this.reusableForm()?.isDirty()) && !this.submitting();
  }

  protected onFormSubmitted(event: FormSubmitEvent<MemberOnboardingPayload>): void {
    this.submitting.set(true);
    this.serverErrors.set(null);

    this.onboardingService
      .submitOnboarding(event.rawValue)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (created) => {
          this.submitting.set(false);
          this.lastSubmitted.set(this.maskSensitiveFields(created));
          event.form.markAsPristine();
          this.toastService.success(
            `Onboarded ${created.fullName} (${created.department}).`,
            'Member Created',
          );
        },
        error: () => {
          this.submitting.set(false);
          this.toastService.error('Failed to submit onboarding form.', 'Submission Error');
        },
      });
  }

  protected onValueChanged(value: MemberOnboardingPayload): void {
    this.liveValue.set(this.maskSensitiveFields(value));
  }

  protected onStatusChanged(status: string): void {
    this.formStatus.set(status);
  }

  protected onCancelled(): void {
    this.toastService.info('Onboarding form cancelled.', 'Cancelled');
    void this.router.navigateByUrl('/');
  }

  protected loadSampleProfile(): void {
    this.serverErrors.set(null);
    this.initialValues.set({
      fullName: 'Meera Iyer',
      email: 'meera.iyer@practice.dev',
      phone: '9820198201',
      department: 'Engineering',
      role: 'admin',
      employmentType: EmploymentType.Contractor,
      experienceYears: 6,
      startDate: '2026-12-01',
      contractEndDate: '2027-06-30',
      weeklyCapacity: 32,
      skills: ['Angular', 'Signals', 'Design Systems'],
      twoFactorEnabled: true,
      securityKeyId: 'YK-2026-8812',
      password: 'Password123!',
      confirmPassword: 'Password123!',
      bio: 'Leading reusable component primitives and reactive form validation standards.',
      acceptTerms: true,
    });
    this.toastService.info('Loaded sample contractor profile.', 'Sample Applied');
  }

  protected triggerServerErrorDemo(): void {
    this.serverErrors.set({
      email: 'Server rejected this email domain for contractor accounts.',
      securityKeyId: 'Hardware key serial is already assigned to another user.',
    });
    this.toastService.warning('Simulated field-level API errors.', 'Server Errors');
  }

  protected toggleReadonly(): void {
    this.readonlyMode.update((value) => !value);
  }

  protected onCapacityRangeInput(control: AbstractControl, event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    control.setValue(val);
    control.markAsTouched();
    control.markAsDirty();
    control.updateValueAndValidity();
  }

  private maskSensitiveFields<P extends Partial<MemberOnboardingPayload>>(payload: P): P {
    return {
      ...payload,
      ...(payload.password ? { password: '••••••••' } : {}),
      ...(payload.confirmPassword ? { confirmPassword: '••••••••' } : {}),
    };
  }
}
