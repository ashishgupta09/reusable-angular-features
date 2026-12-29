import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { DEFAULT_PHONE_PATTERN } from '../../core/constants/app.constants';

export interface PasswordStrengthOptions {
  requireUppercase?: boolean;
  requireLowercase?: boolean;
  requireDigit?: boolean;
  requireSpecialChar?: boolean;
}

/**
 * Rejects whitespace-only strings while allowing empty values to be handled by `Validators.required`.
 */
export function trimmedRequiredValidator(control: AbstractControl): ValidationErrors | null {
  if (typeof control.value !== 'string') {
    return null;
  }
  const trimmed = control.value.trim();
  return control.value.length > 0 && trimmed.length === 0 ? { whitespace: true } : null;
}

/**
 * Validates that an array control contains at least `min` selected items.
 */
export function minArrayLengthValidator(min: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const actual = Array.isArray(control.value) ? control.value.length : 0;
    return actual >= min ? null : { minArrayLength: { min, actual } };
  };
}

/**
 * Validates a phone number string against the provided pattern when non-empty.
 */
export function phoneNumberValidator(pattern: RegExp = DEFAULT_PHONE_PATTERN): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const raw = control.value;
    if (raw === null || raw === undefined || raw === '') {
      return null;
    }
    const normalized = String(raw).trim();
    if (!normalized) {
      return null;
    }
    return pattern.test(normalized) ? null : { phoneNumber: true };
  };
}

/**
 * Enforces character complexity rules on non-empty password strings.
 */
export function passwordStrengthValidator(options: PasswordStrengthOptions = {}): ValidatorFn {
  const {
    requireUppercase = true,
    requireLowercase = true,
    requireDigit = true,
    requireSpecialChar = false,
  } = options;

  return (control: AbstractControl): ValidationErrors | null => {
    const value = typeof control.value === 'string' ? control.value : '';
    if (!value) {
      return null;
    }

    const missing: string[] = [];
    if (requireUppercase && !/[A-Z]/.test(value)) {
      missing.push('an uppercase letter');
    }
    if (requireLowercase && !/[a-z]/.test(value)) {
      missing.push('a lowercase letter');
    }
    if (requireDigit && !/[0-9]/.test(value)) {
      missing.push('a number');
    }
    if (requireSpecialChar && !/[^A-Za-z0-9]/.test(value)) {
      missing.push('a special character');
    }

    return missing.length === 0 ? null : { passwordStrength: { missing } };
  };
}

/**
 * Cross-field validator ensuring two form controls match (e.g., password & confirmPassword).
 */
export function matchFieldsValidator(
  sourceKey: string,
  targetKey: string,
  errorKey = 'fieldsMismatch',
): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const source = group.get(sourceKey);
    const target = group.get(targetKey);
    if (!source || !target) {
      return null;
    }

    const sourceVal = source.value;
    const targetVal = target.value;

    if (!targetVal && !sourceVal) {
      return null;
    }

    return sourceVal === targetVal ? null : { [errorKey]: true };
  };
}

/**
 * Cross-field validator ensuring an end date is not earlier than a start date.
 */
export function dateRangeValidator(
  startKey: string,
  endKey: string,
  errorKey = 'invalidDateRange',
): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const startVal = group.get(startKey)?.value;
    const endVal = group.get(endKey)?.value;

    if (!startVal || !endVal) {
      return null;
    }

    const startTime = new Date(String(startVal)).getTime();
    const endTime = new Date(String(endVal)).getTime();

    if (Number.isNaN(startTime) || Number.isNaN(endTime)) {
      return null;
    }

    return endTime >= startTime ? null : { [errorKey]: true };
  };
}
